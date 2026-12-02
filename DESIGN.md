# DESIGN.md: PRapply Tracker (v2 rebuild)

## Intent
- Purpose: one place for every opportunity Mihai finds (mobilities, scholarships, hackathons, internships, courses, events), with deadlines, dates, links, tasks and a relevance score. Success = he never misses a deadline and sees at a glance what's next.
- The one action: open the next thing that needs doing.
- Audience and context: Mihai only, phone and desktop equally, Safari first (Retina, dpr 2). UI in English; opportunity text kept as given (RO or EN).
- 3 words: ambitious · alive · on-time.
- Dial: **2** (2026-12-02, Mihai). "Better" = **a more useful tool**: faster to scan, great on phone, less decoration.
- Reference: React Bits Pro (near-black, blue-violet → lavender, PixelBlast pixels, tight Geist headline, white pill + ghost button, framed window panels).
- Anti-references: generic AI dashboard, Jira/Asana, too busy to read, gamer RGB, **any effect behind text**.

## Direction
Kept from v1: look and colours, page structure (hero → timeline → cards → archive), detail panel, data format. Rebuilt: the hero. The pixel field is **PixelBlast used as its React Bits demo intends** (square pixels, drifting clouds with glowing cores), no frame, no mask, no shader hacks; full-bleed across the hero with the text on top in calm pockets. Theme: dark (the reference is dark, and he checks it in the evening).

## Page structure
1. **Hero:** pill "N open · M this month", headline "6 days to *Deck the Pixels.*", then **Next up**: the next 3 deadlines as compact rows (name, days left, tasks left, heat dot). Primary white pill "Open Deck the Pixels" + ghost "All ↓".
2. **Pixel field:** PixelBlast across the whole hero, behind the text; pure ambience, click ripple, no hover.
3. **Timeline window:** today beam, one lane per open opportunity, markers for every date, deadline glow by heat.
4. **All opportunities:** cards, sort (relevance / deadline), category chips. Card → detail panel.
5. **Archive:** collapsed, expired ones.

## Hero + pixel field (art direction)
- **Full-bleed:** the field fills the whole hero band edge to edge (past `.wrap`) on desktop and phone; the hero text sits on top of it. Readability comes from `#fx-calm`: a blurred stack of page-coloured shapes behind the text (one per element, one per headline line; padded 44px + 20px blur on desktop, 32px + 16px on phone, so it is ~98% opaque at the text edge). The field thins out around the words and fills every gap: top, gutters, right of the headline and pill, around and below the buttons. The shapes are re-measured when the hero resizes, fonts load or the entrance ends.
- **Desktop (≥1024):** text column left (600px); the band gets 24px extra padding top and bottom so the field has room above and below the text. Timeline window starts right below, uncovered.
- **Phone:** the field runs behind the pill, headline, Next-up and buttons; 220px of band padding below the buttons is its open stage before the timeline.
- Props (`js/app.js` initFx): square, pixelSize 4 (phone 3), #A97BF2, accent #DCC8FF, patternScale 3 (phone 4.5, the box is taller), density 1.44 (phone 1.74), edgeFade .15 (phone .12), glow .4, twinkle .25, drift .2, speed 2.5, no intro, no hover, click ripple.
- Contrast (measured over the brightest field pixel inside each text box; WebKit dpr 2, reduced-motion frame, 5-6 random seeds at 1470/1440/1024/375): Next-up 13px secondary 8.7:1, names 18.5:1, days 9.8:1, label 8.5:1, pill 18.5:1, ghost button 18:1, headline white 18:1, gradient word ≥3.26:1 (its contrast on the bare page).
- **Hover repel (mouse only):** a spring per 2x2 squares, simulated in JS (`stepSim` in pixelblast.js), read by the shader as an offset texture. The cursor shoves squares within `repelRadius` 90px outward (`repel` 12px still, up to ~40px while moving, harder the faster it moves) and drags them a little along its path; they keep momentum and wobble back (~2.2 Hz, light damping). Squares move whole; squeezed ones shrink per axis instead of overlapping; push strength varies ±25% per node so there are no perfect rings. `pointerFilter` ignores the cursor over the calm shapes. Off on touch and under reduced motion.
- Never: a frame or title bar, shader holes/masks, the `shape` option, visible dots under text.
- Reduced motion: still frame. No WebGL2: CSS dot fallback (still calmed under the text). Pauses off-screen.

## Signature moment (1, dial 2)
**Living timeline:** bars draw from the today beam to each deadline once on load (900ms ease-out-expo, 60ms stagger); hovering or focusing a lane brightens it; the nearest deadline's end marker glows magenta.
- Sleek pass (2026-12-02): hairline today beam with a white "TODAY · date" pill; 4px bars fading in from today; 10px end dot with a soft ring (magenta + glow only when hot); 8px hollow dots for other dates; days left ("12d", Big Shoulders) after each end dot, above it when the dot is in the last 15%; one-line lanes (names ellipsized, category under); uppercase 11px months, faint gridlines, no row borders.
- Phone: no sideways scroll; each lane = name + days left above a full-width bar; month ticks on top.
- Desktop: 200px name column + track; month ticks; today label on the beam.
- Reduced motion: bars drawn, no glow pulse.

