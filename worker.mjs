import { stylesheet } from './style.mjs';

const enc = new TextEncoder();
const day = 86_400_000;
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
const time = value => new Intl.DateTimeFormat('bn-BD', {
  dateStyle:'long', timeStyle:'short', timeZone:'Asia/Dhaka'
}).format(value);
const owner = (env, user) => Boolean(user && user.handle === (env.OWNER_HANDLE || 'owner'));
const headers = {
  'Cache-Control':'no-store',
  'Content-Security-Policy':"default-src 'none'; style-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'same-origin',
};
const redirect = (location, cookie) => new Response(null, {
  status:303, headers:{ ...headers, Location:location, ...(cookie ? {'Set-Cookie':cookie} : {}) }
});
function page(title, content, user, isOwner, status = 200) {
  const nav = user ? '<a href="/">ইনবক্স</a><a href="/write">চিঠি লিখি</a>' +
    (isOwner ? '<a href="/owner">পরিচালনা</a>' : '') +
    '<form method="post" action="/logout"><button class="text">বের হই</button></form>' :
    '<a href="/login">লগইন</a><a href="/signup">অ্যাকাউন্ট খুলি</a>';
  return new Response('<!doctype html><html lang="bn"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + safe(title) + ' · kobekar</title><link rel="stylesheet" href="/style.css">' +
    '<header><div class="bar"><a class="brand" href="/">kobekar<span>.</span></a><nav>'+nav+'</nav></div></header>' +
    '<main>'+content+'</main><footer>kobekar</footer></html>', {
    status, headers:{...headers, 'Content-Type':'text/html; charset=utf-8'}
  });
}
function auth(signup, error = '', status = 200) {
  const action = signup ? '/signup' : '/login';
  const title = signup ? 'অ্যাকাউন্ট খুলি' : 'লগইন';
  return page(title, '<div class="hero"><div class="envelope" aria-hidden="true"><b>ক</b></div>' +
    '<h1>আজ লিখো।<br>কোনো একদিন খুলবে।</h1><p>বন্ধুর ইনবক্সে চিঠি পৌঁছে যাবে আজই। তুমি ঠিক করবে, খামটা কবে খুলবে।</p></div>' +
    '<section class="card"><h2>'+title+'</h2>' + (error ? '<p class="error" role="alert">'+safe(error)+'</p>' : '')+
    '<form method="post" action="'+action+'"><label>ইউজার আইডি<input name="handle" placeholder="e.g. rifat" required pattern="[A-Za-z0-9_]{3,24}" autocomplete="username"></label>'+
    '<label>পাসওয়ার্ড<input type="password" name="password" required minlength="10" maxlength="128" autocomplete="'+(signup ? 'new-password' : 'current-password')+'"></label>'+
    (signup ? '<p class="muted">আইডিতে ৩–২৪টি ইংরেজি অক্ষর, সংখ্যা বা আন্ডারস্কোর দাও। পাসওয়ার্ড অন্তত ১০ অক্ষরের।</p><details><summary>মালিকের অ্যাকাউন্ট সেটআপ</summary><label>সেটআপ কোড<input type="password" name="setup" maxlength="128" autocomplete="off"></label></details>' : '')+
    '<button>'+title+'</button></form></section>', null, false, status);
}
function compose(user, isOwner, error = '', fields = {}, status = 200, guest = null) {
  return page('চিঠি লিখি', '<h1>চিঠি লিখি</h1><section class="card">'+
    (error ? '<p class="error" role="alert">'+safe(error)+'</p>' : '')+
    '<form method="post" action="'+(guest ? '/send/'+guest.id : '/write')+'">'+
    (guest ? '<p>প্রাপক @'+safe(guest.handle)+'</p>' :
      '<label>বন্ধুর ইউজার আইডি<input name="recipient" required maxlength="25" value="'+safe(fields.recipient)+'"></label>')+
    '<label>চিঠি<textarea name="body" required maxlength="3000" rows="7">'+safe(fields.body)+'</textarea></label>'+
    '<label>খোলার সময় (বাংলাদেশ সময়)<input type="datetime-local" name="opens" required value="'+safe(fields.opens)+'"></label>'+
    '<p class="muted">'+(guest ? 'খাম এখনই যাবে। এই লিংক থেকে চিঠি পাঠাতে অ্যাকাউন্ট লাগবে না। রিপোর্ট করা হলে সাইটের মালিক চিঠিটি দেখতে পারবেন।' :
      'খাম এখনই যাবে। প্রাপক তোমার আইডি দেখবে না। রিপোর্ট সামলাতে সাইটের মালিক চিঠি ও প্রেরকের তথ্য দেখতে পারেন।')+'</p>'+
    '<button>খাম সিল করে পাঠাও</button></form></section>',user,isOwner,status);
}
function openDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return NaN;
  const stamp = Date.parse(value + ':00+06:00');
  return Number.isFinite(stamp) && new Date(stamp + 21600000).toISOString().slice(0,16) === value ? stamp : NaN;
}

