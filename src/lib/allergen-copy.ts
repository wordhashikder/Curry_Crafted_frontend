/*
 * The allergen wording approved by the client (December 2026). Every allergen notice on the website is built from these
 * strings, so the short and long versions are written once and cannot drift apart.
 */

/** Short version: the footer. */
export const ALLERGEN_SHORT = "Allergens clearly listed on every dish. Please check before ordering — our kitchen handles all major allergens.";

/** Long version, in three parts so "contact us" can be a link on screen. */
export const ALLERGEN_LONG_LEAD =
  "Allergen information is listed on every pack. Our kitchen handles all major allergens, so we cannot guarantee any dish is completely free from them. If you have a food allergy or intolerance, please ";
export const ALLERGEN_LONG_LINK = "contact us";
export const ALLERGEN_LONG_TAIL = " before ordering.";

/** Long version as plain text: terms, print menu. */
export const ALLERGEN_LONG = `${ALLERGEN_LONG_LEAD}${ALLERGEN_LONG_LINK}${ALLERGEN_LONG_TAIL}`;
