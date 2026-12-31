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
