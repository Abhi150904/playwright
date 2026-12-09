# Flake Lab: before and after

Flake Lab reports for the three deliberately flaky demo tests (tests/flaky-demo),
10 runs per condition, retries off, run locally against Juice Shop in Docker.

- `before-*.md`: the broken week 5 versions. Flake Lab names one condition for each.
- `after-*.md`: the fixed week 7 versions. No failures under any condition.

| Test | Before: strongest signal | Fix | After |
| --- | --- | --- | --- |
| [race condition](before-race-condition.md) | slow-network 10/10 (baseline 4/10) | web-first assertion + a timeout that fits a slow network | [stable](after-race-condition.md) |
| [order dependence](before-order-dependence.md) | full-file 10/10 (baseline 0/10) | each test gets its own user | [stable](after-order-dependence.md) |
| [time-based](before-time-based.md) | frozen-clock 10/10 (baseline 0/10) | work out the time in the browser | [stable](after-time-based.md) |

## What the "after" run taught us

The first fix for the race test (a web-first assertion) was right but not enough: the
"after" run still failed 5/10 under slow-network, at an earlier step. Adding a product is
4 API calls in a row, which took about 9 s on the slow network, longer than the default
5 s expect timeout. A second fix gave those waits 15 s. Rerunning Flake Lab after a fix
is what caught it: "it passed once" would not have.
