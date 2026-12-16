# Playwright + TypeScript QA Framework with AI-assisted testing

Test automation framework for the public demo shop https://www.saucedemo.com
(UI) and https://restful-booker.herokuapp.com (API), with two AI features built
on the Claude API.

## What is inside

| Area | Details |
|---|---|
| UI automation | Playwright + TypeScript, Page Object Model, custom fixtures, tags (`@smoke`, `@regression`) |
| API automation | Full booking lifecycle (auth, create, read, update, delete) with response assertions |
| Reporting | HTML report, JSON report, screenshots/video/trace on failure |
| CI | GitHub Actions: type-check, run tests, upload reports |
| AI feature 1 | `ai/generate-tests.ts`: turns a requirement document into structured test cases (positive, negative, boundary) |
| AI feature 2 | `ai/analyze-failures.ts`: classifies each failed test as app defect, script issue, flaky/environment or test data, with a suggested next step |

## Setup (Windows / Mac / Linux)

```bash
npm install
npx playwright install chromium
```

## Run

```bash
npm test                # all tests
npm run test:smoke      # only @smoke
npm run test:ui         # UI only
npm run test:api        # API only
npm run report          # open the HTML report
```

## AI features (optional, needs an Anthropic API key)

```bash
cp .env.example .env        # then put your key in .env
npm run ai:generate -- requirements/checkout.md
npm run test:demo-fail      # 3 intentionally failing tests
npm run ai:analyze          # writes ai-reports/failure-analysis.md
```

The tests run fine without a key. AI output is a draft: review generated test
cases before automating, and confirm AI triage before raising a defect.

In GitHub, add the key as a repository secret named `ANTHROPIC_API_KEY`. The
triage step then runs automatically when tests fail and shows up in the job
summary.

## Project structure

```
pages/        Page Objects (Login, Inventory, Cart, Checkout)
fixtures/     Custom fixtures (page objects + loggedIn)
tests/ui/     UI specs
tests/api/    API specs
tests/demo/   Intentional failures to demo AI triage
ai/           Claude-powered test generation and failure triage
requirements/ Sample requirement used by the test generator
```

## Before you put this on your CV

Run everything yourself first and be ready to explain it:
1. Run `npm test` and check the HTML report.
2. Push to GitHub and get one green GitHub Actions run (add the badge here).
3. Run `ai:generate` and `ai:analyze` once, and add a screenshot of the output
   to a `docs/` folder.
4. Be able to explain: why POM, what fixtures do, why `test.describe.serial`
   is used for the API lifecycle, and how the AI triage prompt limits itself
   to the evidence given.

Suggested CV entry (edit once you have run it):

**Playwright AI-Assisted Test Automation Framework**
*Playwright | TypeScript | GitHub Actions | Claude API*
- Built a Playwright (TypeScript) framework with Page Object Model, custom fixtures, tagged smoke/regression suites and API lifecycle tests, with HTML/JSON reports and traces.
- Set up a GitHub Actions pipeline that type-checks, runs the suite and publishes reports as artifacts.
- Integrated the Claude API to generate structured test cases from requirement documents and to triage failed tests (app defect vs script issue vs flaky/environment), published in the CI job summary.
