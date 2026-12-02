# PRapply Tracker

PRapply Tracker is a personal dashboard for every opportunity worth applying to: mobilities, scholarships, hackathons, internships, courses and events.
Each opportunity has a deadline, key dates, links, a task checklist and a relevance score from 0 to 100.
The score mixes urgency (computed live from the days left), the value of the opportunity and how well it fits a private interest profile kept out of the repo.
The hero counts down to the next deadline and lists the next three, over an animated pixel field whose squares spring away from the cursor.
Below it, a timeline draws a line from today to each deadline, so the busy weeks are visible at a glance.
Every opportunity also gets a card you can sort by relevance or deadline and filter by category, and a card opens a detail panel with the full summary, dates, links and tasks.
Expired opportunities move to a collapsed archive on their own.
The site is plain HTML, CSS and JavaScript with no build step, served by GitHub Pages; all data lives in `data/opportunities.json`, and `?data=demo` shows sample data.
To run it locally, start `python3 tools/serve.py 8765` and open `http://localhost:8765`, and run `node tools/check.mjs` to validate the data before pushing.
New opportunities are added by Claude from a screenshot or text, following the rules in `CLAUDE.md`, and the design decisions are recorded in `DESIGN.md`.
