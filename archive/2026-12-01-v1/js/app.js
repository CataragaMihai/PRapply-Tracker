import { prepare, validate, byDeadline, byRelevance, relevanceLabel, parseDate, daysBetween, safeUrl } from './logic.js';
import { pixelBlast } from './pixelblast.js';

const $ = s => document.querySelector(s);
const today = new Date();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: d.getFullYear() !== today.getFullYear() ? 'numeric' : undefined });
const fmtLong = d => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const daysText = n => (n === 0 ? 'today' : n === 1 ? '1 day' : `${n} days`);
const leftText = n => (n === 0 ? 'Due today' : `${daysText(n)} left`);

// Tiny DOM builder. Strings always go in as text (data is never parsed as HTML).
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') for (const [p, val] of Object.entries(v)) el.style.setProperty(p, val);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
  return el;
}

const tag = it => h('span', { class: 'tag', style: { '--h': it.hue } }, it.category);
const ring = it => h('span', { class: `ring ${relevanceLabel(it.rel.score)}`, style: { '--p': it.rel.score }, 'aria-label': `Relevance ${it.rel.score} of 100` }, h('span', { class: 'num' }, it.rel.score));
const tasksDone = it => (it.tasks?.length ? `${it.tasks.filter(t => t.done).length} of ${it.tasks.length} tasks` : null);

let state = { open: [], archived: [], sort: 'relevance', filter: 'All' };

async function load() {
  const which = new URLSearchParams(location.search).get('data') === 'demo' ? 'demo' : 'opportunities';
  try {
    const res = await fetch(`data/${which}.json`, { cache: 'no-store' });
    const items = await res.json();
    const problems = validate(items);
    if (problems.length) console.warn('[PRapply] data problems:\n' + problems.join('\n'));
    // Skip only broken entries so one bad row never blanks the page.
    const bad = new Set(problems.map(p => p.match(/\(([^)]*)\)/)?.[1]));
    return items.filter(it => it && !bad.has(it.id ?? 'no id'));
  } catch (e) {
    console.error('[PRapply] could not load data', e);
    return null;
  }
}

function renderHero() {
  const next = [...state.open].sort(byDeadline)[0];
  const h1 = $('#headline'), sub = $('#hero-sub'), open = $('#hero-open');
  const closing = state.open.filter(it => it.rel.days <= 30).length;
  $('#open-count').textContent = `${state.open.length} open`;
  $('#pill-text').textContent = state.open.length ? (closing ? `${closing} close${closing === 1 ? 's' : ''} in the next 30 days` : 'Nothing closes this month') : 'Your tracker is empty';

  h1.replaceChildren();
  h1.classList.remove('long', 'xlong');
  if (!next) {
    h1.append('Nothing due.', h('br'), h('span', { class: 'acc' }, 'Yet'), '.');
    sub.textContent = 'Send Claude a screenshot or a few lines about an opportunity and it lands here, scored and on the timeline.';
    open.hidden = true;
    $('#hero-note').textContent = '';
    return;
  }
  const name = next.short || next.name;
  if (name.length > 40) h1.classList.add('xlong');
  else if (name.length > 20) h1.classList.add('long');
  const n = h('span', { class: 'num' }, next.rel.days);
  if (next.rel.days === 0) h1.append('Due today: ', h('span', { class: 'acc' }, name), '.');
  else h1.append(n, next.rel.days === 1 ? ' day to ' : ' days to ', h('span', { class: 'acc' }, name), '.');
  countUp(n, next.rel.days);

  const td = tasksDone(next);
  const openTasks = (next.tasks || []).filter(t => !t.done).map(t => t.text);
  sub.textContent = `Deadline ${fmtLong(parseDate(next.deadline))}.` +
    (td ? ` ${td} done.${openTasks.length ? ` Next: ${openTasks[0].replace(/\.$/, '')}.` : ''}` : '');
  open.hidden = false;
  open.textContent = `Open ${name.length > 24 ? 'details' : name}`;
  open.onclick = () => openSheet(next.id);
  $('#hero-note').textContent = `Relevance ${next.rel.score} · ${next.category}`;
}

function countUp(el, to) {
  if (reduce || to < 2) return;
  const start = performance.now(), dur = 700;
  const tick = now => {
    const t = Math.min(1, (now - start) / dur);
    el.textContent = Math.round(to * (1 - Math.pow(1 - t, 4)));
    if (t < 1) requestAnimationFrame(tick);
  };
  el.textContent = '0';
  requestAnimationFrame(tick);
}

