// Every page's address, tab title and search description. After changing this, or index.html, or adding a team, run:  node tools/pages.mjs
const NAME = 'Central Three eSports', AREA = 'Tampa, Orlando, and Ocala, Florida';
export const pages = site => [
  { key: 'home', path: '', title: `${NAME} | Veteran-owned Florida eSports`, text: `${NAME}. A veteran-owned eSports organization from ${AREA}.` },
  ...site.teams.map(t => ({ key: 'team-' + t.id, path: t.id, team: t, title: `${t.name} team | ${NAME}`, text: `The ${NAME} ${t.name} team, from ${AREA}. See the roster, schedule and results.` })),
  { key: 'creators', path: 'creators', title: `Content creators | ${NAME}`, text: `Meet the content creators of ${NAME}, a veteran-owned eSports organization from Florida, and find out how to become one.` },
  { key: 'store', path: 'store', title: `Store and jersey | ${NAME}`, text: `See the ${NAME} jersey in 3D, front and back, in black or white. News on when the store opens.` },
  { key: 'about', path: 'about', title: `About us | ${NAME}`, text: `${NAME} is a veteran-owned organization from Florida, started by a father and son. Our story, owners and timeline.` },
  { key: 'contact', path: 'contact', title: `Contact | ${NAME}`, text: `Contact ${NAME} about partnerships, content creation, the store or anything else.` }
];
// Spots inside a page.
const SPOTS = { teams: '#teams', partners: '#partners', 'contact-partnership': 'contact#partnership', 'contact-creator': 'contact#creator' };
export function router(site) {
  const list = pages(site), byKey = Object.fromEntries(list.map(p => [p.key, p])), byPath = Object.fromEntries(list.map(p => [p.path, p]));
  return {
    page: key => byKey[key] || byKey[key.startsWith('contact') ? 'contact' : 'home'],
    link: key => '/' + (SPOTS[key] ?? byKey[key]?.path ?? ''),
    // Which page an address means. Old addresses such as /#team-valorant still work.
    key(url) {
      const h = url.hash.slice(1), p = url.pathname.replace(/^\/|\/$|\.html$/g, '').toLowerCase();
      if (byKey[h] || SPOTS[h]) return h;
      return Object.keys(SPOTS).find(k => SPOTS[k] === p + '#' + h) || byPath[p]?.key || 'home';
    }
  };
}
