# sator-website

The website for [Sator](https://github.com/inceptyon-labs/sator), a Mac menu bar app that arranges an iPhone or iPad Home Screen. It's live at [sator.inceptyon.io](https://sator.inceptyon.io).

## Work on it

Needs Node 22.23.4 or later.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # writes dist/
npm run preview  # serves dist/
```

After cloning, turn on the secret check that runs before each commit (it needs `gitleaks`):

```bash
git config core.hooksPath .githooks
```

## After a Sator release

Sator's release script updates the version and download link here and pushes them. Cloudflare Pages builds and deploys every push to `main`. If that step failed, do it by hand, then commit and push:

```bash
npm run sync-release
```

This writes the latest release's version, size and download link to `src/data/release.json`.

## What's where

- `src/pages`: the pages
- `src/data`: links, the release, and the made-up apps in the demo
- `src/scripts`: the Home Screen demo and the review demo
- `src/assets`: the icon, and screenshots from Sator's `docs/images`

It's a static [Astro](https://astro.build) site with Tailwind CSS and [Motion](https://motion.dev). The fonts are Jost and Public Sans, under the SIL Open Font License (`public/fonts/OFL.txt`). The icons in the demo are from [Phosphor](https://phosphoricons.com), under the MIT license.

## License

[AGPL-3.0](LICENSE)
