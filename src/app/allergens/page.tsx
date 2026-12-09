import type { Metadata } from "next";
import Link from "next/link";
import { Icon, PageHero } from "@/components/ui";
import { getConfig } from "@/lib/config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Allergen & Food Safety",
  description: "General UK 14 major allergens guide, cross-contamination precautions, food safety standards, storage and reheating guidance for Curry Crafted.",
};

const FOURTEEN_ALLERGENS = [
  "Cereals containing gluten (wheat, rye, barley, oats)",
  "Crustaceans (prawns, crabs, lobster, crayfish)",
  "Eggs",
  "Fish",
  "Peanuts",
  "Soybeans (soya)",
  "Milk (including lactose)",
  "Tree nuts (almonds, hazelnuts, walnuts, cashews, pecans, pistachios, macadamia)",
  "Celery (including celeriac)",
  "Mustard",
  "Sesame seeds",
  "Sulphur dioxide and sulphites (>10mg/kg or 10mg/L)",
  "Lupin",
  "Molluscs (mussels, oysters, squid, snails)",
];

const CROSS_CONTAMINATION_STEPS = [
  "Dedicated preparation areas and utensils used wherever possible.",
  "Thorough cleaning and sanitisation of surfaces and equipment between batches.",
  "Staff trained in UK allergen awareness, labelling compliance, and safe food handling.",
  "Separate sealed storage for higher-risk ingredients including nuts, dairy, and gluten.",
  "Clear labelling and colour-coded kitchen utensils to minimise transfer risk.",
];

const FOOD_SAFETY_STANDARDS = [
  { label: "Food Hygiene", value: "Registered UK food business operating to strict Food Standards Agency (FSA) guidelines." },
  { label: "Temperature Control", value: "Blast-chilled rapidly after cooking and stored between 0°C and 5°C (or -18°C for frozen)." },
  { label: "Use-by Dates", value: "Clearly printed on every 500g pack based on shelf-life testing and safety margins." },
  { label: "Staff Training", value: "Kitchen team trained in Level 2 Food Safety & Hygiene and allergen management." },
  { label: "HACCP Systems", value: "Documented Hazard Analysis and Critical Control Points procedures across cooking, chilling, and packing." },
  { label: "Regular Inspections", value: "Routine internal temperature audits and Environmental Health Officer (EHO) inspections." },
];

