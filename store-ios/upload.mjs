// Fills in the App Store page through the App Store Connect API: app info, age rating,
// store text in English and Arabic, screenshots, build, price, review notes.
// Runs from .github/workflows/app-store.yml. SHOTS=1 uploads the screenshots again, WAIT_BUILD=1 waits
// for Apple to finish processing the build, SUBMIT=1 sends the version for review.
// With --has-build it only says whether this version's build is already on App Store Connect.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { notes, code, fromCode } from '../store-notes/notes.mjs';

const env = process.env;
const BUNDLE = 'com.njarrar.autostrad';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const VERSION = env.VERSION || fs.readFileSync(path.join(DIR, '../build.mjs'), 'utf8').match(/const VERSION = '([\d.]+)'/)[1];
const BUILD = String(code(VERSION));
const LOCALES = { 'en-US': 'en-US', 'ar-SA': 'ar' };
const SHOT_SETS = { APP_IPHONE_67: 'iphone-6.9', APP_IPAD_PRO_3GEN_129: 'ipad-13' };
const URLS = {
  support: 'https://njarrar.github.io/SZR-Autostrad/support.html',
  marketing: 'https://njarrar.github.io/SZR-Autostrad/',
  privacy: 'https://njarrar.github.io/SZR-Autostrad/privacy.html',
};
const REVIEW_NOTES = [
  'About the Guideline 4.3(a) rejection of 2.37: Autostrad is the only app on our account, and we wrote it ourselves with no template or game kit. The only outside code is three.js, a free 3D library, and Capacitor, a free app shell. In 2.38 we changed how the game plays so it no longer resembles other city driving games: the goal is now a calm sightseeing trip. Every landmark is a photo stop (slow down and your passenger takes its photo, which becomes a postcard), and a comfort meter replaces points for passing cars close. Close passes, the wedding convoy and the tailgater events are gone. We also renamed the app and rewrote the store page around this.',
  '',
  'No account or sign-in. Free, no purchases, no ads. The app makes no network calls, has no remote settings and collects no data. Every feature is in the build you are reviewing and works from the first launch.',
  '',
  'Where each feature is:',
  '- Drive: pick a city, pick a trip and a car, tap Let\'s go. A short guided tour runs the first time.',
  '- Photo stops and comfort: a yellow hint shows before each landmark with the speed to slow to. The comfort meter is the smiley in the stats row.',
  '- Haitham Mode (walk the sidewalk): the button next to Let\'s go.',
  '- Kids Mode (ages 4 to 7): Switch to Kids Mode, the row under the cars. To leave, hold the lock in the top corner for 3 seconds (a grown-up gate). Each new launch starts on the normal menu.',
  '- Garage, Landmark Album, Settings, How to play: tap More options on the menu.',
  '- Pixel look: Settings > Display > Look.',
  '- Radio: the radio button at the top while driving.',
  '- Taxi, matatu, Coaster bus, Formula 1 car: the car list on the menu.',
  '- 15 cities: the back arrow at the top of the menu, or All cities on the pause screen, opens the city list. It has a search box and region buttons.',
  '- Languages (English, Arabic, Urdu, Bengali, Spanish, Persian, Hindi): the language button at the top of the menu or the welcome screen opens the list. First launch uses the phone language when it is one of these, else English.',
  '- With a hardware keyboard: arrows or WASD drive, Space horn, N nitro, C camera, R radio, V pixel look, P pause. Each one also has a button on screen or in Settings.',
].join('\n');

