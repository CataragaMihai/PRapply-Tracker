// Halftone dot field for the hero. A static pattern: dot size follows a smooth falloff
// (big in the middle of the free area, shrinking to nothing at its edges and near the text).
// Hovering the pattern pushes nearby dots slightly away; they spring back when the cursor leaves.

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// 0..1 dot weight at (x, y). Pure, so tools/check.mjs can test it.
// area: { w, h, clearX, top, clearY, phone }
export function weight(x, y, a) {
  if (a.phone) {
    // Band between the header (top) and the headline (clearY), stronger toward the right.
    const band = smooth(a.top, a.top + 28, y) * (1 - smooth(a.clearY - 56, a.clearY, y));
    return band * (0.2 + 0.8 * smooth(0, a.w, x));
  }
  if (x < a.clearX) return 0;
  const free = a.w - a.clearX;
  const ax = a.clearX + free * 0.6, ay = a.h * 0.46;
  const d = Math.hypot((x - ax) / (free * 0.62), (y - ay) / (a.h * 0.58));
  return (1 - smooth(0.2, 1, d)) * smooth(a.clearX, a.clearX + 120, x);
}

export function dotField(host, { gap = 13, maxR = 2.7, repel = 9, radius = 120 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const area = { w: 0, h: 0, clearX: 0, top: 0, clearY: 0, phone: false };
  let dots = [], raf = 0, last = 0;
  const pointer = { x: 0, y: 0, on: false };

  function layout() {
    const r = host.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    area.w = r.width; area.h = r.height;
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    canvas.style.width = `${r.width}px`; canvas.style.height = `${r.height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = [];
    for (let y = gap / 2; y < area.h; y += gap) {
      for (let x = gap / 2; x < area.w; x += gap) {
        const w = weight(x, y, area);
        if (w > 0.06) dots.push({ x, y, w, ox: 0, oy: 0 });
      }
    }
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, area.w, area.h);
    for (const d of dots) {
      // lavender at the edges, brighter violet-white toward the dense middle
      ctx.fillStyle = `oklch(${62 + d.w * 20}% ${0.13 + d.w * 0.04} 292 / ${0.25 + d.w * 0.7})`;
      ctx.beginPath();
      ctx.arc(d.x + d.ox, d.y + d.oy, Math.max(0.6, maxR * d.w), 0, 6.2832);
      ctx.fill();
    }
  }

  // Cursor counts only over the pattern area, never over the hero text.
  const overPattern = (x, y) => x >= 0 && y >= 0 && x <= area.w && y <= area.h &&
    (area.phone ? y < area.clearY : x > area.clearX);

  function frame(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    const ease = 1 - Math.exp(-dt / 0.12);
    let moving = false;
    for (const d of dots) {
      let tx = 0, ty = 0;
      if (pointer.on) {
        const dx = d.x - pointer.x, dy = d.y - pointer.y, dist = Math.hypot(dx, dy);
        if (dist < radius && dist > 0.01) {
          const f = (1 - dist / radius) ** 2 * repel;
          tx = (dx / dist) * f; ty = (dy / dist) * f;
        }
      }
      d.ox += (tx - d.ox) * ease; d.oy += (ty - d.oy) * ease;
      if (Math.abs(tx - d.ox) > 0.05 || Math.abs(ty - d.oy) > 0.05) moving = true;
    }
    draw();
    raf = moving ? requestAnimationFrame(frame) : 0;
  }
  const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };

  function onMove(e) {
    const r = host.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top, on = overPattern(x, y);
    if (!on && !pointer.on) return;
    Object.assign(pointer, { x, y, on });
    wake();
  }
  const onLeave = () => { if (pointer.on) { pointer.on = false; wake(); } };

  if (!still) {
    addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') onLeave(); });
  }
  new ResizeObserver(layout).observe(host);

  return {
    // Free area the pattern may use, measured by the page (text bounds).
    setArea(next) { Object.assign(area, next); layout(); }
  };
}
