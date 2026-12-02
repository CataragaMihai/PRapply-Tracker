# DESIGN.md: PRapply Tracker

## Intent
- Purpose: one place for every opportunity Mihai finds (mobilities, scholarships, hackathons, internships, courses, events), with deadlines, dates, links, tasks and a relevance score. Success = he never misses a deadline and sees at a glance what matters next.
- The one action: open the next thing that needs doing.
- Audience and context: Mihai only, phone and desktop equally, Safari first. UI in English; opportunity text kept as given (RO or EN).
- 3 words: ambitious · alive · on-time.
- Dial: 4 for the hero and timeline; cards and details stay at 2 (readable product surface).
- Reference: React Bits Pro (pro.reactbits.dev): near-black, blue-violet → lavender accent, halftone/pixel field, tight heavy grotesk headline, white pill + ghost button, framed window panels.
- Anti-references: generic AI dashboard, corporate project tool (Jira/Asana), too busy to read, gamer RGB.
- ASSUMED: layout = D on top + E below (Mihai approved the direction, did not pick between D and E; this matches his round-1 answer "timeline hero + cards").

## Direction
Round-2 board (`design/options-2.html`), D + E. One concept everywhere: **time as light**. Today is a bright beam; each opportunity is a line of light running toward its deadline, getting hotter (violet → magenta) as it nears. PixelBlast pixels are the ambient light of the page. Dark theme because the reference and brief are dark and it's checked in the evening; still measured for contrast.

## Page structure
1. **Hero (countdown wall):** pill "N open · M close this month", headline "13 days to *Erasmus+*." (accent word in the gradient, period white), one-line status (tasks left), white pill "Open <name>" + ghost "All opportunities ↓", relevance + category note. PixelBlast behind, masked away from text.
2. **Workspace (living timeline):** framed window with the timeline (today beam, one lane per open opportunity, markers for every date, deadline marker glowing) + side column: next-deadline card and the next two by relevance.
3. **All opportunities:** cards grid, sortable (relevance / deadline), filter by category. Each card opens a detail panel (summary, dates, links, tasks, relevance breakdown, extra fields).
4. **Archive:** collapsed section for expired ones.

## Signature moments
1. **Countdown wall** (hero headline)
   - Phone: headline 52–56px across 2–3 lines, fills ~45% of the first screen; dots behind the top half only; buttons full width stacked.
   - Desktop: headline 132px on the left 55%; PixelBlast fills the right half and fades under the text; framed timeline peeks in at the bottom of the first screen.
   - Motion: the number counts up to its value once on load (600 ms), lines rise in a stagger (80 ms).
   - Reduced motion: static number, no rise.
2. **Living timeline**
   - Phone: no sideways scroll. Each lane = name + category above, a full-width bar below; month ticks on top; today beam on the left edge.
   - Desktop: 200 px name column + track; bars draw in from today (1.4 s ease-out-expo); hover/focus a lane → it brightens, its card in the side column lifts; nearest deadline glows magenta and its end marker pulses slowly.
   - Reduced motion: bars drawn, no pulse.
3. **Pixel field** (React Bits PixelBlast, `js/pixelblast.js`, with PRapply additions)
   - Mihai's look: square pixels, #B497CF, glow .4, twinkle .25, drift .2, clouds that change shape. No intro burst, no ripples.
   - Layout (`shape` option, cell shader): full-bleed across the hero, density rising toward the bottom-right, left margin clean; a tight hole (18px + 40px dither fade) around each text element (pill, headline, sub-line, buttons), so the pattern flows into the gaps; top/bottom edges dissolve. Phone: same rules, so it shows top-right above the pill.
   - Hover only counts outside the text holes (`pointerFilter`): pixels slide away from the cursor (`repel` 24px, radius 130px), nothing brightens.
   - Reduced motion: still frame, no repel. No WebGL2: page works without it.

