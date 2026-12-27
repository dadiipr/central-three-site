// Asks Twitch a question with our two private keys. They live in Netlify's settings (TWITCH_CLIENT_ID and TWITCH_CLIENT_SECRET). NEVER write them in a file here: this project is public.
const env = k => globalThis.Netlify?.env.get(k) || process.env[k] || '';
let token = null;                                                         // reused until it runs out
export const ready = () => Boolean(env('TWITCH_CLIENT_ID') && env('TWITCH_CLIENT_SECRET'));
async function getToken() {
  if (token && token.until > Date.now()) return token.value;
  const r = await fetch('https://id.twitch.tv/oauth2/token', { method: 'POST', signal: AbortSignal.timeout(5000), body: new URLSearchParams({ client_id: env('TWITCH_CLIENT_ID'), client_secret: env('TWITCH_CLIENT_SECRET'), grant_type: 'client_credentials' }) });
  if (!r.ok) throw Error('Twitch sign-in: ' + r.status);
  const t = await r.json(); token = { value: t.access_token, until: Date.now() + (t.expires_in - 300) * 1000 }; return token.value;
}
export async function twitch(path) {
  const ask = async () => fetch('https://api.twitch.tv/helix/' + path, { signal: AbortSignal.timeout(5000), headers: { 'Client-Id': env('TWITCH_CLIENT_ID'), Authorization: 'Bearer ' + await getToken() } });
  let r = await ask(); if (r.status === 401) { token = null; r = await ask(); }
  if (!r.ok) throw Error('Twitch ' + path.split('?')[0] + ': ' + r.status);
  return (await r.json()).data || [];
}
export const reply = (body, seconds) => new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=0, must-revalidate', 'Netlify-CDN-Cache-Control': `public, durable, s-maxage=${seconds}` } });
