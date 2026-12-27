// Email through Amazon SES. Settings live in Netlify, NEVER in a file here: this project is public.
//   SES_KEY_ID and SES_SECRET_KEY (a key that can only send email and edit the list), SES_REGION (such as us-east-1),
//   OFFER_CODE (the code in the welcome email), MAIL_ADDRESS (postal address or PO box, required by U.S. law in marketing emails)
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { getStore } from '@netlify/blobs';
export const env = k => globalThis.Netlify?.env.get(k) || process.env[k] || '';
export const ready = () => ['SES_KEY_ID', 'SES_SECRET_KEY', 'SES_REGION', 'OFFER_CODE', 'MAIL_ADDRESS'].every(env) && /^[a-z]{2}(-[a-z]+)+-\d$/.test(env('SES_REGION'));
const LIST = 'central-three', DAY = 1000;                                    // the list's name at Amazon, and the most welcome emails in a day, so a bot can't run up a bill
const hmac = (k, v) => createHmac('sha256', k).update(v).digest(), hash = v => createHash('sha256').update(v).digest('hex'), part = v => encodeURIComponent(v).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
// Amazon's request signature (version 4). path holds plain, unencoded parts.
export function signedRequest(method, path, body, now = new Date()) {
  const region = env('SES_REGION'), host = `email.${region}.amazonaws.com`, at = now.toISOString().replace(/[-:]|\.\d{3}/g, ''), day = at.slice(0, 8), text = body ? JSON.stringify(body) : '', url = '/v2/email/' + path.map(part).join('/'), scope = `${day}/${region}/ses/aws4_request`;
  const names = 'content-type;host;x-amz-date', ask = [method, url.split('/').map(part).join('/'), '', 'content-type:application/json', 'host:' + host, 'x-amz-date:' + at, '', names, hash(text)].join('\n');
  const key = [day, region, 'ses', 'aws4_request'].reduce(hmac, 'AWS4' + env('SES_SECRET_KEY')), sig = createHmac('sha256', key).update(['AWS4-HMAC-SHA256', at, scope, hash(ask)].join('\n')).digest('hex');
  return ['https://' + host + url, { method, body: text || undefined, headers: { 'content-type': 'application/json', 'x-amz-date': at, authorization: `AWS4-HMAC-SHA256 Credential=${env('SES_KEY_ID')}/${scope}, SignedHeaders=${names}, Signature=${sig}` } }];
}
const ses = (method, path, body) => { const [url, o] = signedRequest(method, path, body); return fetch(url, { ...o, signal: AbortSignal.timeout(8000) }); };
const person = email => ['contact-lists', LIST, 'contacts', email];
export const find = email => ses('GET', person(email));
export const drop = email => ses('DELETE', person(email));
export const leave = email => ses('PUT', person(email), { UnsubscribeAll: true });
export async function add(email) { const go = () => ses('POST', ['contact-lists', LIST, 'contacts'], { EmailAddress: email }), r = await go(); if (r.status !== 404) return r; const made = await ses('POST', ['contact-lists'], { ContactListName: LIST }); return made.ok ? go() : made; }      // the very first sign-up makes the list
export const send = (to, m, stop) => ses('POST', ['outbound-emails'], { FromEmailAddress: 'Central Three eSports <contact@c3esports.gg>', Destination: { ToAddresses: [to] }, Content: { Simple: { Subject: { Data: m.subject, Charset: 'UTF-8' }, Body: { Html: { Data: m.html, Charset: 'UTF-8' }, Text: { Data: m.text, Charset: 'UTF-8' } }, Headers: [{ Name: 'List-Unsubscribe', Value: `<${stop}>` }, { Name: 'List-Unsubscribe-Post', Value: 'List-Unsubscribe=One-Click' }] } } });
export async function room() { const store = getStore({ name: 'mail', consistency: 'strong' }), key = 'sent-' + new Date().toISOString().slice(0, 10), n = (await store.get(key, { type: 'json' }))?.n || 0; if (n >= DAY) return false; await store.setJSON(key, { n: n + 1 }); return true; }
// Unsubscribe links are signed with a secret the site makes for itself once, so changing the Amazon key never breaks an old link.
const secret = async () => { const store = getStore({ name: 'mail', consistency: 'strong' }), get = async () => (await store.get('unsubscribe-secret', { type: 'json' }))?.k; let k = await get(); if (!k) { await store.setJSON('unsubscribe-secret', { k: randomBytes(32).toString('hex') }, { onlyIfNew: true }); k = await get(); } if (!k) throw Error('no secret'); return k; };
export const sign = async email => createHmac('sha256', await secret()).update('unsubscribe:' + email).digest('base64url').slice(0, 32);
export const signed = async (email, t) => { const a = Buffer.from(await sign(email)), b = Buffer.from(String(t)); return a.length === b.length && timingSafeEqual(a, b); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function welcome({ code, address, stop }) {
  const url = 'https://c3esports.gg', font = "font-family:'Helvetica Neue',Arial,sans-serif", item = (t, d) => `<tr><td style="padding:14px 0;border-bottom:1px solid #dcdcdf;${font};font-size:16px;line-height:1.5;color:#000"><strong>${t}</strong><br><span style="color:#55555b">${d}</span></td></tr>`;
  return { subject: 'Welcome to Central Three: here’s your 10% off code',
    html: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Welcome to Central Three</title></head><body style="margin:0;background:#efeff1"><div style="display:none;max-height:0;overflow:hidden">Your code for 10% off your first jersey order is inside.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#efeff1"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff">
<tr><td align="center" style="background:#000;padding:36px 24px"><img src="${url}/assets/central-three-logo-white.png" width="150" alt="Central Three eSports" style="display:block;border:0;width:150px;height:auto"></td></tr>
<tr><td style="padding:36px 32px 8px;${font};color:#000"><h1 style="margin:0 0 14px;font-size:30px;line-height:1.15">Welcome to Central Three</h1><p style="margin:0;font-size:17px;line-height:1.55">Thank you for joining us. You’re now on the list for our teams, creators and store. Here’s your code for 10% off your first jersey order:</p></td></tr>
<tr><td align="center" style="padding:22px 32px"><div style="display:inline-block;padding:16px 30px;border:3px dashed #000;${font};font-size:28px;font-weight:bold;letter-spacing:3px;color:#000">${esc(code)}</div><p style="margin:14px 0 0;${font};font-size:14px;line-height:1.5;color:#55555b">Use it at checkout when our store opens.<br>One use per customer, on a first jersey order.</p></td></tr>
<tr><td style="padding:10px 32px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${item('Store news', 'New jerseys, drops and sales.')}${item('Match days', 'Schedules, results and livestreams from our eight games.')}${item('People', 'New players, creators and open spots.')}</table></td></tr>
<tr><td align="center" style="padding:30px 32px 38px"><a href="${url}" style="display:inline-block;background:#000;color:#fff;text-decoration:none;padding:15px 30px;${font};font-size:16px;font-weight:bold">Visit our site</a></td></tr>
<tr><td style="background:#f6f6f7;padding:22px 32px;${font};font-size:13px;line-height:1.6;color:#55555b">This is a promotional email from Central Three eSports, operated by The David Foundation LLC. You’re getting it because this address was signed up at c3esports.gg.<br>${esc(address)}<br><a href="${esc(stop)}" style="color:#000">Unsubscribe</a> &nbsp; <a href="${url}/privacy" style="color:#000">Privacy policy</a></td></tr></table></td></tr></table></body></html>`,
    text: `Welcome to Central Three\n\nThank you for joining us. Here's your code for 10% off your first jersey order:\n\n${code}\n\nUse it at checkout when our store opens. One use per customer, on a first jersey order.\n\nYou'll hear from us about new jerseys and sales, match days and livestreams, and new players, creators and open spots.\n\nhttps://c3esports.gg\n\nThis is a promotional email from Central Three eSports, operated by The David Foundation LLC.\n${address}\nUnsubscribe: ${stop}\n` };
}
