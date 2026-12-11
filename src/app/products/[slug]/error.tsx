"use client";

import Link from "next/link";
import { Icon, btn } from "@/components/ui";

export default function ProductError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="container-x py-20">
      <div className="mx-auto max-w-lg rounded-3xl border border-forest/15 bg-white p-8 text-center shadow-[var(--shadow-card)] sm:p-10">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sage text-forest">
          <Icon name="alert" className="h-7 w-7" />
        </div>
        <p className="eyebrow mt-5 text-forest/65">Dish unavailable</p>
        <h1 className="display mt-2 text-3xl text-forest">We couldn&apos;t load this dish right now</h1>
        <p className="mt-3 text-sm leading-relaxed text-charcoal/75">
          There was a problem loading the product details. Please try again or return to the menu.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className={btn("primary", "md")}>
            Try again
          </button>
          <Link href="/shop" className={btn("outline", "md")}>
            Back to menu
          </Link>
        </div>
      </div>
    </section>
  );
}
