import { stylesheet } from './style.mjs';
import { script } from './client.mjs';
import { icon, manifest } from './assets.mjs';

const enc = new TextEncoder();
const day = 86_400_000;
const hour = 3_600_000;
const dhaka = 6 * hour;
const hex = (bytes) => Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const hash = async value => hex(await crypto.subtle.digest('SHA-256', enc.encode(value)));
export async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, key, 256));
}
function equal(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[c]));
const dateFormat = new Intl.DateTimeFormat('bn-BD', {dateStyle:'long', timeZone:'Asia/Dhaka'});
const clockFormat = new Intl.DateTimeFormat('bn-BD', {hour:'numeric', minute:'2-digit', dayPeriod:'short', timeZone:'Asia/Dhaka'});
const time = value => {
  const parts = clockFormat.formatToParts(value);
  const period = parts.find(p => p.type === 'dayPeriod')?.value || '';
  const clock = parts.filter(p => p.type === 'hour' || p.type === 'minute' || (p.type === 'literal' && p.value.includes(':'))).map(p => p.value).join('');
  return dateFormat.format(value) + ', ' + (period ? period + ' ' : '') + clock;
};
const shortDate = value => new Intl.DateTimeFormat('bn-BD', {
  day:'numeric', month:'short', year:'numeric', timeZone:'Asia/Dhaka'
}).format(value);
const num = value => new Intl.NumberFormat('bn-BD').format(value);
const pad = value => new Intl.NumberFormat('bn-BD', {minimumIntegerDigits:2, useGrouping:false}).format(value);
const dhakaInput = value => new Date(value + dhaka).toISOString().slice(0,16);
const owner = (env, user) => Boolean(user && user.handle === (env.OWNER_HANDLE || 'owner'));

export const THEMES = {moon:'চাঁদের আলো', rose:'গোলাপি ভোর', kadam:'কদম ফুল', ink:'রাতের কালি'};
export const SEALS = {red:'লাল গালা', gold:'সোনালি', green:'বনসবুজ', violet:'বেগুনি'};
const REACTIONS = {
  heart:['❤️','ভালোবাসা'], hug:['🤗','জড়িয়ে ধরা'], tear:['🥹','চোখে জল'],
  laugh:['😂','হাসি'], pray:['🙏','কৃতজ্ঞতা'], fire:['🔥','দারুণ'],
};
const themeOf = value => THEMES[value] ? value : 'moon';
const sealOf = value => SEALS[value] ? value : 'red';

function duration(ms, parts = 2) {
  const units = [[365*day,'বছর'],[30*day,'মাস'],[day,'দিন'],[hour,'ঘণ্টা'],[60000,'মিনিট']];
  const out = [];
  let rest = Math.max(0, ms);
  for (const [size,label] of units) {
    const count = Math.floor(rest / size);
    if (count > 0) { out.push(num(count) + ' ' + label); rest -= count * size; }
    if (out.length >= parts) break;
  }
  return out.join(' ') || 'এক মিনিটেরও কম';
}

const icons = {
  inbox:'<path d="M3 13h5l1.5 3h5l1.5-3h5"/><path d="M5.5 5h13L21 13v6H3v-6z"/>',
  pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>',
  sent:'<path d="M21 3 3 10.5l7 3 3 7.5z"/><path d="m10 13.5 4.5-4.5"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  shield:'<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>',
  out:'<path d="M14 4h5v16h-5"/><path d="m9 8-4 4 4 4M5 12h11"/>',
  moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  share:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
  reply:'<path d="M9 7 4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 6 6v1"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>',
  flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  archive:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10h14V9M10 13h4"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
};
const svg = (name, cls = 'i') => '<svg class="'+cls+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+icons[name]+'</svg>';
const envelope = (theme, seal, cls = '') =>
  '<span class="env t-'+themeOf(theme)+' s-'+sealOf(seal)+(cls ? ' '+cls : '')+'" aria-hidden="true"><span class="env-flap"></span><b class="wax">ক</b></span>';

const csp = "default-src 'none'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; " +
  "img-src 'self' data:; manifest-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";
const headers = {
  'Cache-Control':'no-store',
  'Content-Security-Policy':csp,
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'same-origin',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
};
const redirect = (location, cookie) => new Response(null, {
  status:303, headers:{ ...headers, Location:location, ...(cookie ? {'Set-Cookie':cookie} : {}) }
});
const fingerprint = text => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const version = fingerprint(stylesheet + script);
const asset = (body, type, pinned) => new Response(body, {headers:{...headers, 'Cache-Control':pinned ? 'public, max-age=31536000, immutable' : 'public, max-age=3600', 'Content-Type':type}});

function page(ctx, title, content, status = 200, bodyClass = '') {
  const {user, isOwner, theme, route} = ctx;
  const tab = (href, label, ic) => '<a href="'+href+'"'+(route === href || (href === '/owner' && route.startsWith('/owner/')) ? ' aria-current="page"' : '')+'>'+svg(ic)+'<span>'+label+'</span></a>';
  const tabs = user ? '<nav class="tabs" aria-label="প্রধান মেনু">'+tab('/','ইনবক্স','inbox')+tab('/write','লিখি','pen')+tab('/sent','পাঠানো','sent')+
    tab('/settings','সেটিংস','gear')+(isOwner ? tab('/owner','পরিচালনা','shield') : '')+'</nav>' : '';
  const light = theme === 'light';
  const toggle = '<form method="post" action="/theme"><input type="hidden" name="back" value="'+safe(route + (ctx.search || ''))+'">' +
    '<button class="icon-btn" title="'+(light ? 'রাতের থিম' : 'ভোরের থিম')+'" aria-label="'+(light ? 'রাতের থিমে যাও' : 'ভোরের থিমে যাও')+'">'+svg(light ? 'moon' : 'sun')+'</button></form>';
  const end = user ? toggle + '<form method="post" action="/logout"><button class="icon-btn" title="বের হই" aria-label="বের হই">'+svg('out')+'</button></form>' :
    toggle + (route === '/login' ? '' : '<a class="btn small ghost" href="/login">লগইন</a>');
  return new Response('<!doctype html><html lang="bn" data-theme="'+(light ? 'light' : 'dark')+'"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' +
    '<title>' + safe(title) + ' · kobekar</title>' +
    '<meta name="description" content="আজ লেখো, কোনো একদিন খুলবে। সময়ের খামে সিল করা চিঠি।">' +
    '<meta name="theme-color" content="'+(light ? '#f2f2fa' : '#11142a')+'">' +
    '<link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="manifest" href="/manifest.webmanifest">' +
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Tiro+Bangla:ital@0;1&display=swap">' +
    '<link rel="stylesheet" href="/style.css?v='+version+'"><script src="/app.js?v='+version+'" defer></script></head>' +
    '<body class="'+(user ? 'has-tabs ' : '')+bodyClass+'"><a class="skip" href="#main">মূল অংশে যাও</a>' +
    '<header class="top"><div class="bar"><a class="brand" href="/" aria-label="kobekar, প্রথম পাতা"><b class="wax" aria-hidden="true">ক</b>kobekar</a>' +
    tabs+'<div class="bar-end">'+end+'</div></div></header>' +
    '<main id="main">'+content+'</main><footer><p>kobekar · আজ লেখা, সময় হলে পড়া</p></footer></body></html>', {
    status, headers:{...headers, 'Content-Type':'text/html; charset=utf-8'}
  });
}
const alert = (message, kind = 'error') => message ?
  '<p class="alert '+kind+'" role="'+(kind === 'error' ? 'alert' : 'status')+'">'+svg(kind === 'error' ? 'alert' : 'check')+'<span>'+safe(message)+'</span></p>' : '';
