# 2027 updates

Changes made to the project since the original university version.
That version is frozen at the git tag `uni-original`.

## 31 December 2026: dependency security fixes

`npm audit` went from 42 vulnerabilities to 0. No application code was changed.

1. **`npm audit fix`** (42 to 10): updated packages within their existing version ranges.
2. **vite / esbuild** (10 to 7)
   - `vite` 3.2.11 to 6.4.6
   - `vite-plugin-static-copy` 0.7.0 to 2.3.2
   - Renamed `vite.config.js` to `vite.config.mjs` (same contents), because the
     patched plugin is ESM-only. Updated the filename in the README.
3. **sqlite3 / tar** (7 to 0)
   - `sqlite3` stays at 5.1.7.
   - Added `overrides` in `package.json` so it uses `tar` 8.2.3 and `node-gyp` 13.
   - `npm install` shows an "Unsupported engine" warning on Node 18, because `tar` 8
     officially needs Node 22 or later. Installing and compiling both worked on 18.19.1.

### Known issues, not changed

- Node 18 no longer gets security fixes.
- `npm run lint` fails: there is no `examples` folder, and ESLint can't parse `main.js`.
- `index.html` loads OpenLayers from a CDN and a local jQuery, which `npm audit` doesn't check.
- `node_modules` is committed to git.

## 31 December 2026: startup fixes

1. **Map was grey until a button was clicked** (`main.js`): the colouring code waited for a
   `load` event on `document`, which browsers never fire there. It now runs when the postcode
   districts finish loading. This bug was in the original version.
2. **`npm start` now runs everything** (`scripts/start.mjs`): it starts the API (port 3000) and
   the map (port 5173) together, and stops both together. Before, it only started the map.
3. **README**: corrected the setup steps, which mentioned a `server.js` that isn't in the repo.

## 31 December 2026: sidebar fixes (`main.js`)

Both bugs were in the original version.

1. **Clicking a postcode did nothing**: the code resized the month timeline bar, which is
   commented out in `index.html`, so it crashed before opening the sidebar. It now skips that
   step when the bar isn't on the page.
2. **Sidebar could show another district's scores**: if the mouse moved while the scores were
   loading, it used the district under the mouse. It now always uses the one that was clicked.

## 31 December 2026: month timeline restored (`index.html`)

- Uncommented the JAN to DEC bar, so the page matches the dissertation screenshots
  (Figures 5.3 and 5.4). It is only visual: picking a month highlights it but doesn't change
  the map, because there are no monthly scores behind it.

## 31 December 2026: old domain (`README.md`)

- The README now says the site is no longer hosted, and warns that `livability-index.com` (linked
  in the dissertation) was registered by someone else on 20 October 2026.
