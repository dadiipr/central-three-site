/* How each game can be written, in a video title or as a Twitch category. Any other game is matched by its full name. */
const NAMES = { 'counter-strike-2': /counter-?\s?strike|\bcs\s?2\b/i, 'rainbow-6-siege': /rainbow\s?(six|6)|\br6s?\b/i };
export const about = (t, text) => (NAMES[t.id] || new RegExp('(^|[^a-z0-9])' + t.name.replace(/[^a-z0-9]+/gi, '[^a-z0-9]+') + '($|[^a-z0-9])', 'i')).test(text || '');
