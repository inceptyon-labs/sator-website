# Sator website: agent notes

- The app is in `~/Development/sator`. Every claim on the site has to match its code. Check features and limits against its `README.md`, and check `src/pages/privacy.astro` against every request the app makes (`Updater.swift`, `Polar.swift`, `Arranging.swift`) when any of them changes.
- `src/data/release.json` is written by `npm run sync-release`. Don't edit it by hand.
- The apps in the demo are made up, and so are the ones in the screenshots. Never use a screenshot of a real Home Screen.
- The home page must not be cached at the edge (`public/_headers`). A cached page asks for `/_astro` files that the next deploy removes.
- Web Analytics is on for all of `inceptyon.io`, and the privacy page says this site has none. A Cloudflare configuration rule for `sator.inceptyon.io` keeps the script off these pages, and email addresses readable without JavaScript. To check, look for `cloudflareinsights` in the live pages with a browser's user agent; plain `curl` doesn't get the script.
- The site is the Cloudflare Pages project `sator-website`. Every push to `main` deploys it.
- Both demos have to work with the keyboard, by touch, and with reduced motion, and every page has to be readable without JavaScript.
- Copy is plain and short: no em dashes, no invented numbers or quotes, and limits are stated. Never explain the name Sator.
