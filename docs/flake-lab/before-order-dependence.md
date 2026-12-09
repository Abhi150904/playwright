# Flake Lab: registered user can log in with their password

`tests/flaky-demo/order-dependence.spec.ts`, project `flaky-demo`, 10 runs per condition, retries off.

## ⚠️ Flaky, likely cause found

Fails 10/10 under full-file, 100 points more than baseline (0/10).

- **Likely cause:** The test depends on state left by another test
- **Suggested fix:** Give each test its own data through fixtures

| Condition | What changes | Failed | Rate | vs baseline |
| --- | --- | --- | --- | --- |
| baseline | Normal run, test alone, 1 worker | 0/10 | 0% |  |
| slow-network | API responses (/rest, /api) delayed by 1-2 s | 0/10 | 0% | 0 pts |
| slow-cpu | CPU throttled 4x (Chromium only) | 0/10 | 0% | 0 pts |
| **full-file** | Whole spec file, in order, 1 worker | 10/10 | 100% | +100 pts |
| parallel | Whole spec file, 4 workers | 0/10 | 0% | 0 pts |
| frozen-clock | Browser clock frozen 1 hour in the past | 0/10 | 0% | 0 pts |

> This is the strongest signal, not proof. A condition can also break a test for its own
> reasons, so check the errors of the failed runs before changing the test.
