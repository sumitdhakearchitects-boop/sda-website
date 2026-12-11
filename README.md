# Sumit Dhake Architects — Official Portfolio Website

Editorial architectural showcase website for **Sumit Dhake Architects (S D Architects)** across Pune & Nashik (`www.sdarchitects.in` · `info@sdarchitects.in` · `020 4412 5494`).

## Pages & Structure
- `index.html` — Landing showcase (`Aurelia Crown` hero slideshow, About Us & Metrics, Leadership `#000000` portrait strip, Our Portfolio 4-chapter gallery, Methodology & Inquiry, 3-column Footer)
- `developments.html` — Residential & Commercial showcase (`10` high-rise, retail podium & IT campus projects from `01 Prism Nexus IT Park` to `10 Pushkaraj Apartment`)
- `bungalows.html` — Bungalows & Houses showcase (`7` bespoke bungalows, farmhouses & courtyard estates across Alibaug, Bhusawal, Igatpuri, Chakan, Dhule, Nashik & Varangaon)
- `interiors.html` — Interiors showcase (currently set to **Coming Soon** via `"comingSoon": true`)
- `styles.css` — Balanced Smoked Obsidian (`#11100e` / `#13110f` / `#000000`) & Matte Limestone (`#ebe5da`) palette with Champagne Brass (`#c8ad7f`) and Umber-Bronze (`#7a5528`) accents
- `app.js` — Hero Ken Burns slider, alternating chapter spreads, uncropped folio layouts, full-screen Case Study dossier modal, inquiry brief builder, and architectural viewfinder cursor
- `data/projects.json` & `data/projects.js` — Studio profile, hero slides, category metadata, and project dossiers
- `sync_data.ps1` — Regenerates `data/projects.js` from `data/projects.json` so all pages work both via web server and direct local `file://` open

## Publishing Bungalows or Interiors Later
1. Drop your web-ready renders into `assets/projects/`.
2. Update the `"bungalow"` or `"interior"` entries inside `data/projects.json` (set `"isSample": false`) and switch `"comingSoon": false` on that category under `"categories"`.
3. Run `powershell -ExecutionPolicy Bypass -File .\sync_data.ps1`.
