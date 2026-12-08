/**
 * Accessibility problems Juice Shop already has, per page (axe rule ids).
 * We can't fix the app, so the tests accept these and fail only on NEW serious or
 * critical problems. This is called an accessibility "baseline".
 *
 * Found by scanning each page with axe (December 2026, Juice Shop v20.5):
 * - label:                         toolbar search input has no label (every page)
 * - label-content-name-mismatch:   toolbar buttons and product cards: visible text isn't
 *                                  part of their aria-label
 * - color-contrast:                "Only 1 left" stock badge, "(anonymous)" in the basket
 * - aria-required-children:        basket table header row has no header cells
 *
 * If a test says a known issue is no longer found, remove it from this list.
 */
export const knownIssues = {
  home: ['label', 'label-content-name-mismatch', 'color-contrast'],
  login: ['label', 'label-content-name-mismatch'],
  search: ['label', 'label-content-name-mismatch', 'color-contrast'],
  basket: ['label', 'label-content-name-mismatch', 'color-contrast', 'aria-required-children'],
} satisfies Record<string, string[]>;