export default async function AllergensPage() {
  const config = await getConfig();

  return (
    <>
      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Food Information", href: "/food-information" }, { label: "Allergen & Food Safety" }]}
        eyebrow="Food safety & compliance"
        title={
          <>
            Allergen &amp; <em className="text-gold-metal">Food Safety</em>
          </>
        }
        intro="How we handle the 14 major UK allergens, manage cross-contamination risks, maintain kitchen hygiene standards, and help you store and reheat your meals safely."
      >
        <div className="mt-7">
          <Link
            href="/food-information"
            className="inline-flex h-11 items-center gap-2 rounded-btn bg-gold px-5 text-xs font-bold uppercase tracking-[0.14em] text-forest transition-opacity hover:opacity-90"
          >
            View Dish-by-Dish Allergen Matrix <Icon name="arrow-right" className="h-4 w-4" />
          </Link>
        </div>
      </PageHero>

      <div className="container-x max-w-5xl space-y-12 py-12 md:py-16">
        {/* Top alert */}
        <section aria-label="Important allergy notice" className="rounded-3xl border-2 border-gold-muted bg-gold/15 p-6 md:p-7">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-forest">
            <Icon name="alert" className="h-4 w-4" /> Important: Please Read Before Ordering
          </p>
          <p className="mt-2 text-sm leading-relaxed text-forest/90">
            If you have a food allergy or intolerance, please contact us before placing an order. While we take every precaution, our kitchen handles all 14 major UK allergens and cross-contamination may occur.
          </p>
        </section>

        {/* 1. The 14 Major UK Allergens */}
        <section aria-labelledby="fourteen-heading" className="rounded-3xl border border-forest/10 bg-white p-6 shadow-[var(--shadow-card)] md:p-8">
          <h2 id="fourteen-heading" className="display text-3xl text-forest">
            The 14 Major UK Allergens
          </h2>
          <p className="mt-2 text-sm text-charcoal/75">UK food law requires us to declare the presence of any of these 14 allergens used as ingredients:</p>
          <ol className="mt-5 grid gap-3 sm:grid-cols-2">
            {FOURTEEN_ALLERGENS.map((item, idx) => (
              <li key={item} className="flex items-start gap-3 rounded-2xl border border-forest/10 bg-sage/55 px-4 py-3 text-sm text-charcoal/90">
                <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-forest text-xs font-bold text-gold">{idx + 1}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* 2. How We Label Allergens */}
        <section aria-labelledby="labelling-heading" className="rounded-3xl border border-forest/10 bg-white p-6 shadow-[var(--shadow-card)] md:p-8">
          <h2 id="labelling-heading" className="display text-3xl text-forest">
            How We Label Allergens
          </h2>
          <p className="mt-2 text-sm text-charcoal/75">Every Curry Crafted dish carries clear allergen information:</p>
          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-charcoal/85">
            <li>
              <strong className="text-forest">On packaging:</strong> All allergens are highlighted in <strong>BOLD</strong> within the full ingredients list on every 500g pack.
            </li>
            <li>
              <strong className="text-forest">Online before you order:</strong> Every product page and our{" "}
              <Link href="/food-information" className="font-semibold text-forest underline underline-offset-4">
                Food Information portal
              </Link>{" "}
              displays Contains and May Contain declarations.
            </li>
            <li>
              <strong className="text-forest">On request:</strong> Contact our kitchen team at any time for detailed ingredient or supplier declarations.
            </li>
          </ul>
          <div className="mt-5 rounded-2xl bg-forest px-4 py-3 font-mono text-xs text-cream">
            <span className="text-gold">Example pack statement:</span> Contains: <strong>MILK</strong>, <strong>NUTS (cashews)</strong>, <strong>MUSTARD</strong>.
          </div>
        </section>

        {/* 3. Cross-Contamination Risks */}
        <section aria-labelledby="cross-heading" className="rounded-3xl border border-forest/10 bg-white p-6 shadow-[var(--shadow-card)] md:p-8">
          <h2 id="cross-heading" className="display text-3xl text-forest">
            Cross-Contamination Risks
          </h2>
          <p className="mt-2 text-sm text-charcoal/75">Our kitchen handles all 14 major allergens and trace cross-contamination may occur. We take the following precautions:</p>
          <ul className="mt-4 space-y-2.5 text-sm text-charcoal/85">
            {CROSS_CONTAMINATION_STEPS.map((step) => (
              <li key={step} className="flex items-start gap-2.5">
                <Icon name="check" className="mt-0.5 h-4 w-4 flex-none text-forest" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 rounded-2xl border border-danger/30 bg-danger-soft p-4 text-sm leading-relaxed text-charcoal/90">
            <strong className="text-danger">Warning:</strong> Despite these measures, we cannot guarantee a completely allergen-free environment. If you have a severe allergy (e.g., anaphylaxis risk), please consider this carefully before ordering.
          </div>
        </section>

        {/* 4. Before You Order */}
        <section aria-labelledby="before-heading" className="rounded-3xl border border-forest/10 bg-white p-6 shadow-[var(--shadow-card)] md:p-8">
          <h2 id="before-heading" className="display text-3xl text-forest">
            Before You Order
          </h2>
          <p className="mt-2 text-sm text-charcoal/75">If you have a food allergy or intolerance, follow these three steps:</p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-forest/10 bg-sage/60 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-forest/70">Step 1</p>
              <h3 className="mt-1 font-semibold text-forest">Check the Pack &amp; Matrix</h3>
              <p className="mt-1.5 text-sm text-charcoal/80">
                Review our{" "}
                <Link href="/food-information" className="font-semibold text-forest underline underline-offset-4">
                  Allergen Matrix
                </Link>{" "}
                and always check the physical label on arrival.
              </p>
            </div>
            <div className="rounded-2xl border border-forest/10 bg-sage/60 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-forest/70">Step 2</p>
              <h3 className="mt-1 font-semibold text-forest">Contact Us First</h3>
              <p className="mt-1.5 text-sm text-charcoal/80">
                Email <strong className="text-forest">{config.contact.email}</strong> or use our{" "}
                <Link href="/contact" className="font-semibold text-forest underline underline-offset-4">
                  contact page
                </Link>{" "}
                before placing your order.
              </p>
            </div>
            <div className="rounded-2xl border border-forest/10 bg-sage/60 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-forest/70">Step 3</p>
              <h3 className="mt-1 font-semibold text-forest">Ask Questions</h3>
              <p className="mt-1.5 text-sm text-charcoal/80">Our team is always happy to clarify ingredients, preparation methods, and recipe updates.</p>
            </div>
          </div>
        </section>

        {/* 5. Food Safety Standards */}
        <section aria-labelledby="standards-heading" className="rounded-3xl border border-forest/10 bg-white p-6 shadow-[var(--shadow-card)] md:p-8">
          <h2 id="standards-heading" className="display text-3xl text-forest">
            Food Safety Standards
          </h2>
          <p className="mt-2 text-sm text-charcoal/75">Curry Crafted maintains rigorous food hygiene and safety controls across every batch:</p>
          <dl className="mt-5 divide-y divide-forest/10 text-sm">
            {FOOD_SAFETY_STANDARDS.map((item) => (
              <div key={item.label} className="grid gap-1 py-3 sm:grid-cols-[13rem_1fr] sm:gap-4">
                <dt className="font-semibold text-forest">{item.label}</dt>
                <dd className="text-charcoal/85">{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* 6. Storage & Reheating Instructions */}
        <section aria-labelledby="storage-reheat-heading" className="rounded-3xl border border-forest/10 bg-white p-6 shadow-[var(--shadow-card)] md:p-8">
          <h2 id="storage-reheat-heading" className="display text-3xl text-forest">
            Storage &amp; Reheating Instructions
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-forest/10 bg-sage/60 p-5">
              <p className="flex items-center gap-2 font-semibold text-forest">
                <Icon name="drop" className="h-4 w-4" /> Storage
              </p>
              <ul className="mt-3 space-y-2 text-sm text-charcoal/85">
                <li>• Keep refrigerated at 0–5°C immediately after delivery.</li>
                <li>• Do not freeze unless stated on the pack; freeze on day of delivery only.</li>
                <li>• Store away from raw meat and keep sealed until ready to eat.</li>
                <li>• Consume by the printed use-by date (and within 24 hours once opened).</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-forest/10 bg-sage/60 p-5">
              <p className="flex items-center gap-2 font-semibold text-forest">
                <Icon name="flame" className="h-4 w-4" /> Reheating
              </p>
              <ul className="mt-3 space-y-2 text-sm text-charcoal/85">
                <li>• Heat until piping hot throughout (core temperature 75°C+).</li>
                <li>• Stir halfway through heating for even temperature distribution.</li>
                <li>• Never reheat any dish more than once.</li>
                <li>• Follow pack-specific times and let stand for 1 minute before serving.</li>
              </ul>
            </div>
          </div>
          <div className="mt-5 rounded-2xl border border-gold-muted bg-gold/15 p-4 text-sm text-forest">
            <strong>Safety Warning:</strong> Always check food is piping hot throughout (at least 75°C) before serving.
          </div>
        </section>

        {/* 7. Reporting an Issue */}
        <section aria-labelledby="report-heading" className="rounded-3xl border border-forest/10 bg-white p-6 shadow-[var(--shadow-card)] md:p-8">
          <h2 id="report-heading" className="display text-3xl text-forest">
            Reporting an Issue
          </h2>
          <p className="mt-2 text-sm text-charcoal/75">If you experience an allergic reaction or have a food safety concern, please act promptly:</p>
          <div className="mt-4 rounded-2xl border border-danger/35 bg-danger-soft p-4 text-sm text-charcoal/90">
            <strong className="text-danger">Immediate Action Required:</strong> If you are experiencing a severe allergic reaction (anaphylaxis), call <strong>999</strong> immediately.
          </div>
          <div className="mt-4 rounded-2xl border border-forest/10 bg-sage/60 p-5 text-sm text-charcoal/85">
            <p className="font-semibold text-forest">For non-emergency concerns:</p>
            <ul className="mt-2 space-y-1.5">
              <li>• Contact our customer care team as soon as possible via <strong className="text-forest">{config.contact.email}</strong> or our{" "}
                <Link href="/contact" className="font-semibold text-forest underline underline-offset-4">contact page</Link>.</li>
              <li>• Share your order reference and the date of delivery or collection.</li>
              <li>• Describe the issue and keep the product packaging if possible so our kitchen team can investigate.</li>
            </ul>
          </div>
        </section>

        {/* 8. Further Information */}
        <section aria-labelledby="further-heading" className="rounded-3xl border border-forest/10 bg-white p-6 shadow-[var(--shadow-card)] md:p-8">
          <h2 id="further-heading" className="display text-3xl text-forest">
            Further Information
          </h2>
          <p className="mt-2 text-sm text-charcoal/75">For independent UK guidance on food allergies, intolerances, and safety:</p>
          <ul className="mt-4 space-y-2 text-sm font-semibold text-forest">
            <li>
              <a href="https://www.food.gov.uk/safety-hygiene/food-allergy-and-intolerance" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-forest-800">
                Food Standards Agency (FSA) — Food Allergy &amp; Intolerance Guidance
              </a>
            </li>
            <li>
              <a href="https://www.allergyuk.org/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-forest-800">
                Allergy UK — Support &amp; Information
              </a>
            </li>
            <li>
              <a href="https://www.anaphylaxis.org.uk/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-forest-800">
                Anaphylaxis UK — Living with Serious Allergies
              </a>
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}