function renderTimeline() {
  const tl = $('#tl');
  const items = [...state.open].sort(byDeadline);
  if (!items.length) {
    $('#tl-range').textContent = 'timeline';
    tl.replaceChildren(h('p', { class: 'tl-empty' }, 'Opportunities show up here as lines from today to their deadline.'));
    return;
  }
  const furthest = Math.max(...items.map(it => it.rel.days));
  const span = Math.min(365, Math.max(90, furthest + 10));
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate() + span);
  $('#tl-range').textContent = `${fmt(today)} — ${fmt(end)}`;
  const x = days => Math.max(0, Math.min(1, days / span));

  const months = [];
  for (let d = new Date(today.getFullYear(), today.getMonth() + 1, 1); d <= end; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    if (span > 200 && d.getMonth() % 2) continue; // keep labels readable on long ranges
    months.push(d);
  }
  const head = h('div', { class: 'tl-head', 'aria-hidden': 'true' },
    h('span', { class: 'tl-today' }, `Today · ${fmt(today)}`),
    months.filter(d => x(daysBetween(today, d)) < 0.94).map(d => h('span', { class: 'tl-month', style: { '--x': x(daysBetween(today, d)) } }, d.toLocaleDateString('en-GB', { month: 'short' })))
  );
  const nextId = items[0].id;
  const body = h('div', { class: 'tl-body' },
    months.map(d => h('i', { class: 'tl-gridline', style: { '--x': x(daysBetween(today, d)) }, 'aria-hidden': 'true' })),
    h('i', { class: 'tl-beam', 'aria-hidden': 'true' }),
    items.map((it, i) => {
      const marks = (it.dates || []).map(d => ({ ...d, days: daysBetween(today, parseDate(d.date)) })).filter(d => d.days >= 0 && d.days <= span && d.date !== it.deadline);
      return h('button', {
        type: 'button', class: `lane ${it.heat}${it.id === nextId ? ' next' : ''}`, 'data-id': it.id, style: { '--h': it.hue, '--i': i },
        'aria-label': `${it.name}, ${it.category}, deadline ${fmtLong(parseDate(it.deadline))}, ${leftText(it.rel.days)}`,
        onclick: () => openSheet(it.id)
      },
        h('span', { class: 'lane-name' }, it.short || it.name, h('small', {}, `${it.category} · `, h('b', {}, leftText(it.rel.days)))),
        h('span', { class: 'track', 'aria-hidden': 'true' },
          h('i', { class: 'bar', style: { '--w': `${x(it.rel.days) * 100}%` } }),
          marks.map(m => h('i', { class: 'mk', style: { '--x': `${x(m.days) * 100}%` }, title: `${m.label}: ${fmt(parseDate(m.date))}` })),
          h('i', { class: 'mk end', style: { '--x': `${x(it.rel.days) * 100}%` }, title: `Deadline: ${fmt(parseDate(it.deadline))}` })
        )
      );
    })
  );
  tl.replaceChildren(head, body);
}

function renderSide() {
  const side = $('#side');
  const byDl = [...state.open].sort(byDeadline);
  const next = byDl[0];
  if (!next) { side.replaceChildren(); side.hidden = true; return; }
  side.hidden = false;
  const others = state.open.filter(it => it !== next).sort(byRelevance).slice(0, 2);
  side.replaceChildren(
    h('button', { type: 'button', class: `card big ${next.heat}`, 'data-id': next.id, style: { '--h': next.hue }, onclick: () => openSheet(next.id) },
      h('span', { class: 'tag', style: { '--h': next.heat === 'hot' ? 340 : 290 } }, 'Next deadline'),
      next.rel.days === 0 ? h('div', { class: 'n' }, 'Today') : h('div', { class: 'n num' }, next.rel.days, h('small', {}, next.rel.days === 1 ? 'day' : 'days')),
      h('h3', {}, next.name),
      h('div', { class: 'meta' }, [fmt(parseDate(next.deadline)), tasksDone(next)].filter(Boolean).join(' · '))
    ),
    ...others.map(it => h('button', { type: 'button', class: 'card mini', 'data-id': it.id, style: { '--h': it.hue }, onclick: () => openSheet(it.id) },
      ring(it),
      h('div', {}, h('h3', {}, it.short || it.name), h('div', { class: 'meta' }, `${it.category} · ${fmt(parseDate(it.deadline))}`))
    ))
  );
}