const toast = message => message ? '<p class="toast" role="status">'+svg('check')+'<span>'+safe(message)+'</span></p>' : '';

const ADMIN_NOTICE = 'মনে রেখো: সাইটের অ্যাডমিন সব চিঠি ও প্রেরকের আইডি দেখতে পারেন, খাম সিল করা থাকলেও।';

function auth(ctx, signup, error = '', status = 200, handleValue = '') {
  const action = signup ? '/signup' : '/login';
  const title = signup ? 'অ্যাকাউন্ট খুলি' : 'লগইন';
  return page(ctx, title, '<div class="auth"><section class="auth-hero">' +
    '<div class="scene" aria-hidden="true"><span class="orbit"></span><span class="moon"></span>'+envelope('moon','red','env-hero float')+'</div>' +
    '<h1 class="display">আজ লেখো।<br><em>কোনো একদিন</em> খুলবে।</h1>' +
    '<p class="lede">বন্ধুর ইনবক্সে চিঠি পৌঁছে যাবে আজই। খামটা কবে খুলবে, সেটা ঠিক করবে তুমি: কাল সকালে, পহেলা বৈশাখে, নাকি দশ বছর পর।</p>' +
    '<ol class="ritual"><li><b>লেখো</b><span>মনের কথা, নিজের মতো করে</span></li><li><b>সিল করো</b><span>খোলার মুহূর্ত বেছে নাও</span></li><li><b>অপেক্ষা</b><span>সময় হলেই খাম খুলবে</span></li></ol></section>' +
    '<section class="panel auth-card"><div class="switch" role="navigation" aria-label="লগইন বা নতুন অ্যাকাউন্ট">' +
    '<a href="/login"'+(signup ? '' : ' aria-current="page"')+'>লগইন</a><a href="/signup"'+(signup ? ' aria-current="page"' : '')+'>অ্যাকাউন্ট খুলি</a></div>' +
    '<h2>'+(signup ? 'নতুন খাতা খোলো' : 'আবার স্বাগতম')+'</h2>' + alert(error) +
    '<form method="post" action="'+action+'"><label class="field">ইউজার আইডি<input name="handle" value="'+safe(handleValue)+'" placeholder="যেমন: rifat" required pattern="[A-Za-z0-9_]{3,24}" autocomplete="username" autocapitalize="none" spellcheck="false"></label>' +
    '<label class="field">পাসওয়ার্ড<input type="password" name="password" required minlength="10" maxlength="128" autocomplete="'+(signup ? 'new-password' : 'current-password')+'"></label>' +
    (signup ? '<p class="help">আইডিতে ৩–২৪টি ইংরেজি অক্ষর, সংখ্যা বা আন্ডারস্কোর দাও। পাসওয়ার্ড অন্তত ১০ অক্ষরের।</p><p class="help">'+ADMIN_NOTICE+'</p>' +
      '<details class="setup"><summary>মালিকের অ্যাকাউন্ট সেটআপ</summary><label class="field">সেটআপ কোড<input type="password" name="setup" maxlength="128" autocomplete="off"></label></details>' : '') +
    '<button class="btn wide">'+title+svg('arrow')+'</button></form></section></div>', status, 'auth-page');
}

