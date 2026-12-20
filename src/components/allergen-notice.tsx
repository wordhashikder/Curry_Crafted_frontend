import Link from "next/link";
import { ALLERGEN_LONG_LEAD, ALLERGEN_LONG_LINK, ALLERGEN_LONG_TAIL } from "@/lib/allergen-copy";

/** The approved long allergen notice, with "contact us" linking to the contact page. Render it inside a paragraph. */
export function AllergenNotice({ linkClassName = "font-semibold text-forest underline underline-offset-4" }: { linkClassName?: string }) {
  return (
    <>
      {ALLERGEN_LONG_LEAD}
      <Link href="/contact" className={linkClassName}>
        {ALLERGEN_LONG_LINK}
      </Link>
      {ALLERGEN_LONG_TAIL}
    </>
  );
}
