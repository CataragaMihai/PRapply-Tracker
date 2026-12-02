Problem: I stumble on a bunch of opportunitites, such as mobilities, scolarships, hackathons. The problem is my limited ability to keep track of them: deadlines, requirements, dates, tasks and so on. 

Solution: I could just use my notes app. But  i want smth more spontaneous, flxible and wiht a better UI. Lets build a tracker. I take a screenshot or basic overview text of oportunity and give it to you and by pushing on github you upload it to a private github repo that runs the UI on pages. there shouldnt be a fixed strcuture, but it woulf be helpgfull to have Name, Deadline, and basic overview. It should have a relancy tag, that is calculated by you by taking into account when is the deadline, is the prize or experince worth it and is it smth from my field of interests.

The webapp should be interactive, wiht a line tracker spanning from current date to the deadline and the possibility to add notes (although i am wondering if we could implement that since it depends how to sync the info from my phone or desktp to a static guthub pages webapp).

Design wise i want a purple ish, magenta dark ish wiht white text overview. Interactive bits, dots, gradients. the website should feel modern cool.

## Decisions (2026-12-01)
- Repo and GitHub Pages site are public. Fine, nothing sensitive.
- Each opportunity has: name, deadline, short overview, relevance tag, links (application form, official page), every key date (deadline, results, event), and a task checklist. Other fields are optional and free-form.
- Expired opportunities move to an archive.
- Relevance = how close the deadline is + how much the prize/experience is worth + fit with my interests. Scored from `profile.md`, and the page shows the breakdown.

## Roadmap
- v0: data files + static site on Pages. I send a screenshot or text, Claude adds the entry, commits and pushes. A list of cards with name, deadline, relevance, links.
- v1: the interactive part: timeline line from today to each date, filters and sorting, full purple/magenta design (dots, gradients, motion).
- v2: notes and tasks edited on the site (phone + desktop), saved to the repo through the GitHub API.
