# Project context for Claude

## What this is
SDET portfolio project for a fresher: a Playwright + TypeScript test framework for OWASP Juice Shop
(runs locally via `docker compose up -d` on http://localhost:3000), plus **Flake Lab**, a tool that
reruns a suspected flaky test under controlled conditions to diagnose *why* it is flaky.

The owner is learning. Explain changes briefly, keep code simple and readable, and prefer
letting them write the Flake Lab logic (weeks 6-7) with guidance over writing it all for them.
They develop on Windows (PowerShell).

## 8-week plan
1. Setup, Juice Shop in Docker, first test (DONE: scaffold exists, not yet run)
2. Page objects + UI tests: register, login, search, product details, basket
3. API clients + API tests, `apiUser` / `loggedInPage` fixtures, API setup for UI checkout test, @smoke/@regression tags
4. axe-core a11y tests, Faker data builders, CI sharding, publish HTML report to GitHub Pages
5. 3 deliberately flaky tests in tests/flaky-demo (race condition, order dependence, time-based), tagged @flaky-demo
6. Flake Lab runner: apply conditions in the page fixture via FLAKE_CONDITION, run.ts reruns a test N times per condition
7. Flake Lab diagnosis + Markdown report (also GitHub job summary), fix the 3 demo tests and prove the fix
8. README, architecture diagram (docs/architecture.md, Mermaid), LinkedIn post (owner writes it)

## Flake Lab conditions (flake-lab/conditions.ts)
baseline, slow-network (page.route delay), slow-cpu (CDP Emulation.setCPUThrottlingRate, Chromium only),
full-file (order dependence), parallel (4 workers), frozen-clock (page.clock).
Compare each condition's failure rate with baseline; biggest jump = likely cause. It's a signal, not proof.

## Conventions
- Layers: tests/ assert; src/pages/ page objects act but never assert; src/api/ typed API clients;
  src/fixtures/ setup; src/data/ Faker builders. Tests import `test`/`expect` from src/fixtures.
- Locators: getByRole / getByLabel first, getByTestId next, CSS last, no XPath.
- No `waitForTimeout` (ESLint error). Web-first assertions only.
- Every test independent, with its own random data. API for setup, UI only for the behaviour under test.
- Test titles describe behaviour and carry a tag: `@smoke`, `@regression` or `@flaky-demo`.
- Conventional Commits; one branch per feature; main always green.

## Commands
- `docker compose up -d` start Juice Shop
- `npm test`, `npm run test:smoke`, `npm run test:api`, `npm run test:a11y`, `npm run test:headed`, `npm run report`
- `npm run test:unit` Flake Lab diagnosis unit tests (no browser); `npm run test:flaky-demo` the 3 demo tests
  (fixed in week 7, now `@regression`; `@flaky-demo` is still excluded from `npm test`/CI for future demos)
- `npm run lint`, `npm run typecheck`
- `npm run flake-lab -- --test "<title part>" --file <spec> [--runs 20] [--project chromium]`
  (demo tests need `--project flaky-demo`); report + results go to flake-lab/reports/ (git-ignored).
  In CI: Actions > Flake Lab > Run workflow (.github/workflows/flake-lab.yml), report on the Summary page.
  Before/after reports for the 3 demos are kept in docs/flake-lab/.

## Juice Shop facts (checked against the running app)
- API paths used: POST /api/Users, POST /rest/user/login, GET /rest/products/search?q=,
  GET /api/Products/:id, GET /api/Quantitys (stock), GET /rest/basket/:bid, POST/PUT/DELETE /api/BasketItems,
  POST /api/Addresss (sic), POST /api/Cards, POST /rest/basket/:bid/checkout, GET /rest/order-history
- Logged-in browser state: token in cookie + localStorage, basket id in sessionStorage `bid` (see loggedInPage).
- Checkouts really reduce stock in the shared DB. Tests that buy must use `productApi.findInStock()`,
  never a fixed product (Apple Juice sold out once and broke every basket test). `docker compose restart` resets data.
- Adding a product already in the basket returns 500; change quantity with PUT instead.
- The login cookie `token` expires 8 h after the BROWSER's now: a browser clock frozen far in the past
  drops it at once and breaks UI login (why frozen-clock uses "1 hour ago").
