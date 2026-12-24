# Central Three eSports website

Live at https://c3esports.gg

- `site/` is the website. Netlify publishes this folder whenever `main` changes.
- `site/data.js` holds the players, matches, partners and timeline, with examples.
- `netlify.toml` tells Netlify which folder to publish.
- `site/pages.js` holds each page's address, title and search description. After changing it, `site/index.html` or the list of teams, run `node tools/pages.mjs`. It rewrites the separate page files, such as `site/valorant.html`, and the sitemap.