## Tokens (from v1)
- Type: **Big Shoulders** (display, 700-800, uppercase, departure-board countdown) for the headline (104/56px, lh .9), H2 (56/44px), Next-up days (26px), sheet countdown (96px), score total and Archive heading. **Geist** 400-700 for everything else: H3 18px 600, body 15-17px/1.6, labels 12px 600 uppercase +0.08em, `text-wrap: pretty` on paragraphs. Tabular nums for counts and dates.
- Color (OKLCH): bg 13% .012 290 · surface 17% .016 290 · surface-2 21% .02 290 · line 28% .022 290 · text 97% .005 290 · dim 72% .02 290 · violet 62% .21 285 · lavender 80% .1 290 · magenta (urgent) 66% .24 340.
- Accent gradient on the headline's opportunity name only: #5b3bff → #8f78ff → #c2b6ff.
- Category hues: mobility 285 · scholarship 305 · hackathon 340 · internship 262 · course 320 · event 355.
- Heat: > 60 days cool violet, 15-60 lavender, < 15 magenta.
- Space 4/8/12/16/24/32/48/64. Radius: pills 999, rows 12, cards 18, windows 22.
- Motion: ease-out-expo cubic-bezier(.22,1,.36,1); 150-250ms feedback; entrances ≤ 900ms, once.

## Components and patterns
White pill (one per view) + ghost button; pill badge; framed window (title bar, no traffic-light dots); Next-up row; lane; card; relevance ring; detail panel (`<dialog>`: side sheet on desktop, full-screen on phone). Banned: effects behind text, masks on the pixel field, side-stripe borders, glass on scrolling content, gradient text other than the headline name.

## Data
`data/opportunities.json` unchanged (see `CLAUDE.md`). Relevance = 0.35 urgency (live) + 0.35 value + 0.30 fit, scored against `profile.md`.

## Skill plan
| File | Why (signal) | Phase |
|---|---|---|
| ~/.claude/skills/emil-design-eng/SKILL.md | signature moment, polish | Build |
| ~/.claude/skills/animate/SKILL.md | timeline draw-in | Build |
| IMP/spatial-design.md, IMP/responsive-design.md | every full build | Build |
| IMP/interaction-design.md | detail panel, focus | Build |
| ~/.claude/skills/performance-optimization/SKILL.md | WebGL panel | Build |
| ~/.claude/skills/break-ui/SKILL.md | data-driven UI | Audit |
| ~/.claude/skills/gstack-design-review/SKILL.md, CC/.../make-interfaces-feel-better/SKILL.md | full-build critique | Audit |
| ~/.claude/skills/review-animations/SKILL.md | moving moment | Audit |
Not routed on purpose: board sources (direction kept from the approved v1 board), apple-design (no 3D/drag), high-end-visual-design (dial 2 tool), scroll skills (no scroll scenes).

## Decisions log
- 2026-12-01: v1 direction (React Bits Pro reference, board D/E) approved; hero background failed after ~8 rounds; v1 archived to `archive/2026-12-01-v1/`.
- 2026-12-02: rebuild. Mihai: keep look, structure, detail panel; "better" = more useful tool; dial 2; PixelBlast **contained in a framed window**; phone first screen = countdown + next 3; phone pixel window below the hero; pure ambience; click ripple only.
- 2026-12-02: built. Fixed v1 bug: card `.foot` clashed with the page footer class (cards had 96px dead space); page footer is now `.page-foot`.
- 2026-12-02: framed window rejected (Mihai: "why put it in that calendar frame"; then the density-2 square block: "does it just look like a square"). Now: PixelBlast `circle` dots, pixelSize 6, no frame; desktop full hero band, density 1.4 + shape ramp (diag [1,0], leftFade [.36,.72], boost .6, soft top/bottom); phone band 260px, density 2.
- 2026-12-02: shape hack and circle mesh dropped; PixelBlast used with its demo props (square, pixelSize 4/phone 3, scale 3/2, density 1.2/1.3, edgeFade .25/.35, accentColor #E4D6FA for lit cores, glow .4, twinkle .25, drift .2, speed .6). Composition by the box only: desktop starts 40px right of the 600px text column and bleeds 20vw off the right edge; phone is a 300px band under the hero, 15% wider than the screen. No pixels under text.
- 2026-12-02: Mihai: "put it all over the section, not just one rectangle". Field now full-bleed across the hero on desktop and phone, same demo look; readability from `#fx-calm` (blurred page-coloured shapes under each text element), contrast measured and met at 1470/1440/1024/375.
- 2026-12-02: Mihai asked for the hover repel. Mouse-only `repel` 12 / radius 170, cursor ignored over the text. Fixed `pixelblast.js`: the v1 repel warped the sample position per fragment, which bent the squares into moire rings (the "weird" v1 cursor effect); each pixel now moves as a whole by the offset at its rest centre.
- 2026-12-02: Mihai: bigger repel radius, less visible outer ring, faster regeneration. Now repel 14 / radius 260 (gentler slope, no ring); spring-back easing 0.12s out (0.22s in), recovered in ~0.4s.
- 2026-12-02: Mihai: radius 10, push 30 ("i dont want to see its shadow"), regeneration faster: spring-back easing 0.07s. Result: a clean round gap under the cursor, no ring, back within 150ms.
- 2026-12-02: Mihai: the gap repel (black hole + radial streaks) looked bad. Replaced the sqrt gap map with a smooth one-to-one lens push; squeezed squares shrink instead of overlapping. repel 1 / radius 60. 60 fps in headed Chrome.
- 2026-12-02: Mihai rejected both static displacement shapes (lens = "sphere", clearing = "static ball"). Repel is now a spring simulation: squares get shoved by the moving cursor, carry momentum, wobble back. 60 fps.
- 2026-12-02: Mihai picked Big Shoulders as the display face (headline + big numbers, uppercase); Geist stays for body.
- 2026-12-02: Mihai: timeline "a bit more sleek". Thinner bars and dots, hairline beam + today pill, days label at each bar end, one-line lanes.
