# Archive: PRapply v1 (2026-12-01)

The first build, set aside by Mihai on 2026-12-01 ("delete the whole page"). Kept for reference only; don't restore without asking.

- `index.html`, `css/`, `js/` (app.js, logic.js, pixelblast.js = React Bits PixelBlast port with shape/repel additions), `tools/` (serve.py no-cache server, check.mjs tests), `demo.json`.
- `design/`: option boards (round 1 A/B/C rejected; round 2 D/E from the React Bits Pro reference), retired hand-built halftone.
- `DESIGN.md`: the design spec and full decisions log. `CLAUDE.md`: how entries were added.

What went wrong (read before the restart): the hero background (PixelBlast) was iterated many times without a clear picture of what Mihai wanted: box in the corner, masks, hand-built halftone ("too boring"), full-bleed with text holes ("looks horrible"). A Retina-only canvas sizing bug and a slice-replace that deleted draw calls made it worse. Ask for the exact visual target first.
