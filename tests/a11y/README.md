# Accessibility tests (week 4)

Scan the home, login, search results and basket pages with `@axe-core/playwright`.
Fail only on `serious` and `critical` violations, and attach the full axe results to the test.

```ts
import AxeBuilder from '@axe-core/playwright';

const results = await new AxeBuilder({ page }).analyze();
```