function presets() {
  const list = [['hour','১ ঘণ্টা পর'],['morning','কাল সকাল ৮টা'],['week','১ সপ্তাহ পর'],['month','১ মাস পর'],['year','১ বছর পর'],['boishakh','পহেলা বৈশাখ']];
  return '<div class="chips" data-presets hidden>'+list.map(([key,label]) => '<button type="button" class="chip" data-preset="'+key+'" aria-pressed="false">'+label+'</button>').join('')+'</div>';
}
function compose(ctx, {error = '', fields = {}, status = 200, guest = null, reply = null} = {}) {
  const {user, now} = ctx;
  const theme = themeOf(fields.theme);
  const seal = sealOf(fields.seal);
  const action = guest ? '/send/'+guest.id : reply ? '/letter/'+reply.id+'/reply' : '/write';
  const heading = guest ? '<p class="greet">অ্যাকাউন্ট লাগবে না</p><h1 class="title">@'+safe(guest.handle)+'-কে একটা সিল করা চিঠি</h1>' :
    reply ? '<p class="greet">নামহীন আলাপ</p><h1 class="title">উত্তর লেখো</h1>' : '<p class="greet">নতুন খাম</p><h1 class="title">চিঠি লিখি</h1>';
  const note = guest ? 'খাম এখনই পৌঁছে যাবে, কিন্তু খুলবে তোমার ঠিক করা সময়ে। ' + ADMIN_NOTICE :
    reply ? 'উত্তরটি যাবে সেই নামহীন প্রেরকের কাছে। তুমি তাঁর পরিচয় জানবে না। ' + ADMIN_NOTICE :
    'প্রাপক তোমার আইডি দেখবে না। খাম খুললে আর প্রতিক্রিয়া দিলে তুমি জানতে পারবে। ' + ADMIN_NOTICE;
  const swatches = (name, map, current, cls) => '<fieldset class="swatches"><legend>'+(name === 'theme' ? 'কাগজ' : 'গালার সিল')+'</legend><div>'+
    Object.entries(map).map(([key,label]) => '<label class="swatch '+cls+key+'"><input type="radio" name="'+name+'" value="'+key+'"'+(key === current ? ' checked' : '')+'><span>'+label+'</span></label>').join('')+'</div></fieldset>';
  const form = '<form method="post" action="'+action+'" class="compose-form panel">' + alert(error) +
    (reply ? '<blockquote class="parent"><p class="help">যে চিঠির উত্তর দিচ্ছ</p><p>'+safe(reply.body.slice(0,220))+(reply.body.length > 220 ? '…' : '')+'</p></blockquote>' : '') +
    (guest || reply ? '' : '<div class="field"><label for="recipient">কাকে পাঠাবে?</label><div class="field-row"><span class="prefix" aria-hidden="true">@</span>' +
      '<input id="recipient" name="recipient" required maxlength="25" value="'+safe(fields.recipient)+'" placeholder="বন্ধুর ইউজার আইডি" autocapitalize="none" spellcheck="false" autocomplete="off">' +
      '<button type="button" class="chip" data-self="'+safe(user.handle)+'" hidden>ভবিষ্যতের আমি</button></div>' +
      '<p class="help">নিজের আইডি দিলে চিঠিটা যাবে ভবিষ্যতের তোমার কাছে।</p></div>') +
    '<div class="field"><label for="body">চিঠি</label><textarea id="body" name="body" required maxlength="3000" rows="9" data-count placeholder="প্রিয়…">'+safe(fields.body)+'</textarea>' +
    '<p class="counter" data-counter aria-live="polite" hidden></p></div>' +
    '<div class="field"><label for="opens">কবে খুলবে? <span class="opt">বাংলাদেশ সময়</span></label>' +
    '<input id="opens" type="datetime-local" name="opens" required min="'+dhakaInput(now + 60000)+'" value="'+safe(fields.opens)+'">'+presets()+'</div>' +
    swatches('theme', THEMES, theme, 't-') + swatches('seal', SEALS, seal, 's-') +
    '<label class="field"><span>খামের উপর ইঙ্গিত <span class="opt">ঐচ্ছিক</span></span><input name="hint" maxlength="40" value="'+safe(fields.hint)+'" placeholder="যেমন: পুরনো এক বন্ধু" data-hint></label>' +
    '<p class="help note">'+svg('lock')+'<span>'+note+'</span></p>' +
    '<button class="btn wide">খাম সিল করে পাঠাও'+svg('sent')+'</button></form>';
  const preview = '<aside class="preview" aria-hidden="true"><p class="preview-label">খামটা দেখতে এমন হবে</p><div class="preview-stage">'+envelope('moon','red','env-preview').replace(' t-moon s-red','')+'</div>' +
    '<p class="preview-hint" data-preview-hint>'+safe(fields.hint || '')+'</p><p class="preview-when" data-preview-when></p>' +
    '<div class="preview-paper"><p data-preview-body>'+safe((fields.body || '').slice(0,240)) +'</p></div></aside>';
  return page(ctx, reply ? 'উত্তর লেখো' : 'চিঠি লিখি', '<div class="page-head"><div>'+heading+'</div></div><div class="compose">'+form+preview+'</div>', status);
}
function openDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return NaN;
  const stamp = Date.parse(value + ':00+06:00');
  return Number.isFinite(stamp) && new Date(stamp + dhaka).toISOString().slice(0,16) === value ? stamp : NaN;
}
function letterFields(fields, now) {
  const body = (fields.body || '').replace(/\r\n/g, '\n').trim();
  const opens = openDate(fields.opens || '');
  const hint = (fields.hint || '').trim().slice(0,40) || null;
  const ok = Boolean(body) && body.length <= 3000 && Number.isFinite(opens) && opens > now && opens < now + 50 * 365 * day;
  return {body, opens, hint, ok, theme:themeOf(fields.theme), seal:sealOf(fields.seal)};
}
function clock(opens, now, extra = '') {
  const left = Math.max(0, opens - now);
  const seg = (unit, value, label) => '<span class="seg"><b data-u="'+unit+'">'+pad(value)+'</b><small>'+label+'</small></span>';
  return '<div class="clock" data-clock data-opens="'+opens+'"'+extra+' role="timer" aria-label="খুলতে বাকি '+duration(left, 3)+'">' +
    seg('d', Math.floor(left / day), 'দিন') + seg('h', Math.floor(left % day / hour), 'ঘণ্টা') +
    seg('m', Math.floor(left % hour / 60000), 'মিনিট') + seg('s', Math.floor(left % 60000 / 1000), 'সেকেন্ড') + '</div>';
}
function progress(created, opens, now) {
  const pct = Math.min(100, Math.max(0, Math.round((now - created) / Math.max(1, opens - created) * 100)));
  return '<div class="progress" data-progress data-from="'+created+'" data-to="'+opens+'" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'" aria-label="অপেক্ষার পথ">' +
    '<svg viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden="true"><rect class="track" width="100" height="4" rx="2"/><rect class="fill" width="'+pct+'" height="4" rx="2"/></svg>' +
    '<p><span data-progress-text>'+num(pct)+'%</span> পথ পেরিয়েছে</p></div>';
}
function inboxTitle(letter, me) {
  if (letter.sender === me) return 'অতীতের তুমি থেকে';
  if (letter.reply_to) return 'তোমার চিঠির উত্তর';
  return 'নামহীন চিঠি';
}
function greeting(now) {
  const h = new Date(now + dhaka).getUTCHours();
  return h >= 5 && h < 12 ? 'শুভ সকাল' : h >= 12 && h < 17 ? 'শুভ দুপুর' : h >= 17 && h < 20 ? 'শুভ সন্ধ্যা' : 'শুভ রাত্রি';
}
const flashes = {
  sent:'সিল করা খাম পাঠানো হয়েছে।', replied:'উত্তরের খাম রওনা হয়েছে।', hidden:'চিঠিটি ইনবক্স থেকে সরিয়ে রাখা হয়েছে।',
  password:'পাসওয়ার্ড বদলানো হয়েছে। অন্য সব ডিভাইস থেকে বের করে দেওয়া হয়েছে।', sessions:'অন্য সব ডিভাইস থেকে বের করে দেওয়া হয়েছে।',
  reacted:'প্রতিক্রিয়া পাঠানো হয়েছে।', reported:'রিপোর্ট পাঠানো হয়েছে। ধন্যবাদ।', saved:'হালনাগাদ হয়েছে।',
};
const shareBox = (link) => '<div class="copy-field"><input id="share-link" type="url" readonly value="'+safe(link)+'" aria-label="চিঠি পাওয়ার লিংক">' +
  '<button type="button" class="btn ghost small" data-copy="#share-link" hidden>'+svg('copy')+'<span>কপি</span></button>' +
  '<button type="button" class="btn ghost small" data-share="#share-link" hidden>'+svg('share')+'<span>শেয়ার</span></button></div>';

async function throttle(sql, key, now) {
  const client = await hash(key);
  const bucket = Math.floor(now / 600000);
  await sql('DELETE FROM attempts WHERE window < ?',bucket-1).run();
  const attempt = await sql('INSERT INTO attempts(client,window,count) VALUES(?,?,1) ON CONFLICT(client) DO UPDATE SET count=CASE WHEN window=excluded.window THEN count+1 ELSE 1 END, window=excluded.window RETURNING count',client,bucket).first();
  return attempt.count;
}

