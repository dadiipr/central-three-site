/* Chat assistant. Every answer is written below and picked right here in the visitor's browser. No AI, so nothing typed is sent anywhere and it costs nothing, however much anyone uses it. */
import { AGES, older } from './ages.js';
export function chat(S, real) {
  const say = (t, ...links) => ({ t, links }), min = k => older(AGES[k].min), team = q => S.teams.find(t => new RegExp({ 'counter-strike-2': 'counter-?\\s?strike|\\bcs\\s?2\\b|\\bcsgo\\b', 'rainbow-6-siege': 'rainbow|siege|\\br6', 'league-of-legends': 'league of legends|\\blol\\b', 'brawl-stars': 'brawl', 'marvel-rivals': 'marvel|rivals' }[t.id] || t.name, 'i').test(q));
  const names = S.teams.map(t => t.name), list = a => a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
  const KNOW = [
    [/suicid|kill (myself|me)|hurt myself|self.?harm|end my life/i, () => say('I’m really sorry you’re going through this. Please talk to someone right now: call or text 988 in the U.S., or call 911 if you’re in danger. You don’t have to handle it alone.')],
    [/report|abuse|harass|bully|scam|impersonat|threat|cheater/i, () => say('You can report harassment, scams, cheating or someone pretending to be us. If anyone is in danger, call 911 first.', ['Report abuse', '/report-abuse']), 'report'],
    [/\b(join|apply|application|try.?outs?|recruit|roster spot|how old|age|minimum age|play for|coach)\b/i, q => { const t = team(q); return /coach/i.test(q) ? say('Coaches must be 18 or older on every team. You can apply through our contact form.', ['See requirements', '/join']) : /creator|influencer|streamer/i.test(q) ? say(`Content creators must be ${min('creator')}.`, ['Become a creator', '/contact#creator']) : t ? say(`${t.name} players must be ${min(t.id)}.${/^18/.test(min(t.id)) ? '' : ' Anyone under 18 needs a parent’s or guardian’s permission.'}`, ['See the age rule', '/join'], [t.name + ' team', '/' + t.id]) : say('Each game has its own minimum age. Check yours first, then apply from the same page.', ['Join our team', '/join']); }, 'join'],
    [/\b(partners?|partnerships?|sponsors?|sponsorships?|brand deals?|my logo)\b/i, () => say('We build each partnership around the brand: jersey, livestreams, creators, social media and events. You can also preview your logo on our jersey.', ['Partner with us', '/partnership']), 'partner'],
    [/\b(discounts?|coupons?|promo|10%|codes?(?! of conduct)|newsletter|email list|sign.?up)/i, () => S.offer.open ? say(`Join our email list to get ${S.offer.text}. Your code comes in the welcome email.`, ['Sign up', '/newsletter']) : say(`Email sign-ups aren’t available yet. When they open, joining our list gets you ${S.offer.text}. For news until then, join our Discord.`, ['Emails and offers', '/newsletter']), 'offer'],
    [/\b(store|shop|merch|jerseys?|buy|my order|orders|shipping|check ?out|refunds?|returns)\b/i, () => say('The store isn’t open yet, and jerseys come first. You can preview the jersey now. Payment will happen on Shopify, never on this site.', ['See the jersey', '/store'], ...(S.offer.open ? [['Get the offer', '/newsletter']] : [])), 'store'],
    [/\b(content )?(creators?|influencers?)\b/i, () => say('Our content creators have their own page. You can apply to become one there too.', ['Content creators', '/creators']), 'creator'],
    [/\b(live|livestreams?|streams?|streaming|twitch|watch you|vods?|replays?|youtube)\b/i, q => { const t = team(q); return say('When we’re live, the stream plays on that game’s team page. Replays are there too.', [t ? t.name + ' team' : 'Our teams', t ? '/' + t.id : '/#teams']); }, 'watch'],
    [/\b(schedule|next match|when do you play|match results?|your results?|your record)\b/i, q => { const t = team(q); return say('Schedules and results are on each team’s page.', [t ? t.name + ' team' : 'Our teams', t ? '/' + t.id : '/#teams']); }, 'schedule'],
    [/privacy|cookies?|my data|unsubscribe/i, () => say('We don’t sell your information or use tracking cookies. To unsubscribe, use the link at the bottom of any of our emails.', ['Privacy policy', '/privacy'], ['Cookie policy', '/cookies']), 'privacy'],
    [/\b(parents?|guardians?|my (son|daughter|kid|child)|under.?(18|age)|minors?)\b/i, () => say('Some games allow players under 18, always with a parent’s or guardian’s written permission. Our guide explains how it works.', ['Parent and guardian guide', '/parents'], ['Ages by game', '/join']), 'join'],
    [/\b(discord|instagram|twitter|socials?|social media|follow you)\b/i, () => say('Our Discord, Instagram, X, YouTube and Twitch are all on the contact page.', ['Contact', '/contact']), 'contact'],
    [/\b(k\/?d|w\/?l|stats?|ranks?|roster|line.?up|players?|who plays)\b/i, q => { const t = team(q); return say('Rosters, ranks and match stats are on each team’s page. Select a player to see theirs.', [t ? t.name + ' team' : 'Our teams', t ? '/' + t.id : '/#teams']); }, 'schedule'],
    [/\b(what|which|how many|your|any) (\w+ )?(games?|teams?|titles?)\b/i, () => say(`We have teams in ${names.length} games: ${list(names)}.`, ['Our teams', '/#teams'], ['Join our team', '/join']), 'schedule'],
    [/\b(terms|legal|copyright|dmca|accessib|code of conduct|rules)\b/i, () => say('Our policies are linked at the bottom of every page.', ['Terms and conditions', '/terms'], ['Code of conduct', '/conduct'])],
    [/\b(contact|e-?mail|phone|call you|talk to (a|some)|real person|human|business hours|your hours|support)\b/i, () => say(`Email ${S.email}, Monday to Friday, 9 AM to 5 PM Eastern, or join our Discord.`, ['Contact', '/contact']), 'contact'],
    [/who (are you|owns|runs|founded|started)|\bowners?\b|\bfounders?\b|about (you|us|central|your)|veteran|where are you|what is central three/i, () => say('Central Three is a veteran-owned eSports and content creation organization from Tampa, Orlando, and Ocala, Florida, started by a father and son.', ['About us', '/about']), 'about'],
    [/^\W*(hi|hello|hey|yo|good (morning|evening|afternoon))\b.{0,12}$/i, () => say('Hi! Ask me about joining, our teams, creators, the store or partnerships.')],
    [/^\W*(thanks|thank you|thx|ty)\b.{0,12}$/i, () => say('You’re welcome!')],
    [/\b(bot|robot|are you (real|human|ai)|chatgpt)\b/i, () => say(`I’m an automatic assistant with ready-made answers. To reach a person, email ${S.email} or join our Discord.`, ['Contact', '/contact'])],
    [/./, q => { const t = team(q); return t ? say(`Here’s our ${t.name} team: its roster, livestream, schedule and results.`, [t.name + ' team', '/' + t.id], ['Join our team', '/join']) : null; }]
  ];
  const root = document.createElement('div'); root.className = 'chat'; root.id = 'chat';
  root.innerHTML = `<section class="chat-box" id="chat-box" role="dialog" aria-label="Chat with our assistant" hidden><header><div><b>Ask Central Three</b><span>Quick answers</span></div><button type="button" class="chat-x" aria-label="Close chat"></button></header>
    <div class="chat-log" role="log" aria-live="polite" tabindex="0" aria-label="Messages"></div>
    <form><label class="sr" for="chat-in">Your question</label><textarea id="chat-in" rows="1" maxlength="600" placeholder="Ask a question"></textarea><button class="btn small">Send</button></form><p class="chat-fine">Automatic answers. What you type stays on your device. <a href="/privacy">Privacy</a></p></section>
    <button type="button" class="chat-open" aria-expanded="false" aria-controls="chat-box"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 4h16v12H10l-5 4v-4H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span>Ask us</span></button>`;
  document.body.append(root);
  const $ = q => root.querySelector(q), box = $('.chat-box'), log = $('.chat-log'), input = $('textarea'), open = $('.chat-open'), form = $('form');
  let begun = false;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const link = (text, to) => { const a = el('a', '', text); a.href = to; return a; };
  const down = () => { log.scrollTop = log.scrollHeight; };
  const add = (who, t, links = []) => { const d = el('div', 'msg ' + who); d.append(el('span', 'sr', who === 'me' ? 'You: ' : 'Assistant: ')); const p = el('p'); p.append(t); d.append(p); if (links.length) { const r = el('div', 'msg-links'); r.append(...links.map(l => link(...l))); d.append(r); } log.append(d); down(); return d; };
  const chips = list => { const d = el('div', 'chips'); for (const q of list) { const b = el('button', '', q); b.type = 'button'; b.onclick = () => { d.remove(); ask(q); }; d.append(b); } log.append(d); down(); };
  const told = new Set(), count = id => { if (!id || told.has(id) || !real) return; told.add(id); fetch('/api/asked', { method: 'POST', body: id, keepalive: true }).catch(() => {}); };
  const quick = q => { for (const [re, f, id] of KNOW) if (re.test(q)) { const a = f(q); if (a) { count(id); return a; } } return null; };
  /* First questions: alphabetical, until enough people have asked to know which are the most asked. */
  const FIRST = { creator: 'How do I become a creator?', partner: 'How do I become a partner?', offer: 'How do I get 10% off?', join: 'How do I join a team?', store: 'When does the store open?', watch: 'Where can I watch you play?', about: 'Who owns Central Three?' };
  const first = async () => { let n = {}; if (real) try { const r = await fetch('/api/asked'); if (r.ok) n = await r.json(); } catch { /* use the usual ones */ }
    const ids = Object.keys(FIRST), total = ids.reduce((s, k) => s + (n[k] || 0), 0), az = (a, b) => FIRST[a].localeCompare(FIRST[b]); return (total < 40 ? ['join', 'partner', 'store', 'watch'].sort(az) : ids.sort((a, b) => (n[b] || 0) - (n[a] || 0) || az(a, b)).slice(0, 4)).map(k => FIRST[k]); };
  const lost = () => say(`I don’t have an answer for that one. Email ${S.email} or ask in our Discord, and a person can help. Or try one of these:`, ['Contact', '/contact']);
  function ask(q) { q = q.trim(); if (!q) return; log.querySelectorAll('.chips').forEach(c => c.remove()); add('me', q); const a = quick(q), x = a || lost(); add('ai', x.t, x.links); if (!a) first().then(chips); }
  const show = on => { box.hidden = !on; open.setAttribute('aria-expanded', on); root.classList.toggle('on', on); if (!on) return; if (!begun) { begun = true; add('ai', 'Hi! What would you like to know about Central Three?'); first().then(q => { if (!log.querySelector('.me')) chips(q); }); } if (matchMedia('(hover:hover)').matches) input.focus(); };
  open.onclick = () => show(box.hidden); $('.chat-x').onclick = () => { show(false); open.focus(); };
  form.onsubmit = e => { e.preventDefault(); const q = input.value; input.value = ''; size(); ask(q); };
  const size = () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight + 3, 120) + 'px'; };
  input.oninput = size; input.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } };
  /* a link closes it on phones, where it covers the page */
  log.addEventListener('click', e => { if (e.target.closest('a') && innerWidth < 760) show(false); });
  addEventListener('pointerdown', e => { if (!box.hidden && !root.contains(e.target)) show(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { show(false); open.focus(); } });
}
