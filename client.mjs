// Progressive enhancement. Every page works without this script.
const source = function kobekar() {
  'use strict';
  const day = 864e5, hour = 36e5, minute = 6e4, offset = 6 * hour;
  const two = new Intl.NumberFormat('bn-BD', {minimumIntegerDigits:2, useGrouping:false});
  const one = new Intl.NumberFormat('bn-BD');
  const dateFormat = new Intl.DateTimeFormat('bn-BD', {dateStyle:'long', timeZone:'Asia/Dhaka'});
  const clockFormat = new Intl.DateTimeFormat('bn-BD', {hour:'numeric', minute:'2-digit', dayPeriod:'short', timeZone:'Asia/Dhaka'});
  const when = {format(value) {
    const parts = clockFormat.formatToParts(value);
    const period = parts.find(p => p.type === 'dayPeriod');
    const clock = parts.filter(p => p.type === 'hour' || p.type === 'minute' || (p.type === 'literal' && p.value.includes(':'))).map(p => p.value).join('');
    return dateFormat.format(value) + ', ' + (period ? period.value + ' ' : '') + clock;
  }};
  const all = (selector, root) => Array.from((root || document).querySelectorAll(selector));
  const one$ = selector => document.querySelector(selector);

  function words(ms) {
    const units = [[365 * day, 'বছর'], [30 * day, 'মাস'], [day, 'দিন'], [hour, 'ঘণ্টা'], [minute, 'মিনিট'], [1e3, 'সেকেন্ড']];
    const out = [];
    for (const [size, label] of units) {
      const count = Math.floor(ms / size);
      if (count > 0) { out.push(one.format(count) + ' ' + label); ms -= count * size; }
      if (out.length === 2) break;
    }
    return out.join(' ') || 'এখনই';
  }

  function arrived(el) {
    el.removeAttribute('data-opens');
    if (el.hasAttribute('data-reload')) { setTimeout(() => location.reload(), 700); return; }
    const row = el.closest('.row');
    if (row && row.classList.contains('sealed') && row.tagName === 'A') {
      row.classList.replace('sealed', 'ready');
      row.classList.add('just');
      el.textContent = 'খাম খোলো';
      const title = row.querySelector('.row-title');
      if (title && !title.querySelector('.badge')) title.insertAdjacentHTML('beforeend', '<span class="badge">নতুন</span>');
    }
    const pill = el.closest('.pill');
    if (pill) { pill.classList.replace('sealed', 'waiting'); pill.textContent = 'খোলার অপেক্ষায়'; }
    const next = el.closest('.next');
    if (next) {
      next.classList.add('ready');
      const cta = next.querySelector('[data-next-cta]');
      if (cta) cta.hidden = false;
    }
  }

  function tick() {
    const now = Date.now();
    for (const el of all('[data-opens]')) {
      const left = Number(el.dataset.opens) - now;
      if (el.hasAttribute('data-clock')) {
        const r = Math.max(0, left);
        const set = (unit, value) => { const b = el.querySelector('[data-u="' + unit + '"]'); if (b && b.textContent !== value) b.textContent = value; };
        set('d', two.format(Math.floor(r / day)));
        set('h', two.format(Math.floor(r % day / hour)));
        set('m', two.format(Math.floor(r % hour / minute)));
        set('s', two.format(Math.floor(r % minute / 1e3)));
      } else {
        const label = el.querySelector('[data-left]');
        if (label) label.textContent = left > 0 ? words(left) + ' বাকি' : 'খোলার সময় হয়েছে';
      }
      if (left <= 0) arrived(el);
    }
    for (const bar of all('[data-progress]')) {
      const from = Number(bar.dataset.from), to = Number(bar.dataset.to);
      const pct = Math.min(100, Math.max(0, (now - from) / Math.max(1, to - from) * 100));
      const fill = bar.querySelector('.fill');
      if (fill) fill.setAttribute('width', pct.toFixed(2));
      bar.setAttribute('aria-valuenow', String(Math.round(pct)));
      const text = bar.querySelector('[data-progress-text]');
      if (text) text.textContent = one.format(Math.floor(pct)) + '%';
    }
  }
  if (all('[data-opens], [data-progress]').length) {
    tick();
    setTimeout(() => { tick(); setInterval(tick, 1000); }, 1000 - Date.now() % 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  }

  // Copy and share the inbox link.
  function confirmButton(button, text) {
    const label = button.querySelector('span');
    if (!label) return;
    const old = label.textContent;
    label.textContent = text;
    button.classList.add('done');
    setTimeout(() => { label.textContent = old; button.classList.remove('done'); }, 2000);
  }
  for (const button of all('[data-copy]')) {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const input = one$(button.dataset.copy);
      try { await navigator.clipboard.writeText(input.value); }
      catch { input.select(); document.execCommand('copy'); }
      confirmButton(button, 'কপি হয়েছে');
    });
  }
  for (const button of all('[data-share]')) {
    if (!navigator.share) continue;
    button.hidden = false;
    button.addEventListener('click', () => {
      const input = one$(button.dataset.share);
      navigator.share({title:'kobekar', text:'আমাকে একটা সিল করা চিঠি লেখো। সময় হলে খুলব।', url:input.value}).catch(() => {});
    });
  }

  // Compose: time presets, counter, "future me", live preview.
  const opens = one$('input[name="opens"]');
  const local = ms => new Date(ms + offset).toISOString().slice(0, 16);
  function target(kind) {
    const now = Date.now();
    const d = new Date(now + offset);
    const y = d.getUTCFullYear(), m = d.getUTCMonth(), date = d.getUTCDate(), h = d.getUTCHours(), mi = d.getUTCMinutes();
    const at = (Y, M, D, H, Mi) => Date.UTC(Y, M, D, H || 0, Mi || 0) - offset;
    if (kind === 'hour') return Math.ceil((now + hour) / minute) * minute;
    if (kind === 'morning') return at(y, m, date + 1, 8);
    if (kind === 'week') return at(y, m, date + 7, h, mi + 1);
    if (kind === 'month') return at(y, m + 1, date, h, mi + 1);
    if (kind === 'year') return at(y + 1, m, date, h, mi + 1);
    if (kind === 'boishakh') { const t = at(y, 3, 14); return t > now + minute ? t : at(y + 1, 3, 14); }
    return now + day;
  }
  const presets = one$('[data-presets]');
  if (presets && opens) {
    presets.hidden = false;
    presets.addEventListener('click', event => {
      const button = event.target.closest('[data-preset]');
      if (!button) return;
      opens.value = local(target(button.dataset.preset));
      opens.dispatchEvent(new Event('input', {bubbles:true}));
      for (const b of all('[data-preset]', presets)) b.setAttribute('aria-pressed', String(b === button));
    });
    opens.addEventListener('input', event => {
      if (event.isTrusted) for (const b of all('[data-preset]', presets)) b.setAttribute('aria-pressed', 'false');
    });
  }
  const whenOut = one$('[data-preview-when]');
  if (opens && whenOut) {
    const show = () => {
      const stamp = Date.parse(opens.value + ':00+06:00');
      whenOut.textContent = Number.isFinite(stamp) ? 'খুলবে ' + when.format(stamp) : '';
    };
    opens.addEventListener('input', show);
    show();
  }
  const body = one$('textarea[data-count]');
  const counter = one$('[data-counter]');
  const bodyOut = one$('[data-preview-body]');
  if (body) {
    const max = Number(body.getAttribute('maxlength')) || 3000;
    const update = () => {
      if (counter) {
        counter.hidden = false;
        counter.textContent = one.format(body.value.length) + ' / ' + one.format(max);
        counter.classList.toggle('near', body.value.length > max * 0.9);
      }
      if (bodyOut) bodyOut.textContent = body.value.slice(0, 240) || 'প্রিয়…';
    };
    body.addEventListener('input', update);
    update();
  }
  const hint = one$('[data-hint]');
  const hintOut = one$('[data-preview-hint]');
  if (hint && hintOut) {
    const update = () => { hintOut.textContent = hint.value.trim() ? '“' + hint.value.trim() + '”' : ''; };
    hint.addEventListener('input', update);
    update();
  }
  for (const button of all('[data-self]')) {
    button.hidden = false;
    button.addEventListener('click', () => {
      const input = one$('input[name="recipient"]');
      input.value = button.dataset.self;
      input.focus();
    });
  }

  // Confirmations, and no double sends.
  document.addEventListener('submit', event => {
    const form = event.target;
    const message = form.getAttribute('data-confirm');
    if (message && !confirm(message)) { event.preventDefault(); return; }
    if (form.method.toLowerCase() !== 'post') return;
    const button = form.querySelector('button:not([type="button"])');
    if (button) setTimeout(() => { button.disabled = true; button.setAttribute('aria-busy', 'true'); }, 0);
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) for (const b of all('button[aria-busy]')) { b.disabled = false; b.removeAttribute('aria-busy'); }
  });

  // Opening ceremony: tap to skip.
  const ceremony = one$('[data-ceremony]');
  if (ceremony) {
    const skip = () => {
      ceremony.remove();
      const reading = one$('.reading.fresh');
      if (reading) reading.classList.remove('fresh');
    };
    ceremony.addEventListener('click', skip);
    document.addEventListener('keydown', event => { if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') skip(); }, {once:true});
    ceremony.addEventListener('animationend', event => { if (event.animationName === 'veil') ceremony.remove(); });
  }

  // Toasts fade away and the query flag leaves the address bar.
  const toast = one$('.toast');
  if (toast) {
    setTimeout(() => toast.classList.add('out'), 5000);
    toast.addEventListener('animationend', event => { if (event.animationName === 'toast-out') toast.remove(); });
    const url = new URL(location.href);
    if (url.searchParams.has('done')) { url.searchParams.delete('done'); history.replaceState(null, '', url.pathname + url.search + url.hash); }
  }
};

export const script = '(' + source.toString() + ')();\n';
