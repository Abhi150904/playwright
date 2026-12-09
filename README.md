# Juice Shop Quality Suite

[![CI](https://github.com/Abhi150904/playwright/actions/workflows/ci.yml/badge.svg)](https://github.com/Abhi150904/playwright/actions/workflows/ci.yml)
[![Test report](https://img.shields.io/badge/test%20report-GitHub%20Pages-blue)](https://abhi150904.github.io/playwright/)

A Playwright + TypeScript test framework for [OWASP Juice Shop](https://owasp.org/www-project-juice-shop/),
plus **Flake Lab**: a tool that reruns a flaky test under controlled conditions to find out
**why** it fails, not just that it does.

- **55 tests**: UI on Chromium, Firefox and WebKit, API, accessibility (axe-core) and unit tests
- **CI** on every push: lint, typecheck, tests split over 2 parallel machines, one merged HTML report
  published to [GitHub Pages](https://abhi150904.github.io/playwright/)
- **Flake Lab** diagnosed 3 deliberately flaky tests, each with a different cause, and proved the fixes

## Flake Lab

A flaky test passes sometimes and fails sometimes. Rerunning it until it passes hides the
problem. Flake Lab reruns it **N times under each condition** and compares the failure rates:

| Condition | What changes | Exposes |
| --- | --- | --- |
| baseline | nothing | a broken test (fails here too) |
| slow-network | every API response delayed 1-2 s | checks that run before the data arrives |
| slow-cpu | CPU 4x slower (Chromium) | timing assumptions about rendering |
| full-file | whole spec file, in order, 1 worker | tests that depend on each other |
| parallel | whole spec file, 4 workers | tests that collide on shared data |
| frozen-clock | browser clock 1 hour behind | tests that depend on the date or time |

The condition whose failure rate jumps the most over baseline is the likely cause.
It is a signal, not proof, and the report says so.

### Results on the demo tests (10 runs per condition)

| Demo test | Bug | Before the fix | After the fix |
| --- | --- | --- | --- |
| Race condition | read the basket badge once instead of waiting | **slow-network 10/10** (baseline 4/10) | 0/60 failed |
| Order dependence | two tests shared one account | **full-file 10/10** (baseline 0/10) | 0/60 failed |
| Time-based | mixed the test runner's clock with the browser's | **frozen-clock 10/10** (baseline 0/10) | 0/60 failed |

Full reports: [docs/flake-lab](docs/flake-lab/README.md). One finding: the race test's first
fix still failed 5/10 under slow-network. Adding a product is 4 API calls in a row, about 9 s
on a slow network, longer than the default 5 s wait. Rerunning Flake Lab after the fix caught it.

### Run it

```powershell
npm run flake-lab -- --test "adding a product updates the basket badge" --file tests/flaky-demo/race-condition.spec.ts --project flaky-demo --runs 10
```

Or on GitHub: **Actions > Flake Lab > Run workflow**. The report appears on the run's Summary page.

## Architecture

```mermaid
flowchart LR
    tests["tests/<br/>assert"] --> fixtures["src/fixtures/<br/>setup + Flake Lab condition"]
    fixtures --> pages["src/pages/<br/>page objects"]
    fixtures --> clients["src/api/<br/>API clients"]
    fixtures --> data["src/data/<br/>Faker builders"]
    pages -- UI --> app[("Juice Shop<br/>Docker")]
    clients -- HTTP --> app
    lab["flake-lab/run.ts"] -- "reruns a test with<br/>FLAKE_CONDITION" --> tests
    lab --> diag["diagnose.ts + report.ts"]
```

More detail, including the Flake Lab and CI flows: [docs/architecture.md](docs/architecture.md).

## Quick start

Prerequisites: Node.js 20+, Docker Desktop, git.

```powershell
docker compose up -d                 # Juice Shop on http://localhost:3000
npm install
npx playwright install
Copy-Item .env.example .env          # bash: cp .env.example .env
npm test
npm run report                       # open the HTML report
```

| Command | What it does |
| --- | --- |
| `npm test` | Everything: UI (3 browsers), API, a11y, unit, demo tests |
| `npm run test:smoke` | Only `@smoke` tests: the critical paths |
| `npm run test:api` | API tests, no browser |
| `npm run test:a11y` | Accessibility scans |
| `npm run test:unit` | Flake Lab diagnosis logic, no browser or app |
| `npm run test:headed` | Chromium with a visible window |
| `npm run flake-lab -- ...` | Flake Lab (see above) |
| `npm run lint` / `npm run typecheck` | ESLint (bans `waitForTimeout`) / TypeScript |

`docker compose restart` resets Juice Shop's data.

## Project structure

```
src/
  api/          Typed API clients: auth, products, basket, checkout
  pages/        Page objects (act, never assert)
  fixtures/     apiUser, loggedInPage, page objects, Flake Lab conditions
  data/         Faker builders: users, addresses, cards
  utils/        Environment config, price formatting
tests/
  ui/           Register, login, search, product, basket, checkout
  api/          Auth, products, basket, checkout
  a11y/         axe-core scans with a known-issues baseline
  flaky-demo/   Flake Lab's 3 demo tests (fixed; history in git)
  unit/         Flake Lab diagnosis
flake-lab/      Conditions, runner, diagnosis, report
docs/           Architecture, Flake Lab before/after reports
.github/        CI and Flake Lab workflows
```

## Design decisions

- **API for setup, UI only for the behaviour under test.** `apiUser` creates a user through
  the API, `loggedInPage` puts its token in the browser. The checkout test fills the basket
  through the API and only clicks through checkout itself.
- **Every test gets its own data.** Faker builders make a unique user, address and card per
  test, so tests can run in any order and in parallel.
- **Shared data is handled, not assumed.** Checkouts really reduce stock, so tests pick a
  product that is in stock (`findInStock()`) instead of a fixed one, after Apple Juice sold
  out and broke every basket test.
- **No hard waits.** Auto-waiting and web-first assertions only; ESLint fails on `waitForTimeout`.
- **Accessibility with a baseline.** Juice Shop has known a11y issues we can't fix, so tests
  fail only on *new* serious or critical violations ([tests/a11y](tests/a11y/README.md)).
- **Retries only in CI**, so a flaky test shows up as "flaky" in the report and becomes a
  Flake Lab suspect instead of passing quietly.

## Lessons learned

- **Check the error, not just the count.** Freezing the browser clock far in the past also
  expired Juice Shop's login cookie, which made an unrelated test look clock-dependent.
- **Rerun after a fix.** "It passed once" is not proof; the race fix needed a second change.
- **A test that passes alone can still be broken.** The order and time bugs never failed at
  baseline. Only a change of conditions showed them.

## Known limitations

- Flake Lab runs conditions one after another, so 10 runs x 6 conditions takes several minutes.
- slow-cpu works in Chromium only (it uses the Chrome DevTools Protocol).
- WebKit tests time out on Windows locally; they pass in CI on Linux.
