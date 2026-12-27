// Writes one real file per page from site/index.html, so each has its own address, title and description on Google.
import { readFileSync, writeFileSync } from 'node:fs'; import vm from 'node:vm'; import { pages } from '../site/pages.js'; import { legalPage, LEGAL } from '../site/legal.js'; import { joinList } from '../site/ages.js';
const dir = new URL('../site/', import.meta.url), read = f => readFileSync(new URL(f, dir), 'utf8'), put = (f, t) => writeFileSync(new URL(f, dir), t);
const box = { window: {} }; vm.runInNewContext(read('data.js'), box); const site = box.window.SITE, list = pages(site), HOME = 'https://c3esports.gg/';
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const swap = (html, re, to) => { if (!re.test(html)) throw Error('Not found in index.html: ' + re); return html.replace(re, () => to); };
const head = (html, p) => { const t = esc(p.title), d = esc(p.text), u = HOME + p.path;
  html = swap(html, /<title>[^<]*<\/title>/, `<title>${t}</title>`); html = swap(html, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${d}">`);
  html = swap(html, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${u}">`); html = swap(html, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${t}">`);
  html = swap(html, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${d}">`); return swap(html, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${u}">`); };
let index = swap(read('index.html'), /(?<=id="team-links">)[^]*?(?=<\/div>)/, site.teams.map(t => `<a href="/${t.id}">${esc(t.name)}</a>`).join('') + '<a class="cta" href="/join">Join our team</a>');
index = swap(index, /(?<=id="legal-links">)[^]*?(?=<\/ul>)/, Object.entries(LEGAL).map(([k, p]) => `<li><a href="/${k}">${esc(p.name)}</a></li>`).join(''));
index = head(index, list[0]); put('index.html', index);
for (const p of list.slice(1)) {
  let h = head(index, p).replace(/(\s(?:src|href)=")(?=(?:assets\/|favicon|styles\.css|theme\.js|data\.js|app\.js))/g, '$1/');      // files are found from any address
  const view = p.team ? 'v-team' : p.legal ? 'v-legal' : 'v-' + p.key;
  h = swap(h, /<div class="view" id="v-home">/, '<div class="view" id="v-home" hidden>'); h = swap(h, new RegExp(`(<div class="view" id="${view}") hidden>`), `<div class="view" id="${view}">` + (p.team ? `<section class="team-top"><div><h1>${esc(p.team.name)}</h1></div></section>` : p.legal ? legalPage(p.key) : ''));
  if (p.key === 'join') h = swap(h, /<div id="join-list"><\/div>/, `<div id="join-list">${joinList(site)}</div>`);
  if (!['store', 'partnership'].includes(p.key)) h = swap(h, /<section class="jersey" id="jersey"/, '<section class="jersey" id="jersey" hidden');
  h = swap(h, /(?<=<script type="application\/ld\+json">)[^]*?(?=<\/script>)/, JSON.stringify({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', '@id': HOME + p.path, url: HOME + p.path, name: p.title, description: p.text, isPartOf: { '@id': HOME + '#site' }, about: { '@id': HOME + (p.team ? p.path + '#team' : '#org') } },
    { '@type': 'WebSite', '@id': HOME + '#site', name: 'Central Three eSports', url: HOME }, { '@type': 'Organization', '@id': HOME + '#org', name: 'Central Three eSports', url: HOME, logo: HOME + 'assets/icons/logo-512.png' },
    ...(p.team ? [{ '@type': 'SportsTeam', '@id': HOME + p.path + '#team', name: 'Central Three eSports ' + p.team.name, sport: p.team.name, url: HOME + p.path, parentOrganization: { '@id': HOME + '#org' } }] : []) ] }).replace(/</g, '\\u003c'));
  put(p.path + '.html', h);
}
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map(p => `  <url><loc>${HOME + p.path}</loc></url>`).join('\n')}\n</urlset>\n`);
put('404.html', `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>Page not found | Central Three eSports</title>\n<meta name="robots" content="noindex">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<link rel="icon" href="/favicon.ico" sizes="48x48">\n<script src="/theme.js"></script>\n<link rel="stylesheet" href="/styles.css">\n</head>\n<body>\n<header class="bar"><a class="brand" href="/" aria-label="Central Three eSports, home"><img src="/assets/central-three-logo-white.svg" alt="" width="68" height="35"><span>Central Three</span></a></header>\n<main><section class="wrap page-head"><h1>Page not found</h1><p class="lead">This page doesn’t exist or may have moved.</p><a class="btn" href="/">Go to the home page</a></section></main>\n</body>\n</html>\n`);
console.log(list.length + ' pages written');
