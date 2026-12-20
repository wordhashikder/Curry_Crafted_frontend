import { Icon } from "@/components/ui";
import { FOOD_SAFETY_NOTE, SIDE_HEATING, STANDARD_REHEATING, type Reheating } from "@/lib/reheating";

/** The "Important" note plus Microwave / Pan (and any other method). Methods are alternatives, so they are not numbered. */
export function ReheatingInstructions({ reheating = STANDARD_REHEATING, className, withSides = false }: { reheating?: Reheating; className?: string; withSides?: boolean }) {
  const methods = withSides ? [...reheating.methods, ...SIDE_HEATING] : reheating.methods;
  return (
    <div className={className}>
      <p className="flex items-start gap-2.5 rounded-2xl border border-gold-muted bg-gold/15 px-4 py-3 text-sm leading-relaxed text-forest">
        <Icon name="info" className="mt-0.5 h-4 w-4 flex-none" />
        <span>
          <strong>Important:</strong> {reheating.important}
        </span>
      </p>
      <dl className="mt-3 divide-y divide-forest/10 text-sm leading-relaxed text-charcoal/85">
        {methods.map((m) => (
          <div key={m.label} className="grid gap-x-4 gap-y-0.5 py-3 first:pt-1 sm:grid-cols-[7.5rem_1fr]">
            <dt className="font-semibold text-forest">{m.label}</dt>
            <dd>{m.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** The food-safety note on its own, for products whose steps are not the standard curry layout. */
export function HeatingNote({ className }: { className?: string }) {
  return (
    <p className={`flex items-start gap-2.5 rounded-2xl border border-gold-muted bg-gold/15 px-4 py-3 text-sm leading-relaxed text-forest ${className ?? ""}`}>
      <Icon name="info" className="mt-0.5 h-4 w-4 flex-none" />
      <span>
        <strong>Important:</strong> {FOOD_SAFETY_NOTE}
      </span>
    </p>
  );
}
