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
8. README, architecture diagram, LinkedIn post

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
- `npm test`, `npm run test:smoke`, `npm run test:api`, `npm run test:headed`, `npm run report`
- `npm run lint`, `npm run typecheck`, `npm run flake-lab`

## Known gaps
- Login page locators (#email, #password, #loginButton) are unverified guesses; check in DevTools.
- Juice Shop API paths used: POST /api/Users, POST /rest/user/login, GET /rest/products/search?q=