function card(it) {
  const place = [it.org, it.location].filter(Boolean).join(' · ');
  return h('button', { type: 'button', class: `card ${it.heat}`, 'data-id': it.id, style: { '--h': it.hue }, onclick: () => openSheet(it.id) },
    h('div', { class: 'row' }, tag(it), ring(it)),
    h('h3', {}, it.name),
    place && h('div', { class: 'meta' }, place),
    h('div', { class: 'foot' },
      h('span', {}, fmt(parseDate(it.deadline)), tasksDone(it) ? ` · ${tasksDone(it)}` : ''),
      h('span', { class: `left ${it.rel.days >= 0 ? it.heat : ''}` }, it.rel.days >= 0 ? leftText(it.rel.days) : 'Closed')
    )
  );
}

function renderGrid() {
  const cats = [...new Set(state.open.map(it => it.category))].sort();
  if (!cats.includes(state.filter)) state.filter = 'All';
  $('#chips').replaceChildren(...(cats.length > 1 ? ['All', ...cats].map(c => {
    const hue = state.open.find(it => it.category === c)?.hue;
    return h('button', { type: 'button', class: 'chip', 'aria-pressed': String(state.filter === c), style: hue ? { '--h': hue } : {}, onclick: () => { state.filter = c; renderGrid(); } }, c);
  }) : []));
  document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sort === state.sort)));

  const list = state.open.filter(it => state.filter === 'All' || it.category === state.filter).sort(state.sort === 'deadline' ? byDeadline : byRelevance);
  $('#grid').replaceChildren(...(list.length ? list.map(card) : [h('div', { class: 'empty' }, h('b', {}, state.open.length ? 'Nothing in this category' : 'No open opportunities'), state.open.length ? 'Pick another filter.' : 'New ones appear here as cards.')]));

  $('#archive-count').textContent = state.archived.length;
  $('#archive').hidden = !state.archived.length;
  $('#archive-grid').replaceChildren(...state.archived.map(card));
}

// Hovering a lane lifts its card in the side column, and the other way round.
function linkHover() {
  const set = (id, on) => document.querySelectorAll(`#tl .lane[data-id="${CSS.escape(id)}"], #side .card[data-id="${CSS.escape(id)}"]`)
    .forEach(el => el.classList.toggle(el.classList.contains('lane') ? 'lit' : 'lift', on));
  for (const root of [$('#tl'), $('#side')]) {
    for (const ev of ['pointerover', 'focusin']) root.addEventListener(ev, e => { const t = e.target.closest('[data-id]'); if (t) set(t.dataset.id, true); });
    for (const ev of ['pointerout', 'focusout']) root.addEventListener(ev, e => { const t = e.target.closest('[data-id]'); if (t) set(t.dataset.id, false); });
  }
}

function openSheet(id) {
  const it = [...state.open, ...state.archived].find(x => x.id === id);
  if (!it) return;
  const sheet = $('#sheet');
  const dl = parseDate(it.deadline);
  const dates = [{ label: 'Deadline', date: it.deadline, deadline: true }, ...(it.dates || [])]
    .map(d => ({ ...d, d: parseDate(d.date), days: daysBetween(today, parseDate(d.date)) }))
    .sort((a, b) => a.d - b.d);
  const links = (it.links || []).map(l => ({ ...l, url: safeUrl(l.url) })).filter(l => l.url);
  const extra = Object.entries(it.extra || {});
  const r = it.rel;

  $('#sheet-body').replaceChildren(...[
    h('div', { class: 'sheet-top' }, tag(it), h('button', { type: 'button', class: 'close', 'aria-label': 'Close', onclick: () => sheet.close() }, '×')),
    h('div', {},
      h('h2', { id: 'sheet-title' }, it.name),
      [it.org, it.location].some(Boolean) && h('p', { class: 'meta' }, [it.org, it.location].filter(Boolean).join(' · '))
    ),
    h('div', { class: 'countdown' },
      r.days >= 0
        ? [h('span', { class: `n num ${it.heat}` }, r.days === 0 ? 'Today' : r.days), h('span', {}, `${r.days === 0 ? 'deadline' : r.days === 1 ? 'day left' : 'days left'} · ${fmtLong(dl)}`)]
        : [h('span', { class: 'n' }, 'Closed'), h('span', {}, fmtLong(dl))]
    ),
    h('p', { class: 'summary' }, it.summary),
    h('section', {}, h('h3', {}, 'Key dates'),
      h('ul', { class: 'dates' }, dates.map(d => h('li', { class: `${d.deadline ? 'deadline' : ''} ${d.days < 0 ? 'past' : ''}` },
        h('b', {}, d.label), h('span', { class: 'num' }, fmt(d.d)),
        h('small', {}, d.days < 0 ? `${daysText(-d.days)} ago` : d.days === 0 ? 'Today' : `in ${daysText(d.days)}`)
      )))
    ),
    links.length && h('section', {}, h('h3', {}, 'Links'),
      h('div', { class: 'links' }, links.map((l, i) => h('a', { class: `btn${i === 0 ? ' pri' : ''}`, href: l.url, target: '_blank', rel: 'noopener noreferrer' }, l.label, h('span', { 'aria-hidden': 'true' }, ' ↗'))))
    ),
    it.tasks?.length && h('section', {}, h('h3', {}, `Tasks · ${it.tasks.filter(t => t.done).length} of ${it.tasks.length} done`),
      h('ul', { class: 'tasks' }, it.tasks.map(t => h('li', { class: t.done ? 'done' : '' }, h('i', { 'aria-hidden': 'true' }, t.done ? '✓' : ''), h('span', {}, t.text, h('span', { class: 'visually-hidden' }, t.done ? ' (done)' : '')))))
    ),
    h('section', { class: 'breakdown' }, h('h3', {}, 'Relevance'),
      h('div', { class: 'total' }, ring(it), h('b', { class: 'num' }, relevanceLabel(r.score))),
      [['Urgency 35%', r.urgency], ['Value 35%', r.value], ['Fit 30%', r.fit]].map(([label, v]) =>
        h('div', { class: 'meter' }, h('span', {}, label), h('i', { style: { '--v': v }, 'aria-hidden': 'true' }), h('b', { class: 'num' }, v))),
      it.why && h('p', { class: 'why' }, it.why)
    ),
    extra.length && h('section', {}, h('h3', {}, 'Details'),
      h('dl', { class: 'extra' }, extra.map(([k, v]) => [h('dt', {}, k), h('dd', {}, typeof v === 'object' ? JSON.stringify(v) : v)]))
    )
  ].filter(Boolean));
  sheet.showModal();
  sheet.querySelector('.close').focus();
}

