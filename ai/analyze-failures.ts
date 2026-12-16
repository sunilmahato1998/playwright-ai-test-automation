/**
 * AI failure triage.
 * Reads the Playwright JSON report, sends each failure to Claude and asks it to
 * classify the root cause (app defect vs script issue vs flaky/environment vs
 * test data), with a suggested next step. Writes ai-reports/failure-analysis.md
 * and appends it to the GitHub Actions job summary when running in CI.
 *
 * Usage: npm run ai:analyze   (after a test run that produced reports/results.json)
 */
import fs from 'node:fs';
import { askClaude, extractJson } from './client';

interface PwError {
  message?: string;
  stack?: string;
}
interface PwResult {
  status: string;
  error?: PwError;
  errors?: PwError[];
}
interface PwTest {
  projectName: string;
  status: 'expected' | 'unexpected' | 'flaky' | 'skipped';
  results: PwResult[];
}
interface PwSpec {
  title: string;
  file: string;
  line: number;
  tests: PwTest[];
}
interface PwSuite {
  title: string;
  specs?: PwSpec[];
  suites?: PwSuite[];
}
interface PwReport {
  suites: PwSuite[];
}

interface Failure {
  title: string;
  file: string;
  line: number;
  kind: 'failed' | 'flaky';
  error: string;
}

interface Triage {
  category: 'APP_DEFECT' | 'SCRIPT_ISSUE' | 'FLAKY_OR_ENVIRONMENT' | 'TEST_DATA';
  confidence: 'high' | 'medium' | 'low';
  reason: string;
  nextStep: string;
}

const ANSI = /\u001b\[[0-9;]*m/g;

function collect(suites: PwSuite[], out: Failure[]) {
  for (const suite of suites) {
    for (const spec of suite.specs ?? []) {
      for (const t of spec.tests) {
        if (t.status !== 'unexpected' && t.status !== 'flaky') continue;
        const bad = [...t.results].reverse().find((r) => r.status !== 'passed');
        const err = bad?.error ?? bad?.errors?.[0];
        const text = (err?.message ?? err?.stack ?? 'No error message captured').replace(ANSI, '');
        out.push({
          title: spec.title,
          file: spec.file,
          line: spec.line,
          kind: t.status === 'flaky' ? 'flaky' : 'failed',
          error: text.slice(0, 2000),
        });
      }
    }
    collect(suite.suites ?? [], out);
  }
}

const SYSTEM = `You are a senior SDET triaging a failed automated test.
Classify the most likely root cause into exactly one category:
- APP_DEFECT: the application or API behaves differently from what a correct test expects
- SCRIPT_ISSUE: the test itself is wrong (outdated locator, wrong assertion, bad wait, wrong expected value)
- FLAKY_OR_ENVIRONMENT: timing, network, third-party site, or infrastructure instability
- TEST_DATA: missing, stale or conflicting data
Use ONLY the information given. If the evidence is weak, say so and set confidence to low.
Return ONLY JSON: {"category": "...", "confidence": "high|medium|low", "reason": "...", "nextStep": "..."}`;

async function main() {
  const reportPath = 'reports/results.json';
  if (!fs.existsSync(reportPath)) {
    console.error(`${reportPath} not found. Run the tests first (npm test).`);
    process.exit(1);
  }
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf-8')) as PwReport;
  const failures: Failure[] = [];
  collect(report.suites, failures);

  if (failures.length === 0) {
    console.log('No failed or flaky tests. Nothing to analyze.');
    return;
  }

  const limited = failures.slice(0, 10);
  console.log(`Analyzing ${limited.length} of ${failures.length} failures ...`);

  const lines: string[] = ['# AI failure triage', '', `Analyzed ${limited.length} of ${failures.length} failing tests.`, ''];
  for (const f of limited) {
    const prompt = `Test: ${f.title}\nFile: ${f.file}:${f.line}\nResult: ${f.kind}\n\nError:\n${f.error}`;
    let triage: Triage;
    try {
      triage = extractJson<Triage>(await askClaude(SYSTEM, prompt, 600));
    } catch (e) {
      console.error(`Could not analyze "${f.title}":`, e);
      continue;
    }
    lines.push(
      `## ${f.title}`,
      `- **File:** \`${f.file}:${f.line}\``,
      `- **Category:** ${triage.category} (confidence: ${triage.confidence})`,
      `- **Reason:** ${triage.reason}`,
      `- **Next step:** ${triage.nextStep}`,
      '',
    );
  }
  lines.push('> AI triage is a first-pass suggestion. A human should confirm before raising a defect.');

  fs.mkdirSync('ai-reports', { recursive: true });
  const out = lines.join('\n');
  fs.writeFileSync('ai-reports/failure-analysis.md', out);
  console.log('Written ai-reports/failure-analysis.md');

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, out + '\n');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
