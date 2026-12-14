"use client";

import { useRef, useState, type CSSProperties } from "react";
import { Reveal } from "@/components/client-ui";
import Link from "next/link";
import { Eyebrow, Icon, btn, cx } from "@/components/ui";
import { type ReviewFeed, reviewInitials, reviewWhen } from "@/lib/reviews";

type TableReview = {
  id: string;
  name: string;
  initials: string;
  /** Avatar colour behind the initials. */
  avatar: string;
  rating: number;
  when: string;
  title: string;
  body: string;
};

const AVATARS = ["bg-forest", "bg-gold-deep", "bg-[#8a3b2a]", "bg-[#3f5d4a]"];

/** The CTA the client asked for, shown with or without reviews. */
const CTA_TEXT = "Loved your meal? Please leave us a review to let us know your thoughts!";

function Stars({ rating }: { rating: number }) {
  return (
    <p className="flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[0, 1, 2, 3, 4].map((n) => (
        <Icon key={n} name="star" className={cx("h-4 w-4", n < rating ? "fill-[#f6cf4f] text-[#d9a92e]" : "text-gold-muted/50")} />
      ))}
    </p>
  );
}

function ReviewCard({ r }: { r: TableReview }) {
  return (
    <>
      <div className="flex items-start gap-3">
        <span className={cx("display grid h-11 w-11 flex-none place-items-center rounded-full text-lg text-cream", r.avatar)} aria-hidden="true">
          {r.initials}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <p className="text-base font-semibold leading-tight text-charcoal">{r.name}</p>
            <p className="flex flex-none items-center gap-2 pt-0.5 text-xs text-charcoal/60">
              <span className="h-1 w-1 rounded-full bg-charcoal/30" aria-hidden="true" />
              {r.when}
            </p>
          </div>
          <div className="mt-1">
            <Stars rating={r.rating} />
          </div>
        </div>
      </div>
      <blockquote className="mt-6">
        <p className="display text-[1.05rem] font-bold leading-[1.45] text-forest md:text-[1.1rem]">&ldquo;{r.title}&rdquo;</p>
        <p className="mt-2.5 text-[0.95rem] leading-[1.65] text-charcoal/75">{r.body}</p>
      </blockquote>
    </>
  );
}

/**
 * Home page "What Our Customers Say" reviews. Three cards side by side on desktop, two on tablets and one on phones.
 * The arrows (and a swipe on touch screens) move one review at a time and wrap around. Each slot stacks every review
 * in the same grid cell and shows one, so cards keep the height of the longest review and the page never jumps.
 */
