import Image from "next/image";
import type { ReactNode } from "react";
import { Eyebrow, Icon } from "./ui";

export function safeNext(next: string | undefined, fallback = "/account"): string {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : fallback;
}

export function AuthShell({ eyebrow, title, intro, children, footer }: { eyebrow: string; title: ReactNode; intro: string; children: ReactNode; footer: ReactNode }) {
  return (
    <section className="grid min-h-[calc(100dvh-7.5rem)] grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-none">
      <div className="on-dark relative hidden overflow-hidden bg-[#0c2a14] text-cream lg:block">
        <Image src="/images/auth-customer.webp" alt="" fill sizes="50vw" quality={85} className="object-cover object-[left_bottom]" priority />
        {/* Darkens the top of the photo so the headline reads clearly; the dish below stays untouched. */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#07140c]/90 via-[#07140c]/45 via-40% to-transparent to-65%" />
        <div className="relative flex h-full flex-col justify-start p-14">
          <p className="display max-w-md text-5xl leading-tight">
            A little more love in <em className="text-gold-metal">every order.</em>
          </p>
          <ul className="mt-8 space-y-3 text-sm text-cream/90">
            {["Earn reward points on every order", "Save addresses and reorder favourites in a tap", "Share your referral link with friends"].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-gold text-forest"><Icon name="check" className="h-3.5 w-3.5" /></span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
      {/* Phones and tablets: the same artwork as a banner, with the form rising over its lower edge. */}
      <div className="on-dark relative h-[min(21rem,56svh)] overflow-hidden bg-[#0c2a14] text-cream sm:h-[24rem] lg:hidden">
        <Image src="/images/auth-customer.webp" alt="" fill sizes="100vw" quality={80} className="object-cover object-[left_bottom]" priority />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07140c]/90 via-[#07140c]/40 via-45% to-transparent to-70%" />
        <p className="display relative max-w-[16rem] px-6 pt-8 text-[1.7rem] leading-tight sm:max-w-sm sm:px-10 sm:text-4xl">
          A little more love in <em className="text-gold-metal">every order.</em>
        </p>
      </div>
      <div className="relative z-10 -mt-7 flex items-start justify-center rounded-t-[1.75rem] bg-cream px-5 pb-12 pt-9 shadow-[0_-18px_40px_-22px_rgba(7,20,12,0.6)] md:px-10 lg:mt-0 lg:items-center lg:rounded-none lg:py-12 lg:shadow-none">
        <div className="w-full max-w-lg">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="display mt-4 text-[clamp(2.2rem,5vw,3.4rem)] text-forest">{title}</h1>
          <p className="mt-3 text-base leading-relaxed text-charcoal/75">{intro}</p>
          <div className="mt-8 rounded-3xl bg-white p-6 shadow-[var(--shadow-card)] md:p-8">{children}</div>
          <div className="mt-6 text-sm text-charcoal/80">{footer}</div>
        </div>
      </div>
    </section>
  );
}
