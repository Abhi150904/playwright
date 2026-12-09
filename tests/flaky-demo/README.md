# Flaky demo tests (weeks 5-7)

Three tests made flaky **on purpose** in week 5, diagnosed by Flake Lab, and **fixed** in week 7.
Each failed for a different, known reason, so we could check that Flake Lab names the right
cause. Each file's header explains the bug and the fix.

Now that they are fixed they are tagged `@regression` and run in `npm test` and CI
(project `flaky-demo`, Chromium; `npm run test:flaky-demo` runs only them). The broken versions
are in git history (week 5 commit). Before/after Flake Lab reports: [docs/flake-lab](../../docs/flake-lab/).

| Test | Bug | Flake Lab before (10 runs) | Fix |
| --- | --- | --- | --- |
| `race-condition.spec.ts` | Read the basket badge once with `textContent()` | slow-network 10/10, baseline 4/10 | Web-first assertion, with a timeout that fits a slow network |
| `order-dependence.spec.ts` | Two tests shared one account; one changed its password | full-file 10/10, baseline 0/10 | Each test gets its own `apiUser` |
| `time-based.spec.ts` | "6 minutes ago" worked out with Node's clock, not the browser's | frozen-clock 10/10, baseline 0/10 | Work it out inside the browser |

## Lessons from building Flake Lab

- **frozen-clock** freezes the browser **1 hour in the past**. A future date hides the time bug.
  A date far in the past (we tried 2025) breaks every UI login: Juice Shop's login cookie expires
  8 h after the browser's "now", so Chrome drops it at once. That made the order demo look
  clock-dependent too: a condition can break things for its own reasons, so check the error.
- Use `setFixedTime`, not `install()` + `pauseAt()`: pausing all timers breaks Juice Shop itself.
- **full-file** vs **parallel**: the order-dependence bug shows with 1 worker (tests run in order
  in the same worker) and hides with 4 workers (each test gets its own worker and account).
- Only the race test failed at baseline. The other two passed alone, which is normal for
  order and time bugs: Flake Lab finds them by the jump in failure rate under one condition.
- Rerun Flake Lab after a fix. The race test's first fix still failed 5/10 under slow-network
  (a second problem: the 5 s expect timeout was shorter than 4 slow API calls).
