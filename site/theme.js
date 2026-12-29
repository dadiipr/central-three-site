// /about/ means /about. Done first, so every file on the page is found.
if (/(^|\.)c3esports\.gg$|\.netlify\.app$|^127\./.test(location.hostname) && /.\/$/.test(location.pathname)) history.replaceState(null, '', location.pathname.replace(/\/+$/, '') + location.search + location.hash);
// Dark mode is the default. A visitor's choice is remembered on their own device. This runs before the page draws, so it never flashes the wrong colors.
(() => {
  const root = document.documentElement; let mode = 'dark'; try { if (localStorage.getItem('c3-theme') === 'light') mode = 'light'; } catch { /* storage is off: use the default */ }
  window.THEME = { get light() { return root.classList.contains('light'); }, show(m) { root.classList.toggle('light', m === 'light'); dispatchEvent(new CustomEvent('themechange', { detail: m })); }, set(m) { try { localStorage.setItem('c3-theme', m); } catch { /* fine */ } this.show(m); } };
  root.classList.toggle('light', mode === 'light');
})();
// Clears a leftover from the old website builder, which could show the old site from a saved copy. See sw.js.
try { navigator.serviceWorker?.getRegistrations().then(l => l.forEach(r => r.unregister())).catch(() => {}); } catch { /* not available here */ }
