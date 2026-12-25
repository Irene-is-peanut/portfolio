# AGENTS.md — Irene Li / The Toile Archive

Guidance for AI agents maintaining this repository. Read this before editing anything.

## What this project is

A static, dependency-free **Three.js three-dimensional portfolio** for fashion designer Irene Li, published on GitHub Pages.

- Replaces the playful scrapbook framing of the original Cargo mirror (`D:/code/website/`) with a quiet, architectural exhibition system.
- Preserves the original narrative: **door → room**. The homepage is now a full three-storey fashion-house elevation (limestone-plaster townhouse, arched portico, pilasters, display vitrines, piano-nobile windows, balcony, draped fabric banners, carved lettering, stepped forecourt). Clicking the doorway or "Enter the house" walks the viewer through four interconnected rooms arranged as a spiral maze of offset doorways.
- Content owner: Irene Li. All 27 artworks are real work from her archive.
- Live site: https://irene-is-peanut.github.io/portfolio/
- Repository: `Irene-is-peanut/portfolio` (public).

## Layout

```
index.html                     Door page, topbar, roombar, 2D index, about, work plate
work.html                      Complete-work page (every original of one project)
assets/css/style.css           Design tokens + UI/exhibition styles
assets/js/app.js               Door click, overlays, hash routes, index/plate loading
assets/js/work-page.js         Complete-work page: gallery build, localised copy, back links
assets/js/i18n.js              EN/ZH dictionary, detection, localStorage, change listeners
assets/js/facade.js            Three-storey townhouse façade, vitrines, banners, forecourt
assets/js/fashion-room.js       Room 01 fitting: trim, floor inlay, display table, lighting track, wall title; exports wallTitle()
assets/js/rooms-decor.js       Rooms 02–04 themed fitting: cast plinth & drape, print table & folio rail, Super 8 projector & lightbox
assets/js/room3d.js            Three.js camera, four rooms, wall mounting, loading animation
assets/js/works.js             ROOMS + WORKS catalogue; workFile() resolves each file path
assets/js/galleries.js         GALLERIES: full ordered image set per project + dimensions
assets/js/work-meta.json       Original image dimensions (w, h, bytes) for wall-mounted works
assets/fonts/                  Instrument Serif + Diatype Plus Variable (local)
vendor/three.module.min.js     Three.js r169 (local, no CDN)
works/                         byte-identical original WebP files, organized by series/project
.github/workflows/deploy.yml   GitHub Actions → Pages deployment
.nojekyll                      Disables Jekyll processing on Pages
README.md                      English project documentation
ATTRIBUTION.md                 Asset sources and licensing
```

Do not add a build step, npm dependencies, or CDN imports. Everything runs as static ES modules.

## Design system (non-negotiable)

| Role | Token / Value |
| --- | --- |
| Exhibition wall | `--plaster: #EDEBE6` (Chalk Plaster) |
| Raw canvas / loading backing | `--toile: #D8D3C8` (Raw Toile) |
| Ink & structure | `--ink: #232522` (Graphite Ink) |
| Hairline detail, bronze frames | `--bronze: #6F6249` (Oxidized Bronze) |
| Only accent | `--verdigris: #A8B7A9` (Pale Verdigris) |

- **Instrument Serif** only for wordmark, series titles, and plate titles. **Diatype Plus Variable** for navigation, captions, body text.
- Left-aligned, no cards, no shadows, no rotation, no paper textures, no tape, no stickers. Keep typography restrained; background lettering, vitrine captions, and banners on the façade are generated locally in `facade.js` from the same five tokens.
- All paths in HTML/CSS/JS are **relative** so the site works at `/portfolio/` on GitHub Pages. Never introduce absolute `/...` asset paths.

## Artwork integrity (critical)

The works are the designer's originals, not design material to edit.

1. `works/` contains **byte-for-byte copies** of files from `D:/code/website/assets/media/`. Every file's SHA-256 matches the original. Do not crop, recolor, filter, re-encode, or "optimize" them.
2. Files are organized by the original site's `main` page hierarchy with meaningful English names:
   `works/<series>/<project>/<descriptive-name>.webp`. Each project folder now holds its **complete** image set (see `assets/js/galleries.js`), not just the one or two pieces mounted on the 3D wall.
3. Only **runtime WebGL wall textures** are downscaled (≤2048px long edge) to stay within GPU limits. The 2D index (`#index`), work plates (`#work=<id>`), and the complete-work page load the original files directly.
4. When adding or moving a work, update `assets/js/works.js` (`file`, `hash`, `title`, `room`, `wall`, `u`, `maxW`, `maxH` as applicable), `assets/js/work-meta.json`, and `assets/js/galleries.js` if the project's image set changes, then verify the SHA-256 against `D:/code/website/assets/media/<hash>.webp`.
5. Galleries are keyed by the `source` field of a WORKS entry (no trailing slash). Every curated wall work must appear in its own project's gallery. Cargo sometimes uploaded the same image under two hashes, so galleries dedupe by **file content**, not by hash.

## Critical pitfalls

