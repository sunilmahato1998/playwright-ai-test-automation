/**
 * AI-assisted test design.
 * Reads a requirement document and asks Claude for structured test cases
 * (positive, negative, boundary), then writes JSON + Markdown to ./generated.
 *
 * Usage: npm run ai:generate -- requirements/checkout.md
 */
import fs from 'node:fs';
import path from 'node:path';
import { askClaude, extractJson } from './client';

interface TestCase {
  id: string;
  title: string;
  type: 'positive' | 'negative' | 'boundary';
  priority: 'P1' | 'P2' | 'P3';
  preconditions: string;
  steps: string[];
  expected: string;
  automationCandidate: boolean;
}

const SYSTEM = `You are a senior QA engineer designing test cases from requirements.
Return ONLY a JSON array, no prose and no markdown fences.
Each item must have: id (TC-001 style), title, type (positive|negative|boundary),
priority (P1|P2|P3), preconditions, steps (array of strings), expected,
automationCandidate (boolean).
Cover positive, negative and boundary scenarios. Do not invent features that
are not implied by the requirement. Keep each test case atomic.`;

async function main() {
  const input = process.argv[2] ?? 'requirements/checkout.md';
  if (!fs.existsSync(input)) {
    console.error(`Requirement file not found: ${input}`);
    process.exit(1);
  }
  const requirement = fs.readFileSync(input, 'utf-8');
  console.log(`Generating test cases from ${input} ...`);

  const reply = await askClaude(SYSTEM, `Requirement:\n\n${requirement}`, 4000);
  const cases = extractJson<TestCase[]>(reply);

  fs.mkdirSync('generated', { recursive: true });
  const base = path.basename(input, path.extname(input));
  fs.writeFileSync(`generated/${base}.testcases.json`, JSON.stringify(cases, null, 2));

  const md = [
    `# Test cases for ${base}`,
    '',
    '| ID | Title | Type | Priority | Automate |',
    '|---|---|---|---|---|',
    ...cases.map(
      (c) => `| ${c.id} | ${c.title} | ${c.type} | ${c.priority} | ${c.automationCandidate ? 'Yes' : 'No'} |`,
    ),
    '',
    ...cases.flatMap((c) => [
      `## ${c.id}: ${c.title}`,
      `- **Preconditions:** ${c.preconditions}`,
      '- **Steps:**',
      ...c.steps.map((s, i) => `  ${i + 1}. ${s}`),
      `- **Expected:** ${c.expected}`,
      '',
    ]),
  ].join('\n');
  fs.writeFileSync(`generated/${base}.testcases.md`, md);

  console.log(`Created ${cases.length} test cases in generated/${base}.testcases.(json|md)`);
  console.log('Review them manually before automating: AI output is a draft, not a source of truth.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
