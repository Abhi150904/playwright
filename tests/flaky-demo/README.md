# Flaky demo tests (week 5)

Three tests that are flaky on purpose, each caught by a different Flake Lab condition:

| Test | Real-world cause it copies | Flake Lab condition that should expose it |
| --- | --- | --- |
| Race condition | Asserts before data has loaded | Slow network |
| Order dependence | Relies on state left by another test | Isolated vs full file / parallel workers |
| Time-based | Depends on the current time | Frozen clock |

Tag them `@flaky-demo` and keep them out of the normal CI run
(`--grep-invert @flaky-demo`) until they are fixed in week 7.
