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

## Flake Lab results (week 6, 5 runs per condition)

| Suspect | Condition with the jump | Every other condition |
| --- | --- | --- |
| race condition | slow-network **5/5** | around the baseline (2/5): the race test is flaky even at baseline |
| order dependence (login test) | full-file **5/5** | 0/5 |
| time-based | frozen-clock **5/5** | 0/5 |

Lessons from building the conditions:

- **frozen-clock** freezes the browser **1 hour in the past**. A future date hides the time bug.
  A date far in the past (we tried 2025) breaks every UI login: Juice Shop's login cookie expires
  8 h after the browser's "now", so Chrome drops it at once. That made the order demo look
  clock-dependent too: a condition can break things for its own reasons, so check the error.
- Use `setFixedTime`, not `install()` + `pauseAt()`: pausing all timers breaks Juice Shop itself.
- **full-file** vs **parallel**: the order-dependence bug shows with 1 worker (tests run in order
  in the same worker) and hides with 4 workers (each test gets its own worker and account).
- Only the race test fails at baseline. The other two pass alone, which is normal for
  order and time bugs. Flake Lab finds them by the jump in failure rate under one condition.