export async function handle(request, env) {
  const url = new URL(request.url);
  const route = url.pathname;
  const method = request.method;
  if (method === 'GET') {
    if (route === '/style.css') return asset(stylesheet, 'text/css; charset=utf-8', url.searchParams.get('v') === version);
    if (route === '/app.js') return asset(script, 'text/javascript; charset=utf-8', url.searchParams.get('v') === version);
    if (route === '/icon.svg') return asset(icon, 'image/svg+xml');
    if (route === '/manifest.webmanifest') return asset(manifest, 'application/manifest+json');
  }
  const sql = (query, ...values) => env.DB.prepare(query).bind(...values);
  const now = Date.now();
  const cookies = request.headers.get('Cookie') || '';
  const cookie = cookies.match(/(?:^|;\s*)kobekar=([a-f0-9]{64})(?:;|$)/)?.[1];
  const token = cookie ? await hash(cookie) : null;
  const user = token ? await sql(
    'SELECT users.id, handle FROM sessions JOIN users ON user_id=users.id WHERE token=? AND expires>? AND disabled=0',token,now
  ).first() : null;
  const isOwner = owner(env,user);
  const theme = /(?:^|;\s*)kobekar_theme=light(?:;|$)/.test(cookies) ? 'light' : 'dark';
  const ctx = {user, isOwner, theme, route, search:url.search, now};
  const notice = (message, status, title = 'kobekar') => page(ctx, title, '<section class="notice">'+envelope('moon','red','env-lg')+
    '<h1 class="title">'+safe(title === 'kobekar' ? 'একটু থামো' : title)+'</h1><p>'+safe(message)+'</p><a class="btn ghost" href="/">'+(user ? 'ইনবক্সে ফিরি' : 'প্রথম পাতায় ফিরি')+'</a></section>', status);
  const cookieFlags = '; Path=/; HttpOnly; SameSite=Lax' + (url.protocol === 'https:' ? '; Secure' : '');
  let fields = {};
  if (method === 'POST') {
    if (request.headers.get('Origin') !== url.origin) return notice('এই অনুরোধ গ্রহণ করা যায়নি।',403);
    if (!(request.headers.get('Content-Type') || '').startsWith('application/x-www-form-urlencoded')) return notice('ফর্মটি সঠিক নয়।',415);
    const reader = request.body?.getReader();
    if (!reader) return notice('ফর্মটি খালি।',400);
    const decoder = new TextDecoder();
    let raw = '', size = 0;
    for (;;) {
      const {done,value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 40000) { await reader.cancel(); return notice('লেখা অনেক বড়।',413); }
      raw += decoder.decode(value,{stream:true});
    }
    fields = Object.fromEntries(new URLSearchParams(raw + decoder.decode()));
  } else if (method !== 'GET') {
    return notice('এই অনুরোধ গ্রহণ করা যায়নি।',405);
  }

  if (route === '/theme' && method === 'POST') {
    const back = /^\/(?![/\\])[^\s]*$/.test(fields.back || '') ? fields.back : '/';
    return redirect(back, 'kobekar_theme='+(theme === 'light' ? 'dark' : 'light')+'; Path=/; SameSite=Lax; Max-Age=31536000'+(url.protocol === 'https:' ? '; Secure' : ''));
  }

  if (route === '/login' || route === '/signup') {
    const signup = route === '/signup';
    if (user) return redirect('/');
    if (method === 'GET') return auth(ctx, signup);
    const handleValue = (fields.handle || '').trim().toLowerCase();
    const count = await throttle(sql, request.headers.get('CF-Connecting-IP') || 'local', now);
    if (count > 20) return auth(ctx,signup,'অনেকবার চেষ্টা হয়েছে। একটু পরে আবার চেষ্টা করো।',429,handleValue);
    const password = fields.password || '';
    if (!/^[a-z0-9_]{3,24}$/.test(handleValue) || password.length < 10 || password.length > 128) {
      return auth(ctx,signup,'আইডি ও পাসওয়ার্ড আবার যাচাই করো।',400,handleValue);
    }
    let account = await sql('SELECT * FROM users WHERE handle=?',handleValue).first();
    if (signup) {
      if (account || (owner(env,{handle:handleValue}) && (!env.OWNER_SETUP || !equal(await hash(fields.setup || ''),await hash(env.OWNER_SETUP))))) return auth(ctx,true,'এই আইডিটি ব্যবহার করা যাচ্ছে না।',409,handleValue);
      const id = crypto.randomUUID();
      const salt = random();
      const created = await sql('INSERT INTO users(id,handle,salt,password,created) VALUES(?,?,?,?,?) ON CONFLICT(handle) DO NOTHING RETURNING id',id,handleValue,salt,await passwordHash(password,salt),now).first();
      if (!created) return auth(ctx,true,'এই আইডিটি ব্যবহার করা যাচ্ছে না।',409,handleValue);
      account = created;
    } else {
      const derived = await passwordHash(password, account?.salt || 'kobekar-no-account');
      if (!account || !equal(derived,account.password) || account.disabled) return auth(ctx,false,'আইডি বা পাসওয়ার্ড মিলছে না।',401,handleValue);
    }
    const session = random();
    await sql('DELETE FROM sessions WHERE expires<=?',now).run();
    await sql('INSERT INTO sessions(token,user_id,expires) VALUES(?,?,?)',await hash(session),account.id,now+7*day).run();
    return redirect('/','kobekar='+session+cookieFlags+'; Max-Age=604800');
  }

  const guestLink = route.match(/^\/send\/([a-f0-9-]{36})$/);
  if (!user && !guestLink) return redirect('/login');
  if (route === '/write' || guestLink) {
    const guest = guestLink ? await sql('SELECT id, handle FROM users WHERE id=? AND disabled=0',guestLink[1]).first() : null;
    if (guestLink && !guest) return notice('এই চিঠির লিংকটি চালু নেই।',404);
    const form = (error = '', data = {}, status = 200) => compose(ctx,{error,fields:data,status,guest});
    if (method === 'GET') {
      if (guest && url.searchParams.has('sent')) {
        return page(ctx,'খাম রওনা হয়েছে','<section class="notice flown"><div class="sky-lane" aria-hidden="true">'+envelope('moon','red','env-lg fly')+'</div>' +
          '<h1 class="title">খাম রওনা হয়েছে</h1><p>@'+safe(guest.handle)+' খামটা পেয়ে গেছেন। খুলতে পারবেন তোমার ঠিক করা সময়ে।</p>' +
          '<div class="actions"><a class="btn ghost" href="'+route+'">আরেকটা লিখি</a>'+(user ? '' : '<a class="btn" href="/signup">নিজের ইনবক্স খুলি</a>')+'</div></section>');
      }
      const to = (url.searchParams.get('to') || '').replace(/[^a-z0-9_]/gi,'').slice(0,24);
      return form('', to ? {recipient:to} : {});
    }
    const letter = letterFields(fields, now);
    if (!letter.ok) return form('চিঠি লিখে ভবিষ্যতের একটি সময় বেছে নাও।',fields,400);
    if (guest) {
      const sent = await sql('INSERT INTO letters(id,sender,recipient,body,created,opens,theme,seal,hint) SELECT ?,NULL,id,?,?,?,?,?,? FROM users WHERE id=? AND disabled=0 AND (SELECT count(*) FROM letters WHERE recipient=? AND sender IS NULL AND created>?) < 30 RETURNING id',
        crypto.randomUUID(),letter.body,now,letter.opens,letter.theme,letter.seal,letter.hint,guest.id,guest.id,now-day).first();
      if (!sent) return form('এখন এই ঠিকানায় চিঠি পাঠানো যাচ্ছে না। পরে চেষ্টা করো।',fields,429);
      return redirect(route+'?sent');
    }
    const recipient = (fields.recipient || '').trim().replace(/^@/,'').toLowerCase();
    const target = await sql('SELECT id FROM users WHERE handle=? AND disabled=0',recipient).first();
    if (!target) return form('এই আইডিতে কোনো চালু অ্যাকাউন্ট নেই। বানানটা আবার দেখো।',fields,400);
    const sent = await sql('INSERT INTO letters(id,sender,recipient,body,created,opens,theme,seal,hint) SELECT ?,?,?,?,?,?,?,?,? WHERE (SELECT count(*) FROM letters WHERE sender=? AND created>?) < 30 RETURNING id',
      crypto.randomUUID(),user.id,target.id,letter.body,now,letter.opens,letter.theme,letter.seal,letter.hint,user.id,now-day).first();
    if (!sent) return form('আজকের জন্য চিঠি পাঠানোর সীমা শেষ।',fields,429);
    return redirect(target.id === user.id ? '/?done=sent' : '/sent?done=sent');
  }

  if (route === '/logout' && method === 'POST') {
    await sql('DELETE FROM sessions WHERE token=?',token).run();
    return redirect('/login','kobekar='+cookieFlags+'; Max-Age=0');
  }

  if (route === '/' && method === 'GET') {
    const share = url.origin + '/send/' + user.id;
    const { results } = await sql('SELECT id, sender, created, opens, read_at, theme, seal, hint, reply_to, reaction FROM letters WHERE recipient=? AND hidden=0 ORDER BY created DESC LIMIT 200',user.id).all();
    const state = l => l.opens > now ? 'sealed' : l.read_at ? 'read' : 'ready';
    const rank = {ready:0, sealed:1, read:2};
    results.sort((a,b) => rank[state(a)] - rank[state(b)] || (state(a) === 'sealed' ? a.opens - b.opens : b.opens - a.opens));
    const counts = {all:results.length, ready:0, sealed:0, read:0};
    for (const l of results) counts[state(l)]++;
    const filter = ['ready','sealed','read'].includes(url.searchParams.get('f')) ? url.searchParams.get('f') : 'all';
    const shown = filter === 'all' ? results : results.filter(l => state(l) === filter);
    const next = results.find(l => state(l) === 'sealed');
    const row = l => {
      const s = state(l);
      const cta = s === 'sealed' ? '<span class="row-cta" data-opens="'+l.opens+'">'+svg('lock')+'<span data-left>'+duration(l.opens - now)+' বাকি</span></span>' :
        s === 'ready' ? '<span class="row-cta">খাম খোলো</span>' :
        '<span class="row-cta">'+(l.reaction && REACTIONS[l.reaction] ? '<span class="emoji">'+REACTIONS[l.reaction][0]+'</span>' : '')+'আবার পড়ো</span>';
      return '<li><a class="row '+s+'" href="/letter/'+l.id+'">'+envelope(l.theme,l.seal)+
        '<span class="row-main"><span class="row-title">'+inboxTitle(l,user.id)+(s === 'ready' ? '<span class="badge">নতুন</span>' : '')+'</span>' +
        '<span class="row-meta">'+(s === 'sealed' ? 'খুলবে ' : 'খুলেছে ')+time(l.opens)+'</span>' +
        (l.hint ? '<span class="row-hint">“'+safe(l.hint)+'”</span>' : '')+'</span>'+cta+'</a></li>';
    };
    const filters = [['all','সব'],['ready','খোলার সময় হয়েছে'],['sealed','সিল করা'],['read','পড়া হয়েছে']].map(([key,label]) =>
      '<a href="/'+(key === 'all' ? '' : '?f='+key)+'"'+(filter === key ? ' aria-current="true"' : '')+'>'+label+' <span>'+num(counts[key])+'</span></a>').join('');
    const featured = next ? '<section class="next" aria-labelledby="next-h"><div class="next-env">'+envelope(next.theme,next.seal,'env-lg float')+'</div><div class="next-body">' +
      '<p class="kicker" id="next-h">পরের খাম খুলবে</p>'+clock(next.opens,now)+
      '<p class="muted">'+time(next.opens)+' · বাংলাদেশ সময়'+(next.hint ? ' · “'+safe(next.hint)+'”' : '')+'</p>' +
      '<a class="btn" href="/letter/'+next.id+'" data-next-cta hidden>এখনই খোলো'+svg('arrow')+'</a></div></section>' : '';
    const empty = '<section class="empty panel">'+envelope('moon','gold','env-xl float')+'<h2>এখনো কোনো খাম আসেনি</h2>' +
      '<p>নিচের লিংকটা বন্ধুদের পাঠাও, অথবা ভবিষ্যতের নিজেকে প্রথম চিঠিটা লেখো।</p><a class="btn" href="/write?to='+safe(user.handle)+'">ভবিষ্যতের আমাকে লিখি</a></section>';
    return page(ctx,'ইনবক্স','<div class="page-head"><div><p class="greet">'+greeting(now)+', @'+safe(user.handle)+'</p><h1 class="title">তোমার ইনবক্স</h1></div>' +
      '<a class="btn" href="/write">'+svg('pen')+'চিঠি লিখি</a></div>' + toast(flashes[url.searchParams.get('done')]) + featured +
      (results.length ? '<nav class="filters" aria-label="চিঠি বাছাই">'+filters+'</nav>' +
        (shown.length ? '<ul class="letters" role="list">'+shown.map(row).join('')+'</ul>' : '<p class="muted quiet">এই তালিকায় এখন কোনো চিঠি নেই।</p>') : empty) +
      '<section class="share panel"><div><h2>চিঠি পাওয়ার লিংক</h2><p class="muted">এই লিংক থেকে যে কেউ অ্যাকাউন্ট ছাড়াই তোমাকে সিল করা চিঠি পাঠাতে পারবে।</p></div>'+shareBox(share)+'</section>');
  }

  if (route === '/sent' && method === 'GET') {
    const { results } = await sql('SELECT letters.id, letters.recipient, users.handle, body, letters.created, opens, read_at, reaction, reply_to, theme, seal, hint FROM letters JOIN users ON users.id=letters.recipient WHERE sender=? ORDER BY letters.created DESC LIMIT 200',user.id).all();
    const opened = results.filter(l => l.read_at).length;
    const sealed = results.filter(l => l.opens > now).length;
    const who = l => l.recipient === user.id ? 'ভবিষ্যতের আমি' : l.reply_to ? 'নামহীন প্রেরককে উত্তর' : '@'+safe(l.handle);
    const status = l => l.opens > now ? '<span class="pill sealed" data-opens="'+l.opens+'">'+svg('lock')+'<span data-left>'+duration(l.opens - now)+' বাকি</span></span>' :
      l.read_at ? '<span class="pill opened">'+svg('check')+'খোলা হয়েছে'+(l.reaction && REACTIONS[l.reaction] ? ' <span class="emoji" title="'+REACTIONS[l.reaction][1]+'">'+REACTIONS[l.reaction][0]+'</span>' : '')+'</span>' :
      '<span class="pill waiting">'+svg('clock')+'খোলার অপেক্ষায়</span>';
    const list = results.map(l => '<li class="row sent">'+envelope(l.theme,l.seal)+'<div class="row-main"><span class="row-title">'+who(l)+'</span>' +
      '<span class="row-meta">পাঠানো '+shortDate(l.created)+' · খুলবে '+time(l.opens)+(l.read_at ? ' · পড়া হয়েছে '+time(l.read_at) : '')+'</span>' +
      '<details><summary>চিঠিটা দেখো</summary><div class="mini-paper t-'+themeOf(l.theme)+'">'+safe(l.body)+(l.hint ? '<p class="sign">— '+safe(l.hint)+'</p>' : '')+'</div></details></div>'+status(l)+'</li>').join('');
    return page(ctx,'পাঠানো চিঠি','<div class="page-head"><div><p class="greet">তোমার পাঠানো খাম</p><h1 class="title">পাঠানো চিঠি</h1></div><a class="btn" href="/write">'+svg('pen')+'নতুন চিঠি</a></div>' +
      toast(flashes[url.searchParams.get('done')]) +
      (results.length ? '<p class="ledger"><span><b>'+num(results.length)+'</b> টি পাঠিয়েছ</span><span><b>'+num(sealed)+'</b> টি এখনো সিল করা</span><span><b>'+num(opened)+'</b> টি খোলা হয়েছে</span></p>' +
        '<ul class="letters" role="list">'+list+'</ul>' :
        '<section class="empty panel">'+envelope('rose','violet','env-xl float')+'<h2>এখনো কোনো খাম পাঠাওনি</h2><p>প্রথম চিঠিটা আজই লেখো। কবে খুলবে, সেটা তুমিই ঠিক করবে।</p><a class="btn" href="/write">চিঠি লিখি</a></section>'));
  }

  if (route === '/settings') {
    let error = '';
    if (method === 'POST') {
      if (fields.action === 'sessions') {
        await sql('DELETE FROM sessions WHERE user_id=? AND token<>?',user.id,token).run();
        return redirect('/settings?done=sessions');
      }
      if (fields.action === 'password') {
        if (await throttle(sql, 'password:' + user.id, now) > 10) error = 'অনেকবার চেষ্টা হয়েছে। একটু পরে আবার চেষ্টা করো।';
        else {
          const account = await sql('SELECT salt, password FROM users WHERE id=?',user.id).first();
          const next = fields.next || '';
          if (!equal(await passwordHash(fields.current || '', account.salt), account.password)) error = 'বর্তমান পাসওয়ার্ড মিলছে না।';
          else if (next.length < 10 || next.length > 128) error = 'নতুন পাসওয়ার্ড ১০ থেকে ১২৮ অক্ষরের হতে হবে।';
          else if (next !== (fields.confirm || '')) error = 'নতুন পাসওয়ার্ড দুবার একই হয়নি।';
          else {
            const salt = random();
            await sql('UPDATE users SET salt=?, password=? WHERE id=?',salt,await passwordHash(next,salt),user.id).run();
            await sql('DELETE FROM sessions WHERE user_id=? AND token<>?',user.id,token).run();
            return redirect('/settings?done=password');
          }
        }
      }
    }
    const stats = await sql('SELECT (SELECT count(*) FROM sessions WHERE user_id=? AND expires>?) sessions, (SELECT count(*) FROM letters WHERE recipient=?) received, (SELECT count(*) FROM letters WHERE sender=?) sent',
      user.id,now,user.id,user.id).first();
    return page(ctx,'সেটিংস','<div class="page-head"><div><p class="greet">@'+safe(user.handle)+'</p><h1 class="title">সেটিংস</h1></div></div>' +
      toast(flashes[url.searchParams.get('done')]) +
      '<div class="settings"><section class="panel"><h2>তোমার খাতা</h2><p class="ledger"><span><b>'+num(stats.received)+'</b> টি পেয়েছ</span><span><b>'+num(stats.sent)+'</b> টি পাঠিয়েছ</span><span><b>'+num(stats.sessions)+'</b> টি ডিভাইসে লগইন</span></p></section>' +
      '<section class="panel"><h2>চিঠি পাওয়ার লিংক</h2><p class="muted">যে কেউ এই লিংক থেকে অ্যাকাউন্ট ছাড়াই তোমাকে চিঠি পাঠাতে পারবে।</p>'+shareBox(url.origin + '/send/' + user.id)+'</section>' +
      '<section class="panel"><h2>চেহারা</h2><div class="theme-pick"><p class="muted">এখন '+(theme === 'light' ? 'ভোরের আলো' : 'রাতের আকাশ')+' থিম চালু আছে।</p>' +
      '<form method="post" action="/theme"><input type="hidden" name="back" value="/settings"><button class="btn ghost">'+svg(theme === 'light' ? 'moon' : 'sun')+(theme === 'light' ? 'রাতের আকাশে যাও' : 'ভোরের আলোয় যাও')+'</button></form></div></section>' +
      '<section class="panel"><h2>পাসওয়ার্ড বদলাও</h2>'+alert(error)+'<form method="post" action="/settings" class="grid-form"><input type="hidden" name="action" value="password">' +
      '<input type="text" name="username" value="'+safe(user.handle)+'" autocomplete="username" hidden>' +
      '<label class="field">বর্তমান পাসওয়ার্ড<input type="password" name="current" required maxlength="128" autocomplete="current-password"></label>' +
      '<label class="field">নতুন পাসওয়ার্ড<input type="password" name="next" required minlength="10" maxlength="128" autocomplete="new-password"></label>' +
      '<label class="field">আবার নতুন পাসওয়ার্ড<input type="password" name="confirm" required minlength="10" maxlength="128" autocomplete="new-password"></label>' +
      '<button class="btn">পাসওয়ার্ড বদলাও</button></form></section>' +
      '<section class="panel"><h2>নিরাপত্তা</h2><p class="muted">ফোন হারিয়ে গেলে বা অন্য কারো কম্পিউটারে লগইন করে থাকলে এখান থেকে বাকি সব ডিভাইস থেকে বের হয়ে যাও।</p>' +
      '<form method="post" action="/settings" data-confirm="এই ডিভাইস ছাড়া বাকি সবখান থেকে বের করে দেবে?"><input type="hidden" name="action" value="sessions"><button class="btn ghost">অন্য সব ডিভাইস থেকে বের হই</button></form></section></div>');
  }

  const match = route.match(/^\/letter\/([a-f0-9-]{36})(?:\/(report|react|hide|reply))?$/);
  if (match) {
    const [, id, act] = match;
    if (act === 'reply') {
      const parent = await sql('SELECT id, sender, body FROM letters WHERE id=? AND recipient=? AND opens<=? AND sender IS NOT NULL AND sender<>?',id,user.id,now,user.id).first();
      if (!parent) return notice('এই চিঠির উত্তর দেওয়া যায় না।',404);
      if (method === 'GET') return compose(ctx,{reply:parent});
      const letter = letterFields(fields, now);
      if (!letter.ok) return compose(ctx,{reply:parent,fields,error:'উত্তর লিখে ভবিষ্যতের একটি সময় বেছে নাও।',status:400});
      const sent = await sql('INSERT INTO letters(id,sender,recipient,body,created,opens,theme,seal,hint,reply_to) SELECT ?,?,users.id,?,?,?,?,?,?,? FROM users WHERE users.id=? AND disabled=0 AND (SELECT count(*) FROM letters WHERE sender=? AND created>?) < 30 RETURNING id',
        crypto.randomUUID(),user.id,letter.body,now,letter.opens,letter.theme,letter.seal,letter.hint,parent.id,parent.sender,user.id,now-day).first();
      if (!sent) return compose(ctx,{reply:parent,fields,error:'এখন উত্তর পাঠানো যাচ্ছে না। পরে চেষ্টা করো।',status:429});
      return redirect('/sent?done=replied');
    }
    if (method === 'POST') {
      if (act === 'report') await sql('UPDATE letters SET reported=1 WHERE id=? AND recipient=? AND opens<=? AND reported=0',id,user.id,now).run();
      else if (act === 'hide') {
        await sql('UPDATE letters SET hidden=1 WHERE id=? AND recipient=?',id,user.id).run();
        return redirect('/?done=hidden');
      } else if (act === 'react') {
        const reaction = REACTIONS[fields.r] ? fields.r : null;
        await sql('UPDATE letters SET reaction=CASE WHEN reaction=? THEN NULL ELSE ? END WHERE id=? AND recipient=? AND opens<=?',reaction,reaction,id,user.id,now).run();
      } else return notice('এই পাতাটি পাওয়া যায়নি।',404);
      return redirect('/letter/'+id+'?done='+(act === 'report' ? 'reported' : 'reacted'));
    }
    if (act) return notice('এই পাতাটি পাওয়া যায়নি।',404);
    const envelopeRow = await sql('SELECT created, opens, theme, seal, hint FROM letters WHERE id=? AND recipient=?',id,user.id).first();
    if (!envelopeRow) return notice('চিঠিটি পাওয়া যায়নি।',404);
    if (envelopeRow.opens > now) {
      return page(ctx,'সিল করা খাম','<section class="vault"><div class="halo">'+envelope(envelopeRow.theme,envelopeRow.seal,'env-xl float')+'</div>' +
        '<p class="kicker">'+svg('lock')+' এখনো সিল করা</p><h1 class="title">ধৈর্য ধরো, সময় আসছে</h1>' +
        (envelopeRow.hint ? '<p class="vault-hint">“'+safe(envelopeRow.hint)+'”</p>' : '') + clock(envelopeRow.opens,now,' data-reload') +
        '<p class="muted">খুলবে '+time(envelopeRow.opens)+' · বাংলাদেশ সময়</p>'+progress(envelopeRow.created,envelopeRow.opens,now) +
        '<a class="link" href="/">ইনবক্সে ফিরি</a></section>');
    }
    const l = await sql('SELECT id, sender, body, created, opens, read_at, theme, seal, hint, reply_to, reaction, reported FROM letters WHERE id=? AND recipient=? AND opens<=?',id,user.id,now).first();
    const fresh = !l.read_at;
    if (fresh) await sql('UPDATE letters SET read_at=? WHERE id=? AND read_at IS NULL',now,l.id).run();
    const self = l.sender === user.id;
    const parent = l.reply_to ? await sql('SELECT body FROM letters WHERE id=? AND sender=?',l.reply_to,user.id).first() : null;
    const canReply = l.sender && !self;
    const reactions = canReply ? '<form method="post" action="/letter/'+l.id+'/react" class="reactions"><p>প্রেরককে একটা অনুভূতি পাঠাও</p><div>' +
      Object.entries(REACTIONS).map(([key,[emoji,label]]) => '<button class="react'+(l.reaction === key ? ' on' : '')+'" name="r" value="'+key+'" aria-pressed="'+(l.reaction === key)+'" title="'+label+'" aria-label="'+label+'">'+emoji+'</button>').join('') +
      '</div></form>' : '<p class="muted after-note">'+(self ? 'অতীতের তুমি এই চিঠিটা লিখেছিলে, '+duration(l.opens - l.created)+' আগে।' : 'এই চিঠি অ্যাকাউন্ট ছাড়া পাঠানো, তাই উত্তর দেওয়া যায় না।')+'</p>';
    return page(ctx,inboxTitle(l,user.id),'<div class="reading t-'+themeOf(l.theme)+' s-'+sealOf(l.seal)+(fresh ? ' fresh' : '')+'">' +
      (fresh ? '<div class="ceremony" data-ceremony aria-hidden="true"><div class="ceremony-stage">'+envelope(l.theme,l.seal,'env-ceremony').replace('<span class="env-flap">','<span class="env-sheet"></span><span class="env-flap">')+'</div><p class="ceremony-skip">ছুঁয়ে দাও</p></div>' : '') +
      toast(flashes[url.searchParams.get('done')]) +
      (parent ? '<blockquote class="parent"><p class="help">তোমার পাঠানো চিঠি</p><p>'+safe(parent.body.slice(0,220))+(parent.body.length > 220 ? '…' : '')+'</p></blockquote>' : '') +
      '<article class="paper"><b class="wax paper-wax" aria-hidden="true">ক</b><header class="paper-head"><p class="stamp">'+svg('clock')+duration(l.opens - l.created)+' ঘুমিয়ে ছিল</p>' +
      '<h1>'+inboxTitle(l,user.id)+'</h1><p class="paper-meta">লেখা হয়েছিল '+time(l.created)+' · খুলেছে '+time(l.opens)+'</p></header>' +
      '<div class="paper-body">'+safe(l.body)+'</div>'+(l.hint ? '<p class="sign">— '+safe(l.hint)+'</p>' : '')+'</article>' +
      '<section class="after" aria-label="চিঠির পরে">'+reactions+'<div class="after-actions">' +
      (canReply ? '<a class="btn" href="/letter/'+l.id+'/reply">'+svg('reply')+'উত্তর লেখো</a>' : '') +
      '<form method="post" action="/letter/'+l.id+'/hide" data-confirm="চিঠিটি ইনবক্স থেকে সরিয়ে রাখবে?"><button class="btn ghost">'+svg('archive')+'সরিয়ে রাখো</button></form>' +
      (self ? '' : l.reported ? '<span class="muted small">'+svg('flag')+'রিপোর্ট করা হয়েছে</span>' :
        '<form method="post" action="/letter/'+l.id+'/report" data-confirm="চিঠিটি রিপোর্ট করবে? সাইটের মালিক চিঠি ও প্রেরকের তথ্য দেখতে পারবেন।"><button class="link small">'+svg('flag')+'রিপোর্ট করি</button></form>') +
      '</div></section></div>');
  }

  if (route === '/owner' || route === '/owner/letters') {
    if (!isOwner) return notice('এই পাতায় ঢোকার অনুমতি নেই।',403);
    const sections = '<nav class="filters" aria-label="পরিচালনার অংশ">'+[['/owner','অ্যাকাউন্ট ও রিপোর্ট'],['/owner/letters','সব চিঠি']].map(([href,label]) =>
      '<a href="'+href+'"'+(route === href ? ' aria-current="true"' : '')+'>'+label+'</a>').join('')+'</nav>';
    const head = '<div class="page-head"><div><p class="greet">মালিকের ঘর</p><h1 class="title">পরিচালনা</h1></div></div>';
    const searchBox = (action, q) => '<form method="get" action="'+action+'" class="search" role="search"><input name="q" value="'+safe(q)+'" placeholder="আইডি খোঁজো" aria-label="আইডি খোঁজো" autocapitalize="none"><button class="icon-btn" aria-label="খোঁজো">'+svg('search')+'</button></form>';
    const like = q => '%'+q.replace(/_/g,'\\_')+'%';
    if (route === '/owner/letters') {
      if (method !== 'GET') return notice('এই অনুরোধ গ্রহণ করা যায়নি।',405);
      const q = (url.searchParams.get('q') || '').toLowerCase().replace(/[^a-z0-9_]/g,'').slice(0,24);
      const pageNo = Math.min(10000, Math.max(1, parseInt(url.searchParams.get('p'),10) || 1));
      const { results } = await sql("SELECT s.handle sender, r.handle recipient, l.body, l.hint, l.created, l.opens, l.read_at, l.theme, l.reported FROM letters l LEFT JOIN users s ON s.id=l.sender JOIN users r ON r.id=l.recipient WHERE COALESCE(s.handle,'') LIKE ? ESCAPE '\\' OR r.handle LIKE ? ESCAPE '\\' ORDER BY l.created DESC LIMIT 51 OFFSET ?",
        like(q),like(q),(pageNo-1)*50).all();
      const link = n => '/owner/letters?p='+n+(q ? '&q='+q : '');
      const items = results.slice(0,50).map(l => '<article class="report"><p class="row-title">'+(l.sender ? '@'+safe(l.sender) : 'অ্যাকাউন্ট ছাড়া')+' → @'+safe(l.recipient)+'</p>' +
        '<p class="row-meta">লেখা '+time(l.created)+' · খুলবে '+time(l.opens)+' · '+(l.opens > now ? 'সিল করা' : l.read_at ? 'পড়া হয়েছে' : 'খোলার অপেক্ষায়')+(l.reported === 1 ? ' · রিপোর্ট করা' : '')+'</p>' +
        '<details><summary>চিঠিটা দেখো</summary><div class="mini-paper t-'+themeOf(l.theme)+'">'+safe(l.body)+(l.hint ? '<p class="sign">— '+safe(l.hint)+'</p>' : '')+'</div></details></article>').join('');
      return page(ctx,'সব চিঠি',head+sections+'<section class="panel"><div class="panel-head"><h2>সব চিঠি</h2>'+searchBox('/owner/letters',q)+'</div>' +
        (items || '<p class="muted">কোনো চিঠি পাওয়া যায়নি।</p>') +
        '<div class="actions">'+(pageNo > 1 ? '<a class="btn ghost small" href="'+link(pageNo-1)+'">নতুনগুলো</a>' : '')+(results.length > 50 ? '<a class="btn ghost small" href="'+link(pageNo+1)+'">আরও পুরনো</a>' : '')+'</div></section>');
    }
    let temporary = null;
    if (method === 'POST') {
      const action = fields.action;
      if (action === 'disable' || action === 'restore') await sql('UPDATE users SET disabled=? WHERE handle=? AND id<>?',action === 'disable' ? 1 : 0,fields.handle || '',user.id).run();
      if (action === 'disable') await sql('DELETE FROM sessions WHERE user_id=(SELECT id FROM users WHERE handle=? AND id<>?)',fields.handle || '',user.id).run();
      if (action === 'dismiss') await sql('UPDATE letters SET reported=2 WHERE id=? AND reported=1',fields.id || '').run();
      if (action === 'remove') await sql('DELETE FROM letters WHERE id=? AND reported=1',fields.id || '').run();
      if (action === 'reset') {
        const target = await sql('SELECT id, handle FROM users WHERE handle=? AND id<>?',fields.handle || '',user.id).first();
        if (target) {
          const password = random().slice(0,14);
          const salt = random();
          await sql('UPDATE users SET salt=?, password=? WHERE id=?',salt,await passwordHash(password,salt),target.id).run();
          await sql('DELETE FROM sessions WHERE user_id=?',target.id).run();
          temporary = {handle:target.handle, password};
        }
      }
      // A new password is shown in this response only, never put in a URL.
      if (!temporary) {
        const q = (fields.q || '').replace(/[^a-z0-9_]/g,'');
        return redirect('/owner?done=saved'+(q ? '&q='+q : ''));
      }
    }
    const q = (url.searchParams.get('q') || '').toLowerCase().replace(/[^a-z0-9_]/g,'').slice(0,24);
    const stats = await sql('SELECT (SELECT count(*) FROM users) users, (SELECT count(*) FROM users WHERE disabled=1) disabled, (SELECT count(*) FROM letters) letters, (SELECT count(*) FROM letters WHERE opens>?) sealed, (SELECT count(*) FROM letters WHERE read_at IS NOT NULL) opened, (SELECT count(*) FROM letters WHERE sender IS NULL) guest, (SELECT count(*) FROM letters WHERE reported=1) reports',now).first();
    const accounts = await sql("SELECT handle, disabled, created, (SELECT count(*) FROM letters WHERE sender=users.id) sent, (SELECT count(*) FROM letters WHERE recipient=users.id) received FROM users WHERE handle LIKE ? ESCAPE '\\' ORDER BY created DESC, handle LIMIT 500",
      like(q)).all();
    const reports = await sql('SELECT letters.id, users.handle, letters.body, letters.created FROM letters LEFT JOIN users ON sender=users.id WHERE reported=1 ORDER BY letters.created DESC LIMIT 100').all();
    const hidden = (name, value) => '<input type="hidden" name="'+name+'" value="'+safe(value)+'">';
    const act = (action, label, extra, cls = 'link', confirm = '') => '<form method="post" action="/owner"'+(confirm ? ' data-confirm="'+confirm+'"' : '')+'>'+hidden('action',action)+extra+hidden('q',q)+'<button class="'+cls+'">'+label+'</button></form>';
    return page(ctx,'পরিচালনা',head + sections + toast(flashes[url.searchParams.get('done')]) +
      (temporary ? alert('@'+temporary.handle+' এর নতুন পাসওয়ার্ড: '+temporary.password+' (এটা শুধু একবারই দেখা যাবে)','success') : '') +
      '<p class="ledger"><span><b>'+num(stats.users)+'</b> অ্যাকাউন্ট ('+num(stats.disabled)+' বন্ধ)</span><span><b>'+num(stats.letters)+'</b> চিঠি</span><span><b>'+num(stats.sealed)+'</b> সিল করা</span>' +
      '<span><b>'+num(stats.opened)+'</b> পড়া হয়েছে</span><span><b>'+num(stats.guest)+'</b> অতিথির</span><span class="'+(stats.reports ? 'warn' : '')+'"><b>'+num(stats.reports)+'</b> রিপোর্ট বাকি</span></p>' +
      '<section class="panel"><h2>রিপোর্ট করা চিঠি</h2>'+(reports.results.map(r => '<article class="report"><p class="row-meta">প্রেরক '+(r.handle ? '@'+safe(r.handle) : 'অ্যাকাউন্ট ছাড়া পাঠানো')+' · '+time(r.created)+'</p>' +
        '<div class="mini-paper t-moon">'+safe(r.body)+'</div><div class="report-actions">'+act('dismiss','ঠিক আছে, রেখে দাও',hidden('id',r.id),'btn ghost small') +
        act('remove','চিঠি মুছে ফেলো',hidden('id',r.id),'btn ghost small danger','চিঠিটি স্থায়ীভাবে মুছে ফেলবে?') +
        (r.handle && r.handle !== user.handle ? act('disable','প্রেরকের অ্যাকাউন্ট বন্ধ করো',hidden('handle',r.handle),'btn ghost small danger','@'+safe(r.handle)+' অ্যাকাউন্ট বন্ধ করবে?') : '')+'</div></article>').join('') ||
        '<p class="muted">কোনো রিপোর্ট বাকি নেই। সব শান্ত।</p>')+'</section>' +
      '<section class="panel"><div class="panel-head"><h2>অ্যাকাউন্ট</h2>'+searchBox('/owner',q)+'</div>' +
      '<div class="table-wrap"><table class="table"><thead><tr><th scope="col">আইডি</th><th scope="col">যোগ দিয়েছে</th><th scope="col" class="num">পাঠানো</th><th scope="col" class="num">পাওয়া</th><th scope="col">অবস্থা</th><th scope="col"><span class="sr">কাজ</span></th></tr></thead><tbody>' +
      (accounts.results.map(a => '<tr><td><a href="/owner/letters?q='+safe(a.handle)+'">@'+safe(a.handle)+'</a></td><td>'+(a.created ? shortDate(a.created) : '—')+'</td><td class="num">'+num(a.sent)+'</td><td class="num">'+num(a.received)+'</td>' +
        '<td>'+(a.handle === user.handle ? '<span class="pill opened">মালিক</span>' : a.disabled ? '<span class="pill off">বন্ধ</span>' : '<span class="pill waiting">চালু</span>')+'</td>' +
        '<td>'+(a.handle === user.handle ? '' : '<div class="row-acts">'+act('reset','নতুন পাসওয়ার্ড',hidden('handle',a.handle),'link small','@'+safe(a.handle)+' এর পাসওয়ার্ড বদলে দেবে?')+act(a.disabled ? 'restore' : 'disable',a.disabled ? 'চালু করো' : 'বন্ধ করো',hidden('handle',a.handle),'link small',a.disabled ? '' : '@'+safe(a.handle)+' অ্যাকাউন্ট বন্ধ করবে?')+'</div>')+'</td></tr>').join('') ||
        '<tr><td colspan="6" class="muted">কোনো অ্যাকাউন্ট মেলেনি।</td></tr>')+'</tbody></table></div></section>');
  }
  return notice('এই পাতাটি পাওয়া যায়নি।',404);
}
export default {
  async fetch(request, env) {
    try { return await handle(request,env); }
    catch (error) {
      console.error(error.message);
      const ctx = {user:null, isOwner:false, theme:'dark', route:'', now:Date.now()};
      return page(ctx,'সমস্যা হয়েছে','<section class="notice"><h1 class="title">একটু সমস্যা হয়েছে</h1><p>আবার চেষ্টা করো।</p><a class="btn ghost" href="/">প্রথম পাতায় ফিরি</a></section>',500);
    }
  }
};
