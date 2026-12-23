"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { formatPrice, groupByMenuCategory, type ProductDTO } from "@/lib/types";
import { QuantitySelector } from "./client-ui";
import { useStore } from "./store";
import { DietaryTags, Icon, Notice, btn, cx } from "./ui";

/** The chilled delivery rules shown beside the running total. The server still prices and enforces them. */
export type PlannerDelivery = { minOrderPence: number; chargePence: number; freeOverPence: number | null };

type Load = { status: "loading" } | { status: "error" } | { status: "ready"; products: ProductDTO[] };

/** Existing catalogue endpoint: the same products, prices and availability as the Menu page, so nothing is duplicated. */
async function loadChilledMenu(): Promise<Load> {
  try {
    const res = await fetch("/api/catalog/products", { cache: "no-store" });
    if (!res.ok) throw new Error("catalogue");
    const data = (await res.json()) as { products: ProductDTO[] };
    return { status: "ready", products: data.products.filter((p) => p.available && (p.range === "chilled" || p.range === "both")) };
  } catch {
    return { status: "error" };
  }
}

const unitPrice = (p: ProductDTO) => p.variants[0]?.pricePence ?? p.pricePence;

/** What the customer still needs for delivery, using the live rules (minimum order, delivery charge, free-delivery threshold). */
function deliveryHint(delivery: PlannerDelivery | undefined, combinedPence: number): { tone: "warn" | "ok" | "info"; text: string } | null {
  if (!delivery) return null;
  if (combinedPence < delivery.minOrderPence) return { tone: "warn", text: `Add ${formatPrice(delivery.minOrderPence - combinedPence)} more to reach the ${formatPrice(delivery.minOrderPence)} minimum order.` };
  if (delivery.freeOverPence !== null && combinedPence >= delivery.freeOverPence) return { tone: "ok", text: "Free delivery unlocked." };
  if (delivery.freeOverPence !== null) return { tone: "info", text: `${formatPrice(delivery.chargePence)} delivery. Add ${formatPrice(delivery.freeOverPence - combinedPence)} more for free delivery.` };
  return { tone: "info", text: `${formatPrice(delivery.chargePence)} delivery.` };
}

/**
 * Step 3 and 4 of Advance Ordering: pick dishes for the chosen delivery slot, add them to the real basket, then continue to checkout.
 * It reuses the existing catalogue, basket store (postcode check, limits, repricing) and checkout; there is no separate order system.
 */