## Tokens
- Type: Geist (400/500/600/700) only. Hero 132/56px, -0.055em, 600. H2 40px -0.04em. H3 20px 600. Body 16px/1.6. Small 13–14px. Labels 12px 600 uppercase +0.08em. Tabular nums for counts and dates.
- Color (OKLCH): bg 13% .012 290 · surface 17% .016 290 · surface-2 21% .02 290 · line 28% .022 290 · text 97% .005 290 · dim 72% .02 290 · violet 62% .21 285 · lavender 80% .1 290 · magenta (urgent) 66% .24 340.
- Accent gradient (accent word only): #5b3bff → #8f78ff → #c2b6ff.
- Category hues (lane and tag tint, all in violet–magenta range): mobility 285 · scholarship 305 · hackathon 340 · internship 262 · course 320 · event 355.
- Urgency heat: > 60 days cool violet, 15–60 lavender, < 15 magenta.
- Space 4/8/12/16/24/32/48/64/96. Radius: pills 10–14, cards 20, windows 22.
- Motion: ease-out-expo cubic-bezier(.22,1,.36,1); 150–250 ms for feedback, 600–1400 ms for entrances only.

## Components and patterns
White pill (primary, one per view) + ghost button; pill badge; framed window (title bar: name left, range pill right; no traffic-light dots); lane; card; relevance ring; detail panel (side sheet on desktop, full-screen sheet on phone). Banned here: side-stripe borders, gradient text other than the hero accent word, glass on scrolling content, modals for details.

## Data (v1)
`data/opportunities.json`, one array; Claude adds entries from Mihai's screenshots/text. Required: id, name, category, deadline, summary. Optional: org, location, dates [{label, date}], links [{label, url}], tasks [{text, done}], value (0–100), fit (0–100), why, extra {any key: value}. Relevance = 0.35 urgency (computed live from days left) + 0.35 value + 0.30 fit, scored against `profile.md`.

## Skill plan
| File | Why (signal) | Phase |
|---|---|---|
| ~/.claude/skills/emil-design-eng/SKILL.md | signature moments, dial 4 | Build |
| ~/.claude/skills/animate/SKILL.md | signature moments | Build |
| IMP/spatial-design.md, IMP/responsive-design.md | every full build | Build |
| IMP/interaction-design.md | detail panel, focus | Build |
| ~/.claude/skills/performance-optimization/SKILL.md | WebGL background | Build |
| ~/.claude/skills/break-ui/SKILL.md | data-driven UI | Audit |
| ~/.claude/skills/gstack-design-review/SKILL.md | full-build critique | Audit |
| ~/.claude/skills/review-animations/SKILL.md | moving moments | Audit |
Not routed on purpose: apple-design (no 3D/drag), scroll storytelling skills (no pinned scroll scenes), imagegen (no images).

## Decisions log
- 2026-12-01: round-1 board (A Wrapped poster, B departure board, C night editorial) rejected by Mihai: colours, layout, too static.
- 2026-12-01: React Bits Pro screenshot as reference; round-2 board D/E approved ("design direction looks good").
- 2026-12-01: PixelBlast background with Mihai's props; accent-word gradient copied from React Bits "forever." at his request (overrides the gradient-text ban for that one word).
- 2026-12-01: Mihai disliked the gradient accent word sitting on the pixel field. Rule: pixels never sit behind hero text; app.js measures the text bounds and masks the field (desktop: right of the text; phone: band between header and headline).
- 2026-12-01: the pixel field's box itself is sized to the free area (not just masked), because PixelBlast reacts to the cursor anywhere inside its box (Mihai: hovering the headline moved the pattern).
- 2026-12-01: PixelBlast dropped (Mihai: a square of grids that weirdly interacts with the cursor). Replaced by a hand-built static halftone field with a slight repel. Hero spacing evened (text-box trim, one gap: 28px phone / 44px desktop). Window traffic-light dots removed.
- 2026-12-01: hand-built halftone rejected ("too boring"); PixelBlast back with its own pattern, laid out as a dithered box in the free area (Mihai: "the pattern from react bits is what i want, but distributed better").
- 2026-12-01: Mihai picked "full-bleed behind text" over split/band layouts; per-element text holes instead of one box around the text.