export function CustomerReviews({ feed }: { feed: ReviewFeed }) {
  const items: TableReview[] = feed.reviews.map((r, i) => ({
    id: `${i}-${r.createdAt ?? ""}`,
    name: r.name,
    initials: reviewInitials(r.name),
    avatar: AVATARS[i % AVATARS.length] ?? "bg-forest",
    rating: r.rating,
    when: reviewWhen(r.createdAt),
    title: r.headline,
    body: r.reflections,
  }));
  const [start, setStart] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const touchX = useRef<number | null>(null);
  const count = items.length;
  const canMove = count > 1;

  const go = (step: 1 | -1) => {
    if (!canMove) return;
    setDir(step);
    setStart((s) => (s + step + count) % count);
  };

  // Slot 0 is always shown, slot 1 from md, slot 2 from lg.
  const slots = [0, 1, 2].slice(0, Math.min(3, count));
  const slotClass = ["grid", "hidden md:grid", "hidden lg:grid"];

  const arrow = (step: 1 | -1, className: string) => (
    <button
      type="button"
      onClick={() => go(step)}
      disabled={!canMove}
      aria-label={step === -1 ? "Previous review" : "Next review"}
      className={cx(
        "h-10 w-10 place-items-center rounded-full bg-white text-forest shadow-[0_2px_10px_-2px_rgba(15,36,24,0.25)] ring-1 ring-forest/5 transition-[scale,box-shadow] duration-300 hover:scale-105 hover:shadow-[0_6px_18px_-4px_rgba(15,36,24,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep active:scale-95 disabled:opacity-40",
        className,
      )}
    >
      <Icon name={step === -1 ? "chevron-left" : "chevron-right"} className="h-5 w-5 stroke-[2.4]" />
    </button>
  );

  // The admin's "homepage reviews" switch is OFF (or the backend can't be reached): show nothing at all.
  if (!feed.enabled) return null;

  const cta = (
    <div className="mx-auto mt-10 max-w-xl text-center md:mt-12">
      <p className="text-base font-medium leading-relaxed text-forest md:text-lg">{CTA_TEXT}</p>
      <Link href="/account/orders" className={btn("primary", "md", "mt-5")}>
        Leave a review
      </Link>
    </div>
  );

  return (
    <section className="overflow-x-clip py-20 md:py-28" aria-labelledby="table-reviews-heading">
      <div className="container-x">
        <Reveal className="mx-auto max-w-3xl text-center">
          <Eyebrow className="justify-center">Customer reviews</Eyebrow>
          <h2 id="table-reviews-heading" className="display mt-4 text-[clamp(2.1rem,4.6vw,3.75rem)] font-bold text-forest">
            What Our Customers Say
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-charcoal/75 md:text-base">Every review is checked by our team before it’s published — so nothing here is invented.</p>
          {feed.summary.count > 0 && feed.summary.average > 0 && (
            <p className="mt-4 flex items-center justify-center gap-2 text-sm text-charcoal/75">
              <Stars rating={Math.round(feed.summary.average)} />
              <span>
                {feed.summary.average.toFixed(1)} out of 5 · {feed.summary.count} {feed.summary.count === 1 ? "review" : "reviews"}
              </span>
            </p>
          )}
        </Reveal>

        {count === 0 && (
          <Reveal delay={120} className="mx-auto mt-10 max-w-2xl rounded-[1.25rem] bg-white p-8 text-center shadow-[var(--shadow-card)] md:mt-12 md:p-10">
            <p className="flex justify-center gap-1" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((n) => (
                <Icon key={n} name="star" className="h-6 w-6 text-gold-muted/60" />
              ))}
            </p>
            <p className="display mt-4 text-xl font-bold text-forest md:text-2xl">Be one of our first reviewers</p>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-charcoal/70">Order your favourites, then tell us what you thought. Your rating and words will help other customers choose.</p>
          </Reveal>
        )}

        {count > 0 && (

        <Reveal delay={120} className="mt-10 md:mt-12">
          <div role="region" aria-roledescription="carousel" aria-label="Customer reviews" className="relative lg:px-14 min-[1400px]:px-0">
            <p className="sr-only" aria-live="polite">{`Showing review ${start + 1} of ${count}`}</p>
            <div
              className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5"
              onTouchStart={(e) => {
                touchX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                const from = touchX.current;
                touchX.current = null;
                const to = e.changedTouches[0]?.clientX;
                if (from == null || to == null || Math.abs(to - from) < 40) return;
                go(to < from ? 1 : -1);
              }}
            >
              {slots.map((slot) => {
                const active = (start + slot) % count;
                return (
                  <div key={slot} className={slotClass[slot]}>
                    {items.map((r, i) => {
                      const shown = i === active;
                      return (
                        <article
                          key={r.id}
                          aria-hidden={!shown}
                          inert={!shown}
                          style={{ "--dir": dir } as CSSProperties}
                          className={cx(
                            "col-start-1 row-start-1 flex flex-col rounded-[1.25rem] bg-white p-7 shadow-[var(--shadow-card)] transition-[opacity,translate] duration-500 ease-[var(--ease-expo)] motion-reduce:transition-none md:p-8",
                            shown ? "visible opacity-100" : "invisible translate-x-[calc(var(--dir)*1.5rem)] opacity-0",
                          )}
                        >
                          <ReviewCard r={r} />
                        </article>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Desktop: arrows either side of the cards, as in the design. */}
            {arrow(-1, "absolute left-0 top-1/2 hidden -translate-y-1/2 lg:grid min-[1400px]:-left-14")}
            {arrow(1, "absolute right-0 top-1/2 hidden -translate-y-1/2 lg:grid min-[1400px]:-right-14")}

            {/* Phones and tablets: arrows centred under the cards so they never cover text. */}
            <div className="mt-7 flex justify-center gap-3 lg:hidden">
              {arrow(-1, "grid")}
              {arrow(1, "grid")}
            </div>
          </div>
        </Reveal>
        )}

        {cta}
      </div>
    </section>
  );
}
