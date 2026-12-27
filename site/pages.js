// Every page's address, tab title and search description. After changing this, or index.html, or adding a team, run:  node tools/pages.mjs
import { LEGAL } from './legal.js';
const NAME = 'Central Three eSports', AREA = 'Tampa, Orlando, and Ocala, Florida';
export const pages = site => [
  { key: 'home', path: '', title: `${NAME} | Veteran-owned Florida eSports`, text: `${NAME}. A veteran-owned eSports organization from ${AREA}.` },
  ...site.teams.map(t => ({ key: 'team-' + t.id, path: t.id, team: t, title: `${t.name} team | ${NAME}`, text: `The ${NAME} ${t.name} team, from ${AREA}. See the roster, livestream, schedule, results and VODs.` })),
  { key: 'creators', path: 'creators', title: `Content creators | ${NAME}`, text: `Meet the content creators of ${NAME}, a veteran-owned eSports organization from Florida, and find out how to become one.` },
  { key: 'store', path: 'store', title: `Store and jersey | ${NAME}`, text: `See the ${NAME} jersey in 3D and try it with your own name and number.` },
  { key: 'about', path: 'about', title: `About us | ${NAME}`, text: `${NAME} is a veteran-owned organization from Florida, started by a father and son. Our story, owners and timeline.` },
  { key: 'contact', path: 'contact', title: `Contact | ${NAME}`, text: `Contact ${NAME} to join a team, create content, become a partner or ask about the store.` },
  { key: 'partnership', path: 'partnership', title: `Partner with us | ${NAME}`, text: `Partner with ${NAME}, a veteran-owned Florida eSports and content creation organization. Try your logo on our jersey.` },
  { key: 'join', path: 'join', title: `Join our team | ${NAME}`, text: `Play, coach or create for ${NAME} in Florida and online. See the minimum age for each of our eight games, then apply.` },
  { key: 'newsletter', path: 'newsletter', title: `Emails and offers | ${NAME}`, text: `Email news and offers from ${NAME}: 10% off your first jersey order, store news, match days and more.` },
  ...Object.entries(LEGAL).map(([k, p]) => ({ key: k, path: k, legal: true, title: `${p.name} | ${NAME}`, text: p.about }))
];
// Spots inside a page.
const SPOTS = { teams: '#teams', partners: '#partners', 'contact-partnership': 'contact#partnership', 'contact-creator': 'contact#creator', 'contact-join': 'contact#join' };
export function router(site) {
  const list = pages(site), byKey = Object.fromEntries(list.map(p => [p.key, p])), byPath = Object.fromEntries(list.map(p => [p.path, p]));
  return {
    page: key => byKey[key] || byKey[key.startsWith('contact') ? 'contact' : 'home'],
    link: key => '/' + (SPOTS[key] ?? byKey[key]?.path ?? ''),
    // Which page an address means. Old addresses such as /#team-valorant still work.
    key(url) {
      const h = url.hash.slice(1), p = url.pathname.replace(/^\/|\/$|\.html$/g, '').toLowerCase();
      const spot = p && Object.keys(SPOTS).find(k => SPOTS[k] === p + '#' + h); if (spot) return spot;
      if (byKey[h] || SPOTS[h]) return h;
      return byPath[p]?.key || 'home';
    }
  };
}
