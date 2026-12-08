import type { AxeResults } from 'axe-core';
import { TestInfo } from '@playwright/test';
import { test, expect } from '../../src/fixtures';
import { knownIssues } from './known-issues';

/**
 * Checks one axe scan against the baseline in known-issues.ts:
 * - attaches the full axe report to the test (open it from the HTML report),
 * - fails if there is a serious or critical problem that is NOT a known issue,
 * - adds a note if a known issue wasn't found (maybe it was fixed: update the list).
 */
async function expectNoNewViolations(results: AxeResults, known: string[], testInfo: TestInfo) {
  await testInfo.attach('axe-results', {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });

  const foundIds = results.violations.map((v) => v.id);
  for (const id of known.filter((k) => !foundIds.includes(k))) {
    testInfo.annotations.push({
      type: 'info',
      description: `Known issue "${id}" was not found. If it's fixed, remove it from known-issues.ts.`,
    });
  }

  const newProblems = results.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .filter((v) => !known.includes(v.id))
    .map((v) => `${v.id} (${v.impact}): ${v.help} at ${v.nodes.map((n) => n.target).join(', ')}`);

  expect(newProblems, 'new serious or critical accessibility problems').toEqual([]);
}

// These run in the "a11y" project (Chromium only, see playwright.config.ts): axe checks
// the page's HTML, which is the same in every browser, so one browser is enough.
test.describe('Accessibility', () => {
  test('home page has no new serious accessibility problems @regression', async ({
    homePage,
    makeAxeBuilder,
  }, testInfo) => {
    await homePage.open();
    // Scan only once the products have loaded.
    await expect(homePage.addToBasketButtons.first()).toBeVisible();

    await expectNoNewViolations(await makeAxeBuilder().analyze(), knownIssues.home, testInfo);
  });

  test('login page has no new serious accessibility problems @regression', async ({
    loginPage,
    makeAxeBuilder,
  }, testInfo) => {
    await loginPage.open();
    await expect(loginPage.loginButton).toBeVisible();

    await expectNoNewViolations(await makeAxeBuilder().analyze(), knownIssues.login, testInfo);
  });

  test('search results have no new serious accessibility problems @regression', async ({
    searchResultsPage,
    makeAxeBuilder,
  }, testInfo) => {
    await searchResultsPage.open('juice');
    await expect(searchResultsPage.productCards.first()).toBeVisible();

    await expectNoNewViolations(await makeAxeBuilder().analyze(), knownIssues.search, testInfo);
  });

  test('basket page has no new serious accessibility problems @regression', async ({
    loggedInPage,
    basketPage,
    makeAxeBuilder,
  }, testInfo) => {
    await basketPage.open();
    await expect(loggedInPage.getByRole('heading', { name: /your basket/i })).toBeVisible();

    await expectNoNewViolations(await makeAxeBuilder().analyze(), knownIssues.basket, testInfo);
  });
});
