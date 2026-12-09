# Flake Lab: registered user can log in with their password

`tests/flaky-demo/order-dependence.spec.ts`, project `flaky-demo`, 10 runs per condition, retries off.

## ✅ Stable

No failures under any condition. The test looks stable.

- **Likely cause:** None found
- **Suggested fix:** Nothing to fix. More runs give more confidence.

| Condition | What changes | Failed | Rate | vs baseline |
| --- | --- | --- | --- | --- |
| baseline | Normal run, test alone, 1 worker | 0/10 | 0% |  |
| slow-network | API responses (/rest, /api) delayed by 1-2 s | 0/10 | 0% | 0 pts |
| slow-cpu | CPU throttled 4x (Chromium only) | 0/10 | 0% | 0 pts |
| full-file | Whole spec file, in order, 1 worker | 0/10 | 0% | 0 pts |
| parallel | Whole spec file, 4 workers | 0/10 | 0% | 0 pts |
| frozen-clock | Browser clock frozen 1 hour in the past | 0/10 | 0% | 0 pts |

> This is the strongest signal, not proof. A condition can also break a test for its own
> reasons, so check the errors of the failed runs before changing the test.