function initSheet() {
  const sheet = $('#sheet');
  // Click on the backdrop (outside the panel) closes it.
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
}

// Keep the pixel field out from behind the hero text: measure where the text ends.
let field, clear = [];

// Full-bleed pixel field with a tight hole around each piece of hero text (measured: lengths vary).
function fitFx() {
  const box = $('.hero-fx').getBoundingClientRect();
  // getBoundingClientRect includes the entrance transform; measure the drift once and undo it.
  const drift = $('#headline').getBoundingClientRect().top - (box.top + $('#headline').offsetTop);
  clear = ['#hero-pill', '#headline', '#hero-sub', '.hero-row'].map(sel => {
    const el = $(sel), e = el.getBoundingClientRect(), range = document.createRange();
    range.selectNodeContents(el);
    let right = e.left;
    for (const rc of range.getClientRects()) right = Math.max(right, rc.right); // text width, not the block's
    return { x: e.left - box.left, y: e.top - box.top - drift, w: right - e.left, h: e.height };
  });
  field.setShape({ holes: clear, pad: 18, padFade: 40, diag: [0.75, 0.55], fadeTop: 70, fadeBottom: 90, boost: 0.5 });
}

function initFx() {
  // Mihai's React Bits PixelBlast look; the shape and repel are ours.
  field = pixelBlast($('.hero-fx'), {
    variant: 'square', pixelSize: 3, color: '#B497CF', accentColor: '#9d86ff',
    patternScale: 2, patternDensity: 1.1, softness: 0.6, glow: 0.4, twinkle: 0.25, drift: 0.2,
    intro: false, edgeFade: 0, enableRipples: false,
    hoverEffect: 'none', repel: 24, repelRadius: 130,
    // the cursor only counts outside the text block
    pointerFilter: (x, y) => !clear.some(h => x > h.x - 18 && x < h.x + h.w + 18 && y > h.y - 18 && y < h.y + h.h + 18),
    onContextRestored: () => { field.destroy(); initFx(); fitFx(); }
  });
}

async function main() {
  initFx();
  initSheet();
  linkHover();
  document.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => { state.sort = b.dataset.sort; renderGrid(); }));
  const items = await load();
  if (!items) {
    $('#pill-text').textContent = 'Could not load data';
    $('#headline').textContent = 'Something broke.';
    $('#hero-sub').textContent = 'The data file could not be read. Reload the page; if it keeps happening, ask Claude to check data/opportunities.json.';
    fitFx();
    return;
  }
  Object.assign(state, prepare(items, today));
  renderHero();
  fitFx();
  document.fonts.ready.then(fitFx);
  setTimeout(fitFx, 900); // after the count-up settles the headline width
  new ResizeObserver(fitFx).observe($('.hero'));
  renderTimeline();
  renderSide();
  renderGrid();
}

main();
