// Pure logic: dates, relevance, validation. No DOM, so tools/check.mjs can test it in Node.

const DAY = 86400000;

export const CATEGORY_HUE = {
  mobility: 285, exchange: 285, scholarship: 305, hackathon: 340,
  internship: 262, course: 320, 'summer school': 320, event: 355, conference: 355, competition: 340, fellowship: 305
};
export const hueFor = category => CATEGORY_HUE[String(category || '').toLowerCase()] ?? 292;

// "YYYY-MM-DD" -> local midnight Date (no timezone drift).
export function parseDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.getMonth() === +m[2] - 1 ? d : null;
}

export const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export const daysBetween = (from, to) => Math.round((startOfDay(to) - startOfDay(from)) / DAY);

// 100 at <= 7 days, falling linearly to 10 at 90+ days (see profile.md).
export function urgency(daysLeft) {
  if (daysLeft <= 7) return 100;
  if (daysLeft >= 90) return 10;
  return Math.round(100 - ((daysLeft - 7) * 90) / 83);
}

export function relevance(item, today) {
  const days = daysBetween(today, parseDate(item.deadline));
  const u = urgency(days);
  const v = clampScore(item.value);
  const f = clampScore(item.fit);
  return { score: Math.round(0.35 * u + 0.35 * v + 0.3 * f), urgency: u, value: v, fit: f, days };
}

const clampScore = n => (Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 50);

// cool > 60 days, warm 15-60, hot < 15
export const heat = days => (days < 15 ? 'hot' : days <= 60 ? 'warm' : 'cool');

export const relevanceLabel = score => (score >= 75 ? 'High' : score >= 50 ? 'Medium' : 'Low');

// Only http(s) links are rendered; anything else is dropped.
export function safeUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null;
  } catch {
    return null;
  }
}

// Returns a list of problems; empty list = valid.
export function validate(items) {
  const problems = [];
  if (!Array.isArray(items)) return ['data must be an array'];
  const ids = new Set();
  items.forEach((it, i) => {
    const at = `#${i} (${it?.id ?? 'no id'})`;
    if (!it || typeof it !== 'object') return problems.push(`${at}: not an object`);
    for (const k of ['id', 'name', 'category', 'deadline', 'summary']) if (!it[k]) problems.push(`${at}: missing ${k}`);
    if (it.id && ids.has(it.id)) problems.push(`${at}: duplicate id`);
    ids.add(it.id);
    if (it.deadline && !parseDate(it.deadline)) problems.push(`${at}: deadline must be YYYY-MM-DD`);
    for (const d of it.dates || []) if (!parseDate(d.date)) problems.push(`${at}: date "${d.label}" must be YYYY-MM-DD`);
    for (const l of it.links || []) if (!safeUrl(l.url)) problems.push(`${at}: link "${l.label}" is not an http(s) URL`);
    for (const k of ['value', 'fit']) if (it[k] != null && !(it[k] >= 0 && it[k] <= 100)) problems.push(`${at}: ${k} must be 0-100`);
  });
  return problems;
}

// Splits into open (deadline today or later) and archived, each item enriched with relevance.
export function prepare(items, today) {
  const open = [], archived = [];
  for (const it of items) {
    const r = relevance(it, today);
    const row = { ...it, rel: r, hue: hueFor(it.category), heat: heat(r.days) };
    (r.days >= 0 ? open : archived).push(row);
  }
  archived.sort((a, b) => b.deadline.localeCompare(a.deadline));
  return { open, archived };
}

export const byDeadline = (a, b) => a.rel.days - b.rel.days || b.rel.score - a.rel.score;
export const byRelevance = (a, b) => b.rel.score - a.rel.score || a.rel.days - b.rel.days;
