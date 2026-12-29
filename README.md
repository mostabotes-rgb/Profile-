# Portfolio
Static site, no build step: `index.html`, `css/style.css` (includes print), `js/app.js`, `data/content.json`.

**Run locally:** `python3 -m http.server`, then open http://localhost:8000 (opening index.html directly blocks JSON loading).

**Edit `data/content.json`** (text is `["English","العربية"]` or one string; empty fields are hidden):
- Names, headline, contacts, CV link: `identity`.
- Certificate: copy an entry in `certifications`; `cat` must be a key in `categories`. `showId: true` reveals the ID.
- Publication / project / experience: add to the `items` of the `research`, `projects` or `experience` section. Status e.g. `["Submitted","قيد المراجعة"]`. Keywords go in `list`. Copy citation appears once `authors`, `year`, `title`, `journal` are filled.
- Experience `meta` order: employer, type, start, end; responsibilities and achievements go in `list`.

**Colours and fonts:** variables at the top of `style.css`; font link in `index.html` (IBM Plex, SIL OFL).

**Publish:** push these files to a GitHub repository, then Settings → Pages → Deploy from a branch → `main`, root. To update, edit and push. After publishing, add `<link rel="canonical">` and `og:url` with your real address.

**Still to fill:** both names; all contacts and CV link; GRH institution, date, status; all experience details; publication 1 journal, DOI, URL, date, abstract (`text`); publication 2 official title and details; certificate dates and links; exact Metrica Sports title; project repository, demo, screenshots (files in `assets/`).
