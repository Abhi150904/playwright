/**
 * Flake Lab runner (week 6).
 *
 * Usage (planned):
 *   npm run flake-lab -- --test "search shows matching products" --file tests/ui/search.spec.ts --runs 20
 *
 * TODO (week 6):
 *  1. Read the arguments: test title, spec file, number of runs (default 20).
 *  2. For each condition in conditions.ts, run Playwright with child_process.spawnSync:
 *       npx playwright test <file> [--grep "<title>"] --project=chromium
 *         --repeat-each=<runs> --workers=<n> --retries=0 --reporter=json
 *     with FLAKE_CONDITION=<condition.flakeCondition> in the environment.
 *     (Escape regex characters in the title before passing it to --grep.)
 *  3. Parse the JSON printed to stdout. Find the specs whose title matches the suspect
 *     and count results with status "unexpected" (failed) vs "expected" (passed).
 *  4. Pass the counts to diagnose.ts, then report.ts.
 */
import { conditions } from './conditions';

console.log('Flake Lab is not built yet (planned for week 6).');
console.log(`Conditions ready: ${conditions.map((c) => c.name).join(', ')}`);
