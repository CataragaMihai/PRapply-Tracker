# PRapply Tracker

Mihai's opportunity tracker (mobilities, scholarships, hackathons, internships, courses, events). Static site on GitHub Pages, no build step. Brief: `overview.md`. Design: `DESIGN.md` (read before any UI change). Scoring: `profile.md`.

## Adding an opportunity (the main job)
Mihai sends a screenshot or text. Then:
1. Add one object to `data/opportunities.json`. Required: `id` (kebab-case, unique), `name`, `category`, `deadline` (YYYY-MM-DD), `summary`. Optional: `short` (hero name if `name` is long), `org`, `location`, `dates` [{label, date}], `links` [{label, url}] (application form first: it becomes the primary button), `tasks` [{text, done}], `value` 0-100, `fit` 0-100, `why` (one line on the score), `extra` {any label: value}.
2. Score `value` and `fit` against `profile.md`; urgency is computed live by the site.
3. Keep Mihai's text as given (RO or EN); don't invent dates or links. If the deadline is missing, ask.
4. `node tools/check.mjs` must print `ok`, then commit and push (Pages redeploys in ~1 min).

## Layout
- `index.html`, `css/style.css`, `js/app.js` (rendering), `js/logic.js` (pure: dates, relevance, validation), `js/pixelblast.js` (React Bits PixelBlast + PRapply shape/repel options).
- `data/demo.json`: demo data, view with `?data=demo`.
- `design/`: option boards from the design rounds and the retired hand-built halftone (`dots-halftone.js`) (not part of the site).
- Local: `python3 tools/serve.py 8765` (no-cache, so Safari doesn't keep stale JS).

## Roadmap
v1 done (this site). v2: edit notes/tasks on the site (phone + desktop) via the GitHub API.
