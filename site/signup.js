/* Email sign-up. The address goes to /api/signup, which sends the welcome email. The offer code is never in these files. */
let n = 0;
export function signup(box, offer, real, open, discord) {
  const id = 'su' + ++n;
  if (!open) { box.classList.add('shut'); box.innerHTML = `<h2>Get ${offer}</h2><p><strong>Email sign-ups aren’t available yet.</strong> When they open, you can join our list here for this offer and early news.</p>
  <label for="${id}">Email address</label><div class="code-row"><input id="${id}" type="email" placeholder="Unavailable" disabled><button type="button" class="btn" disabled>Sign up</button></div>
  <p class="hint">For now, <a href="${discord}" target="_blank" rel="noopener">join our Discord</a> for news.</p>`; return; }
  box.innerHTML = `<h2>Get ${offer}</h2><p>Join our email list, and we’ll send your code in a welcome email.</p>
  <ul class="perks"><li>Early news on jerseys, drops and sales</li><li>Match days, results and livestreams</li><li>New players, creators and openings</li></ul>
  <form novalidate><label for="${id}">Email address</label><div class="code-row"><input id="${id}" type="email" autocomplete="email" maxlength="254" required><button class="btn">Sign up</button></div>
  <label class="check"><input type="checkbox" required><span>I’m 13 or older, and I want news and offers by email. I can unsubscribe at any time. <a href="/privacy">Privacy policy</a></span></label>
  <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="hint" role="status"></p></form>`;
  const f = box.querySelector('form'), mail = f.querySelector('[type=email]'), ok = f.querySelector('[type=checkbox]'), b = f.querySelector('button'), say = t => { f.querySelector('[role=status]').textContent = t; };
  /* a clear success screen in place of the form */
  const done = (email, extra) => { box.innerHTML = '<div class="yes" tabindex="-1" role="status"><svg viewBox="0 0 48 48" width="64" height="64" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 25l7 7 14-15" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><h2>You’re signed up!</h2><p>Your sign-up worked for <strong></strong>.</p><p>If you’re new to the list, your welcome email and code are on the way. Please check your spam folder too.</p></div>';
    const y = box.firstChild; y.querySelector('strong').textContent = email; if (extra) { const p = document.createElement('p'); p.textContent = extra; y.append(p); } y.focus({ preventScroll: true }); y.scrollIntoView({ block: 'nearest' }); };
  f.onsubmit = async e => { e.preventDefault(); if (b.disabled) return; const email = mail.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say('Please enter a full email address, such as name@example.com.'); return mail.focus(); }
    if (!ok.checked) { say('Please tick the box so we know you’re 13 or older and want our emails.'); return ok.focus(); }
    if (!real) return done(email, 'This is your private preview, so nothing was sent. On the live site, the email goes out now.');
    b.disabled = true; say('Signing you up');
    try { const r = await fetch('/api/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, agree: true, website: f.website.value }) });
      if (r.ok) return done(email, ''); say(r.status === 503 ? 'Sign-ups aren’t open yet. Join our Discord for news until then.' : r.status === 429 ? 'That’s a lot of tries. Please wait a minute and try again.' : 'That didn’t work. Please try again in a few minutes.'); }
    catch { say('We couldn’t reach the site. Please check your connection and try again.'); }
    b.disabled = false; };
}
