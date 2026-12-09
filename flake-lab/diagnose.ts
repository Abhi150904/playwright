/**
 * Flake Lab diagnosis (week 7).
 *
 * Compares each condition's failure rate with the baseline. The condition whose failure
 * rate jumps the most is the likely cause. That is the strongest signal, not proof:
 * a condition can also break a test for its own reasons, so read the errors too.
 */
import { conditions } from './conditions';

export interface ConditionResult {
  condition: string;
  failures: number;
  runs: number;
}

export type Verdict = 'stable' | 'broken' | 'cause-found' | 'no-clear-cause';

export interface Diagnosis {
  verdict: Verdict;
  /** One sentence for the report. */
  summary: string;
  strongestCondition: string | null;
  likelyCause: string;
  suggestedFix: string;
}

/** Baseline failing at least this often = a real bug or broken test, not flakiness. */
const BROKEN_BASELINE_RATE = 0.5;
/** A condition must beat the baseline by at least this much (20 percentage points) to count. */
const MIN_JUMP = 0.2;

export function failureRate(result: ConditionResult): number {
  return result.runs === 0 ? 0 : result.failures / result.runs;
}

/** How much worse than the baseline: 0.6 means 60 percentage points more failures. */
export function jumpFromBaseline(result: ConditionResult, baseline: ConditionResult): number {
  return failureRate(result) - failureRate(baseline);
}

export function diagnose(results: ConditionResult[]): Diagnosis {
  const baseline = results.find((r) => r.condition === 'baseline');
  if (!baseline) throw new Error('diagnose() needs a baseline result');

  // 1. Nothing failed anywhere: the test is stable under every condition.
  if (results.every((r) => r.failures === 0)) {
    return {
      verdict: 'stable',
      summary: 'No failures under any condition. The test looks stable.',
      strongestCondition: null,
      likelyCause: 'None found',
      suggestedFix: 'Nothing to fix. More runs give more confidence.',
    };
  }

  // 2. It fails most of the time even under normal conditions: not flaky, just broken.
  const baselineInfo = conditions.find((c) => c.name === 'baseline')!;
  if (failureRate(baseline) >= BROKEN_BASELINE_RATE) {
    return {
      verdict: 'broken',
      summary: `Fails ${baseline.failures}/${baseline.runs} runs even at baseline.`,
      strongestCondition: 'baseline',
      likelyCause: baselineInfo.likelyCause,
      suggestedFix: baselineInfo.suggestedFix,
    };
  }

  // 3. Find the condition with the biggest jump over the baseline.
  let strongest: ConditionResult | null = null;
  for (const result of results) {
    if (result.condition === 'baseline') continue;
    if (!strongest || jumpFromBaseline(result, baseline) > jumpFromBaseline(strongest, baseline)) {
      strongest = result;
    }
  }

  // 4. No condition made it clearly worse: flaky, but none of our conditions explain why.
  if (!strongest || jumpFromBaseline(strongest, baseline) < MIN_JUMP) {
    return {
      verdict: 'no-clear-cause',
      summary: `Fails ${baseline.failures}/${baseline.runs} at baseline, and no condition makes it clearly worse.`,
      strongestCondition: null,
      likelyCause: 'Not one of the conditions Flake Lab tests',
      suggestedFix: 'Read the failed runs\' errors and traces; try more runs.',
    };
  }

  // 5. One condition stands out: report its cause and fix from conditions.ts.
  const info = conditions.find((c) => c.name === strongest.condition)!;
  const points = Math.round(jumpFromBaseline(strongest, baseline) * 100);
  return {
    verdict: 'cause-found',
    summary: `Fails ${strongest.failures}/${strongest.runs} under ${info.name}, ${points} points more than baseline (${baseline.failures}/${baseline.runs}).`,
    strongestCondition: info.name,
    likelyCause: info.likelyCause,
    suggestedFix: info.suggestedFix,
  };
}
