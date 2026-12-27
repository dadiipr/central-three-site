// Our videos with "VOD" in the title, newest first, from Twitch and YouTube. Address: /api/vods
import { SITE_TWITCH, SITE_YOUTUBE } from '../../site/twitch.js';
import { twitch, ready, reply } from '../lib/twitch.mjs';
const plain = s => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
async function fromTwitch() {
  if (!SITE_TWITCH || !ready()) return [];
  const [me] = await twitch('users?login=' + encodeURIComponent(SITE_TWITCH)); if (!me) return [];
  return (await twitch(`videos?user_id=${me.id}&first=100`)).map(v => ({ title: v.title, url: v.url, date: v.created_at, from: 'Twitch' }));
}
async function fromYouTube() {                                            // YouTube's public feed: the 15 newest videos
  if (!SITE_YOUTUBE) return [];
  const r = await fetch('https://www.youtube.com/feeds/videos.xml?channel_id=' + encodeURIComponent(SITE_YOUTUBE), { signal: AbortSignal.timeout(5000) }); if (!r.ok) throw Error('YouTube: ' + r.status);
  return [...(await r.text()).matchAll(/<entry>([^]*?)<\/entry>/g)].map(([, e]) => { const g = t => e.match(new RegExp(`<${t}>([^]*?)</${t}>`))?.[1] || ''; return { title: plain(g('title')), url: 'https://www.youtube.com/watch?v=' + g('yt:videoId'), date: g('published'), from: 'YouTube' }; });
}
const safe = v => /^https:\/\/www\.(twitch\.tv|youtube\.com)\//.test(v.url) && /\bvods?\b/i.test(v.title);
export default async () => {
  const got = await Promise.allSettled([fromTwitch(), fromYouTube()]); got.forEach(g => g.reason && console.error(g.reason.message));
  const vods = got.flatMap(g => g.value || []).filter(safe).map(v => ({ ...v, title: String(v.title).slice(0, 200) })).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 150);
  return reply({ vods }, got.some(g => g.reason) ? 60 : 600);
};
export const config = { path: '/api/vods', method: 'GET' };
