# Architecture

Two parts: a layered **test framework**, and **Flake Lab**, which reuses the framework's
page fixture to run a test under controlled conditions. GitHub draws these diagrams from the
Mermaid text below.

## Test framework

Each layer has one job, and only the test layer asserts.

```mermaid
flowchart TD
    subgraph tests["tests/ : what to check (the only layer that asserts)"]
        ui["ui/<br/>Chromium, Firefox, WebKit"]
        api["api/<br/>no browser"]
        a11y["a11y/<br/>axe-core + known-issues baseline"]
        demo["flaky-demo/<br/>Flake Lab's 3 demo tests"]
        unit["unit/<br/>Flake Lab diagnosis logic"]
    end

    fixtures["src/fixtures/<br/>apiUser, loggedInPage, page objects,<br/>page + Flake Lab condition"]
    pages["src/pages/<br/>page objects: act, never assert"]
    clients["src/api/<br/>typed API clients"]
    data["src/data/<br/>Faker builders: unique data per test"]
    app[("OWASP Juice Shop<br/>Docker, localhost:3000")]

    ui --> fixtures
    a11y --> fixtures
    demo --> fixtures
    api --> fixtures
    fixtures --> pages
    fixtures --> clients
    fixtures --> data
    pages -- "browser (UI)" --> app
    clients -- "HTTP (setup + API tests)" --> app
```

- **API for setup, UI for the behaviour under test.** `apiUser` registers a fresh user through
  the API, and `loggedInPage` puts its token into the browser, so a basket test doesn't click
  through the login form first.
- **Page objects act, tests assert.** A page object knows *how* to search; the test decides
  *what* counts as correct.

## Flake Lab

```mermaid
flowchart LR
    suspect["Suspect test<br/>--test, --file, --runs N"] --> run["flake-lab/run.ts"]
    conditions["conditions.ts<br/>baseline, slow-network, slow-cpu,<br/>full-file, parallel, frozen-clock"] --> run

    run -- "for each condition:<br/>playwright test --repeat-each N<br/>FLAKE_CONDITION=..." --> pw["Playwright"]
    pw --> fixture["page fixture<br/>delays API calls / throttles CPU /<br/>freezes the browser clock"]
    pw -- "JSON report:<br/>failures per condition" --> run

    run --> diagnose["diagnose.ts<br/>biggest jump over baseline"]
    diagnose --> report["report.ts"]
    report --> md["Markdown report<br/>flake-lab/reports/"]
    report --> summary["GitHub job summary<br/>(Flake Lab workflow)"]
```

- **Conditions that need the browser** (slow-network, slow-cpu, frozen-clock) are applied in
  the `page` fixture, so every test gets them without being edited.
- **Conditions about how tests run** (full-file, parallel) are Playwright options that
  `run.ts` sets: the whole spec file instead of one test, 1 or 4 workers.
- **Diagnosis** compares each condition's failure rate with the baseline. The condition that
  makes the test fail much more often (at least 20 points) is the likely cause. That is a
  signal, not proof, so the report says so.

## CI

```mermaid
flowchart LR
    push["push / pull request"] --> lint["lint + typecheck"]
    push --> s1["tests, shard 1 of 2<br/>own Juice Shop"]
    push --> s2["tests, shard 2 of 2<br/>own Juice Shop"]
    s1 --> merge["merge-reports<br/>one HTML report"]
    s2 --> merge
    merge -- "main only" --> pages["GitHub Pages"]
    manual["Run workflow (by hand)"] --> fl["Flake Lab workflow"] --> jobsummary["report on the run's<br/>Summary page"]
```
