# Architecture

## Static hosting

GitHub Pages serves the files directly from the repository root. No backend, database server, build step, CDN, analytics, tracking, cookies, or account is used. All application URLs are relative to the repository path. The browser runs the original site interactions and the toolkit scripts in `assets/js/`; styles are in `assets/css/`.

The five `data/*.json` files contain the original site and dashboard fragments, download templates where applicable, and stable identifiers for saved items. The site renders these same-origin files in the browser. The original HTML fragments are retained as a no-JavaScript fallback, and the JSON is also embedded in `index.html` for browsers that restrict fetching files from a local folder. When maintaining content, update the JSON, its embedded copy, and the corresponding static fallback together; escape `<` as `\u003c` inside embedded JSON. Keep existing identifiers stable even if labels or ordering change, and update the service-worker cache version for each release. The self-contained dashboard download is assembled locally from these data files; it requires no server or extra files.

Open `index.html` directly from a local folder, keeping the files together, or serve this directory with any static server. Browser storage for a `file:` URL is browser-dependent and separate from the hosted site.

## On this device

Entries stay on this device and browser and are never sent anywhere. The main page saves checklist progress, budget entries, and emergency-plan fields in localStorage only after the visitor selects device saving. The user can stop saving and clear both saved and current entries at any time through the confirmation dialog. Anyone with unlocked access to the device and browser profile could view the entries. Clearing browser site data deletes them; storage can also be unavailable, evicted, or temporary in private browsing. There is no import, export, synchronization, or application clipboard path for personal entries. Search is built from public content in memory; search terms are not sent or saved.

The older downloadable dashboard is independent of the page and retains its original session-only behavior, including contacts. Its entries are not synchronized with the website. Printing from either page produces only a blank emergency-plan template, never entered values or calculated totals. Opening an outside link or calling a number uses that external service, and phone calls require a working connection.

## Offline

On HTTPS or localhost, the service worker caches the complete core and fallback page on the first successful online visit. The ready message appears after activation. Subsequent visits can use the core with the network off; external sites, phone services, and content not included in the repository are not cached. Libraries, courses, maps and a private helper described as future work are not currently supplied. First-time visits require a connection unless opening a previously saved complete local folder or standalone dashboard.

Cache installation is all-or-nothing. The active cache is retained if an update fails; an installed update waits until existing pages close, then activates and removes older toolkit caches. Change the cache version whenever core files change. Browsers may clear offline caches, so users should keep a standalone download or printed blank template when reliability matters.

## Possible self-hosting

A future self-hosted version could distribute reviewed, versioned offline content packs or run entirely on a user's own hardware. A server, local network service, mapping engine, or language model is not part of this site, and would need separate privacy, security, accessibility, content and maintenance review.