function token() {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const head = b64({ alg: 'ES256', kid: env.ASC_KEY_ID, typ: 'JWT' });
  const body = b64({ iss: env.ASC_ISSUER_ID, iat: now, exp: now + 1100, aud: 'appstoreconnect-v1' });
  const key = env.ASC_KEY.includes('BEGIN') ? env.ASC_KEY : Buffer.from(env.ASC_KEY, 'base64').toString();
  const sig = crypto.sign('sha256', Buffer.from(head + '.' + body), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url');
  return head + '.' + body + '.' + sig;
}

async function api(method, url, body) {
  const res = await fetch(url.startsWith('http') ? url : 'https://api.appstoreconnect.apple.com' + url, {
    method, headers: { Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${url} ${res.status}\n${text.slice(0, 1500)}`);
  return text ? JSON.parse(text) : {};
}
const get = (u) => api('GET', u), post = (u, b) => api('POST', u, b), patch = (u, b) => api('PATCH', u, b), del = (u) => api('DELETE', u);
const read = (loc, f) => { try { return fs.readFileSync(path.join(DIR, 'listing', loc, f + '.txt'), 'utf8').trim(); } catch (e) { return undefined; } };
const step = async (name, fn) => { try { await fn(); console.log('ok   ' + name); } catch (e) { console.log('FAIL ' + name + '\n' + e.message); failed.push(name); } };
const failed = [];

const app = (await get(`/v1/apps?filter[bundleId]=${BUNDLE}`)).data[0];
if (!app) throw new Error('no app with bundle ID ' + BUNDLE);
const findBuild = async () => (await get(`/v1/builds?filter[app]=${app.id}&filter[version]=${BUILD}&filter[preReleaseVersion.platform]=IOS`)).data[0];
if (process.argv.includes('--has-build')) {
  const b = await findBuild();
  console.log(b ? `build ${BUILD} is already on App Store Connect` : `build ${BUILD} is new`);
  if (env.GITHUB_OUTPUT) fs.appendFileSync(env.GITHUB_OUTPUT, `has=${b ? 1 : 0}\n`);
  process.exit(0);
}
console.log('app', app.id, app.attributes.name, 'version', VERSION, 'build', BUILD);

// ---------- app info: category, content rights, name and subtitle, age rating ----------
const infos = (await get(`/v1/apps/${app.id}/appInfos`)).data;
const info = infos.find((i) => !['READY_FOR_DISTRIBUTION', 'REPLACED_WITH_NEW_INFO'].includes(i.attributes.appStoreState || i.attributes.state)) || infos[0];

await step('category Games: Racing, Family', () => patch(`/v1/appInfos/${info.id}`, { data: { type: 'appInfos', id: info.id, relationships: {
  primaryCategory: { data: { type: 'appCategories', id: 'GAMES' } },
  primarySubcategoryOne: { data: { type: 'appCategories', id: 'GAMES_RACING' } },
  primarySubcategoryTwo: { data: { type: 'appCategories', id: 'GAMES_FAMILY' } },
} } }));

await step('content rights', () => patch(`/v1/apps/${app.id}`, { data: { type: 'apps', id: app.id, attributes: { contentRightsDeclaration: 'DOES_NOT_USE_THIRD_PARTY_CONTENT' } } }));

const infoLocs = (await get(`/v1/appInfos/${info.id}/appInfoLocalizations`)).data;
for (const [locale, dir] of Object.entries(LOCALES)) {
  const attributes = { name: read(dir, 'name'), subtitle: read(dir, 'subtitle'), privacyPolicyUrl: URLS.privacy };
  const have = infoLocs.find((l) => l.attributes.locale === locale);
  await step('name and subtitle ' + locale, () => have
    ? patch(`/v1/appInfoLocalizations/${have.id}`, { data: { type: 'appInfoLocalizations', id: have.id, attributes } })
    : post('/v1/appInfoLocalizations', { data: { type: 'appInfoLocalizations', attributes: { locale, ...attributes }, relationships: { appInfo: { data: { type: 'appInfos', id: info.id } } } } }));
}

await step('age rating 4+', async () => {
  const decl = (await get(`/v1/appInfos/${info.id}/ageRatingDeclaration`)).data;
  const attributes = {};
  for (const [k, v] of Object.entries(decl.attributes)) {
    if (typeof v === 'boolean' || /^(gambling|unrestrictedWebAccess|lootBox|messagingAndChat|userGeneratedContent|advertising|parentalControls|ageAssurance|healthOrWellnessTopics|seventeenPlus|socialMedia|socialMediaAgeRestricted|datingAndRelationships|sharedLocation)$/.test(k)) attributes[k] = false;
    else if (k === 'kidsAgeBand' || k === 'gracRatingClassificationNumber' || k === 'ageRatingOverride' || k === 'ageRatingOverrideV2' || k === 'koreaAgeRatingOverride' || k === 'developerAgeRatingInfoUrl') continue;
    else attributes[k] = 'NONE';
  }
  console.log('     age rating fields:', Object.keys(attributes).join(', '));
  await patch(`/v1/ageRatingDeclarations/${decl.id}`, { data: { type: 'ageRatingDeclarations', id: decl.id, attributes } });
});

// ---------- the version: number, copyright, build, store text, screenshots ----------
let versions = (await get(`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS&limit=20`)).data;
for (const v of versions) console.log('     have version', v.attributes.versionString, v.attributes.appStoreState, v.attributes.appVersionState || '');
// PULL=1: take an older version still waiting for Apple out of review, so this version can go in its place
const waiting = versions.find((v) => ['WAITING_FOR_REVIEW', 'IN_REVIEW'].includes(v.attributes.appStoreState) && v.attributes.versionString !== VERSION);
if (env.PULL === '1' && waiting) {
  const subs = (await get(`/v1/reviewSubmissions?filter[app]=${app.id}&filter[platform]=IOS&filter[state]=WAITING_FOR_REVIEW,IN_REVIEW`)).data;
  for (const sub of subs) {
    console.log('     pulling', waiting.attributes.versionString, 'out of review: submission', sub.id, sub.attributes.state);
    await patch(`/v1/reviewSubmissions/${sub.id}`, { data: { type: 'reviewSubmissions', id: sub.id, attributes: { canceled: true } } });
    for (let i = 0; i < 40; i++) {
      const st = (await get(`/v1/reviewSubmissions/${sub.id}`)).data.attributes.state;
      console.log('     submission', st);
      if (st !== 'CANCELING' && st !== 'WAITING_FOR_REVIEW' && st !== 'IN_REVIEW') break;
      await new Promise((r) => setTimeout(r, 15000));
    }
  }
  versions = (await get(`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS&limit=20`)).data;
}
for (const v of versions) console.log('     have version', v.attributes.versionString, v.attributes.appStoreState, v.attributes.appVersionState || '');
// a version still being worked on: Apple's states for that are not all listed in its docs, so also take the
// version with this number when it is not live or in review
const EDITABLE = ['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED', 'READY_FOR_REVIEW', 'INVALID_BINARY'];
const LOCKED = ['WAITING_FOR_REVIEW', 'IN_REVIEW', 'READY_FOR_SALE', 'READY_FOR_DISTRIBUTION', 'PENDING_DEVELOPER_RELEASE', 'PENDING_APPLE_RELEASE', 'PROCESSING_FOR_APP_STORE', 'PROCESSING_FOR_DISTRIBUTION', 'REPLACED_WITH_NEW_VERSION', 'ACCEPTED'];
let ver = versions.find((v) => EDITABLE.includes(v.attributes.appStoreState) || EDITABLE.includes(v.attributes.appVersionState))
  || versions.find((v) => v.attributes.versionString === VERSION && !LOCKED.includes(v.attributes.appStoreState));
if (!ver) ver = (await post('/v1/appStoreVersions', { data: { type: 'appStoreVersions', attributes: { platform: 'IOS', versionString: VERSION }, relationships: { app: { data: { type: 'apps', id: app.id } } } } })).data;
console.log('version', ver.attributes.versionString, ver.attributes.appStoreState);
const firstVersion = versions.every((v) => v.id === ver.id);
// the version players have on the App Store now: the notes cover every version after it up to this build,
// so they never promise a change that is only in a version Google Play has and Apple has not released yet
const LIVE = ['READY_FOR_SALE', 'READY_FOR_DISTRIBUTION', 'REPLACED_WITH_NEW_VERSION'];
const liveCodes = versions.filter((v) => v.id !== ver.id && (LIVE.includes(v.attributes.appStoreState) || LIVE.includes(v.attributes.appVersionState))).map((v) => code(v.attributes.versionString));
const liveVersion = liveCodes.length ? fromCode(Math.max(...liveCodes)) : null;
console.log('     live on the App Store:', liveVersion || 'nothing yet');

await step('version ' + VERSION + ' and copyright', () => patch(`/v1/appStoreVersions/${ver.id}`, { data: { type: 'appStoreVersions', id: ver.id, attributes: { versionString: VERSION, copyright: `${new Date().getFullYear()} njarrar`, releaseType: 'AFTER_APPROVAL' } } }));

await step('build ' + BUILD, async () => {
  let b = await findBuild();
  // a fresh upload takes Apple 5 to 30 minutes to process
  for (let i = 0; env.WAIT_BUILD === '1' && i < 60 && (!b || b.attributes.processingState === 'PROCESSING'); i++) {
    await new Promise((r) => setTimeout(r, 30000)); b = await findBuild();
  }
  if (!b) throw new Error('build ' + BUILD + ' not found yet');
  console.log('     build state', b.attributes.processingState);
  if (b.attributes.processingState !== 'VALID') throw new Error('build ' + BUILD + ' is ' + b.attributes.processingState);
  if (b.attributes.usesNonExemptEncryption == null) await patch(`/v1/builds/${b.id}`, { data: { type: 'builds', id: b.id, attributes: { usesNonExemptEncryption: false } } }).catch(() => {});
  await patch(`/v1/appStoreVersions/${ver.id}/relationships/build`, { data: { type: 'builds', id: b.id } });
});

let verLocs = (await get(`/v1/appStoreVersions/${ver.id}/appStoreVersionLocalizations`)).data;
for (const [locale, dir] of Object.entries(LOCALES)) {
  const attributes = { description: read(dir, 'description'), keywords: read(dir, 'keywords'), promotionalText: read(dir, 'promotional-text'), supportUrl: URLS.support, marketingUrl: URLS.marketing };
  if (!firstVersion) attributes.whatsNew = notes(dir, { live: liveVersion, build: VERSION, max: 4000 });
  const have = verLocs.find((l) => l.attributes.locale === locale);
  await step('store text ' + locale, async () => {
    if (have) await patch(`/v1/appStoreVersionLocalizations/${have.id}`, { data: { type: 'appStoreVersionLocalizations', id: have.id, attributes } });
    else await post('/v1/appStoreVersionLocalizations', { data: { type: 'appStoreVersionLocalizations', attributes: { locale, ...attributes }, relationships: { appStoreVersion: { data: { type: 'appStoreVersions', id: ver.id } } } } });
  });
}
verLocs = (await get(`/v1/appStoreVersions/${ver.id}/appStoreVersionLocalizations`)).data;

async function uploadShot(setId, file) {
  const data = fs.readFileSync(file);
  const shot = (await post('/v1/appScreenshots', { data: { type: 'appScreenshots', attributes: { fileName: path.basename(file), fileSize: data.length }, relationships: { appScreenshotSet: { data: { type: 'appScreenshotSets', id: setId } } } } })).data;
  for (const op of shot.attributes.uploadOperations) {
    const headers = Object.fromEntries((op.requestHeaders || []).map((h) => [h.name, h.value]));
    const res = await fetch(op.url, { method: op.method, headers, body: data.subarray(op.offset, op.offset + op.length) });
    if (!res.ok) throw new Error('upload part ' + res.status);
  }
  const md5 = crypto.createHash('md5').update(data).digest('hex');
  await patch(`/v1/appScreenshots/${shot.id}`, { data: { type: 'appScreenshots', id: shot.id, attributes: { uploaded: true, sourceFileChecksum: md5 } } });
}

for (const loc of verLocs.filter((l) => LOCALES[l.attributes.locale] && env.SHOTS === '1')) {
  const sets = (await get(`/v1/appStoreVersionLocalizations/${loc.id}/appScreenshotSets`)).data;
  for (const [type, folder] of Object.entries(SHOT_SETS)) {
    await step(`screenshots ${loc.attributes.locale} ${folder}`, async () => {
      let set = sets.find((s) => s.attributes.screenshotDisplayType === type);
      if (!set) set = (await post('/v1/appScreenshotSets', { data: { type: 'appScreenshotSets', attributes: { screenshotDisplayType: type }, relationships: { appStoreVersionLocalization: { data: { type: 'appStoreVersionLocalizations', id: loc.id } } } } })).data;
      for (const old of (await get(`/v1/appScreenshotSets/${set.id}/appScreenshots`)).data) await del(`/v1/appScreenshots/${old.id}`);
      // Arabic gets its own pictures when a folder-ar folder exists
      const arDir = path.join(DIR, 'screenshots', folder + '-ar');
      const shotDir = LOCALES[loc.attributes.locale] === 'ar' && fs.existsSync(arDir) ? arDir : path.join(DIR, 'screenshots', folder);
      for (const f of fs.readdirSync(shotDir).filter((f) => f.endsWith('.png')).sort()) await uploadShot(set.id, path.join(shotDir, f));
    });
  }
}

// ---------- review details, price, countries ----------
await step('review notes and contact', async () => {
  const attributes = { notes: REVIEW_NOTES, demoAccountRequired: false, contactEmail: env.REVIEW_EMAIL || 'njarrar@gmail.com' };
  attributes.contactFirstName = env.REVIEW_FIRST || 'Najeeb';
  attributes.contactLastName = env.REVIEW_LAST || 'Jarrar';
  if (env.REVIEW_PHONE) attributes.contactPhone = env.REVIEW_PHONE;
  const have = await get(`/v1/appStoreVersions/${ver.id}/appStoreReviewDetail`).then((r) => r.data).catch(() => null);
  if (have) await patch(`/v1/appStoreReviewDetails/${have.id}`, { data: { type: 'appStoreReviewDetails', id: have.id, attributes } });
  else await post('/v1/appStoreReviewDetails', { data: { type: 'appStoreReviewDetails', attributes, relationships: { appStoreVersion: { data: { type: 'appStoreVersions', id: ver.id } } } } });
});

await step('price: free', async () => {
  if ((await get(`/v1/apps/${app.id}/appPriceSchedule`).catch(() => ({}))).data) return;
  const points = (await get(`/v1/apps/${app.id}/appPricePoints?filter[territory]=USA&limit=200`)).data;
  const free = points.find((p) => parseFloat(p.attributes.customerPrice) === 0);
  if (!free) throw new Error('no free price point');
  await post('/v1/appPriceSchedules', {
    data: { type: 'appPriceSchedules', relationships: { app: { data: { type: 'apps', id: app.id } }, baseTerritory: { data: { type: 'territories', id: 'USA' } }, manualPrices: { data: [{ type: 'appPrices', id: '${free}' }] } } },
    included: [{ type: 'appPrices', id: '${free}', attributes: { startDate: null }, relationships: { appPricePoint: { data: { type: 'appPricePoints', id: free.id } } } }],
  });
});

await step('available in every country', async () => {
  if (await get(`/v1/apps/${app.id}/appAvailabilityV2`).then((r) => r.data).catch(() => null)) return;
  let terr = [], url = '/v1/territories?limit=200';
  while (url) { const r = await get(url); terr = terr.concat(r.data); url = r.links && r.links.next; }
  await post('/v2/appAvailabilities', {
    data: { type: 'appAvailabilities', attributes: { availableInNewTerritories: true }, relationships: { app: { data: { type: 'apps', id: app.id } }, territoryAvailabilities: { data: terr.map((t) => ({ type: 'territoryAvailabilities', id: '${' + t.id + '}' })) } } },
    included: terr.map((t) => ({ type: 'territoryAvailabilities', id: '${' + t.id + '}', attributes: { available: true }, relationships: { territory: { data: { type: 'territories', id: t.id } } } })),
  });
});

if (env.SUBMIT === '1') {
  await step('submit for review', async () => {
    // reuse a submission a failed run left open, or the one Apple sent back (UNRESOLVED_ISSUES), so they
    // don't pile up: a rejected version stays in its old submission and is sent again from there
    const open = (await get(`/v1/reviewSubmissions?filter[app]=${app.id}&filter[platform]=IOS&filter[state]=UNRESOLVED_ISSUES,READY_FOR_REVIEW`)).data[0];
    const sub = open || (await post('/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: app.id } } } } })).data;
    const items = (await get(`/v1/reviewSubmissions/${sub.id}/items?include=appStoreVersion`)).data;
    let send = sub;
    if (!items.some((i) => i.relationships.appStoreVersion?.data?.id === ver.id)) {
      try {
        await post('/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: sub.id } }, appStoreVersion: { data: { type: 'appStoreVersions', id: ver.id } } } } });
      } catch (e) {
        // a version Apple sent back stays in its old submission: send that one again
        const old = /ITEM_PART_OF_ANOTHER_SUBMISSION[\s\S]*reviewSubmission with id ([\w-]+)/.exec(e.message);
        if (!old) throw e;
        send = (await get(`/v1/reviewSubmissions/${old[1]}`)).data;
        console.log('     version is in submission', send.id, send.attributes.state);
      }
    }
    try {
      await patch(`/v1/reviewSubmissions/${send.id}`, { data: { type: 'reviewSubmissions', id: send.id, attributes: { submitted: true } } });
    } catch (e) {
      // Apple won't send an old submission again once its version changed: cancel it and send the version in a new one
      if (send.id === sub.id && open == null) throw e;
      console.log('     old submission refused, sending the version in a new one');
      await patch(`/v1/reviewSubmissions/${send.id}`, { data: { type: 'reviewSubmissions', id: send.id, attributes: { canceled: true } } });
      for (let i = 0; i < 20; i++) {
        const st = (await get(`/v1/reviewSubmissions/${send.id}`)).data.attributes.state;
        console.log('     old submission', st);
        if (!['CANCELING'].includes(st)) break;
        await new Promise((r) => setTimeout(r, 15000));
      }
      const fresh = (await post('/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: app.id } } } } })).data;
      await post('/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: fresh.id } }, appStoreVersion: { data: { type: 'appStoreVersions', id: ver.id } } } } });
      await patch(`/v1/reviewSubmissions/${fresh.id}`, { data: { type: 'reviewSubmissions', id: fresh.id, attributes: { submitted: true } } });
    }
  });
}

// ---------- read everything back ----------
await step('check', async () => {
  const show = (label, v) => console.log(`     ${v === undefined || v === null || v === '' ? 'EMPTY' : 'set  '} ${label}${v && String(v).length < 80 ? ': ' + v : ''}`);
  const inf = (await get(`/v1/appInfos/${info.id}?include=primaryCategory,primarySubcategoryOne,primarySubcategoryTwo`));
  show('category', inf.data.relationships.primaryCategory.data?.id);
  show('subcategories', [inf.data.relationships.primarySubcategoryOne.data?.id, inf.data.relationships.primarySubcategoryTwo.data?.id].filter(Boolean).join(', '));
  show('content rights', (await get(`/v1/apps/${app.id}`)).data.attributes.contentRightsDeclaration);
  for (const l of (await get(`/v1/appInfos/${info.id}/appInfoLocalizations`)).data) for (const k of ['name', 'subtitle', 'privacyPolicyUrl']) show(`${l.attributes.locale} ${k}`, l.attributes[k]);
  const v = (await get(`/v1/appStoreVersions/${ver.id}?include=build`));
  show('version', v.data.attributes.versionString); show('copyright', v.data.attributes.copyright); show('build', v.data.relationships.build.data && BUILD);
  for (const l of (await get(`/v1/appStoreVersions/${ver.id}/appStoreVersionLocalizations`)).data) {
    for (const k of ['description', 'keywords', 'promotionalText', 'supportUrl', 'marketingUrl']) show(`${l.attributes.locale} ${k}`, l.attributes[k]);
    for (const set of (await get(`/v1/appStoreVersionLocalizations/${l.id}/appScreenshotSets`)).data) show(`${l.attributes.locale} ${set.attributes.screenshotDisplayType} screenshots`, (await get(`/v1/appScreenshotSets/${set.id}/appScreenshots`)).data.length);
  }
  const rd = await get(`/v1/appStoreVersions/${ver.id}/appStoreReviewDetail`).then((r) => r.data).catch(() => null);
  for (const k of ['contactFirstName', 'contactLastName', 'contactPhone', 'contactEmail', 'notes']) show('review ' + k, rd && rd.attributes[k]);
  show('price schedule', (await get(`/v1/apps/${app.id}/appPriceSchedule`).catch(() => ({}))).data?.id);
  show('countries', await get(`/v1/apps/${app.id}/appAvailabilityV2`).then((r) => r.data.attributes.availableInNewTerritories).catch(() => null));
  console.log('     App Privacy ("Data Not Collected") has no API: set it once by hand');
});

console.log(failed.length ? '\nNot done: ' + failed.join('; ') : '\nAll done');
if (failed.length) process.exitCode = 1;
