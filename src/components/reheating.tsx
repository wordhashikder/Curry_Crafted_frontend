import { Icon } from "@/components/ui";
import { STANDARD_REHEATING, type Reheating } from "@/lib/reheating";

/** The "Important" note plus Microwave / Oven / Hob. Methods are alternatives, so they are not numbered. */
export function ReheatingInstructions({ reheating = STANDARD_REHEATING, className }: { reheating?: Reheating; className?: string }) {
  return (
    <div className={className}>
      <p className="flex items-start gap-2.5 rounded-2xl border border-gold-muted bg-gold/15 px-4 py-3 text-sm leading-relaxed text-forest">
        <Icon name="info" className="mt-0.5 h-4 w-4 flex-none" />
        <span>
          <strong>Important:</strong> {reheating.important}
        </span>
      </p>
      <dl className="mt-3 divide-y divide-forest/10 text-sm leading-relaxed text-charcoal/85">
        {reheating.methods.map((m) => (
          <div key={m.label} className="grid gap-x-4 gap-y-0.5 py-3 first:pt-1 sm:grid-cols-[5.5rem_1fr]">
            <dt className="font-semibold text-forest">{m.label}</dt>
            <dd>{m.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
