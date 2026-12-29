// Last updated: 2026-12-23
/* ─────────────────────────────────────────────────────────────
   EDIT THIS FILE to update the site.
   Leave a value as '' and the site shows TBD.
   ───────────────────────────────────────────────────────────── */

// PLAYERS. Copy this shape when a spot is filled. The III clan tag is added for you.
//   assignment is where they stand in the team and organization. role is the part they play in the game, such as ADC or Support.
//   { name: 'dadii', assignment: 'Player', role: 'ADC', joined: 'January 2027', number: 3, photo: 'assets/players/dadii.webp',
//     bio: 'A few sentences.', rank: 'Diamond II', tracker: 'https://...',   (rank is their competitive rank in the game. Leave it '' and the page links to their tracker instead)
//     socials: { Instagram: 'https://www.instagram.com/...', Twitch: '', X: '', YouTube: '' } }
// The first spot on every team is the coach. Coaches only have a biography, socials and joined:
//   { name: 'Name', assignment: 'Coach', joined: 'January 2027', photo: '', bio: '', socials: { Instagram: '' } }
const open = n => Array.from({ length: n }, (_, i) => (i ? { name: '', assignment: 'Player', role: '', joined: '' } : { name: '', assignment: 'Coach', joined: '' }));

// CREATORS. Same idea, with a category instead of stats: the game they play most, or 'IRL'. Type the name exactly as it should show.
//   { name: 'Name', category: 'Valorant', photo: 'assets/creators/name.webp', bio: 'A few sentences.', socials: { Instagram: '', Twitch: '', X: '', YouTube: '' } }
const openCreators = n => Array.from({ length: n }, () => ({ name: '', category: '' }));

// MATCHES. Win/loss record is worked out from "result". time is Eastern time on a 24-hour clock ('19:00' is 7 PM); visitors see it in their own time zone.
//   { date: '2027-01-15', time: '19:00', event: 'League name', format: 'Best of 3', opponent: 'Team name', logo: 'assets/opponents/team.svg', result: 'W', score: '2-1', vod: 'https://...' }
//   result is 'W', 'L' or, rarely, 'T' for a tie.
//   Show how each map or game went, ours first:  rounds: ['13-9', '8-13', '13-11']
//   LIVE AND RESULTS. While we stream a scheduled match, the site marks it Live and reads the score from the stream by itself, then adds the result once it's certain.
//     format ('Best of 3') is needed for that. If you fill in result, score or rounds here, yours is used instead.
//     To correct a live score by hand, put it in square brackets in the stream's title, ours first:  [1-0 | 8-5]
//   PLAYER STATS. K/D and W/L are worked out from finished matches. The site reads them from the final scoreboards on stream. To add or correct them by hand, list who played,
//     with their kills/deaths for the whole match:  played: { dadii: '42/30', name2: '38/35' }   ('' counts the win or loss only)
//   For a match that hasn't been played, leave result, score and vod as ''. Without a logo file, the opponent's initials show.
// VODS appear by themselves when a video on our Twitch or YouTube has "VOD" and the game's name in its title. To add one by hand, put this on the team:
//   vods: [{ title: 'Valorant VOD vs. Team name', url: 'https://www.youtube.com/watch?v=...', date: '2027-01-15' }]

window.SITE = {
  email: 'contact@c3esports.gg',
  clanTag: 'III',
  owners: [{ name: 'David David' }, { name: 'David A. David II', tag: 'III dadii' }],
  jerseyName: '“Name Here”',                // shown on the showcase jersey, after the clan tag
  jerseyNumber: '00',                     // shown on the showcase jersey
  // STORE. Paste your Shopify store address here when it opens, e.g. 'https://shop.c3esports.gg'.
  // While it is '', the Store tab says the store isn't open yet. Never put keys or passwords in this file.
  storeUrl: '',
  // FIRST ORDER OFFER. The code itself is a secret: it's in Netlify's settings and the welcome email, never in this file.
  // open: false greys out every email sign-up. Set it to true once Amazon and the mailing address are ready in Netlify.
  offer: { text: '10% off your first jersey order', open: false },
  discord: 'https://discord.gg/renPX6pftm',
  // Our Twitch channel goes in twitch.js. It shows between Instagram and X.
  socials: {
    Instagram: 'https://www.instagram.com/c3esports.gg/',
    X: 'https://x.com/c3esportsgg',
    YouTube: 'https://www.youtube.com/@c3esportsgg'
  },

  // To show a game's official logo, save the file in assets/games/ and add it to that team:  logo: 'assets/games/valorant.svg',
  // FULL ROSTER. When every spot on a team is filled, add the year:  est: 2027,  and "Roster TBD" becomes "EST. 2027". It stays TBD while any spot is open.
  teams: [
    { id: 'brawl-stars',       name: 'Brawl Stars', logo: 'assets/games/brawl-stars.svg', logoSize: 0.93, players: open(4), matches: [] },
    { id: 'counter-strike-2',  name: 'Counter-Strike 2', logo: 'assets/games/counter-strike-2.svg', logoSize: 1.12, players: open(6), matches: [] },
    { id: 'deadlock',          name: 'Deadlock', logo: 'assets/games/deadlock.svg', logoSize: 0.85, players: open(7), matches: [] },
    { id: 'league-of-legends', name: 'League of Legends', logo: 'assets/games/league-of-legends.svg', logoSize: 0.95, players: open(6), matches: [] },
    { id: 'marvel-rivals',     name: 'Marvel Rivals', logo: 'assets/games/marvel-rivals.svg', logoSize: 1.15, players: open(7), matches: [] },
    { id: 'overwatch',         name: 'Overwatch', logo: 'assets/games/overwatch.svg', logoSize: 0.84, players: open(6), matches: [] },
    { id: 'rainbow-6-siege',   name: 'Rainbow 6 Siege', logo: 'assets/games/rainbow-6-siege.svg', logoSize: 0.92, players: open(6), matches: [] },
    { id: 'valorant',          name: 'Valorant', logo: 'assets/games/valorant.svg', logoSize: 0.88, players: open(6), matches: [] }
  ],

  creators: openCreators(25),

  // PARTNERS. Six headline spots on the front of the jersey (larger, for the best-known brands), six on the back (smaller).
  // "about" is one short line on what the brand does. It shows under the name on the partners page.
  // Only add a company once the deal is signed:  { name: 'Company', url: 'https://...', logo: 'assets/partners/company-white.png', logoDark: 'assets/partners/company-black.png' }
  partnersFront: [null, null, null, null, null, null],
  partnersBack: [
    { name: 'David David', about: 'Father and son clothing brand', url: 'https://daviddavid.co', logo: 'assets/david-david-white.svg', mark: 'david' },
    null, null, null, null, null
  ],

  // TIMELINE. date is 'YYYY-MM'. "when" is optional and replaces the month in the label.
  timeline: [
    { date: '2026-01', when: 'Early 2026', title: 'Founded in Florida', text: 'A father and son formed Central Three, based in Tampa, Orlando, and Ocala.' },
    { date: '2026-03', title: 'Website launched', text: 'c3esports.gg goes online.' }
  ]
};
