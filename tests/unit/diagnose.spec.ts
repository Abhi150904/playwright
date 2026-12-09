import { test, expect } from '../../src/fixtures';
import { ConditionResult, diagnose } from '../../flake-lab/diagnose';

/**
 * Unit tests for Flake Lab's diagnosis logic: plain functions, no browser, no Juice Shop.
 * The numbers are like the ones Flake Lab measured on the three demo tests.
 */

/** Builds results from "failures/runs" strings, e.g. results({ baseline: '2/10' }). */
function results(counts: Record<string, string>): ConditionResult[] {
  return Object.entries(counts).map(([condition, text]) => {
    const [failures, runs] = text.split('/').map(Number);
    return { condition, failures, runs };
  });
}

test.describe('Flake Lab diagnosis', () => {
  test('a condition with a big jump over baseline is reported as the likely cause @regression', () => {
    const diagnosis = diagnose(
      results({ baseline: '2/10', 'slow-network': '10/10', 'slow-cpu': '1/10', parallel: '4/10' }),
    );

    expect(diagnosis.verdict).toBe('cause-found');
    expect(diagnosis.strongestCondition).toBe('slow-network');
    expect(diagnosis.summary).toContain('80 points more than baseline');
  });

  test('a test that passes alone but fails in its full file points to order dependence @regression', () => {
    const diagnosis = diagnose(results({ baseline: '0/10', 'full-file': '10/10', parallel: '0/10' }));

    expect(diagnosis.strongestCondition).toBe('full-file');
    expect(diagnosis.likelyCause).toContain('state left by another test');
  });

  test('failing most runs at baseline means broken, not flaky @regression', () => {
    const diagnosis = diagnose(results({ baseline: '9/10', 'slow-network': '10/10' }));

    expect(diagnosis.verdict).toBe('broken');
  });

  test('no failures anywhere means stable @regression', () => {
    const diagnosis = diagnose(results({ baseline: '0/10', 'slow-network': '0/10', 'frozen-clock': '0/10' }));

    expect(diagnosis.verdict).toBe('stable');
    expect(diagnosis.strongestCondition).toBeNull();
  });

  test('small differences from baseline are treated as noise, not a cause @regression', () => {
    const diagnosis = diagnose(results({ baseline: '3/10', 'slow-network': '4/10', 'slow-cpu': '2/10' }));

    expect(diagnosis.verdict).toBe('no-clear-cause');
    expect(diagnosis.strongestCondition).toBeNull();
  });
});
