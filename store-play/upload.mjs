// Sends the Google Play store text and screenshots in store-play/ for each language that has a folder there.
// store-play/listing/<lang>/ holds title.txt, short-description.txt and full-description.txt;
// store-play/screenshots/<lang>/phone/ and tablet/ hold the pictures, shown in file name order.
// A language with no folder here keeps what Play has now. Runs from .github/workflows/play.yml with
// PLAY_SERVICE_ACCOUNT_JSON set; DRY=1 only checks the files.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PACKAGE = 'com.njarrar.autostrad';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const LIMITS = { title: 30, shortDescription: 80, fullDescription: 4000 };
const SHOTS = { phone: 'phoneScreenshots', tablet: 'tenInchScreenshots' };
const env = process.env;

const read = (lang, f) => fs.readFileSync(path.join(DIR, 'listing', lang, f + '.txt'), 'utf8').trim();
const pics = (lang, kind) => {
  const d = path.join(DIR, 'screenshots', lang, kind);
  return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort().map((f) => path.join(d, f)) : [];
};

const langs = !fs.existsSync(path.join(DIR, 'listing')) ? [] : fs.readdirSync(path.join(DIR, 'listing')).filter((d) => fs.statSync(path.join(DIR, 'listing', d)).isDirectory()).sort();
const plan = langs.map((lang) => {
  const text = { language: lang, title: read(lang, 'title'), shortDescription: read(lang, 'short-description'), fullDescription: read(lang, 'full-description') };
  for (const [k, max] of Object.entries(LIMITS)) if ([...text[k]].length > max) throw new Error(`store-play/listing/${lang}: ${k} is ${[...text[k]].length} characters, Play allows ${max}`);
  const shots = Object.fromEntries(Object.keys(SHOTS).map((k) => [k, pics(lang, k)]));
  for (const [k, list] of Object.entries(shots)) if (list.length > 8) throw new Error(`store-play/screenshots/${lang}/${k}: ${list.length} pictures, Play allows 8`);
  return { lang, text, shots };
});
const summary = ['### Google Play store pages'];
for (const p of plan) summary.push(`- **${p.lang}**: ${p.text.title}, ${p.shots.phone.length} phone and ${p.shots.tablet.length} tablet pictures`);

async function token() {
  const key = JSON.parse(env.PLAY_SERVICE_ACCOUNT_JSON);
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const body = b64({ alg: 'RS256', typ: 'JWT' }) + '.' + b64({ iss: key.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher', aud: key.token_uri || 'https://oauth2.googleapis.com/token', iat: now, exp: now + 1800 });
  const jwt = body + '.' + crypto.createSign('RSA-SHA256').update(body).sign(key.private_key, 'base64url');
  const tok = await fetch(key.token_uri || 'https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) }).then((r) => r.json());
  if (!tok.access_token) throw new Error('no Google Play token: ' + JSON.stringify(tok).slice(0, 200));
  return tok.access_token;
}

if (env.DRY || !env.PLAY_SERVICE_ACCOUNT_JSON) {
  console.log(summary.join('\n'), '\n(files checked, nothing sent)');
  process.exit(0);
}

const auth = { authorization: 'Bearer ' + await token() };
const api = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE}/edits`;
const call = async (method, url, body, headers = {}) => {
  const r = await fetch(url, { method, headers: { ...auth, ...headers }, body });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${url.replace(/^.*\/edits/, 'edits')}: ${r.status} ${t.slice(0, 300)}`);
  return t ? JSON.parse(t) : {};
};
const edit = await call('POST', api);
try {
  for (const p of plan) {
    await call('PUT', `${api}/${edit.id}/listings/${p.lang}`, JSON.stringify(p.text), { 'content-type': 'application/json' });
    for (const [kind, type] of Object.entries(SHOTS)) {
      if (!p.shots[kind].length) continue;
      await call('DELETE', `${api}/${edit.id}/listings/${p.lang}/${type}`);
      for (const f of p.shots[kind]) {
        const mime = /\.png$/i.test(f) ? 'image/png' : 'image/jpeg';
        await call('POST', `${api.replace('/androidpublisher/v3/', '/upload/androidpublisher/v3/')}/${edit.id}/listings/${p.lang}/${type}?uploadType=media`, fs.readFileSync(f), { 'content-type': mime });
      }
    }
    console.log('sent', p.lang);
  }
  // an app with changes waiting in Play Console needs the flag that leaves those for the owner to send
  try { await call('POST', `${api}/${edit.id}:commit`); }
  catch (e) { if (!/changesNotSentForReview/.test(e.message)) throw e; await call('POST', `${api}/${edit.id}:commit?changesNotSentForReview=true`); summary.push('', 'Saved in Play Console; press **Send for review** there to publish the store pages.'); }
} catch (e) {
  await fetch(`${api}/${edit.id}`, { method: 'DELETE', headers: auth }).catch(() => {});
  throw e;
}
console.log(summary.join('\n'));
if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, summary.join('\n') + '\n');
