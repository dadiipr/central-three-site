# Central Three eSports website

Live at https://c3esports.gg

- `site/` is the website. Netlify publishes this folder whenever `main` changes.
- `site/data.js` holds the players, matches, partners and timeline, with examples.
- `site/twitch.js` holds our Twitch and YouTube channels. `netlify/` asks Twitch and YouTube what's live and which VODs are up. The Twitch keys are only in Netlify's settings, never in these files.
- `site/legal.js` holds the policy pages.
- `netlify.toml` tells Netlify which folder to publish.
- `site/pages.js` holds each page's address, title and search description. After changing it, `site/index.html` or the list of teams, run `node tools/pages.mjs`. It rewrites the separate page files, such as `site/valorant.html`, and the sitemap.

## Sign-ups and the chat assistant
- `site/ages.js` holds the minimum ages and their official pages. Check them before signing anyone.
- Email sign-up runs on Amazon SES and needs these settings in Netlify (never in a file): `SES_KEY_ID`, `SES_SECRET_KEY`, `SES_REGION`, `OFFER_CODE`, `MAIL_ADDRESS`. Until all five are set, the form says sign-ups aren't open yet. At most 1,000 welcome emails go out in a day; the number is at the top of `netlify/lib/mail.mjs`.
- The redeem box asks `netlify/functions/redeem.mjs`, which compares the code with `OFFER_CODE`. Until that's set, it says codes can't be checked right now.
- The chat uses ready-made answers in `site/chat.js`. It has no AI and costs nothing.
- Automatic scores run on Netlify's AI Gateway, which uses the plan's monthly credits, only during scheduled matches. The monthly cap is at the top of `netlify/lib/ai.mjs`.
- Scores: `netlify/functions/watch.mjs` reads the stream's scoreboard, only during scheduled matches. It never records a win or loss it isn't certain of.