1. **WebGL texture loading — do not "simplify" it.** `createImageBitmap` breaks `UNPACK_FLIP_Y_WEBGL` on some backends (upside-down / mirrored artworks). `img.decoding = 'async'` plus `onload` can upload empty pixels before decode completes (black frames). Current safe path in `room3d.js`:
   `new Image()` → `await img.decode()` → draw onto a 2D canvas (`alpha: false`, white fill) → `new THREE.CanvasTexture(canvas)` with `flipY = true`, `colorSpace = SRGBColorSpace`, cap 2048. Keep this.
2. **Door overlay pointer events.** `#door` has `pointer-events: none` so dragging still reaches the canvas; `#door button, #door a { pointer-events: auto; }` restores clicks on "Enter the house", "Index", and "About". Removing that rule breaks entry. The doorway itself is also clickable in 3D via raycast.
3. **`enterRoom()` starts the camera immediately** (`gallery?.enter()`), hides the door after 360ms, then shows the topbar/roombar. Do not reintroduce a wait before camera movement. The invisible 3D doorway mesh (`doorHit.userData.enter`) bypasses `enterRoom()` entirely; both the raycast hit and `travelTo()` leaving `door` must fire `onEnterHouse` → `revealChrome()`, otherwise the camera walks into the house while the door overlay (wordmark, "Enter the house", room links) stays on screen. `chromeRevealed` guards double timers and is reset by `goHome()`.
3a. **The work page must unlock `<html>` too.** `style.css` sets `html, body { height:100%; overflow:hidden }` for the fixed 3D stage. The inline `<head>` script in `work.html` adds `html.work-page`, and the `html.work-page, body.work-page` rule resets height/overflow so the gallery scrolls. Unlocking `<body>` alone leaves the document clipped at the viewport.
4. **Loading indicators.** `room3d.js` uses one shared 256×256 `CanvasTexture` (`loadMat`, `pendingLoads`, `fadeIns`) reused by all frames, so slow connections show a spinning bronze arc + `LOADING` on a raw-toile backing instead of a blank frame. `app.js` + `style.css` handle the plate spinner (`#plate-loading`) and index image fade-in. Preserve these when changing mount/plate logic.
   4a. `loadTexture` keeps a `textureCache` keyed by `workFile(work)` so a façade vitrine and an interior wall showing the same original share one decode/upload promise. Decoding a 5k-wide WebP can take seconds on software-rendered backends; keep the cache (and its retry-on-reject) when touching the loader.
   4b. **Canvas lettering on opaque materials needs an opaque background.** `facade.js`'s `textTexture(..., { bg })` fills the canvas before drawing; the entrance banners pass `bg: '#a8b7a9'`. A transparent canvas used as `map` on a non-transparent `MeshStandardMaterial` uploads as RGB(0,0,0) — the two doorway "pillars" render solid black. `makeBanner` also sets `alphaTest = 0.05` as a second guard. `paintText()` must fill `bg` on every repaint (fonts ready / language switch).
5. **Hash routes are read once at startup.** `app.js` parses `location.hash` on module load; there is no `hashchange` listener. When testing deep links via CDP, force a full navigation (e.g. add `?v=1`).
6. **Room plan.** Walls are 4.2m high, `HALF = 5`, `EYE = 1.65`, arch `2.2 × 2.75`; room centers are `[0,0]`, `[10,0]`, `[10,-10]`, `[0,-10]`. Doorways are offset to force a spiral walk (`LEG` + `GRAPH` + `shortestPath()` drive camera travel). For the original Cargo mirror's navigation pitfalls, see `D:/code/website/AGENTS.md` — do not mix its scripts into this project.
   `ROUTE` and the final `LEG` waypoints for `zine` and `still-moving-image` are at `z = -11.5` (not `-8.2`), so the south-wall titles (y ≈ 3.4) and themed foreground furniture stay inside the arrival frame. Keep `ROOMS[].view` in `works.js` aligned.
   Interior fittings (`fashion-room.js`, `rooms-decor.js`) share the same trim, floor inlay, ceiling track and localised `wallTitle()` grammar; they are purely decorative and never enter `clickable`. Every canvas title repaints through the returned `setLanguage()` hook.
   `u` is the frame centre in metres along the wall from the room centre (10m walls, so ±5 are the edges); `mountWork()` derives the real width from `maxW`/`maxH` + `aspect`, then adds a 0.036m bronze hairline. The two entrance-wall laurel-pulse frames are intentionally equal-sized (3.0 m art width each), symmetric around `u = 0` with a 0.5m gap and equal side margins — see the calculation comment in `works.js`. Re-derive their `u` values if any `maxW`, `maxH` or aspect changes.

## Bilingual copy (EN / ZH)

