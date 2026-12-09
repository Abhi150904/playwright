/**
 * Flake Lab runner (week 6).
 *
 * Reruns ONE suspect test many times under each condition in conditions.ts and
 * counts how often it fails. Example (PowerShell):
 *
 *   npm run flake-lab -- --test "adding a product updates the basket badge" `
 *     --file tests/flaky-demo/race-condition.spec.ts --project flaky-demo --runs 10
 *
 * Arguments:
 *   --test     part of the test title (required)
 *   --file     the spec file that contains it (required)
 *   --runs     runs per condition (default 20)
 *   --project  Playwright project (default chromium; the demo tests live in flaky-demo)
 *
 * Output: a table and the diagnosis in the terminal, plus in flake-lab/reports/:
 *   <test>.md            the Markdown report (also added to the GitHub job summary in CI)
 *   <test>-results.json  the raw counts
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { Condition, conditions } from './conditions';
import { ConditionResult, diagnose } from './diagnose';
import { writeReport } from './report';

// ---------- 1. Read the arguments ----------
const { values: args } = parseArgs({
  options: {
    test: { type: 'string' },
    file: { type: 'string' },
    runs: { type: 'string', default: '20' },
    project: { type: 'string', default: 'chromium' },
  },
});

if (!args.test || !args.file) {
  console.error('Usage: npm run flake-lab -- --test "<title>" --file <spec file> [--runs 20] [--project chromium]');
  process.exit(1);
}
const suspectTitle = args.test;
const specFile = args.file;
const runs = Number(args.runs);
const project = args.project;

const reportsDir = path.join(__dirname, 'reports');
const rawDir = path.join(reportsDir, 'raw');
mkdirSync(rawDir, { recursive: true });

// ---------- 2. Run Playwright once per condition ----------
/** Turns "a (b)" into "a \(b\)" so --grep matches the title literally, not as a regex. */
function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function runCondition(condition: Condition): ConditionResult {
  const jsonFile = path.join(rawDir, `${condition.name}.json`);
  const playwrightArgs = [
    'test',
    specFile,
    `--project=${project}`,
    `--repeat-each=${runs}`,
    `--workers=${condition.workers}`,
    '--retries=0',
    '--reporter=json',
  ];
  // full-file / parallel run every test in the file, so other tests can interfere.
  // The rest run only the suspect.
  if (!condition.wholeFile) {
    playwrightArgs.push('--grep', escapeRegex(suspectTitle));
  }

  // Run Playwright's CLI with Node directly (no shell), so quotes and spaces in
  // the title need no special handling on Windows.
  const playwrightCli = require.resolve('@playwright/test/cli');
  spawnSync(process.execPath, [playwrightCli, ...playwrightArgs], {
    stdio: ['ignore', 'ignore', 'inherit'],
    env: {
      ...process.env,
      FLAKE_CONDITION: condition.flakeCondition,
      PLAYWRIGHT_JSON_OUTPUT_FILE: jsonFile, // write the JSON here instead of the terminal
    },
  });

  const report = JSON.parse(readFileSync(jsonFile, 'utf8')) as JsonReport;
  return { condition: condition.name, ...countSuspectResults(report) };
}

// ---------- 3. Count the suspect test's passes and failures ----------
// Only the parts of Playwright's JSON report that we read.
interface JsonReport {
  suites: JsonSuite[];
}
interface JsonSuite {
  specs: JsonSpec[];
  suites?: JsonSuite[];
}
interface JsonSpec {
  title: string;
  tests: { projectName: string; status: 'expected' | 'unexpected' | 'flaky' | 'skipped' }[];
}

/** Every spec in the report, however deeply its describe blocks are nested. */
function allSpecs(suites: JsonSuite[]): JsonSpec[] {
  return suites.flatMap((suite) => [...suite.specs, ...allSpecs(suite.suites ?? [])]);
}

function countSuspectResults(report: JsonReport): { failures: number; runs: number } {
  let failures = 0;
  let total = 0;
  for (const spec of allSpecs(report.suites)) {
    if (!spec.title.includes(suspectTitle)) continue; // another test in the file
    // With --repeat-each, every repeat is its own entry in spec.tests.
    for (const result of spec.tests) {
      if (result.projectName !== project || result.status === 'skipped') continue;
      total++;
      if (result.status === 'unexpected') failures++; // retries are 0, so this is a failure
    }
  }
  return { failures, runs: total };
}

// ---------- 4. Run every condition and show the results ----------
console.log(`Flake Lab: "${suspectTitle}"`);
console.log(`${specFile}, project ${project}, ${runs} runs per condition\n`);

const results: ConditionResult[] = [];
for (const condition of conditions) {
  console.log(`Running ${condition.name} (${condition.description})...`);
  const result = runCondition(condition);
  if (result.runs === 0) {
    console.error(`  No runs of the suspect test found. Check --test, --file and --project.`);
    process.exit(1);
  }
  console.log(`  ${result.failures}/${result.runs} failed`);
  results.push(result);
}

console.log('');
console.table(
  results.map((r) => ({
    condition: r.condition,
    failed: `${r.failures}/${r.runs}`,
    'failure rate': `${Math.round((r.failures / r.runs) * 100)}%`,
  })),
);

// ---------- 5. Diagnose and write the report ----------
const diagnosis = diagnose(results);
console.log(`\nDiagnosis: ${diagnosis.summary}`);
console.log(`  Likely cause:  ${diagnosis.likelyCause}`);
console.log(`  Suggested fix: ${diagnosis.suggestedFix}`);

const slug = suspectTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const reportInput = { test: suspectTitle, file: specFile, project, runsPerCondition: runs, results, diagnosis };
writeFileSync(path.join(reportsDir, `${slug}-results.json`), JSON.stringify(reportInput, null, 2));
const reportFile = path.join(reportsDir, `${slug}.md`);
writeReport(reportInput, reportFile);
console.log(`\nReport saved to ${path.relative(process.cwd(), reportFile)}`);
