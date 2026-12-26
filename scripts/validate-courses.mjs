import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const coursesPath = resolve(process.cwd(), 'src/data/courses.ts');
const marksDir = resolve(process.cwd(), 'src/marks');
const source = readFileSync(coursesPath, 'utf8');

// Extract exported course object blocks and verify each has a valid `mark` field
// pointing to an existing SVG file in src/marks/.
const courseMatches = [...source.matchAll(/export const \w+Course = \{([\s\S]*?)\n\};/g)];
if (courseMatches.length === 0) {
  console.error('validate-courses: no course definitions found in src/data/courses.ts');
  process.exit(1);
}

const errors = [];
const seenMarks = new Set();

for (const [, block] of courseMatches) {
  const idMatch = block.match(/\bid:\s*'([^']+)'/);
  const markMatch = block.match(/\bmark:\s*'([^']+)'/);
  const id = idMatch?.[1] ?? '(unknown)';
  const mark = markMatch?.[1];

  if (!mark) {
    errors.push(`Course "${id}" is missing a \`mark\` field.`);
    continue;
  }
  if (seenMarks.has(mark)) {
    errors.push(`Course "${id}" reuses mark "${mark}".`);
  }
  seenMarks.add(mark);

  const file = mark.endsWith('.svg') ? mark : `${mark}.svg`;
  const svgPath = resolve(marksDir, file);
  if (!existsSync(svgPath)) {
    errors.push(`Course "${id}" references missing mark file: src/marks/${file}`);
  }
}

if (errors.length > 0) {
  console.error('Course mark validation failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(`Validated ${courseMatches.length} course marks.`);
