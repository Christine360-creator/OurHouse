
# Family Hub — Static 3-page site (ready for GitHub)

This repository is a simple, static family hub designed for Fire TV / browser display.  
It contains 3 pages that auto-rotate every **3 minutes** by default:
- `index.html` — Calendar (month view), weather (multi-day) and a left photo carousel.
- `meal.html` — 2-week meal plan and theme switcher (Halloween / Christmas / Default).
- `photo.html` — Fullscreen photo viewer (carousel) with a mini calendar in the top-right.

## How to use / Customize (no coding required after setup)
### Photos
- Add image files (jpg/png/svg) to the `/photos` folder.
- Create `/photos/manifest.json` listing filenames in order, e.g.:
```json
{ "files": ["photo1.jpg","photo2.jpg"] }
```
If no manifest is present, the three placeholder SVGs will be used.

### Calendar
The site reads events from `data/events.json` by default. The format is a simple array of events:
```json
[
  {"date":"YYYY-MM-DD","title":"Event title","time":"HH:MM"},
  ...
]
```
**Apple Calendar / Google Calendar**:
- Export or publish an ICS from Apple Calendar or Google Calendar.
- Convert ICS to the `events.json` format (two easy ways):
  1. Use a small online ICS→CSV→JSON converter and paste result into `data/events.json`.
  2. Manually copy important events into `data/events.json` (this is one-time or occasional).
I included sample events to get you started.

### Meal plan
- Edit `data/mealplan.json` for a two-week plan. Each week has `days` array (7 items).
- Alternatively, publish a Google Sheet to CSV and replace `data/mealplan.json` with a fetched CSV parsed into JSON (advanced).

### Weather
- The site uses **Open-Meteo** (no API key required) to fetch a multi-day forecast. You can change the coordinates in `config.json` to your location (latitude, longitude).

### Themes & Animations
- Theme switcher buttons on the Meal page toggle theme accents (borders/colors). The default theme is blue-green. Halloween and Christmas alter accents — you can customize CSS variables in `assets/css/styles.css`.
- To add a seasonal animation (confetti, falling leaves), edit `meal.html` and include custom CSS/JS inside `.theme-frame` areas (examples in comments).

### Lists & Checklists
- The meal page includes an interactive checklist that persists in the browser using `localStorage`. The site is mobile-friendly so you can open the GitHub Pages URL on your phone and mark items.

### Auto-refresh & Rotation
- Pages auto-rotate every `rotationSeconds` (in `config.json`) — default 180s. The site auto-refreshes every `autoRefreshMinutes` (default 60).

### Fire TV setup
- Host the site on GitHub Pages or a simple web server.
- Open the site in the Fire TV Silk or Firefox browser (landscape). Add to home or set as a pinned tab for kiosk-like display.
- The site is responsive and optimized for 1080p.

### GitHub
- Repo name suggestion: `family-hub`. License: MIT (feel free to change).
- After editing photos or JSON files, commit & push — GitHub Pages will update (if used).

## Advanced integrations (optional)
- **Google Calendar**: publish an ICS and convert to `events.json` (see Calendar section).
- **Google Sheets meal/list**: publish the sheet to CSV and write a tiny fetch+parser (I can add this for you).
- **Better weather or paid APIs**: OpenWeather or Weatherbit provide prettier widgets but often require API keys (free tiers available). The current Open-Meteo approach costs nothing and works reliably.

## What I included
- `index.html`, `meal.html`, `photo.html`
- `assets/css/styles.css`
- `assets/js/app.js`
- `config.json`
- `data/events.json` (sample)
- `data/mealplan.json` (sample 2-week)
- `/photos` with three placeholder SVGs
- This `README.md`

---
If you want, I can now:
1. Add a small script to auto-convert a published Google Calendar ICS into the required `events.json` format (I can include a client-side converter).  
2. Add a small Google Sheets CSV fetcher to automatically populate `mealplan.json`.  
3. Replace the placeholder images with real images if you upload 3–10 photos here (I'll embed them).

Tell me which (1/2/3) you want me to add now and I'll include it in the ZIP. Or say “build the ZIP” and I’ll package what’s here for download.
