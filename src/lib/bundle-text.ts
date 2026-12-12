/**
 * Wording helpers for the meal-bundle builder. Step titles come from the bundle's configuration and are written
 * as instructions ("Choose Your Curries"); older data used "Pick Your ...". Both lead-ins are dropped when a title
 * is used as a plain label, such as "Curries 1 of 2" in the live summary.
 */
export function stepLabel(title: string): string {
  return title.replace(/^(?:pick|choose) your /i, "");
}

/** "Choose 2 more curries." (never "Choose 2 more in choose your curries."). */
export function stepRemaining(left: number, title: string): string {
  return `Choose ${left} more ${stepLabel(title).toLowerCase()}.`;
}

/** Bundle names such as "The Solo Artisan Box" already start with an article: "Review your Solo Artisan Box". */
export function reviewHeading(bundleName: string): string {
  return `Review your ${bundleName.trim().replace(/^the\s+/i, "")}`;
}
