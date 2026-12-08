# Accessibility tests

`a11y.spec.ts` scans the home, login, search results and basket pages with
[axe-core](https://github.com/dequelabs/axe-core) (WCAG 2.0/2.1 A and AA rules).

Juice Shop already has some serious accessibility problems that we can't fix, so the tests
use a **baseline**: `known-issues.ts` lists the problems each page already has, and a test
fails only when a **new** serious or critical problem appears. Every test attaches the full
axe results, so you can read them in the HTML report.

- Run: `npm run test:a11y` (Chromium only; axe checks HTML, which is the same in every browser)
- A test fails with a new problem: fix it, or, if it's in the app and accepted, add the rule id
  to `known-issues.ts` with a comment saying where it comes from.
- A test notes "known issue was not found": it may be fixed, so remove it from the list.
