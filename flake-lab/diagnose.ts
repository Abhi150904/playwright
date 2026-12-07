/**
 * Flake Lab diagnosis (week 7).
 *
 * TODO (week 7):
 *  - Input: failures and total runs per condition (from run.ts).
 *  - Compute each condition's failure rate and its difference from the baseline.
 *  - If the baseline itself fails often, report "real bug or broken test".
 *  - Otherwise pick the condition with the biggest jump and return its
 *    likelyCause and suggestedFix from conditions.ts.
 *  - Be honest in the output: this is the strongest signal, not proof.
 */
export interface ConditionResult {
  condition: string;
  failures: number;
  runs: number;
}

export interface Diagnosis {
  strongestCondition: string | null;
  likelyCause: string;
  suggestedFix: string;
}
