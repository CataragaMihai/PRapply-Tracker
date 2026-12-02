// Self-check: logic asserts + validates the data files. Run: node tools/check.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { urgency, relevance, parseDate, daysBetween, heat, safeUrl, validate, prepare } from '../js/logic.js';

const today = new Date(2026, 11, 1);
assert.equal(urgency(0), 100);
assert.equal(urgency(7), 100);
assert.equal(urgency(90), 10);
assert.equal(urgency(400), 10);
assert.ok(urgency(30) > urgency(60));
assert.equal(parseDate('2026-02-30'), null);
assert.equal(parseDate('14.12.2026'), null);
assert.equal(daysBetween(today, parseDate('2026-12-14')), 13);
assert.equal(relevance({ deadline: '2026-12-05', value: 100, fit: 100 }, today).score, 100);
assert.equal(relevance({ deadline: '2026-12-05' }, today).score, Math.round(35 + 0.35 * 50 + 0.3 * 50));
assert.equal(heat(14), 'hot');
assert.equal(heat(60), 'warm');
assert.equal(heat(61), 'cool');
assert.equal(safeUrl('javascript:alert(1)'), null);
assert.ok(safeUrl('https://example.org/apply'));
const p = prepare([{ id: 'a', deadline: '2026-11-30' }, { id: 'b', deadline: '2026-12-01' }], today);
assert.deepEqual([p.open.map(x => x.id), p.archived.map(x => x.id)], [['b'], ['a']]);

let failed = false;
for (const file of ['data/opportunities.json', 'data/demo.json']) {
  const problems = validate(JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url))));
  if (problems.length) { failed = true; console.error(`${file}:\n  ${problems.join('\n  ')}`); }
}
if (failed) process.exit(1);
console.log('ok: logic + data valid');
