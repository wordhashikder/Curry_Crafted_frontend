"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  DESSERT_CATEGORY,
  DRINK_CATEGORY,
  MAIN_CATEGORIES,
  formatPrice,
  matchesRange,
  type BundleAddon,
  type BundleAddonSelection,
  type BundleDTO,
  type BundleSelection,
  type BundleStep,
  type ProductDTO,
  type Range,
} from "@/lib/types";
import { reviewHeading, stepLabel, stepRemaining } from "@/lib/bundle-text";
import { bundleContents } from "./blocks";
import { QuantitySelector } from "./client-ui";
import { ChilledStatus } from "./postcode";
import { useFrozenRange } from "./site-settings";
import { useStore } from "./store";
import { DietaryTags, Icon, Notice, RangeBadge, SpiceLevel, btn, cx } from "./ui";

const LEGACY_STEPS = ["Choose Bundle", "Select Mains", "Select Sides", "Review"];
const CONFIGURED_STEPS = ["Choose Bundle", "Choose Curries", "Desserts & Extras", "Review Your Bundle"];

function Meter({ label, have, need }: { label: string; have: number; need: number }) {
  const pct = need === 0 ? 100 : Math.min(100, Math.round((have / need) * 100));
  const done = have === need;
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-cream">{label}</span>
        <span className={cx("flex items-center gap-1.5 tabular-nums", done ? "text-gold" : "text-cream/75")}>
          {done && (
            <span key="done" className="pop inline-flex">
              <Icon name="check" className="h-4 w-4" />
            </span>
          )}
          {have} of {need}
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream/15" role="progressbar" aria-valuemin={0} aria-valuemax={need} aria-valuenow={have} aria-label={`${label} selected`}>
        <div className="progress-fill h-full rounded-full bg-gold" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function BundleBuilder({ bundles, products, initialSlug, initialRange }: { bundles: BundleDTO[]; products: ProductDTO[]; initialSlug?: string; initialRange?: Range }) {
  const { addBundle, setDrawerOpen } = useStore();
  // While the admin has the Frozen range switched off, only chilled bundles exist and the range switch is hidden.
  const frozenOn = useFrozenRange();
  const preset = bundles.find((b) => b.slug === initialSlug) ?? null;
  const [range, setRange] = useState<Range>(preset?.range ?? (frozenOn ? initialRange : undefined) ?? "chilled");
  const [bundleId, setBundleId] = useState<number | null>(preset?.id ?? null);
  const [picks, setPicks] = useState<Record<number, number>>({});
  // Configured bundle state: stepId -> productId -> qty, and addonId -> productId -> qty
  const [stepPicks, setStepPicks] = useState<Record<string, Record<number, number>>>({});
  const [activeAddons, setActiveAddons] = useState<Record<string, boolean>>({});
  const [addonPicks, setAddonPicks] = useState<Record<string, Record<number, number>>>({});
  const [step, setStep] = useState(preset ? 1 : 0);
  const [done, setDone] = useState(false);

  const bundle = bundles.find((b) => b.id === bundleId) ?? null;
  const cfg = bundle?.config ?? null;
  const isConfigured = Boolean(cfg);
  const stepsLabels = isConfigured ? CONFIGURED_STEPS : LEGACY_STEPS;
  const lastStep = stepsLabels.length - 1;

  // --- Legacy (unconfigured frozen) bundle calculations ---
  const pool = useMemo(() => products.filter((p) => matchesRange(p.range, range) && p.category !== DESSERT_CATEGORY && p.category !== DRINK_CATEGORY), [products, range]);
  const mains = pool.filter((p) => MAIN_CATEGORIES.includes(p.category));
  const sides = pool.filter((p) => !MAIN_CATEGORIES.includes(p.category));
  const count = (list: ProductDTO[]) => list.reduce((s, p) => s + (picks[p.id] ?? 0), 0);
  const mainsHave = count(mains);
  const sidesHave = count(sides);
  const mainsNeed = bundle?.mainsCount ?? 0;
  const sidesNeed = bundle?.sidesCount ?? 0;
  const legacyChosen = pool.filter((p) => (picks[p.id] ?? 0) > 0);
  const legacySeparately = legacyChosen.reduce((s, p) => s + p.pricePence * picks[p.id], 0);

  // --- Configured 4-step bundle calculations ---
  const cfgSteps = cfg?.steps ?? [];
  const cfgAddons = cfg?.addons ?? [];
  const curryStep = cfgSteps.find((s) => s.id === "curries") ?? cfgSteps[0] ?? null;
  const companionSteps = cfgSteps.filter((s) => s.id !== curryStep?.id);
  const stepHave = (st: BundleStep) => Object.values(stepPicks[st.id] ?? {}).reduce((a, b) => a + b, 0);
  const curryStepComplete = Boolean(curryStep) && stepHave(curryStep!) === curryStep!.requiredQty;
  const companionStepsComplete = companionSteps.every((st) => stepHave(st) === st.requiredQty);
  const allCfgStepsComplete = cfgSteps.length > 0 && cfgSteps.every((st) => stepHave(st) === st.requiredQty);

  const addonHave = (ad: BundleAddon) => Object.values(addonPicks[ad.id] ?? {}).reduce((a, b) => a + b, 0);
  const allActiveAddonsValid = cfgAddons.every((ad) => !activeAddons[ad.id] || addonHave(ad) === ad.requiredQty);

  const upgradeQty = cfgSteps.reduce((sum, st) => {
    const map = stepPicks[st.id] ?? {};
    return sum + st.options.reduce((s, o) => s + (o.surchargePence > 0 ? (map[o.productId] ?? 0) : 0), 0);
  }, 0);
  const upgradePence = cfgSteps.reduce((sum, st) => {
    const map = stepPicks[st.id] ?? {};
    return sum + st.options.reduce((s, o) => s + (map[o.productId] ?? 0) * o.surchargePence, 0);
  }, 0);
  // The supplement label shows the real per-portion price from the dashboard, never a typed-in figure; a mixed set of prices shows the count only.
  const surcharges = new Set(cfgSteps.flatMap((st) => st.options.filter((o) => o.surchargePence > 0).map((o) => o.surchargePence)));
  const upgradeLabel = surcharges.size === 1 ? `${upgradeQty} × ${formatPrice([...surcharges][0])}` : `${upgradeQty}×`;
  const addonPence = cfgAddons.reduce((sum, ad) => sum + (activeAddons[ad.id] ? ad.pricePence : 0), 0);
  const liveTotalPence = bundle ? bundle.pricePence + (isConfigured ? upgradePence + addonPence : 0) : 0;

  const complete = isConfigured ? Boolean(bundle) && allCfgStepsComplete && allActiveAddonsValid : Boolean(bundle) && mainsHave === mainsNeed && sidesHave === sidesNeed;

  // Compute true "if bought separately" value from the actual selected dishes, fixed staples, and enabled add-ons.
  const cfgSeparatelyPence = isConfigured && cfg
    ? cfg.fixedItems.reduce((sum, fx) => sum + (fx.pricePence ?? 0) * fx.qty, 0) +
      cfgSteps.reduce((sum, st) => {
        const map = stepPicks[st.id] ?? {};
        return sum + st.options.reduce((s, o) => s + (map[o.productId] ?? 0) * (o.pricePence ?? 0), 0);
      }, 0) +
      cfgAddons.reduce((sum, ad) => sum + (activeAddons[ad.id] ? ad.originalPricePence : 0), 0)
    : 0;
  const separatelyPence = isConfigured ? (complete ? cfgSeparatelyPence : 0) : complete ? legacySeparately : 0;
  const saving = bundle && complete && separatelyPence > liveTotalPence ? separatelyPence - liveTotalPence : 0;

  const resetSelections = () => {
    setPicks({});
    setStepPicks({});
    setActiveAddons({});
    setAddonPicks({});
  };

  const chooseRange = (r: Range) => {
    if (r === range) return;
    setRange(r);
    setBundleId(null);
    resetSelections();
  };

  const chooseBundle = (b: BundleDTO) => {
    if (b.id !== bundleId) {
      setBundleId(b.id);
      resetSelections();
    }
    setDone(false);
  };

  const startAgain = () => {
    resetSelections();
    setStep(bundle ? 1 : 0);
  };

  const setPick = (p: ProductDTO, qty: number) => setPicks((prev) => ({ ...prev, [p.id]: Math.max(0, qty) }));
  const setStepPick = (stepId: string, productId: number, qty: number) =>
    setStepPicks((prev) => ({
      ...prev,
      [stepId]: { ...(prev[stepId] ?? {}), [productId]: Math.max(0, qty) },
    }));

  const toggleAddon = (ad: BundleAddon) => {
    const turningOn = !activeAddons[ad.id];
    setActiveAddons((prev) => ({ ...prev, [ad.id]: turningOn }));
    if (turningOn) {
      // Single-option add-ons (e.g. Chicken Pakora, Seekh Kebabs) auto-select immediately.
      const avail = ad.options.filter((o) => o.available);
      if (avail.length === 1) {
        setAddonPicks((prev) => ({ ...prev, [ad.id]: { [avail[0].productId]: ad.requiredQty } }));
      }
    } else {
      setAddonPicks((prev) => {
        const next = { ...prev };
        delete next[ad.id];
        return next;
      });
    }
  };

  const setAddonItemQty = (addonId: string, productId: number, qty: number) =>
    setAddonPicks((prev) => ({
      ...prev,
      [addonId]: { ...(prev[addonId] ?? {}), [productId]: Math.max(0, qty) },
    }));

  const remaining = !bundle
    ? "Choose a bundle to begin."
    : isConfigured
      ? (() => {
          for (const st of cfgSteps) {
            const left = st.requiredQty - stepHave(st);
            if (left > 0) return stepRemaining(left, st.title);
          }
          if (!allActiveAddonsValid) return "Finish selecting items for your enabled add-ons.";
          return "Your bundle is ready to review.";
        })()
      : mainsHave < mainsNeed
        ? `Choose ${mainsNeed - mainsHave} more main${mainsNeed - mainsHave === 1 ? "" : "s"}.`
        : sidesHave < sidesNeed
          ? `Choose ${sidesNeed - sidesHave} more side${sidesNeed - sidesHave === 1 ? "" : "s"}.`
          : "Your bundle is complete.";

  const canNext = !bundle
    ? false
    : step === 0
      ? Boolean(bundle)
      : isConfigured
        ? step === 1
          ? curryStepComplete
          : step === 2
            ? companionStepsComplete && allActiveAddonsValid
            : complete
        : step === 1
          ? mainsHave === mainsNeed
          : step === 2
            ? sidesHave === sidesNeed
            : complete;

  const stepReachable = (i: number) => {
    if (i === 0) return true;
    if (!bundle) return false;
    if (isConfigured) {
      if (i === 1) return true;
      if (i === 2) return curryStepComplete;
      if (i === 3) return curryStepComplete && companionStepsComplete && allActiveAddonsValid;
      return false;
    }
    return i === 1 || (i === 2 && mainsHave === mainsNeed) || (i === 3 && complete);
  };

  const add = () => {
    if (!bundle || !complete) return;
    let result: string;
    if (isConfigured) {
      const selections: BundleSelection[] = [];
      for (const st of cfgSteps) {
        const map = stepPicks[st.id] ?? {};
        for (const opt of st.options) {
          const q = map[opt.productId] ?? 0;
          if (q > 0) selections.push({ productId: opt.productId, qty: q, stepId: st.id });
        }
      }
      const addons: BundleAddonSelection[] = [];
      for (const ad of cfgAddons) {
        if (!activeAddons[ad.id]) continue;
        const map = addonPicks[ad.id] ?? {};
        const items = ad.options
          .map((o) => ({ productId: o.productId, qty: map[o.productId] ?? 0 }))
          .filter((it) => it.qty > 0);
        if (items.length) addons.push({ addonId: ad.id, items });
      }
      result = addBundle(bundle, selections, addons);
    } else {
      result = addBundle(
        bundle,
        legacyChosen.map((p) => ({ productId: p.id, qty: picks[p.id] })),
      );
    }
    if (result === "added") {
      setDone(true);
      resetSelections();
      setStep(0);
      setBundleId(null);
    }
  };

  const renderConfiguredStep = (st: BundleStep) => {
    const have = stepHave(st);
    const need = st.requiredQty;
    const map = stepPicks[st.id] ?? {};
    // Out-of-stock items sorted to bottom, matching Chilled Curry Company.
    const ordered = [...st.options].sort((a, b) => Number(b.available) - Number(a.available));
    return (
      <div>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="display text-3xl text-forest md:text-4xl">{st.title}</h2>
            <p className="mt-1.5 text-sm text-charcoal/75" aria-live="polite">
              {have === need ? `All ${need} chosen. Remove one to swap.` : `${st.subtitle}. You can pick the same item more than once.`}
            </p>
          </div>
          <span className={cx("rounded-chip px-4 py-2 text-sm font-bold tabular-nums", have === need ? "bg-forest text-gold" : "bg-forest/10 text-forest")}>
            {have} / {need}
          </span>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {ordered.map((opt) => {
            const qty = map[opt.productId] ?? 0;
            return (
              <li
                key={opt.productId}
                className={cx(
                  "flex gap-4 rounded-2xl border bg-white p-3 transition-all duration-300",
                  qty > 0 ? "border-forest shadow-[var(--shadow-card)]" : "border-forest/10",
                  !opt.available && "opacity-55",
                )}
              >
                <div className="relative h-24 w-24 flex-none overflow-hidden rounded-xl bg-forest">
                  <Image src={opt.image} alt="" fill sizes="96px" className={cx("object-cover", !opt.available && "grayscale")} />
                  {qty > 0 && (
                    <span key={qty} className="pop absolute right-1.5 top-1.5 grid h-6 min-w-6 place-items-center rounded-full bg-gold px-1 text-xs font-bold text-forest">
                      {qty}
                    </span>
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold leading-snug text-forest">{opt.name}</p>
                    {opt.surchargePence > 0 ? (
                      <span className="flex-none rounded-chip bg-gold/25 px-2 py-0.5 text-xs font-bold tabular-nums text-forest">+{formatPrice(opt.surchargePence)}</span>
                    ) : (
                      <span className="flex-none rounded-chip bg-sage px-2 py-0.5 text-[0.68rem] font-semibold text-forest/80">Included</span>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    {st.id === "curries" && <SpiceLevel level={opt.spiceLevel} showLabel={false} />}
                    <DietaryTags dietary={opt.dietary} />
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    <Link href={`/products/${opt.slug}`} target="_blank" className="text-xs font-semibold text-forest underline underline-offset-4">
                      Allergens &amp; details<span className="sr-only"> for {opt.name} (opens in a new tab)</span>
                    </Link>
                    {!opt.available ? (
                      <span className="rounded-chip bg-charcoal/10 px-2.5 py-1 text-xs font-semibold text-charcoal/70">Sold out</span>
                    ) : qty === 0 ? (
                      <button type="button" disabled={have >= need} onClick={() => setStepPick(st.id, opt.productId, 1)} className={btn("outline", "sm")} aria-label={`Add ${opt.name}`}>
                        <Icon name="plus" className="h-4 w-4" /> Add
                      </button>
                    ) : (
                      <QuantitySelector size="sm" min={0} value={qty} max={qty + (need - have)} onChange={(q) => setStepPick(st.id, opt.productId, q)} label={`${opt.name} quantity`} />
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );
  };

  const renderAddonsStep = () => (
    <div>
      <div className="mb-5">
        <h2 className="display text-3xl text-forest md:text-4xl">Optional add-ons</h2>
        <p className="mt-1.5 text-sm text-charcoal/75">Add discounted extras to complete your bundle, or continue straight to final review.</p>
      </div>
      <div className="space-y-4">
        {cfgAddons.map((ad) => {
          const enabled = Boolean(activeAddons[ad.id]);
          const map = addonPicks[ad.id] ?? {};
          const have = addonHave(ad);
          const needsPicker = ad.options.length > 1;
          const ordered = [...ad.options].sort((a, b) => Number(b.available) - Number(a.available));
          const anyAvail = ad.options.some((o) => o.available);
          return (
            <div key={ad.id} className={cx("rounded-3xl border bg-white p-5 transition-all", enabled ? "border-forest shadow-[var(--shadow-card)]" : "border-forest/10")}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="display text-2xl text-forest">{ad.title}</h3>
                    <span className="rounded-chip bg-gold/25 px-2.5 py-0.5 text-xs font-bold tabular-nums text-forest">+{formatPrice(ad.pricePence)}</span>
                    {ad.originalPricePence > ad.pricePence && (
                      <span className="text-xs text-charcoal/55 line-through tabular-nums">{formatPrice(ad.originalPricePence)}</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-charcoal/70">
                    {needsPicker ? `Choose ${ad.requiredQty} item${ad.requiredQty === 1 ? "" : "s"}` : `Includes ${ad.requiredQty}× ${ad.options[0]?.name ?? ""}`}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!anyAvail}
                  onClick={() => toggleAddon(ad)}
                  className={btn(enabled ? "primary" : "outline", "sm")}
                >
                  {!anyAvail ? "Sold out" : enabled ? "Added ✓" : `Add · +${formatPrice(ad.pricePence)}`}
                </button>
              </div>
              {enabled && needsPicker && (
                <div className="mt-4 border-t border-forest/10 pt-4">
                  <div className="mb-3 flex items-center justify-between text-xs font-semibold text-forest">
                    <span>Choose {ad.requiredQty}</span>
                    <span className="tabular-nums">
                      {have} / {ad.requiredQty}
                    </span>
                  </div>
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {ordered.map((opt) => {
                      const q = map[opt.productId] ?? 0;
                      return (
                        <li key={opt.productId} className={cx("flex items-center justify-between gap-3 rounded-2xl border p-3", q > 0 ? "border-forest bg-sage/50" : "border-forest/10", !opt.available && "opacity-55")}>
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="relative h-12 w-12 flex-none overflow-hidden rounded-lg bg-forest">
                              <Image src={opt.image} alt="" fill sizes="48px" className={cx("object-cover", !opt.available && "grayscale")} />
                            </span>
                            <span className="truncate text-sm font-semibold text-forest">{opt.name}</span>
                          </div>
                          {!opt.available ? (
                            <span className="text-xs text-charcoal/60">Sold out</span>
                          ) : q === 0 ? (
                            <button type="button" disabled={have >= ad.requiredQty} onClick={() => setAddonItemQty(ad.id, opt.productId, 1)} className={btn("outline", "sm")}>
                              Add
                            </button>
                          ) : (
                            <QuantitySelector size="sm" min={0} value={q} max={q + (ad.requiredQty - have)} onChange={(val) => setAddonItemQty(ad.id, opt.productId, val)} label={`${opt.name} quantity`} />
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const legacyPicker = (list: ProductDTO[], have: number, need: number, noun: string) => (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="display text-3xl text-forest md:text-4xl">
            Select your {noun}
            {need === 1 ? "" : "s"}
          </h2>
          <p className="mt-1.5 text-sm text-charcoal/75" aria-live="polite">
            {have === need ? `All ${need} chosen. You can swap by removing one first.` : `Choose ${need - have} more. You can pick the same dish more than once.`}
          </p>
        </div>
        <span className={cx("rounded-chip px-4 py-2 text-sm font-bold tabular-nums", have === need ? "bg-forest text-gold" : "bg-forest/10 text-forest")}>
          {have} / {need}
        </span>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2">
        {list.map((p) => {
          const qty = picks[p.id] ?? 0;
          return (
            <li key={p.id} className={cx("flex gap-4 rounded-2xl border bg-white p-3 transition-all duration-300", qty > 0 ? "border-forest shadow-[var(--shadow-card)]" : "border-forest/10", !p.available && "opacity-55")}>
              <div className="relative h-24 w-24 flex-none overflow-hidden rounded-xl bg-forest">
                <Image src={p.image} alt="" fill sizes="96px" className={cx("object-cover", !p.available && "grayscale")} />
                {qty > 0 && (
                  <span key={qty} className="pop absolute right-1.5 top-1.5 grid h-6 min-w-6 place-items-center rounded-full bg-gold px-1 text-xs font-bold text-forest">
                    {qty}
                  </span>
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="font-semibold leading-snug text-forest">{p.name}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <SpiceLevel level={p.spiceLevel} showLabel={false} />
                  <DietaryTags dietary={p.dietary} />
                </div>
                <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                  <Link href={`/products/${p.slug}`} target="_blank" className="text-xs font-semibold text-forest underline underline-offset-4">
                    Allergens &amp; details<span className="sr-only"> for {p.name} (opens in a new tab)</span>
                  </Link>
                  {!p.available ? (
                    <span className="text-xs font-semibold text-charcoal/60">Unavailable</span>
                  ) : qty === 0 ? (
                    <button type="button" disabled={have >= need} onClick={() => setPick(p, 1)} className={btn("outline", "sm")} aria-label={`Add ${p.name}`}>
                      <Icon name="plus" className="h-4 w-4" /> Add
                    </button>
                  ) : (
                    <QuantitySelector size="sm" min={0} value={qty} max={qty + (need - have)} onChange={(q) => setPick(p, q)} label={`${p.name} quantity`} />
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <div className="pb-28 lg:pb-0">
      {/* Progress */}
      <ol className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0" aria-label="Bundle steps">
        {stepsLabels.map((label, i) => {
          const state = i === step ? "current" : i < step ? "done" : "todo";
          const reachable = stepReachable(i);
          return (
            <li key={label} className="flex-1">
              <button
                type="button"
                disabled={!reachable}
                onClick={() => setStep(i)}
                aria-current={state === "current" ? "step" : undefined}
                className={cx(
                  "flex h-14 w-full min-w-[9rem] items-center gap-3 rounded-btn border px-4 text-left text-sm font-semibold transition-all duration-500 ease-[var(--ease-expo)]",
                  state === "current" && "border-forest bg-forest text-cream",
                  state === "done" && "border-forest/20 bg-sage text-forest",
                  state === "todo" && "border-forest/10 bg-white text-charcoal/55",
                )}
              >
                <span className={cx("grid h-7 w-7 flex-none place-items-center rounded-full text-xs font-bold", state === "current" ? "bg-gold text-forest" : state === "done" ? "bg-forest text-gold" : "bg-forest/10 text-forest/60")}>
                  {state === "done" ? <Icon name="check" className="h-3.5 w-3.5" /> : i + 1}
                </span>
                <span className="whitespace-nowrap">{label}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem] lg:gap-10">
        <div key={step} className="fade-up" style={{ animationDelay: "0ms" }}>
          {done && step === 0 && (
            <Notice tone="success" title="Bundle added to your basket" className="mb-6">
              <button type="button" onClick={() => setDrawerOpen(true)} className="font-semibold text-forest underline underline-offset-4">
                View basket
              </button>{" "}
              or build another below.
            </Notice>
          )}

          {step === 0 && (
            <div>
              <h2 className="display text-3xl text-forest md:text-4xl">Choose your bundle</h2>
              {frozenOn && (
                <>
                  <p className="mt-1.5 text-sm leading-relaxed text-charcoal/75">Bundles are built from one range at a time, because chilled and frozen meals are delivered separately.</p>
                  <div className="mt-5 inline-grid grid-cols-2 gap-1 rounded-btn bg-forest/5 p-1" role="group" aria-label="Bundle range">
                    {(["chilled", "frozen"] as const).map((r) => (
                      <button key={r} type="button" aria-pressed={range === r} onClick={() => chooseRange(r)} className={cx("flex h-11 items-center gap-2 rounded-md px-6 text-sm font-semibold capitalize transition-colors", range === r ? "bg-forest text-cream" : "text-forest hover:bg-forest/10")}>
                        <Icon name={r === "chilled" ? "drop" : "snowflake"} className={cx("h-4 w-4", range === r && "text-gold")} /> {r}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {range === "chilled" ? <ChilledStatus className="mt-4" /> : <p className="mt-4 flex items-center gap-2 text-sm text-charcoal/80"><Icon name="truck" className="h-4 w-4 text-forest" /> Frozen bundles are delivered UK-wide by tracked courier.</p>}

              <div role="radiogroup" aria-label="Bundle size" className="mt-6 grid gap-4 md:grid-cols-3">
                {bundles
                  .filter((b) => b.range === range)
                  .map((b) => {
                    const active = b.id === bundleId;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => chooseBundle(b)}
                        className={cx("group flex flex-col overflow-hidden rounded-3xl border-2 bg-white text-left transition-all duration-500 ease-[var(--ease-expo)] hover:-translate-y-1", active ? "border-forest shadow-[var(--shadow-lift)]" : "border-transparent shadow-[var(--shadow-card)]")}
                      >
                        <span className="relative block aspect-square w-full overflow-hidden bg-forest">
                          <Image src={b.image} alt="" fill sizes="(min-width: 768px) 300px, 100vw" className="object-contain" />
                          {active && (
                            <span className="pop absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-gold text-forest">
                              <Icon name="check" className="h-4 w-4" />
                            </span>
                          )}
                        </span>
                        <span className="flex flex-1 flex-col p-5">
                          <span className="mb-3 self-start rounded-chip bg-cream px-3 py-1 text-[0.66rem] font-bold uppercase tracking-wider text-forest ring-1 ring-forest/15">{b.serves}</span>
                          <span className="display text-2xl text-forest">{b.name}</span>
                          {b.tagline && <span className="mt-0.5 text-xs font-semibold text-forest/70">{b.tagline}</span>}
                          <span className="mt-1.5 text-sm text-charcoal/75">{b.config ? b.description : bundleContents(b)}</span>
                          <span className="mt-4 flex items-end justify-between gap-2">
                            <span className="flex items-baseline gap-1.5">
                              <span className="text-xl font-bold tabular-nums text-forest">{formatPrice(b.pricePence)}</span>
                              {b.originalPricePence && b.originalPricePence > b.pricePence && <span className="text-xs text-charcoal/50 line-through tabular-nums">{formatPrice(b.originalPricePence)}</span>}
                            </span>
                            {b.saveUpToPence > 0 && <span className="text-xs font-semibold text-forest">Save {formatPrice(b.saveUpToPence)}</span>}
                          </span>
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Configured 4-step bundle flow */}
          {isConfigured && bundle && step === 1 && curryStep && (
            <div>
              {cfg && cfg.fixedItems.length > 0 && (
                <div className="mb-6 rounded-2xl bg-sage/60 p-4 lg:hidden" data-testid="included-with-bundle">
                  <p className="text-xs font-bold uppercase tracking-wider text-forest/70">Included with your bundle</p>
                  <p className="mt-1.5 text-sm font-medium text-forest">{cfg.fixedItems.map((fx) => `${fx.qty}× ${fx.name}`).join(" · ")}</p>
                </div>
              )}
              {renderConfiguredStep(curryStep)}
            </div>
          )}
          {isConfigured && bundle && step === 2 && (
            <div className="space-y-10">
              {companionSteps.map((st) => (
                <div key={st.id}>{renderConfiguredStep(st)}</div>
              ))}
              {cfgAddons.length > 0 && (
                <div className="border-t border-forest/15 pt-8">
                  {renderAddonsStep()}
                </div>
              )}
            </div>
          )}

          {isConfigured && bundle && cfg && step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="display text-3xl text-forest md:text-4xl">{reviewHeading(bundle.name)}</h2>
                <p className="mt-1.5 text-sm text-charcoal/75">Check your selections, Lamb supplements and final price before adding to your basket.</p>
              </div>

              {cfg.fixedItems.length > 0 && (
                <div className="rounded-3xl bg-white p-5 shadow-[var(--shadow-card)]">
                  <p className="text-xs font-bold uppercase tracking-wider text-forest/65">Included with your bundle</p>
                  <ul className="mt-3 divide-y divide-forest/10 text-sm">
                    {cfg.fixedItems.map((fx) => (
                      <li key={fx.slug} className="flex items-center justify-between py-2.5">
                        <span className="font-medium text-forest">
                          {fx.qty}× {fx.name}
                        </span>
                        <span className="rounded-chip bg-sage px-2.5 py-0.5 text-xs font-semibold text-forest">Included</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {cfgSteps.map((st) => {
                const map = stepPicks[st.id] ?? {};
                const chosenOpts = st.options.filter((o) => (map[o.productId] ?? 0) > 0);
                const editStep = st.id === curryStep?.id ? 1 : 2;
                return (
                  <div key={st.id} className="rounded-3xl bg-white p-5 shadow-[var(--shadow-card)]">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold uppercase tracking-wider text-forest/65">{st.title}</p>
                      <button type="button" onClick={() => setStep(editStep)} className="text-xs font-semibold text-forest underline underline-offset-4">
                        Edit
                      </button>
                    </div>
                    <ul className="mt-3 divide-y divide-forest/10 text-sm">
                      {chosenOpts.map((o) => {
                        const q = map[o.productId];
                        return (
                          <li key={o.productId} className="flex items-center justify-between py-2.5">
                            <span className="font-medium text-forest">
                              {q}× {o.name}
                            </span>
                            {o.surchargePence > 0 ? (
                              <span className="rounded-chip bg-gold/25 px-2.5 py-0.5 text-xs font-bold tabular-nums text-forest">
                                +{formatPrice(o.surchargePence * q)} Lamb
                              </span>
                            ) : (
                              <span className="text-xs text-charcoal/65">Included</span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}

              {cfgAddons.length > 0 && (
                <div className="rounded-3xl bg-white p-5 shadow-[var(--shadow-card)]">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wider text-forest/65">Optional add-ons</p>
                    <button type="button" onClick={() => setStep(2)} className="text-xs font-semibold text-forest underline underline-offset-4">
                      Edit
                    </button>
                  </div>
                  {cfgAddons.some((ad) => activeAddons[ad.id]) ? (
                    <ul className="mt-3 divide-y divide-forest/10 text-sm">
                      {cfgAddons
                        .filter((ad) => activeAddons[ad.id])
                        .map((ad) => {
                          const map = addonPicks[ad.id] ?? {};
                          const items = ad.options
                            .filter((o) => (map[o.productId] ?? 0) > 0)
                            .map((o) => `${map[o.productId]}× ${o.name}`)
                            .join(", ");
                          return (
                            <li key={ad.id} className="flex items-center justify-between gap-3 py-2.5">
                              <span className="font-medium text-forest">
                                {ad.title} <span className="text-xs font-normal text-charcoal/70">({items})</span>
                              </span>
                              <span className="font-semibold tabular-nums text-forest">+{formatPrice(ad.pricePence)}</span>
                            </li>
                          );
                        })}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-charcoal/65">No optional add-ons selected.</p>
                  )}
                </div>
              )}

              {/* Itemised price breakdown (visible on mobile, tablet & desktop) */}
              <div className="rounded-3xl border border-forest/15 bg-sage/60 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-forest/70">Price breakdown</p>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between text-charcoal/85">
                    <dt>Bundle base price ({bundle.name})</dt>
                    <dd className="font-semibold tabular-nums text-forest">{formatPrice(bundle.pricePence)}</dd>
                  </div>
                  {upgradePence > 0 && (
                    <div className="flex justify-between text-charcoal/85">
                      <dt>Lamb supplement ({upgradeLabel})</dt>
                      <dd className="font-semibold tabular-nums text-forest">+{formatPrice(upgradePence)}</dd>
                    </div>
                  )}
                  {addonPence > 0 && (
                    <div className="flex justify-between text-charcoal/85">
                      <dt>Optional extras</dt>
                      <dd className="font-semibold tabular-nums text-forest">+{formatPrice(addonPence)}</dd>
                    </div>
                  )}
                  {separatelyPence > liveTotalPence && (
                    <div className="flex justify-between text-charcoal/65">
                      <dt>If bought separately</dt>
                      <dd className="tabular-nums line-through">{formatPrice(separatelyPence)}</dd>
                    </div>
                  )}
                  <div className="flex items-baseline justify-between border-t border-forest/15 pt-2.5 text-forest">
                    <dt className="font-bold">Final total</dt>
                    <dd className="text-2xl font-bold tabular-nums">{formatPrice(liveTotalPence)}</dd>
                  </div>
                  {saving > 0 && (
                    <div className="flex justify-between rounded-xl bg-forest px-3 py-2 text-xs font-bold text-gold">
                      <dt>You save</dt>
                      <dd className="tabular-nums">{formatPrice(saving)}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button type="button" onClick={() => setStep(step - 1)} className="text-sm font-semibold text-forest underline underline-offset-4">
                  Previous step
                </button>
                <button type="button" onClick={startAgain} className="text-sm font-semibold text-charcoal/70 underline underline-offset-4">
                  Start bundle again
                </button>
              </div>
            </div>
          )}

          {/* Legacy (frozen) bundle steps */}
          {!isConfigured && step === 1 && bundle && legacyPicker(mains, mainsHave, mainsNeed, "main")}
          {!isConfigured && step === 2 && bundle && legacyPicker(sides, sidesHave, sidesNeed, "side")}

          {!isConfigured && step === 3 && bundle && (
            <div>
              <h2 className="display text-3xl text-forest md:text-4xl">{reviewHeading(bundle.name)}</h2>
              <p className="mt-1.5 text-sm text-charcoal/75">Check everything looks right, then add the bundle to your basket.</p>
              <ul className="mt-6 divide-y divide-forest/10 rounded-3xl bg-white px-5 shadow-[var(--shadow-card)]">
                {legacyChosen.map((p) => (
                  <li key={p.id} className="flex items-center gap-4 py-4">
                    <span className="relative h-16 w-16 flex-none overflow-hidden rounded-xl bg-forest">
                      <Image src={p.image} alt="" fill sizes="64px" className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-forest">{p.name}</span>
                      <span className="text-xs text-charcoal/65">
                        {MAIN_CATEGORIES.includes(p.category) ? "Main" : "Side"} · {p.variants[0]?.label}
                      </span>
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-forest">× {picks[p.id]}</span>
                    <span className="w-16 text-right text-sm tabular-nums text-charcoal/65">{formatPrice(p.pricePence * picks[p.id])}</span>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => setStep(1)} className="mt-4 text-sm font-semibold text-forest underline underline-offset-4">
                Change my selection
              </button>
            </div>
          )}
        </div>

        {/* Sticky live summary ("Your bundle so far") */}
        <aside aria-label="Bundle summary" className="on-dark hidden h-fit rounded-3xl bg-forest p-6 text-cream lg:sticky lg:top-24 lg:block">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow text-gold">Your bundle so far</p>
            <RangeBadge range={range} size="sm" />
          </div>
          <p className="display mt-3 text-3xl">{bundle?.name ?? "Not chosen yet"}</p>
          {bundle?.tagline && <p className="mt-1 text-xs text-cream/70">{bundle.tagline}</p>}

          {bundle && isConfigured && cfg && (
            <>
              <div className="mt-5 space-y-4">
                {cfgSteps.map((st) => (
                  <Meter key={st.id} label={stepLabel(st.title)} have={stepHave(st)} need={st.requiredQty} />
                ))}
              </div>
              {cfg.fixedItems.length > 0 && (
                <div className="mt-5 border-t border-cream/15 pt-4">
                  <p className="text-[0.68rem] font-bold uppercase tracking-wider text-gold/90">Included with your bundle</p>
                  <ul className="mt-2 space-y-1 text-xs text-cream/85">
                    {cfg.fixedItems.map((fx) => (
                      <li key={fx.slug} className="flex justify-between gap-2">
                        <span>
                          {fx.qty}× {fx.name}
                        </span>
                        <span className="text-cream/60">Included</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {bundle && !isConfigured && (
            <div className="mt-6 space-y-5">
              <Meter label="Mains" have={mainsHave} need={mainsNeed} />
              <Meter label="Sides" have={sidesHave} need={sidesNeed} />
            </div>
          )}

          {!isConfigured && legacyChosen.length > 0 && (
            <ul className="mt-6 space-y-1.5 border-t border-cream/15 pt-5 text-sm text-cream/85">
              {legacyChosen.map((p) => (
                <li key={p.id} className="flex justify-between gap-3">
                  <span className="truncate">{p.name}</span>
                  <span className="tabular-nums text-cream/65">× {picks[p.id]}</span>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-5 flex items-start gap-2 text-sm text-cream/80" aria-live="polite">
            <Icon name={complete ? "check" : "info"} className="mt-0.5 h-4 w-4 flex-none text-gold" /> {remaining}
          </p>

          {bundle && (
            <dl className="mt-5 space-y-1.5 border-t border-cream/15 pt-5 text-sm">
              {separatelyPence > liveTotalPence && (
                <div className="flex justify-between text-cream/70">
                  <dt>If bought separately</dt>
                  <dd className="tabular-nums line-through">{formatPrice(separatelyPence)}</dd>
                </div>
              )}
              <div className="flex justify-between text-cream/85">
                <dt>Bundle base price</dt>
                <dd className="tabular-nums">{formatPrice(bundle.pricePence)}</dd>
              </div>
              {isConfigured && upgradePence > 0 && (
                <div className="flex justify-between text-gold">
                  <dt>Lamb supplement ({upgradeLabel})</dt>
                  <dd className="tabular-nums">+{formatPrice(upgradePence)}</dd>
                </div>
              )}
              {isConfigured && addonPence > 0 && (
                <div className="flex justify-between text-gold">
                  <dt>Optional extras</dt>
                  <dd className="tabular-nums">+{formatPrice(addonPence)}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-cream/15 pt-2">
                <dt className="font-semibold">Final total</dt>
                <dd className="text-2xl font-bold tabular-nums">{formatPrice(liveTotalPence)}</dd>
              </div>
              {saving > 0 && (
                <div key={saving} className="pop flex justify-between rounded-xl bg-gold px-3 py-2 font-bold text-forest">
                  <dt>You save</dt>
                  <dd className="tabular-nums">{formatPrice(saving)}</dd>
                </div>
              )}
            </dl>
          )}

          {step < lastStep ? (
            <button type="button" disabled={!canNext} onClick={() => setStep(step + 1)} className={btn("gold", "md", "mt-6 w-full")}>
              Continue to {stepsLabels[step + 1].toLowerCase()} <Icon name="arrow-right" className="h-4 w-4" />
            </button>
          ) : (
            <button type="button" disabled={!complete} onClick={add} className={btn("gold", "md", "mt-6 w-full")}>
              Add bundle to basket · {formatPrice(liveTotalPence)}
            </button>
          )}
          {step > 0 && (
            <button type="button" onClick={startAgain} className="mt-3 w-full text-center text-xs font-semibold text-cream/70 underline underline-offset-4 hover:text-cream">
              Start bundle again
            </button>
          )}
        </aside>
      </div>

      {/* Mobile action bar */}
      <div className="above-bottom-nav on-dark fixed inset-x-0 bottom-0 z-30 border-t border-gold/30 bg-forest p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-cream lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">
              {bundle ? `${bundle.name} · ${formatPrice(liveTotalPence)}` : "Choose a bundle"}
              {isConfigured && upgradePence > 0 && <span className="ml-1.5 text-xs font-normal text-gold">(+{formatPrice(upgradePence)} Lamb)</span>}
              {saving > 0 && <span className="ml-2 text-gold">Save {formatPrice(saving)}</span>}
            </p>
            <p className="truncate text-xs text-cream/75" aria-live="polite">
              {remaining}
            </p>
          </div>
          {step < lastStep ? (
            <button type="button" disabled={!canNext} onClick={() => setStep(step + 1)} className={btn("gold", "md", "flex-none")}>
              Next <Icon name="arrow-right" className="h-4 w-4" />
            </button>
          ) : (
            <button type="button" disabled={!complete} onClick={add} className={btn("gold", "md", "flex-none")}>
              Add to basket
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
