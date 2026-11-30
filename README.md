# Notion widgets

Small static pages embedded into Notion (`/embed`) via GitHub Pages.

- `naming/` — creative naming trainer (5 modes). Naming parts, order and example pools are at the top of the script in `naming/index.html`.
- `compliance/` — White compliance trainer: 26 comic two-panel creatives × 1:1 / 9:16 (`img/`), answers in `cases.json`. Art made in Honeymator, composed in Figma (Materials 2.0 → Test 2.0).

Local preview: `node tools/serve.cjs 5185` → http://localhost:5185/naming/
- `team/` — animated "team cats" scene (beta: cats only). Reads `team/data.json`, which the `Sync team cats from Notion` workflow refreshes every ~10 min from the Notion «Команда» database (repo secret `NOTION_TOKEN`, repo variable `NOTION_TEAM_DB`).
