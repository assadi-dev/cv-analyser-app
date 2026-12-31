/**
 * The first match on screen: a list can exist twice, for wide and for narrow
 * screens, and only one of the two shows. A row on its way out does not count.
 */
export const findVisible = (selector: string) =>
  [...document.querySelectorAll<HTMLElement>(selector)].find(
    (element) => element.getClientRects().length > 0 && !element.closest("[data-leaving]"),
  ) ?? null

/** Moves the focus once the page has changed. */
export function focusVisible(selector: string): void {
  requestAnimationFrame(() => findVisible(selector)?.focus())
}
