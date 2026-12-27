// Finished matches that the score reader recorded. Address: /api/results
import { getStore } from '@netlify/blobs';
import { reply } from '../lib/twitch.mjs';
export default async () => { try { return reply(await getStore('scores').get('results', { type: 'json' }) || {}, 60); } catch (e) { console.error('Results:', e.message); return reply({}, 60); } };
export const config = { path: '/api/results', method: 'GET' };
