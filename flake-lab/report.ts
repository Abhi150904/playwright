/**
 * Flake Lab report (week 7).
 *
 * Turns the results and the diagnosis into Markdown, saves it to flake-lab/reports/,
 * and in GitHub Actions also adds it to the job summary (the run's Summary page).
 */
import { appendFileSync, writeFileSync } from 'node:fs';
import { conditions } from './conditions';
import { ConditionResult, Diagnosis, failureRate, jumpFromBaseline } from './diagnose';

export interface ReportInput {
  test: string;
  file: string;
  project: string;
  runsPerCondition: number;
  results: ConditionResult[];
  diagnosis: Diagnosis;
}

const verdictTitle: Record<Diagnosis['verdict'], string> = {
  stable: '✅ Stable',
  broken: '❌ Broken (fails at baseline)',
  'cause-found': '⚠️ Flaky, likely cause found',
  'no-clear-cause': '⚠️ Flaky, no clear cause',
};

function percent(rate: number): string {
  return `${Math.round(rate * 100)}%`;
}

export function toMarkdown(input: ReportInput): string {
  const { results, diagnosis } = input;
  const baseline = results.find((r) => r.condition === 'baseline')!;

  const rows = results.map((r) => {
    const description = conditions.find((c) => c.name === r.condition)?.description ?? '';
    const change = r.condition === 'baseline' ? '' : signed(jumpFromBaseline(r, baseline));
    const name = r.condition === diagnosis.strongestCondition ? `**${r.condition}**` : r.condition;
    return `| ${name} | ${description} | ${r.failures}/${r.runs} | ${percent(failureRate(r))} | ${change} |`;
  });

  return [
    `# Flake Lab: ${input.test}`,
    '',
    `\`${input.file}\`, project \`${input.project}\`, ${input.runsPerCondition} runs per condition, retries off.`,
    '',
    `## ${verdictTitle[diagnosis.verdict]}`,
    '',
    diagnosis.summary,
    '',
    `- **Likely cause:** ${diagnosis.likelyCause}`,
    `- **Suggested fix:** ${diagnosis.suggestedFix}`,
    '',
    '| Condition | What changes | Failed | Rate | vs baseline |',
    '| --- | --- | --- | --- | --- |',
    ...rows,
    '',
    '> This is the strongest signal, not proof. A condition can also break a test for its own',
    '> reasons, so check the errors of the failed runs before changing the test.',
    '',
  ].join('\n');
}

/** +60 pts / -10 pts / 0 pts: the change in failure rate, in percentage points. */
function signed(jump: number): string {
  const points = Math.round(jump * 100);
  return `${points > 0 ? '+' : ''}${points} pts`;
}

export function writeReport(input: ReportInput, reportFile: string): void {
  const markdown = toMarkdown(input);
  writeFileSync(reportFile, markdown);

  // GitHub Actions sets this variable to a file. Markdown appended to it
  // appears on the workflow run's Summary page.
  const jobSummary = process.env.GITHUB_STEP_SUMMARY;
  if (jobSummary) appendFileSync(jobSummary, markdown);
}