export function SlotMealPlanner({ slotLabel, delivery, onChangeSlot }: { slotLabel: string; delivery?: PlannerDelivery; onChangeSlot: () => void }) {
  const { addProducts, quote, quoteLoading, quoteError, fulfilment, setDrawerOpen, lines } = useStore();
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [qty, setQty] = useState<Record<number, number>>({});
  const [category, setCategory] = useState("all");
  const [added, setAdded] = useState(false);
  const [review, setReview] = useState(false);

  const reload = useCallback(() => {
    setLoad({ status: "loading" });
    void loadChilledMenu().then(setLoad);
  }, []);
  useEffect(() => {
    let cancelled = false;
    void loadChilledMenu().then((next) => {
      if (!cancelled) setLoad(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const products = load.status === "ready" ? load.products : [];
  const sections = useMemo(() => groupByMenuCategory(products), [products]);
  const visible = category === "all" ? sections : sections.filter((s) => s.id === category);
  const selected = products.filter((p) => (qty[p.id] ?? 0) > 0);
  const mealCount = selected.reduce((n, p) => n + (qty[p.id] ?? 0), 0);
  const subtotal = selected.reduce((n, p) => n + unitPrice(p) * (qty[p.id] ?? 0), 0);
  const inBasket = fulfilment === "delivery" ? (quote?.chilled?.subtotalPence ?? 0) : 0;
  const hint = deliveryHint(delivery, inBasket + subtotal);

  const setQuantity = (p: ProductDTO, next: number) => setQty((prev) => ({ ...prev, [p.id]: Math.max(0, Math.min(next, p.maxPerOrder)) }));

  const addToBasket = () => {
    if (selected.length === 0) return;
    // One postcode check for the whole selection, then every dish goes into the real basket and is repriced by the server.
    addProducts(selected, {
      quantities: Object.fromEntries(selected.map((p) => [p.id, qty[p.id] ?? 1])),
      fulfilment: "delivery",
      onAdded: () => {
        setQty({});
        setReview(false);
        setAdded(true);
      },
    });
  };

  const chilledSummary = quote?.lines.filter((l) => l.range === "chilled") ?? [];

  return (
    <section id="slot-meals" aria-labelledby="slot-meals-title" className="scroll-mt-24 border-t border-forest/10 bg-sage p-6 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id="slot-meals-title" className="display text-2xl text-forest md:text-3xl">
            Choose your meals
          </h3>
          <p className="mt-1 flex items-center gap-2 text-sm text-charcoal/75">
            <Icon name="clock" className="h-4 w-4 flex-none text-forest" /> Delivering {slotLabel}
          </p>
        </div>
        <button type="button" onClick={onChangeSlot} className="text-sm font-semibold text-forest underline underline-offset-4">
          Change day or time
        </button>
      </div>

      {added ? (
        <div className="mt-6 rounded-2xl bg-white p-5 shadow-[var(--shadow-card)] md:p-6" role="status">
          <p className="flex items-center gap-2 font-semibold text-forest">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-forest text-gold">
              <Icon name="check" className="h-4 w-4" />
            </span>
            Added to your basket
          </p>
          {quote && chilledSummary.length > 0 ? (
            <ul className="mt-4 divide-y divide-forest/10 text-sm">
              {chilledSummary.map((l) => (
                <li key={l.key} className="flex justify-between gap-4 py-2">
                  <span className="text-charcoal/85">
                    {l.qty} × {l.name}
                  </span>
                  <span className="tabular-nums text-forest">{formatPrice(l.lineTotalPence)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="skeleton mt-4 h-24" />
          )}
          {quote && (
            <dl className="mt-3 space-y-1.5 border-t border-forest/10 pt-3 text-sm">
              <div className="flex justify-between text-charcoal/80">
                <dt>Delivery slot</dt>
                <dd className="text-right font-medium text-forest">{slotLabel}</dd>
              </div>
              <div className="flex justify-between text-charcoal/80">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(quote.subtotalPence)}</dd>
              </div>
              <div className="flex justify-between text-charcoal/80">
                <dt>Delivery</dt>
                <dd className="tabular-nums">{quote.deliveryPence === 0 ? "Free" : formatPrice(quote.deliveryPence)}</dd>
              </div>
              {quote.discountPence + quote.rewardDiscountPence > 0 && (
                <div className="flex justify-between text-forest">
                  <dt>Discounts</dt>
                  <dd className="tabular-nums">-{formatPrice(quote.discountPence + quote.rewardDiscountPence)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-forest/10 pt-2 text-base font-bold text-forest">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatPrice(quote.totalPence)}</dd>
              </div>
            </dl>
          )}
          {quoteError && <p className="mt-3 text-xs font-medium text-danger">{quoteError}</p>}
          {quote && !quote.canCheckout && quote.blockers[0] && (
            <p role="alert" className="mt-3 flex items-start gap-2 text-sm font-medium text-danger">
              <Icon name="alert" className="mt-0.5 h-4 w-4 flex-none" />
              {quote.blockers[0]}
            </p>
          )}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {quote?.canCheckout && !quoteLoading ? (
              <Link href="/checkout" className={btn("primary", "lg", "w-full")}>
                <Icon name="lock" className="h-4 w-4" /> Continue to checkout
              </Link>
            ) : (
              <button type="button" disabled className={btn("primary", "lg", "w-full")}>
                {quoteLoading ? <span className="spinner" /> : <Icon name="lock" className="h-4 w-4" />} Continue to checkout
              </button>
            )}
            <button type="button" onClick={() => setAdded(false)} className={btn("outline", "lg", "w-full")}>
              Add more meals
            </button>
          </div>
          <button type="button" onClick={() => setDrawerOpen(true)} className="mt-3 w-full text-center text-sm font-semibold text-forest underline underline-offset-4">
            View basket
          </button>
        </div>
      ) : (
        <>
          {load.status === "loading" && (
            <div className="mt-6 space-y-3" aria-busy="true" aria-label="Loading menu">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="skeleton h-20" />
              ))}
            </div>
          )}
          {load.status === "error" && (
            <Notice tone="error" title="We couldn't load the menu" className="mt-6">
              Please check your connection and try again.
              <button type="button" onClick={reload} className={btn("outline", "sm", "mt-3 flex")}>
                <Icon name="refresh" className="h-4 w-4" /> Try again
              </button>
            </Notice>
          )}
          {load.status === "ready" && products.length === 0 && <Notice className="mt-6">No chilled meals are available to order right now. Please check back soon.</Notice>}
          {load.status === "ready" && products.length > 0 && (
            <>
              {lines.length > 0 && inBasket > 0 && (
                <p className="mt-4 text-xs font-medium text-charcoal/70">You already have {formatPrice(inBasket)} of chilled meals in your basket. New dishes are added to it.</p>
              )}
              <div className="no-scrollbar -mx-1 mt-5 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Menu categories">
                {[{ id: "all", label: "All" }, ...sections.map((s) => ({ id: s.id, label: s.label }))].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={category === c.id}
                    onClick={() => setCategory(c.id)}
                    className={cx(
                      "flex-none rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                      category === c.id ? "border-forest bg-forest text-cream" : "border-forest/20 bg-white text-forest hover:border-forest/50",
                    )}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="mt-2">
                {visible.map((section) => (
                  <div key={section.id} className="mt-5">
                    <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-forest/70">{section.label}</h4>
                    <ul className="mt-2 divide-y divide-forest/10 rounded-2xl bg-white px-4 shadow-[var(--shadow-card)]">
                      {section.items.map((p) => {
                        const n = qty[p.id] ?? 0;
                        return (
                          <li key={p.id} className="flex items-center gap-3 py-3">
                            <span className="relative h-16 w-16 flex-none overflow-hidden rounded-xl bg-forest">
                              {p.image && <Image src={p.image} alt="" fill sizes="64px" className="object-cover" />}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold leading-snug text-forest">{p.name}</p>
                              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-charcoal/65">
                                <span className="font-semibold tabular-nums text-forest">{formatPrice(unitPrice(p))}</span>
                                {p.packSize && <span>{p.packSize}</span>}
                                <DietaryTags dietary={p.dietary.slice(0, 2)} />
                              </p>
                            </div>
                            {n === 0 ? (
                              <button type="button" onClick={() => setQuantity(p, 1)} aria-label={`Add ${p.name}`} className={btn("outline", "sm", "flex-none")}>
                                <Icon name="plus" className="h-4 w-4" /> Add
                              </button>
                            ) : (
                              <QuantitySelector value={n} min={0} max={p.maxPerOrder} size="sm" label={p.name} onChange={(next) => setQuantity(p, next)} />
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-10 mt-6 lg:bottom-4">
                <div className="on-dark rounded-2xl bg-forest p-4 text-cream shadow-[var(--shadow-lift)] ring-1 ring-gold/30">
                  {review && selected.length > 0 && (
                    <ul className="mb-3 max-h-44 space-y-1.5 divide-y divide-cream/10 overflow-y-auto border-b border-cream/15 pb-3 text-sm">
                      {selected.map((p) => (
                        <li key={p.id} className="flex justify-between gap-3 pt-1.5 first:pt-0">
                          <span>
                            {qty[p.id]} × {p.name}
                          </span>
                          <span className="tabular-nums">{formatPrice(unitPrice(p) * (qty[p.id] ?? 0))}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-base font-bold tabular-nums">
                        {mealCount === 0 ? "No meals chosen yet" : `${mealCount} meal${mealCount === 1 ? "" : "s"} · ${formatPrice(subtotal)}`}
                      </p>
                      {hint && mealCount + inBasket > 0 && (
                        <p className={cx("mt-0.5 text-xs font-medium", hint.tone === "warn" ? "text-gold" : "text-cream/80")}>{hint.text}</p>
                      )}
                      {mealCount === 0 && <p className="mt-0.5 text-xs text-cream/70">Tap Add on any dish to start.</p>}
                      {mealCount > 0 && (
                        <button type="button" onClick={() => setReview((r) => !r)} aria-expanded={review} className="mt-1 text-xs font-semibold text-gold underline underline-offset-4">
                          {review ? "Hide selection" : "View selection"}
                        </button>
                      )}
                    </div>
                    <button type="button" onClick={addToBasket} disabled={mealCount === 0} className={btn("gold", "md", "w-full flex-none sm:w-auto")}>
                      <Icon name="bag" className="h-4 w-4" /> Add {mealCount > 0 ? `${mealCount} meal${mealCount === 1 ? "" : "s"}` : "meals"} to basket
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
