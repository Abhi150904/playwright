/**
 * Flake Lab conditions. Each one changes ONE thing about how a test runs.
 * If a test's failure rate jumps under a condition compared with the baseline,
 * that condition points to the likely cause.
 *
 * Week 6: run.ts uses this list. The page fixture (src/fixtures/index.ts) applies
 * the conditions that need the browser (network, CPU, clock).
 */
export interface Condition {
  name: string;
  /** What changes in this run. */
  description: string;
  /** Run the whole spec file instead of only the suspect test (exposes order dependence). */
  wholeFile: boolean;
  workers: number;
  /** Value passed to the page fixture through the FLAKE_CONDITION env variable. */
  flakeCondition: string;
  likelyCause: string;
  suggestedFix: string;
}

export const conditions: Condition[] = [
  {
    name: 'baseline',
    description: 'Normal run, test alone, 1 worker',
    wholeFile: false,
    workers: 1,
    flakeCondition: 'baseline',
    likelyCause: 'Fails here too: a real bug or a broken test, not flakiness',
    suggestedFix: 'Fix the test, or report the bug',
  },
  {
    name: 'slow-network',
    description: 'API responses (/rest, /api) delayed by 1-2 s',
    wholeFile: false,
    workers: 1,
    flakeCondition: 'slow-network',
    likelyCause: 'The test checks the page before data has loaded',
    suggestedFix: 'Use web-first assertions or wait for the API response',
  },
  {
    name: 'slow-cpu',
    description: 'CPU throttled 4x (Chromium only)',
    wholeFile: false,
    workers: 1,
    flakeCondition: 'slow-cpu',
    likelyCause: 'The test assumes rendering or animation finishes within a fixed time',
    suggestedFix: 'Wait for a state (visible, enabled, text), never for a fixed time',
  },
  {
    name: 'full-file',
    description: 'Whole spec file, in order, 1 worker',
    wholeFile: true,
    workers: 1,
    flakeCondition: 'baseline',
    likelyCause: 'The test depends on state left by another test',
    suggestedFix: 'Give each test its own data through fixtures',
  },
  {
    name: 'parallel',
    description: 'Whole spec file, 4 workers',
    wholeFile: true,
    workers: 4,
    flakeCondition: 'baseline',
    likelyCause: 'Tests running at the same time collide on shared data',
    suggestedFix: 'Unique data per test (Faker builders)',
  },
  {
    name: 'frozen-clock',
    description: 'Browser clock frozen 1 hour in the past',
    wholeFile: false,
    workers: 1,
    flakeCondition: 'frozen-clock',
    likelyCause: 'The test depends on the current date or time',
    suggestedFix: 'Control the clock with page.clock, or remove the time dependency',
  },
];
