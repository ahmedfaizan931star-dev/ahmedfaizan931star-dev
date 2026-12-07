# Faizan Ahmed · portfolio

A static, semantic HTML portfolio built with Vite. The hero projects a lit, depth-sorted 3D sculpture onto canvas without a framework runtime, WebGL, or CDN assets. It reacts to the pointer, offers a keyboard-operable pause button, and stops offscreen. A local SVG provides the artwork with reduced motion or JavaScript disabled. Two project illustrations link to working experiences, and the six-second Afterlight study loads only when played.

## Development

```sh
npm ci
npm run dev
npm test
npm run preview
```

`npm run build` outputs the site to `dist`. This repository contains the source; the site does not need to be hosted to preview it locally.

For optional browser checks, run `pip install playwright`, `python -m playwright install chromium`, then `python scripts/browser_test.py` while the preview server is running on port 4288 (`npm run preview -- --port 4288`).

## GitHub Pages
     
Publish the root of the `gh-pages` branch. Under repository **Settings → Pages**, choose **Deploy from a branch**, select **gh-pages** and **/(root)**, then **Save**. The intended URL is https://ahmedfaizan931star-dev.github.io/ahmedfaizan931star-dev/. The publish branch contains the generated static files and `.nojekyll`, not the dependency tree. For future revisions, build with `SITE_URL=https://ahmedfaizan931star-dev.github.io/ahmedfaizan931star-dev/ npm run build`, then publish only the contents of `dist` to the same branch, including `.nojekyll`.
     
## Search metadata

When the site has a real HTTPS production URL, set `SITE_URL` to that exact URL at build time, including any hosting subdirectory. A production build with that URL generates canonical, social image, robots and sitemap URLs. Local and preview builds are `noindex`. The page's description, structured data and service answers are present in initial HTML. No ranking or inclusion in an AI answer is assumed.

## Portrait and contact

The About panel shows the optimized, AI-refined portrait sourced from Faizan's approved photo. If replacing it, keep the crop 4:3 and update the alt text if needed. The contact links are Faizan’s existing public Fiverr and GitHub destinations. No personal email, private documents, metrics, or testimonials are published.
