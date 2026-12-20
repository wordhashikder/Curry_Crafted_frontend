"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatPrice, visibleRange, type ProductDTO } from "@/lib/types";
import { QuantitySelector } from "./client-ui";
import { AddButton } from "./product-card";
import { useFrozenRange } from "./site-settings";
import { useStore } from "./store";
import { Icon, RangeBadge, btn, cx } from "./ui";

export function Gallery({ images, name, coverAlt, available }: { images: string[]; name: string; coverAlt?: string; available: boolean }) {
  const [active, setActive] = useState(0);
  const labels = ["Full dish", "Close-up"];
  return (
    <div className="lg:sticky lg:top-24">
      <div className="group relative aspect-square overflow-hidden rounded-[2rem] bg-forest">
        {images.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={i === active ? (i === 0 && coverAlt && coverAlt !== name ? coverAlt : `${name}: ${labels[i]?.toLowerCase() ?? `view ${i + 1}`}`) : ""}
            fill
            priority={i === 0}
            sizes="(min-width: 1024px) 46vw, 100vw"
            className={cx("object-cover transition-[opacity,transform] duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04]", i === active ? "opacity-100" : "opacity-0", !available && "grayscale")}
          />
        ))}
        {!available && <span className="absolute left-5 top-5 rounded-chip bg-charcoal px-4 py-2 text-xs font-bold uppercase tracking-wider text-cream">Currently unavailable</span>}
      </div>
      {images.length > 1 && (
        <div className="mt-4 flex gap-3" role="group" aria-label="Product images">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show ${labels[i]?.toLowerCase() ?? `image ${i + 1}`}`}
              aria-pressed={i === active}
              className={cx("relative h-20 w-20 overflow-hidden rounded-2xl bg-forest ring-2 ring-offset-2 ring-offset-cream transition-all", i === active ? "ring-forest" : "opacity-70 ring-transparent hover:opacity-100")}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function DeliveryBlock({ product }: { product: ProductDTO }) {
  const { postcode, requestPostcode } = useStore();
  const frozenOn = useFrozenRange();
  if (product.range === "chilled" || (product.range === "both" && (!frozenOn || !postcode || postcode.chilled))) {
    const state = !postcode ? "unknown" : postcode.chilled ? "yes" : "no";
    return (
      <div className={cx("rounded-2xl border p-5", state === "no" ? "border-danger/25 bg-danger-soft" : "border-forest/10 bg-sage")} aria-live="polite">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 flex-none place-items-center rounded-tile bg-forest text-gold">
            <Icon name={state === "yes" ? "check" : state === "no" ? "close" : "pin"} className="h-4 w-4" />
          </span>
          <div className="text-sm leading-relaxed">
            <p className="font-semibold text-forest">
              {state === "unknown" && "Chilled delivery: selected postcodes only"}
              {state === "yes" && `Chilled delivery available for ${postcode!.postcode}`}
              {state === "no" && `Chilled delivery isn't available for ${postcode!.postcode}`}
            </p>
            <p className="mt-1 text-charcoal/80">
              {state === "unknown" && "We'll confirm your postcode before this dish goes in your basket. You choose the delivery day and time slot at checkout."}
              {state === "yes" && "Delivered by our refrigerated service on the day and time slot you choose at checkout."}
              {state === "no" && (frozenOn ? "This dish can't be delivered to your postcode. Our frozen range is delivered UK-wide and uses the same recipes." : "This dish can't be delivered to your postcode.")}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              <button type="button" onClick={() => requestPostcode()} className="font-semibold text-forest underline underline-offset-4">
                {postcode ? "Change postcode" : "Check your postcode"}
              </button>
              {state === "no" && frozenOn && (
                <Link href="/frozen" className="font-semibold text-forest underline underline-offset-4">
                  Shop frozen instead
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
  const blocked = postcode && !postcode.frozen;
  return (
    <div className={cx("rounded-2xl border p-5", blocked ? "border-danger/25 bg-danger-soft" : "border-forest/10 bg-sage")} aria-live="polite">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 flex-none place-items-center rounded-tile bg-forest text-gold">
          <Icon name={blocked ? "close" : "truck"} className="h-4 w-4" />
        </span>
        <div className="text-sm leading-relaxed">
          <p className="font-semibold text-forest">{blocked ? `Frozen delivery isn't available for ${postcode.postcode}` : postcode ? `Frozen delivery available for ${postcode.postcode}` : "Frozen delivery: UK-wide"}</p>
          <p className="mt-1 text-charcoal/80">
            {blocked
              ? (postcode.frozenNote ?? "This postcode is outside our courier coverage.")
              : `Sent by tracked courier in insulated packaging. No delivery slot needed.${postcode?.frozenSurchargePence ? ` ${postcode.frozenNote ?? ""} A ${formatPrice(postcode.frozenSurchargePence)} surcharge applies to your postcode.` : " A few remote postcodes carry a surcharge, shown before you pay."}`}
          </p>
          <Link href="/delivery" className="mt-3 inline-block font-semibold text-forest underline underline-offset-4">
            Delivery information
          </Link>
        </div>
      </div>
    </div>
  );
}

function CollectionBlock() {
  return (
    <div className="rounded-2xl border border-forest/10 bg-sage p-5">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 flex-none place-items-center rounded-tile bg-forest text-gold">
          <Icon name="bag" className="h-4 w-4" />
        </span>
        <div>
          <p className="font-semibold text-forest">Click &amp; Collect from our kitchen</p>
          <p className="mt-1 text-sm leading-relaxed text-charcoal/80">No postcode needed and no delivery charge. Pay online, then choose a collection day and time slot at checkout.</p>
          <Link href="/collect" className="mt-3 inline-block font-semibold text-forest underline underline-offset-4">
            Back to Click &amp; Collect
          </Link>
        </div>
      </div>
    </div>
  );
}

export function PurchasePanel({ product, collect = false }: { product: ProductDTO; collect?: boolean }) {
  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? "");
  const [qty, setQty] = useState(1);
  const [showSticky, setShowSticky] = useState(false);
  const inlineCtaRef = useRef<HTMLDivElement | null>(null);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const total = (variant?.pricePence ?? 0) * qty;

  // Show the mobile sticky basket bar only after the inline Add to Basket controls scroll above the viewport.
  useEffect(() => {
    const el = inlineCtaRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Let globals.css lift .toast-stack above the sticky bar on both phones and tablets while visible.
  useEffect(() => {
    if (!showSticky) return;
    document.body.setAttribute("data-product-sticky-bar", "");
    return () => document.body.removeAttribute("data-product-sticky-bar");
  }, [showSticky]);

  return (
    <div>
      <p className="flex items-baseline gap-3">
        <span className="text-3xl font-bold tabular-nums text-forest">{formatPrice(variant?.pricePence ?? 0)}</span>
        {variant?.label && <span className="text-sm text-charcoal/65">{variant.label}</span>}
      </p>

      {product.variants.length > 1 && (
        <fieldset className="mt-6">
          <legend className="text-sm font-semibold text-forest">Choose a size</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {product.variants.map((v) => {
              const active = v.id === variantId;
              return (
                <label
                  key={v.id}
                  className={cx(
                    "flex cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 transition-all duration-300 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold",
                    active ? "border-forest bg-forest text-cream" : "border-forest/15 bg-white text-forest hover:border-forest/50",
                  )}
                >
                  <input type="radio" name="variant" value={v.id} checked={active} onChange={() => setVariantId(v.id)} className="sr-only" />
                  <span className="flex items-center gap-2.5 text-sm font-semibold">
                    <span className={cx("grid h-5 w-5 place-items-center rounded-full border", active ? "border-gold bg-gold text-forest" : "border-forest/30")}>{active && <Icon name="check" className="h-3 w-3" />}</span>
                    {v.label}
                  </span>
                  <span className="text-sm font-bold tabular-nums">{formatPrice(v.pricePence)}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <div ref={inlineCtaRef} className="mt-6 flex flex-wrap items-center gap-4">
        <QuantitySelector value={qty} onChange={setQty} max={product.maxPerOrder} disabled={!product.available} />
        <AddButton product={product} variantId={variantId} qty={qty} size="lg" label={`Add to Basket · ${formatPrice(total)}`} openDrawer={false} className="flex-1" collect={collect} />
      </div>
      <p className="mt-3 text-xs text-charcoal/60">Maximum {product.maxPerOrder} per order.</p>

      <div className="mt-6">{collect ? <CollectionBlock /> : <DeliveryBlock product={product} />}</div>

      {/* Sticky add-to-basket on mobile & tablet: shown only after the inline controls scroll out of view */}
      {showSticky && (
        <section
          aria-label="Quick purchase bar"
          className="above-bottom-nav fixed inset-x-0 bottom-0 z-30 border-t border-forest/15 bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgba(15,36,24,0.25)] backdrop-blur lg:hidden"
        >
          <div className="mx-auto flex max-w-3xl items-center gap-2.5 sm:gap-3">
            <div className="hidden min-w-0 flex-1 sm:block">
              <p className="truncate text-sm font-semibold text-forest">{product.name}</p>
              <p className="text-xs text-charcoal/65">{variant?.label ? `${qty} × ${variant.label}` : `Qty: ${qty}`}</p>
            </div>
            <QuantitySelector size="sm" value={qty} onChange={setQty} max={product.maxPerOrder} disabled={!product.available} label={`Quantity of ${product.name}`} />
            <AddButton
              product={product}
              variantId={variantId}
              qty={qty}
              size="md"
              label={`Add · ${formatPrice(total)}`}
              openDrawer={false}
              className="min-w-0 flex-1 sm:flex-none"
              collect={collect}
            />
          </div>
        </section>
      )}
    </div>
  );
}

export function BoughtTogether({ product, companions, collect = false }: { product: ProductDTO; companions: ProductDTO[]; collect?: boolean }) {
  const { addProducts, postcode, lines, hydrated } = useStore();
  const frozenOn = useFrozenRange();
  const all = [product, ...companions];
  const [selected, setSelected] = useState<number[]>(all.filter((p) => p.available).map((p) => p.id));
  const [bundleAdded, setBundleAdded] = useState(false);

  useEffect(() => {
    if (!bundleAdded) return;
    const t = window.setTimeout(() => setBundleAdded(false), 1600);
    return () => window.clearTimeout(t);
  }, [bundleAdded]);

  const inBasketQty = (productId: number) =>
    hydrated
      ? lines.reduce((sum, l) => (l.type === "product" && l.productId === productId ? sum + l.qty : sum), 0)
      : 0;

  const chosen = all.filter((p) => selected.includes(p.id) && p.available);
  const total = chosen.reduce((s, p) => s + p.pricePence, 0);
  const undeliverable =
    !collect &&
    postcode &&
    (product.range === "both" ? !postcode.chilled && (!frozenOn || !postcode.frozen) : product.range === "chilled" ? !postcode.chilled : !postcode.frozen);

  return (
    <div className="rounded-[2rem] bg-white p-6 shadow-[var(--shadow-card)] md:p-9">
      <div className="grid gap-8 lg:grid-cols-[1fr_18rem] lg:items-center">
        <ul className="grid gap-4 sm:grid-cols-3">
          {all.map((p, i) => {
            const on = selected.includes(p.id) && p.available;
            const qtyInCart = inBasketQty(p.id);
            const href = `/products/${p.slug}${collect ? "?collect=1" : ""}`;
            const checkboxId = `fbt-check-${p.id}`;
            return (
              <li key={p.id} className="relative">
                {i > 0 && (
                  <span className="absolute -left-4 top-16 z-10 hidden h-8 w-8 -translate-x-1/2 place-items-center rounded-full bg-gold text-forest sm:grid" aria-hidden="true">
                    <Icon name="plus" className="h-4 w-4" />
                  </span>
                )}
                <div
                  className={cx(
                    "flex h-full gap-4 rounded-2xl border p-3 transition-all duration-300 sm:flex-col",
                    on ? "border-forest/30 bg-sage" : "border-forest/10 bg-white opacity-80",
                    !p.available && "opacity-60",
                  )}
                >
                  {i === 0 ? (
                    <span className="relative block h-24 w-24 flex-none overflow-hidden rounded-xl bg-forest sm:aspect-[4/3] sm:h-auto sm:w-full">
                      <Image src={p.image} alt="" fill sizes="(min-width: 640px) 220px, 96px" className={cx("object-cover", !p.available && "grayscale")} />
                    </span>
                  ) : (
                    <Link href={href} className="group/img relative block h-24 w-24 flex-none overflow-hidden rounded-xl bg-forest sm:aspect-[4/3] sm:h-auto sm:w-full">
                      <Image src={p.image} alt={p.name} fill sizes="(min-width: 640px) 220px, 96px" className={cx("object-cover transition-transform duration-500 group-hover/img:scale-105", !p.available && "grayscale")} />
                    </Link>
                  )}

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start gap-2.5">
                      <input
                        id={checkboxId}
                        type="checkbox"
                        checked={on}
                        disabled={!p.available}
                        onChange={() => setSelected((s) => (s.includes(p.id) ? s.filter((x) => x !== p.id) : [...s, p.id]))}
                        aria-label={`Include ${p.name} in selection`}
                        className="mt-0.5 h-5 w-5 flex-none cursor-pointer accent-[#0F2418] disabled:cursor-not-allowed"
                      />
                      <div className="min-w-0 flex-1 text-sm font-semibold leading-snug text-forest">
                        {i === 0 ? (
                          <label htmlFor={checkboxId} className="block cursor-pointer">
                            <span className="block text-[0.65rem] font-bold uppercase tracking-wider text-charcoal/55">This dish</span>
                            {p.name}
                          </label>
                        ) : (
                          <Link href={href} className="block underline-offset-4 hover:underline">
                            {p.name}
                          </Link>
                        )}
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 pl-7 text-sm">
                      <span className="font-bold tabular-nums text-forest">{formatPrice(p.pricePence)}</span>
                      {qtyInCart > 0 && (
                        <span className="inline-flex items-center rounded-chip bg-forest/10 px-2 py-0.5 text-[0.68rem] font-semibold text-forest">
                          In basket ({qtyInCart})
                        </span>
                      )}
                      {!p.available && <span className="text-xs text-charcoal/60">Unavailable</span>}
                    </div>

                    {i > 0 && p.available && (
                      <div className="mt-auto pt-3 pl-7">
                        <AddButton
                          product={p}
                          size="sm"
                          label="Add"
                          openDrawer={false}
                          className="min-w-0 px-3 py-1.5 text-xs"
                          collect={collect}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="rounded-2xl bg-forest p-6 text-cream">
          <RangeBadge range={visibleRange(product.range, frozenOn)} size="sm" />
          <p className="mt-4 text-sm text-cream/75">
            Total for {chosen.length} item{chosen.length === 1 ? "" : "s"}
          </p>
          <p className="mt-1 text-3xl font-bold tabular-nums" aria-live="polite">
            {formatPrice(total)}
          </p>
          <button
            type="button"
            disabled={chosen.length === 0 || Boolean(undeliverable)}
            onClick={() => {
              const result = addProducts(chosen, { fulfilment: collect ? "collection" : "delivery", openDrawer: false });
              if (result === "added") setBundleAdded(true);
            }}
            className={btn("gold", "md", "mt-5 w-full")}
          >
            {undeliverable ? (
              `Not available in ${postcode.outward}`
            ) : bundleAdded ? (
              <>
                <span className="pop inline-flex">
                  <Icon name="check" className="h-4 w-4" />
                </span>
                Added to basket
              </>
            ) : (
              "Add selected to basket"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