export async function handle(request, env) {
  const url = new URL(request.url);
  const route = url.pathname;
  const method = request.method;
  if (route === '/style.css' && method === 'GET') {
    return new Response(stylesheet, {headers:{...headers, 'Content-Type':'text/css; charset=utf-8'}});
  }
  const sql = (query, ...values) => env.DB.prepare(query).bind(...values);
  const now = Date.now();
  const cookie = request.headers.get('Cookie')?.match(/(?:^|;\s*)kobekar=([a-f0-9]{64})(?:;|$)/)?.[1];
  const token = cookie ? await hash(cookie) : null;
  const user = token ? await sql(
    'SELECT users.id, handle FROM sessions JOIN users ON user_id=users.id WHERE token=? AND expires>? AND disabled=0',token,now
  ).first() : null;
  const isOwner = owner(env,user);
  const notice = (message,status) => page('kobekar','<section class="card"><p>'+safe(message)+'</p><a href="/">ইনবক্সে ফিরি</a></section>',user,isOwner,status);
  const cookieFlags = '; Path=/; HttpOnly; SameSite=Lax' + (url.protocol === 'https:' ? '; Secure' : '');
  let fields = {};
  if (method === 'POST') {
    if (request.headers.get('Origin') !== url.origin) return notice('এই অনুরোধ গ্রহণ করা যায়নি।',403);
    if (!(request.headers.get('Content-Type') || '').startsWith('application/x-www-form-urlencoded')) return notice('ফর্মটি সঠিক নয়।',415);
    const reader = request.body?.getReader();
    if (!reader) return notice('ফর্মটি খালি।',400);
    const decoder = new TextDecoder();
    let raw = '', size = 0;
    for (;;) {
      const {done,value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 40000) { await reader.cancel(); return notice('লেখা অনেক বড়।',413); }
      raw += decoder.decode(value,{stream:true});
    }
    fields = Object.fromEntries(new URLSearchParams(raw + decoder.decode()));
  } else if (method !== 'GET') {
    return notice('এই অনুরোধ গ্রহণ করা যায়নি।',405);
  }

  if (route === '/login' || route === '/signup') {
    const signup = route === '/signup';
    if (user) return redirect('/');
    if (method === 'GET') return auth(signup);
    const client = await hash(request.headers.get('CF-Connecting-IP') || 'local');
    const bucket = Math.floor(now / 600000);
    await sql('DELETE FROM attempts WHERE window < ?',bucket-1).run();
    const attempt = await sql('INSERT INTO attempts(client,window,count) VALUES(?,?,1) ON CONFLICT(client) DO UPDATE SET count=CASE WHEN window=excluded.window THEN count+1 ELSE 1 END, window=excluded.window RETURNING count',client,bucket).first();
    if (attempt.count > 20) return auth(signup,'অনেকবার চেষ্টা হয়েছে। একটু পরে আবার চেষ্টা করো।',429);
    const handle = (fields.handle || '').trim().toLowerCase();
    const password = fields.password || '';
    if (!/^[a-z0-9_]{3,24}$/.test(handle) || password.length < 10 || password.length > 128) {
      return auth(signup,'আইডি ও পাসওয়ার্ড আবার যাচাই করো।',400);
    }
    let account = await sql('SELECT * FROM users WHERE handle=?',handle).first();
    if (signup) {
      if (account || (owner(env,{handle}) && (!env.OWNER_SETUP || !equal(await hash(fields.setup || ''),await hash(env.OWNER_SETUP))))) return auth(true,'এই আইডিটি ব্যবহার করা যাচ্ছে না।',409);
      const id = crypto.randomUUID();
      const salt = random();
      const created = await sql('INSERT INTO users(id,handle,salt,password) VALUES(?,?,?,?) ON CONFLICT(handle) DO NOTHING RETURNING id',id,handle,salt,await passwordHash(password,salt)).first();
      if (!created) return auth(true,'এই আইডিটি ব্যবহার করা যাচ্ছে না।',409);
      account = created;
    } else {
      const derived = await passwordHash(password, account?.salt || 'kobekar-no-account');
      if (!account || !equal(derived,account.password) || account.disabled) return auth(false,'আইডি বা পাসওয়ার্ড মিলছে না।',401);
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
    const form = (message = '', data = {}, status = 200) => compose(user,isOwner,message,data,status,guest);
    if (method === 'GET') {
      if (guest && url.searchParams.has('sent')) {
        return page('চিঠি পাঠানো হয়েছে','<section class="card"><h1>খাম পৌঁছে গেছে</h1><p>প্রাপক তোমার ঠিক করা সময়ে চিঠিটি খুলতে পারবেন।</p></section>',user,isOwner);
      }
      return form();
    }
    const recipient = (fields.recipient || '').trim().replace(/^@/,'').toLowerCase();
    const body = (fields.body || '').trim();
    const opens = openDate(fields.opens || '');
    if (!body || body.length > 3000 || !Number.isFinite(opens) || opens <= now) {
      return form('চিঠি লিখে ভবিষ্যতের একটি সময় বেছে নাও।',fields,400);
    }
    if (guest) {
      const sent = await sql('INSERT INTO letters(id,sender,recipient,body,created,opens) SELECT ?,NULL,id,?,?,? FROM users WHERE id=? AND disabled=0 AND (SELECT count(*) FROM letters WHERE recipient=? AND sender IS NULL AND created>?) < 30 RETURNING id',
        crypto.randomUUID(),body,now,opens,guest.id,guest.id,now-day).first();
      if (!sent) return form('এখন এই ঠিকানায় চিঠি পাঠানো যাচ্ছে না। পরে চেষ্টা করো।',fields,429);
      return redirect(route+'?sent');
    }
    const target = await sql('SELECT id FROM users WHERE handle=? AND disabled=0',recipient).first();
    if (!target || target.id === user.id) return compose(user,isOwner,'অন্য একটি চালু ইউজার আইডি দাও।',fields,400);
    const sent = await sql('INSERT INTO letters(id,sender,recipient,body,created,opens) SELECT ?,?,?,?,?,? WHERE (SELECT count(*) FROM letters WHERE sender=? AND created>?) < 30 RETURNING id',
      crypto.randomUUID(),user.id,target.id,body,now,opens,user.id,now-day).first();
    if (!sent) return compose(user,isOwner,'আজকের জন্য চিঠি পাঠানোর সীমা শেষ।',fields,429);
    return redirect('/?sent');
  }

  if (route === '/logout' && method === 'POST') {
    await sql('DELETE FROM sessions WHERE token=?',token).run();
    return redirect('/login','kobekar='+cookieFlags+'; Max-Age=0');
  }
  if (route === '/' && method === 'GET') {
    const share = url.origin + '/send/' + user.id;
    const { results } = await sql('SELECT id, opens FROM letters WHERE recipient=? ORDER BY created DESC LIMIT 100',user.id).all();
    const cards = results.map(letter => '<article class="card letter"><span class="mini" aria-hidden="true">✉</span><div><h2>নামহীন চিঠি</h2><p>'+time(letter.opens)+' · বাংলাদেশ সময়</p></div>'+
      (letter.opens <= now ? '<a class="button" href="/letter/'+letter.id+'">খাম খোলো</a>' : '<span class="tag">সিল করা</span>')+'</article>').join('');
    return page('ইনবক্স','<div class="heading"><div><p class="muted">@'+safe(user.handle)+'</p><h1>আমার ইনবক্স</h1></div><a class="button" href="/write">চিঠি লিখি</a></div>'+
      (url.searchParams.has('sent') ? '<p class="success" role="status">সিল করা খাম পাঠানো হয়েছে।</p>' : '')+
      '<section class="card"><label>চিঠি পাওয়ার লিংক<input type="url" readonly value="'+safe(share)+'"></label><p class="muted">এই লিংক খুলে যে কেউ অ্যাকাউন্ট ছাড়াই তোমাকে চিঠি পাঠাতে পারবে।</p></section>'+
      (cards || '<section class="card empty"><div class="envelope" aria-hidden="true"><b>ক</b></div><h2>এখনো কোনো চিঠি নেই</h2><p>চিঠি পেতে বন্ধুকে তোমার লিংক পাঠাও।</p></section>'),user,isOwner);
  }
  const match = route.match(/^\/letter\/([a-f0-9-]{36})(\/report)?$/);
  if (match) {
    if (method === 'POST' && match[2]) {
      await sql('UPDATE letters SET reported=1 WHERE id=? AND recipient=? AND opens<=?',match[1],user.id,now).run();
      return redirect('/letter/'+match[1]);
    }
    if (method !== 'GET' || match[2]) return notice('এই পাতাটি পাওয়া যায়নি।',404);
    const envelope = await sql('SELECT opens FROM letters WHERE id=? AND recipient=?',match[1],user.id).first();
    if (!envelope) return notice('চিঠিটি পাওয়া যায়নি।',404);
    if (envelope.opens > now) return notice('খাম এখনো সিল করা। খুলবে '+time(envelope.opens)+' (বাংলাদেশ সময়)।',403);
    const letter = await sql('SELECT body, reported FROM letters WHERE id=? AND recipient=? AND opens<=?',match[1],user.id,now).first();
    return page('নামহীন চিঠি','<h1>নামহীন চিঠি</h1><section class="card"><div class="body">'+safe(letter.body)+'</div></section>'+
      (letter.reported ? '<p class="muted">চিঠিটি রিপোর্ট করা হয়েছে।</p>' : '<form method="post" action="'+route+'/report"><button class="text">চিঠিটি রিপোর্ট করি</button></form>'),user,isOwner);
  }
  if (route === '/owner') {
    if (!isOwner) return notice('এই পাতায় ঢোকার অনুমতি নেই।',403);
    if (method === 'POST') {
      await sql('UPDATE users SET disabled=? WHERE handle=? AND id<>?',fields.restore === '1' ? 0 : 1,fields.handle || '',user.id).run();
      return redirect('/owner');
    }
    const accounts = await sql('SELECT handle, disabled FROM users ORDER BY handle LIMIT 100').all();
    const reports = await sql('SELECT users.handle, letters.body FROM letters LEFT JOIN users ON sender=users.id WHERE reported=1 ORDER BY created DESC LIMIT 100').all();
    return page('পরিচালনা','<h1>পরিচালনা</h1><section class="card"><h2>অ্যাকাউন্ট</h2>'+
      accounts.results.map(a => '<div class="admin-row"><span>@'+safe(a.handle)+'</span>'+
      (a.handle === user.handle ? '<span>Owner</span>' : '<form method="post" action="/owner"><input type="hidden" name="handle" value="'+safe(a.handle)+'"><input type="hidden" name="restore" value="'+(a.disabled ? 1 : 0)+'"><button class="text">'+(a.disabled ? 'চালু করো' : 'বন্ধ করো')+'</button></form>')+'</div>').join('')+
      '</section><section class="card"><h2>রিপোর্ট করা চিঠি</h2>'+
      (reports.results.map(r => '<article><p>প্রেরক '+(r.handle ? '@'+safe(r.handle) : 'অ্যাকাউন্ট ছাড়া পাঠানো')+'</p><p class="body">'+safe(r.body)+'</p></article>').join('') || '<p>কোনো রিপোর্ট নেই।</p>')+'</section>',user,isOwner);
  }
  return notice('এই পাতাটি পাওয়া যায়নি।',404);
}
export default {
  async fetch(request, env) {
    try { return await handle(request,env); }
    catch (error) {
      console.error(error.message);
      return page('সমস্যা হয়েছে','<section class="card"><h1>একটু সমস্যা হয়েছে</h1><p>আবার চেষ্টা করো।</p></section>',null,false,500);
    }
  }
};
