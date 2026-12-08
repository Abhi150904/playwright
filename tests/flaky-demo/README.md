# Flaky demo tests (week 5)

Three tests that are flaky **on purpose**. They are Flake Lab's practice patients: each one
fails for a different, known reason, so we can check that Flake Lab names the right cause.
Each file explains its bug, and the buggy line is marked `BUG (on purpose)`.

They are tagged `@flaky-demo`, run only in the `flaky-demo` project (Chromium), and are
skipped by `npm test` and CI (`--grep-invert @flaky-demo`) so `main` stays green.
Run them with `npm run test:flaky-demo`. They get fixed in week 7.

## Measured behaviour (local, December 2026)

| Test (suspect) | Real-world cause it copies | Alone, normal | Condition that exposes it |
| --- | --- | --- | --- |
| `race-condition.spec.ts`: basket badge | Reads the page once instead of waiting (`textContent()` instead of a web-first assertion) | fails **5/15** | slow basket API (500 ms+): **15/15** fail |
| `order-dependence.spec.ts`: the **login** test | Tests share one account; another test changes its password | **0/10** fail | whole file, 1 worker: **3/3** fail (4 workers: 0/3) |
| `time-based.spec.ts`: data export | Mixes the test runner's clock with the browser's clock | **0/10** fail | browser clock frozen in the **past**: always fails |

## Notes for building Flake Lab (week 6)

- **slow-network** must delay the basket API (`**/rest/basket/**`) or all API calls; 500 ms is enough.
- **frozen-clock** must freeze the browser to a date in the **past**, e.g.
  `page.clock.setFixedTime(new Date('2025-01-01T10:00:00'))`. A future date hides the bug.
  Use `setFixedTime`, not `install()` + `pauseAt()`: pausing all timers breaks Juice Shop itself.
- **full-file** vs **parallel**: the order-dependence bug shows with 1 worker (tests run in order
  in the same worker) and hides with 4 workers (each test gets its own worker and account).
- Only the race test fails at baseline. The other two pass alone, which is normal for
  order and time bugs. Flake Lab finds them by the jump in failure rate under one condition.
