// Last updated: 2026-12-23, 7:39 PM ET
/* ─────────────────────────────────────────────────────────────
   EDIT THIS FILE to update the site. Save it, upload it, done.
   Leave a value as '' and the site shows TBD.
   ───────────────────────────────────────────────────────────── */

// PLAYERS. Copy this shape when a spot is filled. The III clan tag is added for you.
//   { name: 'dadii', role: 'Player', specialty: 'Jungle', number: 3, photo: 'assets/players/dadii.webp',
//     bio: 'A few sentences.', rank: 'Diamond II', stats: { 'KDA': '3.4' }, tracker: 'https://...',
//     socials: { X: 'https://x.com/...', Twitch: '', YouTube: '', Instagram: '' } }
const open = n => Array.from({ length: n }, () => ({ name: '', role: '', specialty: '' }));

// MATCHES. Win/loss record is worked out from "result".
//   { date: '2027-01-15', event: 'League name', opponent: 'Team name', result: 'W', score: '2-1', vod: 'https://youtu.be/...' }
//   For a match that hasn't been played, leave result, score and vod as ''.

window.SITE = {
  email: 'contact@c3esports.gg',
  clanTag: 'III',
  owner: 'III dadii',
  ownerNumber: 3,                       // shown on the showcase jersey
  // STORE. Paste your Shopify store address here when it opens, e.g. 'https://shop.c3esports.gg'.
  // While it is '', the Store tab says the store isn't open yet. Never put keys or passwords in this file.
  storeUrl: '',
  discord: 'https://discord.gg/renPX6pftm',
  socials: {
    X: 'https://x.com/c3esportsgg',
    YouTube: 'https://www.youtube.com/@c3esportsgg',
    Instagram: 'https://www.instagram.com/c3esports.gg/'
  },

  // "stats" are the headings shown on every player in that game.
  teams: [
    { id: 'brawl-stars',       name: 'Brawl Stars',       stats: ['Trophies', 'Win rate', 'Star Player'],     players: open(4), matches: [] },
    { id: 'counter-strike-2',  name: 'Counter-Strike 2',  stats: ['K/D', 'ADR', 'Headshot %'],                players: open(6), matches: [] },
    { id: 'deadlock',          name: 'Deadlock',          stats: ['KDA', 'Souls per min', 'Win rate'],        players: open(7), matches: [] },
    { id: 'league-of-legends', name: 'League of Legends', stats: ['KDA', 'CS per min', 'Win rate'],           players: open(6), matches: [] },
    { id: 'marvel-rivals',     name: 'Marvel Rivals',     stats: ['KDA', 'Win rate', 'MVPs'],                 players: open(7), matches: [] },
    { id: 'overwatch',         name: 'Overwatch',         stats: ['K/D', 'Win rate', 'Damage per 10'],        players: open(6), matches: [] },
    { id: 'rainbow-6-siege',   name: 'Rainbow 6 Siege',   stats: ['K/D', 'Win rate', 'Headshot %'],           players: open(6), matches: [] },
    { id: 'valorant',          name: 'Valorant',          stats: ['K/D', 'ACS', 'Headshot %'],                players: open(6), matches: [] }
  ],

  // PARTNERS. Six on the front of the jersey (larger), six on the back (smaller).
  // Only add a company once the deal is signed:  { name: 'Company', url: 'https://...', logo: 'assets/partners/company-white.png', logoDark: 'assets/partners/company-black.png' }
  partnersFront: [null, null, null, null, null, null],
  partnersBack: [
    { name: 'David David', url: 'https://daviddavid.co', logo: 'assets/david-david-white.svg', mark: 'david' },
    null, null, null, null, null
  ],

  // TIMELINE. date is 'YYYY-MM'. "when" is optional and replaces the month in the label.
  timeline: [
    { date: '2026-01', when: 'Early 2026', title: 'Founded in Florida', text: 'A father and son start the team for Tampa, Orlando and Ocala.' },
    { date: '2026-12', title: 'We become Central Three', text: 'C3 eSports takes a new name. Same people, same three cities.' }
  ]
};
