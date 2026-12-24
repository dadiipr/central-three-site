// Last updated: 2026-12-23
/* ─────────────────────────────────────────────────────────────
   EDIT THIS FILE to update the site.
   Leave a value as '' and the site shows TBD.
   ───────────────────────────────────────────────────────────── */

// PLAYERS. Copy this shape when a spot is filled. The III clan tag is added for you.
//   { name: 'dadii', role: 'Player', specialty: 'Jungle', number: 3, photo: 'assets/players/dadii.webp',
//     bio: 'A few sentences.', rank: 'Diamond II', stats: { 'K/D ratio': '1.24', 'W/L ratio': '1.60' }, tracker: 'https://...',
//     socials: { Instagram: 'https://www.instagram.com/...', Twitch: '', X: '', YouTube: '' } }
// The first spot on every team is the coach, the rest are players.
const open = n => Array.from({ length: n }, (_, i) => ({ name: '', role: i ? 'Player' : 'Coach', specialty: '' }));

// CREATORS. Same idea, with a category instead of stats: the game they play most, or 'IRL'. Type the name exactly as it should show.
//   { name: 'Name', category: 'Valorant', photo: 'assets/creators/name.webp', bio: 'A few sentences.', socials: { Instagram: '', Twitch: '', X: '', YouTube: '' } }
const openCreators = n => Array.from({ length: n }, () => ({ name: '', category: '' }));

// MATCHES. Win/loss record is worked out from "result".
//   { date: '2027-01-15', event: 'League name', opponent: 'Team name', result: 'W', score: '2-1', vod: 'https://youtu.be/...' }
//   For a match that hasn't been played, leave result, score and vod as ''.

window.SITE = {
  email: 'contact@c3esports.gg',
  clanTag: 'III',
  owners: [{ name: 'David David' }, { name: 'David A. David II', tag: 'III dadii' }],
  jerseyName: 'dadii',                  // shown on the showcase jersey, after the clan tag
  jerseyNumber: 12,                     // shown on the showcase jersey
  // STORE. Paste your Shopify store address here when it opens, e.g. 'https://shop.c3esports.gg'.
  // While it is '', the Store tab says the store isn't open yet. Never put keys or passwords in this file.
  storeUrl: '',
  discord: 'https://discord.gg/renPX6pftm',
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

  // PARTNERS. Six on the front of the jersey (larger), six on the back (smaller).
  // Only add a company once the deal is signed:  { name: 'Company', url: 'https://...', logo: 'assets/partners/company-white.png', logoDark: 'assets/partners/company-black.png' }
  partnersFront: [null, null, null, null, null, null],
  partnersBack: [
    { name: 'David David', url: 'https://daviddavid.co', logo: 'assets/david-david-white.svg', mark: 'david' },
    null, null, null, null, null
  ],

  // TIMELINE. date is 'YYYY-MM'. "when" is optional and replaces the month in the label.
  timeline: [
    { date: '2026-01', when: 'Early 2026', title: 'Founded in Florida', text: 'A father and son formed Central Three, based in Tampa, Orlando, and Ocala.' },
    { date: '2026-03', title: 'Our website starts', text: 'We go online at c3esports.gg.' }
  ]
};
