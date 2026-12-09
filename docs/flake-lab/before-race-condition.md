# Flake Lab: adding a product updates the basket badge

`tests/flaky-demo/race-condition.spec.ts`, project `flaky-demo`, 10 runs per condition, retries off.

## ⚠️ Flaky, likely cause found

Fails 10/10 under slow-network, 60 points more than baseline (4/10).

- **Likely cause:** The test checks the page before data has loaded
- **Suggested fix:** Use web-first assertions or wait for the API response

| Condition | What changes | Failed | Rate | vs baseline |
| --- | --- | --- | --- | --- |
| baseline | Normal run, test alone, 1 worker | 4/10 | 40% |  |
| **slow-network** | API responses (/rest, /api) delayed by 1-2 s | 10/10 | 100% | +60 pts |
| slow-cpu | CPU throttled 4x (Chromium only) | 3/10 | 30% | -10 pts |
| full-file | Whole spec file, in order, 1 worker | 6/10 | 60% | +20 pts |
| parallel | Whole spec file, 4 workers | 3/10 | 30% | -10 pts |
| frozen-clock | Browser clock frozen 1 hour in the past | 6/10 | 60% | +20 pts |

> This is the strongest signal, not proof. A condition can also break a test for its own
> reasons, so check the errors of the failed runs before changing the test.
