# Flake Lab: data export asks for no CAPTCHA

`tests/flaky-demo/time-based.spec.ts`, project `flaky-demo`, 10 runs per condition, retries off.

## ⚠️ Flaky, likely cause found

Fails 10/10 under frozen-clock, 100 points more than baseline (0/10).

- **Likely cause:** The test depends on the current date or time
- **Suggested fix:** Control the clock with page.clock, or remove the time dependency

| Condition | What changes | Failed | Rate | vs baseline |
| --- | --- | --- | --- | --- |
| baseline | Normal run, test alone, 1 worker | 0/10 | 0% |  |
| slow-network | API responses (/rest, /api) delayed by 1-2 s | 0/10 | 0% | 0 pts |
| slow-cpu | CPU throttled 4x (Chromium only) | 0/10 | 0% | 0 pts |
| full-file | Whole spec file, in order, 1 worker | 0/10 | 0% | 0 pts |
| parallel | Whole spec file, 4 workers | 0/10 | 0% | 0 pts |
| **frozen-clock** | Browser clock frozen 1 hour in the past | 10/10 | 100% | +100 pts |

> This is the strongest signal, not proof. A condition can also break a test for its own
> reasons, so check the errors of the failed runs before changing the test.
