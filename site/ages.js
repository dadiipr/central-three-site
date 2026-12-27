/* Minimum ages, each with the page from the company that makes the game. No third-party links: if the maker doesn't publish an age, we use 18. Check them again before signing anyone, then update CHECKED. */
export const CHECKED = 'December 26, 2026';
const R6 = ['Ubisoft: Rainbow Six Siege Global Rulebook 2026, section 3.3.2', 'https://staticctf.ubisoft.com/p0f8o8d25gmk/4vLmovz8mJb3XUEdtHZBJA/1227a0d321ed95d3564499afb713c9d5/Global_Rulebook_BLASTR6_Season_2026_Kickoff_Update_v2.pdf'];
export const AGES = {
  'brawl-stars': { min: 16, from: ['Supercell: Brawl Stars Challengers', 'https://supercell.com/brawlstars/en/blog/esports/introducing-brawl-stars-challengers/'] },
  'counter-strike-2': { min: 18, note: 'Our rule. We found no tournament age from Valve, the company that makes the game.' },
  deadlock: { min: 18, note: 'Our rule. We found no tournament age from Valve, the company that makes the game.' },
  'league-of-legends': { min: 16, from: ['Riot Games: NACL 2026', 'https://www.lolesports.com/en-US/news/2026-nacl-spring-split-primer'] },
  'marvel-rivals': { min: 13, note: 'Our minimum. The Championship sets no age limit for our region. Bigger events, such as Ignite, can ask for more.', from: ['NetEase: Marvel Rivals Championship rules', 'https://www.marvelrivals.com/Marvel_Rivals_Championship_S7_Tournament_Rules_V1.7_EN.pdf'] },
  overwatch: { min: 17, from: ['Blizzard: Overwatch esports FAQ', 'https://esports.overwatch.com/en-us/faq'] },
  'rainbow-6-siege': { min: 18, from: R6 },
  valorant: { min: 16, note: 'For Challengers teams. Some events can ask for more.', from: ['Riot Games: VCT 2026', 'https://valorantesports.com/news/vct-2026-season-start-eyntk'] },
  coach: { min: 18, note: 'Our rule for every team, because coaches work with players under 18.', from: R6 },
  creator: { min: 18, note: 'Our rule for every creator.' }
};
export const older = n => n + ' or older';
const src = a => !a.from ? '' : `<a href="${a.from[1]}" target="_blank" rel="noopener">${a.from[0]}</a>`;
export const joinList = site => { const row = (name, k, to, label) => `<li><div><b>${name}</b><span class="age">${AGES[k].min}+</span></div><p>${AGES[k].note ? AGES[k].note + ' ' : ''}${src(AGES[k])}</p><a class="btn small ghost" href="${to}" ${label}>Apply</a></li>`;
  return `<h2>Players</h2><ul class="plain ages">${site.teams.map(t => row(t.name, t.id, '/contact#join', `data-game="${t.id}" aria-label="Apply to play ${t.name}"`)).join('')}</ul>
  <h2>Coaches and creators</h2><ul class="plain ages">${row('Coaches', 'coach', '/contact#join', 'data-role="Coach" aria-label="Apply to coach"')}${row('Content creators', 'creator', '/contact#creator', 'aria-label="Apply as a content creator"')}</ul><p class="muted">Checked ${CHECKED}. Leagues can change their rules, and the official page always comes first.</p>`; };