- `assets/js/i18n.js` is the single source of interface text: flat `en`/`zh` dictionaries, `ZH_ROOM_NOTES`, `ZH_WORK_TITLES` (keyed by work id), and `ZH_NOTES` (keyed by the original English note). `t(key, vars)`, `roomText(room)`, `workText(work)` return the active language; **never mutate `ROOMS`/`WORKS`**.
- Static DOM copy is marked `data-i18n="key"` (textContent) or `data-i18n-attr="attr:key,attr:key"` (attributes such as `aria-label`, `content`). Dynamically built index/plate copy goes through `t()` / `roomText()` / `workText()`.
- Language resolution: saved `localStorage['toile-archive:lang']` wins, otherwise `/^zh([-_]|$)/` against `navigator.languages`. The inline `<head>` script in `index.html` does this before paint (no English flash); `initI18n()` adopts its `data-lang` value. `setLanguage()` updates `<html lang>`, repaints marked nodes, and notifies listeners.
- On change, `app.js` rebuilds the 2D index, refreshes room/plate labels, then calls `gallery.setLanguage()`; `work-page.js` repaints title/count/caption links; `room3d.js` repaints wall labels and the shared LOADING canvas, `facade.js` repaints vitrine captions and the plaque via `localText()` getters, and `fashion-room.js` repaints its wall title via `wallTitle().repaint()`. Canvas lettering needs this getter pattern — it cannot be reached by the DOM translator.
- `work.*` / `plate.all` keys are the complete-work page and plate link. `PROJECT_TITLES` in `work-page.js` holds project-level EN/ZH titles (a project is not the same thing as the first work mounted on its wall).
- The carved "IRENE LI" wordmark, vertical banner letters, artist name, and `@byir_ene` / contact values are proper names and stay untranslated. Chinese uses system CJK fallbacks defined by `html[data-lang='zh']` in `style.css`.
- When adding new UI copy, add the key to **both** dictionaries and mark the element; when adding a work, add its `id` to `ZH_WORK_TITLES` and any new note to `ZH_NOTES`. Check `node --check assets/js/*.js` and bump the `?v=N` cache-busting suffix on CSS/module imports.

## Navigation & entry points

| URL | Purpose |
| --- | --- |
| `/` | Fashion-house façade and forecourt; click the doorway or "Enter the house" |
| `?room=fashion\|sculpture\|zine\|still-moving-image` or `#room=<room>` | Jump straight into a room |
| `#index` | Equivalent 2D catalogue (also used on small screens / no-WebGL fallback) |
| `#about` | Biography, Parsons & Met-related facts, contact |
| `#work=<id>` | Direct link to a full-size original plate |
| `work.html#p=<series>%2F<project>` | Complete-work page: every original image of that project, in the original page's order |
| `work.html#p=<…>&room=<room>` | Same, with a "back to room" link that returns to `index.html#room=<room>` |

**Work-page parameters live in the hash, not the query.** Clean-URL preview servers (e.g. the WorkBuddy preview on port 3000) 301-redirect `work.html?p=…` to `/work` and **drop the query string**, which leaves the page with no project and therefore empty content. Fragments survive redirects; `work-page.js` reads `#p`/`#room` first and still accepts `?p=` for older shared links. `app.js` accepts both `?room=` and `#room=`.

Controls: drag to look, arrow keys / WASD, **click a work to navigate (same tab) to its complete-work page**, Esc to close overlays, roombar to travel between rooms. `prefers-reduced-motion` disables camera easing, the spinner animation, and plate fade-in.
`#plate` remains the single-image plate for `#work=<id>` deep links; its "View all images of this work" link and the image itself open the complete-work page.

## Local preview & GitHub environment

- Serve over HTTP, never `file://`: `npx serve -l 5173 .` or `python3 -m http.server 5173`.
- On this Windows machine, `github.com` is only reachable through **`http://127.0.0.1:7890`** (the default WorkBuddy proxy `57534` reaches `api.github.com` and `github.io`, but not `github.com`). Pass `-c http.proxy=http://127.0.0.1:7890` to git and `HTTPS_PROXY=http://127.0.0.1:7890` to gh when pushing.
- GitHub CLI is authenticated as **`Irene-is-peanut`** (active); `mlightcad` remains in keyring as a secondary account. Check `gh auth status` before repo operations.
- Deployment: push to `main` → `.github/workflows/deploy.yml` (checkout → configure-pages → upload-pages-artifact → deploy-pages). Pages source is set to **GitHub Actions** (`build_type: workflow`). `.nojekyll` must stay.

## Checklist after structural edits

1. `node --check assets/js/*.js` — no syntax errors.
2. HTTP preview + hard refresh; verify door, "Enter the room", all four rooms, `#index`, `#about`, `#work=<id>`, and `work.html#p=…` (also on a clean-URL preview server that redirects `.html` paths).
3. Verify every path in `works.js` and `galleries.js` resolves and SHA-256 still matches `D:/code/website/assets/media/`.
4. Confirm orientation on the walls (no flips) and that loading indicators appear under throttled image requests then disappear cleanly.
5. Verify both languages: browser default (`zh-CN` → Chinese, `en-US` → English), the toggle on door/topbar/index/about/plate, persistence after reload, and 3D canvas lettering on switch.
6. Commit + push to `main`; watch `gh run list --repo Irene-is-peanut/portfolio` until the Pages deployment succeeds, then check the live URL.
