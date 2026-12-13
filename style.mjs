const papers = {
  moon:  ['oklch(.965 .012 250)', 'oklch(.87 .028 252)', 'oklch(.27 .045 262)'],
  rose:  ['oklch(.94 .032 12)',   'oklch(.84 .06 14)',   'oklch(.32 .08 12)'],
  kadam: ['oklch(.95 .055 100)',  'oklch(.86 .085 96)',  'oklch(.3 .06 128)'],
  ink:   ['oklch(.29 .06 275)',   'oklch(.22 .05 275)',  'oklch(.92 .05 85)'],
};
const seals = {red:'oklch(.53 .19 27)', gold:'oklch(.74 .14 78)', green:'oklch(.52 .12 155)', violet:'oklch(.5 .17 300)'};

const paperVars = Object.entries(papers).map(([k,[pp,pe,pi]]) => '--'+k+'-pp:'+pp+';--'+k+'-pe:'+pe+';--'+k+'-pi:'+pi+';').join('');
const sealVars = Object.entries(seals).map(([k,w]) => '--'+k+'-w:'+w+';').join('');
const paperClasses = Object.keys(papers).map(k => '.t-'+k+'{--pp:var(--'+k+'-pp);--pe:var(--'+k+'-pe);--pi:var(--'+k+'-pi)}').join('\n');
const sealClasses = Object.keys(seals).map(k => '.s-'+k+'{--w:var(--'+k+'-w)}').join('\n');
const previewRules = Object.keys(papers).map(k => '.compose:has(input[name=theme][value='+k+']:checked) .preview{--pp:var(--'+k+'-pp);--pe:var(--'+k+'-pe);--pi:var(--'+k+'-pi)}').join('\n') + '\n' +
  Object.keys(seals).map(k => '.compose:has(input[name=seal][value='+k+']:checked) .preview{--w:var(--'+k+'-w)}').join('\n');

export const stylesheet = String.raw`
:root{
  --font-ui:"Hind Siliguri","Noto Sans Bengali","Nirmala UI",system-ui,sans-serif;
  --font-letter:"Tiro Bangla","Noto Serif Bengali","Nirmala UI",Georgia,serif;
  --r:.875rem;--r-lg:1.375rem;--pill:999px;
  --ease:cubic-bezier(.22,1,.36,1);
  --ease-expo:cubic-bezier(.16,1,.3,1);
  --z-sticky:10;--z-nav:20;--z-overlay:30;--z-toast:40;
  --candle:oklch(.83 .135 75);
  ${paperVars}${sealVars}
  --pp:var(--moon-pp);--pe:var(--moon-pe);--pi:var(--moon-pi);--w:var(--red-w);
}
html,html[data-theme=dark]{
  color-scheme:dark;
  --bg:oklch(.155 .035 272);
  --bg-2:oklch(.195 .042 272);
  --bg-3:oklch(.245 .048 273);
  --line:oklch(.37 .05 273);
  --line-soft:oklch(.29 .045 273);
  --fg:oklch(.95 .012 270);
  --fg-2:oklch(.8 .03 270);
  --fg-3:oklch(.7 .035 270);
  --accent:var(--candle);
  --accent-hi:oklch(.88 .13 82);
  --on-accent:oklch(.22 .045 60);
  --hl:oklch(.85 .13 78);
  --glow:oklch(.83 .135 75 / .4);
  --danger:oklch(.72 .16 25);
  --ok:oklch(.8 .13 155);
  --shadow:oklch(.08 .03 272 / .7);
}
html[data-theme=light]{
  color-scheme:light;
  --bg:oklch(.965 .012 275);
  --bg-2:oklch(.995 .004 275);
  --bg-3:oklch(.94 .017 275);
  --line:oklch(.82 .028 275);
  --line-soft:oklch(.895 .02 275);
  --fg:oklch(.22 .05 272);
  --fg-2:oklch(.4 .05 272);
  --fg-3:oklch(.47 .045 272);
  --accent:oklch(.33 .1 272);
  --accent-hi:oklch(.27 .1 272);
  --on-accent:oklch(.98 .01 272);
  --hl:oklch(.5 .14 52);
  --glow:oklch(.65 .15 60 / .3);
  --danger:oklch(.5 .18 25);
  --ok:oklch(.5 .13 155);
  --shadow:oklch(.35 .06 272 / .22);
}
${paperClasses}
${sealClasses}

*,*::before,*::after{box-sizing:border-box}
[hidden]{display:none!important}
html{-webkit-text-size-adjust:100%;scroll-padding-top:5rem}
body{margin:0;min-height:100dvh;display:flex;flex-direction:column;background:var(--bg);color:var(--fg);font:400 1rem/1.65 var(--font-ui);-webkit-font-smoothing:antialiased;position:relative;isolation:isolate}
body::before{content:"";position:fixed;inset:0;z-index:-2;pointer-events:none;
  background:radial-gradient(ellipse 90% 55% at 50% -12%,oklch(.33 .1 282 / .6),transparent 70%),
    radial-gradient(ellipse 55% 40% at 95% 105%,oklch(.4 .1 55 / .16),transparent 70%),
    radial-gradient(ellipse 40% 35% at 0% 60%,oklch(.3 .08 300 / .18),transparent 70%)}
body::after{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:.8;
  background-image:
    radial-gradient(1px 1px at 23px 31px,oklch(1 0 0 / .8) 50%,transparent 51%),
    radial-gradient(1px 1px at 131px 87px,oklch(1 0 0 / .6) 50%,transparent 51%),
    radial-gradient(1.6px 1.6px at 207px 152px,oklch(.95 .05 85 / .9) 50%,transparent 51%),
    radial-gradient(1px 1px at 266px 41px,oklch(1 0 0 / .55) 50%,transparent 51%),
    radial-gradient(1.2px 1.2px at 74px 214px,oklch(1 0 0 / .7) 50%,transparent 51%),
    radial-gradient(1px 1px at 171px 262px,oklch(1 0 0 / .5) 50%,transparent 51%),
    radial-gradient(1.4px 1.4px at 297px 233px,oklch(.95 .04 250 / .85) 50%,transparent 51%),
    radial-gradient(1px 1px at 12px 140px,oklch(1 0 0 / .45) 50%,transparent 51%);
  background-size:320px 320px;
  -webkit-mask-image:linear-gradient(to bottom,#000 0%,transparent 80%);mask-image:linear-gradient(to bottom,#000 0%,transparent 80%);
  animation:twinkle 7s ease-in-out infinite alternate}
@keyframes twinkle{from{opacity:.45}to{opacity:.95}}
html[data-theme=light] body::after{display:none}
html[data-theme=light] body::before{background:radial-gradient(ellipse 90% 55% at 50% -15%,oklch(.9 .06 60 / .55),transparent 70%),radial-gradient(ellipse 60% 45% at 100% 0%,oklch(.88 .05 300 / .45),transparent 70%)}

a{color:inherit}
h1,h2,h3{text-wrap:balance;margin:0 0 .5rem}
h2{font:600 1.2rem/1.4 var(--font-ui)}
p{margin:0 0 .75rem;text-wrap:pretty}
:focus-visible{outline:2px solid var(--candle);outline-offset:3px;border-radius:.25rem}
html[data-theme=light] :focus-visible{outline-color:var(--hl)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.skip{position:absolute;left:1rem;top:-4rem;z-index:var(--z-toast);background:var(--accent);color:var(--on-accent);padding:.5rem 1rem;border-radius:var(--pill);transition:top .2s var(--ease)}
.skip:focus{top:1rem}
.i{width:1.15em;height:1.15em;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}

/* ── header ───────────────────────────── */
.top{position:sticky;top:0;z-index:var(--z-sticky);background:color-mix(in oklch,var(--bg) 74%,transparent);-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);border-bottom:1px solid var(--line-soft)}
.bar{max-width:72rem;margin:auto;padding:.7rem clamp(1rem,4vw,2rem);display:flex;align-items:center;gap:1rem}
.brand{display:flex;align-items:center;gap:.6rem;text-decoration:none;color:var(--fg);font:400 1.5rem/1 var(--font-letter);letter-spacing:.005em}
.brand .wax{position:relative;left:auto;top:auto;translate:none;font-size:.95rem;width:2rem;height:2rem;rotate:-8deg;transition:rotate .5s var(--ease)}
.brand:hover .wax{rotate:8deg}
.tabs{display:flex;gap:.2rem;margin-left:auto}
.tabs a{display:flex;align-items:center;gap:.45rem;padding:.5rem .85rem;border-radius:var(--pill);color:var(--fg-2);text-decoration:none;font-weight:500;transition:background .2s var(--ease),color .2s var(--ease)}
.tabs a:hover{color:var(--fg);background:var(--bg-3)}
.tabs a[aria-current=page]{color:var(--fg);background:var(--bg-3);box-shadow:inset 0 0 0 1px var(--line)}
.tabs a[aria-current=page] .i{color:var(--hl)}
.bar-end{display:flex;align-items:center;gap:.35rem}
.bar-end form{margin:0}
body:not(.has-tabs) .bar-end{margin-left:auto}
.icon-btn{display:grid;place-items:center;width:2.5rem;height:2.5rem;border-radius:50%;border:0;background:transparent;color:var(--fg-2);cursor:pointer;transition:background .2s var(--ease),color .2s var(--ease),rotate .5s var(--ease)}
.icon-btn:hover{background:var(--bg-3);color:var(--fg)}
.icon-btn .i{width:1.25rem;height:1.25rem}

main{width:min(100% - 2rem,64rem);margin:0 auto;padding:clamp(1.75rem,4vw,3rem) 0 4rem;flex:1}
footer{text-align:center;color:var(--fg-3);font-size:.85rem;padding:1.5rem 1rem 2rem}
footer p{margin:0}

/* ── type & primitives ─────────────────── */
.display{font:400 clamp(2.4rem,1.5rem + 3.6vw,4.25rem)/1.16 var(--font-letter);margin:0 0 1.1rem}
.display em{font-style:normal;color:var(--hl)}
.title{font:400 2.35rem/1.25 var(--font-letter);margin:0}
.greet,.kicker{color:var(--fg-2);margin:0 0 .3rem;font-weight:500}
.kicker{display:inline-flex;align-items:center;gap:.4rem;color:var(--hl);font-weight:600}
.lede{font-size:1.15rem;color:var(--fg-2);max-width:34rem}
.muted{color:var(--fg-2)}
.small{font-size:.9rem}
.quiet{padding:2rem 0;text-align:center}
.page-head{display:flex;align-items:flex-end;justify-content:space-between;gap:1rem 1.5rem;flex-wrap:wrap;margin-bottom:2rem}
.panel{background:var(--bg-2);border:1px solid var(--line-soft);border-radius:var(--r-lg);padding:clamp(1.25rem,3vw,2rem)}
.panel>h2{margin-bottom:.75rem}
.panel+.panel{margin-top:1.1rem}
.settings .panel+.panel{margin-top:0}
.panel-head{display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;margin-bottom:1rem}
.panel-head h2{margin:0}
.actions{display:flex;gap:.6rem;flex-wrap:wrap;justify-content:center;margin-top:.5rem}

.btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:2.75rem;padding:.6rem 1.25rem;border:0;border-radius:var(--pill);background:var(--accent);color:var(--on-accent);font:600 1rem/1.2 var(--font-ui);text-decoration:none;cursor:pointer;white-space:nowrap;
  transition:transform .2s var(--ease),box-shadow .3s var(--ease),background .2s var(--ease);box-shadow:0 .4rem 1.5rem -.6rem var(--glow)}
.btn:hover{background:var(--accent-hi);box-shadow:0 .6rem 2.2rem -.4rem var(--glow)}
.btn:active{transform:scale(.97)}
.btn .i{transition:translate .3s var(--ease)}
.btn:hover .i:last-child:not(:first-child){translate:.2rem 0}
.btn.ghost{background:transparent;color:var(--fg);box-shadow:inset 0 0 0 1px var(--line)}
.btn.ghost:hover{background:var(--bg-3)}
.btn.ghost.danger{color:var(--danger)}
.btn.ghost.done{color:var(--ok);box-shadow:inset 0 0 0 1px var(--ok)}
.btn.small{min-height:2.3rem;padding:.4rem .95rem;font-size:.92rem}
.btn.wide{width:100%;margin-top:.5rem}
.btn[disabled]{opacity:.65;cursor:progress;transform:none}
.link{display:inline-flex;align-items:center;gap:.35rem;color:var(--fg-2);text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:.25em;background:none;border:0;font:inherit;cursor:pointer;padding:.35rem .2rem}
.link:hover{color:var(--fg);text-decoration-color:currentColor}
.badge{font-size:.72rem;font-weight:700;line-height:1;padding:.3rem .5rem .25rem;border-radius:var(--pill);background:var(--hl);color:var(--bg)}
.pill{display:inline-flex;align-items:center;gap:.35rem;flex:none;font-size:.88rem;font-weight:500;padding:.35rem .8rem;border-radius:var(--pill);box-shadow:inset 0 0 0 1px var(--line-soft);color:var(--fg-2);font-variant-numeric:tabular-nums;white-space:nowrap}
.pill.opened{color:var(--ok);box-shadow:inset 0 0 0 1px color-mix(in oklch,var(--ok),transparent 55%)}
.pill.waiting{color:var(--hl);box-shadow:inset 0 0 0 1px color-mix(in oklch,var(--hl),transparent 55%)}
.pill.off{color:var(--danger);box-shadow:inset 0 0 0 1px color-mix(in oklch,var(--danger),transparent 55%)}
.emoji{font-size:1.1em;line-height:1}
.ledger{display:flex;flex-wrap:wrap;gap:.5rem 1.75rem;color:var(--fg-2);margin:0 0 1.75rem}
.ledger b{color:var(--fg);font:400 1.6rem/1 var(--font-letter);margin-right:.15rem}
.ledger .warn b{color:var(--danger)}
.panel .ledger{margin:0}

/* ── forms ─────────────────────────────── */
form{margin:0}
.field{display:grid;gap:.4rem;margin:0 0 1.35rem;font-weight:500}
.field>label{font-weight:500}
input:not([type=radio]):not([type=hidden]),textarea{width:100%;font:inherit;font-weight:400;color:var(--fg);background:var(--bg-3);border:1px solid var(--line);border-radius:var(--r);padding:.75rem .95rem;transition:border-color .2s var(--ease),box-shadow .2s var(--ease),background .2s var(--ease)}
input:hover,textarea:hover{border-color:color-mix(in oklch,var(--line),var(--fg) 25%)}
input:focus,textarea:focus{outline:none;border-color:var(--candle);box-shadow:0 0 0 4px oklch(.83 .135 75 / .2)}
html[data-theme=light] input:focus,html[data-theme=light] textarea:focus{border-color:var(--hl);box-shadow:0 0 0 4px oklch(.6 .14 55 / .18)}
input::placeholder,textarea::placeholder{color:var(--fg-3);opacity:1}
input[type=datetime-local]{min-height:3rem}
textarea{resize:vertical;min-height:13rem;font:400 1.15rem/1.9 var(--font-letter)}
.help{font-size:.9rem;font-weight:400;color:var(--fg-2);margin:0}
.opt{font-size:.82rem;font-weight:400;color:var(--fg-3);margin-left:.25rem}
.note{display:flex;gap:.6rem;align-items:flex-start;padding:.85rem 1rem;border-radius:var(--r);background:var(--bg-3);margin:0 0 1rem}
.note .i{margin-top:.2rem;color:var(--hl)}
.field-row{display:flex;align-items:center;gap:.5rem;position:relative}
.field-row .prefix{position:absolute;left:.95rem;color:var(--fg-3);pointer-events:none}
.field-row input{padding-left:2rem!important}
.counter{font-size:.82rem;color:var(--fg-3);text-align:right;margin:0;font-variant-numeric:tabular-nums}
.counter.near{color:var(--danger)}
.alert{display:flex;gap:.6rem;align-items:flex-start;padding:.75rem 1rem;border-radius:var(--r);margin:0 0 1.25rem;color:var(--fg);background:color-mix(in oklch,var(--danger),transparent 85%);box-shadow:inset 0 0 0 1px color-mix(in oklch,var(--danger),transparent 50%)}
.alert .i{color:var(--danger);margin-top:.2rem}
.alert.success{background:color-mix(in oklch,var(--ok),transparent 86%);box-shadow:inset 0 0 0 1px color-mix(in oklch,var(--ok),transparent 55%)}
.alert.success .i{color:var(--ok)}
details summary{cursor:pointer;color:var(--fg-2);width:fit-content}
details summary:hover{color:var(--fg)}
.setup{margin:0 0 1rem}
.setup .field{margin-top:.75rem}
fieldset{border:0;padding:0;margin:0 0 1.35rem;min-width:0}
legend{font-weight:500;padding:0;margin-bottom:.55rem}
.swatches>div{display:flex;flex-wrap:wrap;gap:.5rem}
.swatch{display:flex;align-items:center;gap:.55rem;padding:.35rem .9rem .35rem .4rem;border-radius:var(--pill);box-shadow:inset 0 0 0 1px var(--line-soft);cursor:pointer;font-size:.95rem;color:var(--fg-2);transition:box-shadow .2s var(--ease),background .2s var(--ease),color .2s var(--ease)}
.swatch:hover{box-shadow:inset 0 0 0 1px var(--line);color:var(--fg)}
.swatch input{appearance:none;-webkit-appearance:none;margin:0;width:1.75rem;height:1.75rem;border-radius:50%;flex:none;cursor:pointer;display:grid;place-items:center;background:linear-gradient(160deg,var(--pp) 50%,var(--pe) 50%);box-shadow:inset 0 0 0 1px oklch(0 0 0 / .18)}
.swatch[class*=" s-"] input{background:radial-gradient(circle at 35% 30%,color-mix(in oklch,var(--w),#fff 35%),var(--w) 55%,color-mix(in oklch,var(--w),#000 30%))}
.swatch input::after{content:"";width:.55rem;height:.55rem;border-radius:50%;background:var(--pi);scale:0;transition:scale .25s var(--ease)}
.swatch[class*=" s-"] input::after{background:oklch(1 0 0 / .9)}
.swatch input:checked::after{scale:1}
.swatch:has(input:checked){box-shadow:inset 0 0 0 2px var(--hl);background:var(--bg-3);color:var(--fg)}
.swatch input:focus-visible{outline:none}
.swatch:has(input:focus-visible){outline:2px solid var(--candle);outline-offset:2px}
.chips{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.6rem}
.chip{font:inherit;font-size:.88rem;font-weight:500;padding:.35rem .85rem;border-radius:var(--pill);border:0;background:var(--bg-3);color:var(--fg);box-shadow:inset 0 0 0 1px var(--line-soft);cursor:pointer;white-space:nowrap;transition:background .2s var(--ease),box-shadow .2s var(--ease),color .2s var(--ease)}
.chip:hover{box-shadow:inset 0 0 0 1px var(--line)}
.chip[aria-pressed=true]{background:var(--accent);color:var(--on-accent);box-shadow:none}
.field-row .chip{flex:none;padding:.65rem .9rem}

/* ── the envelope ─────────────────────── */
.env{position:relative;display:inline-block;flex:none;width:3.2em;height:2.15em;font-size:1rem;border-radius:.2em;
  background:linear-gradient(165deg,var(--pp),var(--pe));box-shadow:0 .25em .6em -.2em var(--shadow),inset 0 0 0 1px oklch(1 0 0 / .14);
  rotate:-4deg;transition:rotate .4s var(--ease),translate .4s var(--ease)}
.env::before{content:"";position:absolute;inset:0;border-radius:inherit;background:color-mix(in oklch,var(--pe),#000 7%);clip-path:polygon(0 100%,50% 42%,100% 100%);opacity:.75}
.env-flap{position:absolute;inset:0 0 auto;height:60%;border-radius:.2em .2em 0 0;background:linear-gradient(180deg,color-mix(in oklch,var(--pp),#fff 18%),var(--pp));clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:50% 0;backface-visibility:visible}
.wax{position:absolute;left:50%;top:60%;translate:-50% -50%;font-size:.42em;width:2.1em;height:2.1em;display:grid;place-items:center;border-radius:50%;
  background:radial-gradient(circle at 35% 30%,color-mix(in oklch,var(--w,var(--red-w)),#fff 32%),var(--w,var(--red-w)) 52%,color-mix(in oklch,var(--w,var(--red-w)),#000 38%));
  color:color-mix(in oklch,var(--w,var(--red-w)),#fff 72%);font-family:var(--font-letter);font-weight:400;line-height:1;
  box-shadow:0 .08em .2em oklch(0 0 0 / .45),0 0 0 .09em color-mix(in oklch,var(--w,var(--red-w)),#000 18%)}
.env-lg{font-size:2.3rem}
.env-xl{font-size:clamp(3.2rem,11vw,5rem)}
.env-hero{font-size:clamp(3.6rem,10vw,6rem)}
.float{animation:float 7s ease-in-out infinite}
@keyframes float{0%,100%{translate:0 0;rotate:-5deg}50%{translate:0 -.12em;rotate:-2deg}}

/* ── auth ──────────────────────────────── */
.auth{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:clamp(2rem,6vw,5.5rem);align-items:center;min-height:calc(100dvh - 14rem)}
.scene{position:relative;height:clamp(10rem,22vw,14rem);display:grid;place-items:center start;margin-bottom:1.25rem;padding-left:clamp(1rem,6vw,4rem)}
.scene .env{z-index:1}
.scene::before{content:"";position:absolute;left:0;top:50%;width:min(28rem,100%);aspect-ratio:1;translate:0 -50%;background:radial-gradient(closest-side,oklch(.83 .135 75 / .22),transparent);pointer-events:none}
.moon{position:absolute;right:clamp(1rem,10%,5rem);top:0;width:clamp(3.5rem,8vw,5.25rem);aspect-ratio:1;border-radius:50%;
  background:radial-gradient(circle at 62% 38%,oklch(.86 .04 90) 0 9%,transparent 10%),radial-gradient(circle at 38% 64%,oklch(.87 .035 90) 0 13%,transparent 14%),radial-gradient(circle at 34% 32%,oklch(.99 .02 95),oklch(.9 .05 90) 62%,oklch(.8 .06 85));
  box-shadow:0 0 2.5rem oklch(.92 .08 90 / .45),0 0 7rem oklch(.85 .1 80 / .25)}
html[data-theme=light] .moon{background:radial-gradient(circle at 40% 38%,oklch(.97 .09 90),oklch(.86 .15 70) 60%,oklch(.78 .16 55));box-shadow:0 0 3rem oklch(.85 .15 70 / .6),0 0 8rem oklch(.85 .12 60 / .4)}
.orbit{position:absolute;left:clamp(-2rem,-2vw,0rem);top:50%;width:min(26rem,92%);height:55%;translate:0 -50%;border:1px dashed color-mix(in oklch,var(--fg-3),transparent 55%);border-radius:50%;rotate:-10deg}
.orbit::after{content:"";position:absolute;top:-4px;left:50%;width:7px;height:7px;border-radius:50%;background:var(--candle);box-shadow:0 0 12px var(--candle);offset-path:ellipse(50% 50% at 50% 50%);offset-distance:0%;animation:orbit 14s linear infinite}
@keyframes orbit{to{offset-distance:100%}}
.ritual{list-style:none;counter-reset:r;display:flex;flex-wrap:wrap;gap:1rem 2rem;margin:2rem 0 0;padding:0}
.ritual li{counter-increment:r;display:grid;grid-template-columns:auto 1fr;column-gap:.65rem;align-items:baseline;max-width:12rem}
.ritual li::before{content:counter(r,bengali);grid-row:span 2;font:400 1.5rem/1 var(--font-letter);color:var(--hl)}
.ritual b{font-weight:600}
.ritual span{font-size:.9rem;color:var(--fg-2)}
.auth-card{box-shadow:0 2rem 5rem -2.5rem var(--shadow)}
.auth-card h2{font:400 1.75rem/1.3 var(--font-letter);margin:1.5rem 0 1.25rem}
.switch{display:grid;grid-template-columns:1fr 1fr;padding:.3rem;border-radius:var(--pill);background:var(--bg-3)}
.switch a{text-align:center;padding:.5rem;border-radius:var(--pill);text-decoration:none;color:var(--fg-2);font-weight:500;transition:background .2s var(--ease),color .2s var(--ease)}
.switch a:hover{color:var(--fg)}
.switch a[aria-current=page]{background:var(--bg-2);color:var(--fg);box-shadow:0 .2rem .6rem -.2rem var(--shadow)}
.auth-card .help{margin:-.5rem 0 1rem}

/* ── inbox ─────────────────────────────── */
.next{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);gap:clamp(1.5rem,5vw,3.5rem);align-items:center;padding:clamp(1.5rem,4vw,2.5rem) clamp(1.5rem,5vw,3rem);margin:0 0 2.25rem;border-radius:var(--r-lg);overflow:hidden;
  background:radial-gradient(ellipse 50% 90% at 12% 50%,oklch(.83 .135 75 / .16),transparent 70%),var(--bg-2);border:1px solid var(--line-soft)}
.next-env{padding:.5rem 1rem}
.next .kicker{margin-bottom:.75rem}
.next .muted{margin:0}
.next.ready .clock{display:none}
.next.ready .wax{animation:pulse 2.4s ease-in-out infinite}
.clock{display:flex;flex-wrap:wrap;gap:clamp(.4rem,1.5vw,.75rem);margin:0 0 1rem}
.seg{display:grid;justify-items:center;min-width:clamp(3.6rem,10vw,4.75rem);padding:.6rem .5rem .4rem;border-radius:var(--r);background:var(--bg-3);box-shadow:inset 0 0 0 1px var(--line-soft),inset 0 1px 0 oklch(1 0 0 / .05)}
.seg b{font:400 clamp(1.8rem,5vw,2.75rem)/1.1 var(--font-letter);font-variant-numeric:tabular-nums;color:var(--fg)}
.seg small{font-size:.8rem;color:var(--fg-2)}
.filters{display:flex;gap:.4rem;flex-wrap:wrap;margin:0 0 1rem}
.filters a{display:inline-flex;align-items:center;gap:.4rem;padding:.4rem .9rem;border-radius:var(--pill);color:var(--fg-2);text-decoration:none;font-size:.95rem;font-weight:500;box-shadow:inset 0 0 0 1px var(--line-soft);transition:background .2s var(--ease),color .2s var(--ease)}
.filters a:hover{color:var(--fg);background:var(--bg-3)}
.filters a[aria-current]{background:var(--fg);color:var(--bg);box-shadow:none}
.filters span{font-size:.82rem;opacity:.75}
.letters{list-style:none;margin:0;padding:0;display:grid;gap:.6rem}
.row{position:relative;display:flex;align-items:center;gap:1.15rem;padding:1rem 1.25rem;border-radius:var(--r-lg);background:var(--bg-2);border:1px solid var(--line-soft);color:inherit;text-decoration:none;
  transition:border-color .2s var(--ease),background .2s var(--ease),translate .25s var(--ease)}
a.row:hover{border-color:var(--line);background:color-mix(in oklch,var(--bg-2),var(--bg-3) 55%)}
a.row:hover .env{rotate:-9deg;translate:0 -2px}
a.row:active{translate:0 1px}
.row .env{font-size:1.2rem}
.row-main{flex:1;min-width:0;display:grid;gap:.1rem}
.row-title{display:flex;align-items:center;gap:.55rem;font-weight:600;font-size:1.05rem}
.row-meta{font-size:.88rem;color:var(--fg-2)}
.row-hint{font-family:var(--font-letter);color:var(--fg-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row-cta{display:inline-flex;align-items:center;gap:.4rem;flex:none;font-weight:600;font-size:.9rem;padding:.45rem .95rem;border-radius:var(--pill);white-space:nowrap;font-variant-numeric:tabular-nums}
.sealed .row-cta{color:var(--fg-2);box-shadow:inset 0 0 0 1px var(--line-soft);font-weight:500}
.ready .row-cta{background:var(--accent);color:var(--on-accent);box-shadow:0 .4rem 1.4rem -.5rem var(--glow)}
.read .row-cta{color:var(--fg-2)}
.read{background:transparent}
.ready{border-color:color-mix(in oklch,var(--hl),transparent 60%)}
.ready .wax{animation:pulse 2.4s ease-in-out infinite}
@keyframes pulse{0%,100%{box-shadow:0 .08em .2em oklch(0 0 0 / .45),0 0 0 .09em color-mix(in oklch,var(--w),#000 18%),0 0 0 0 color-mix(in oklch,var(--w),transparent 40%)}
  50%{box-shadow:0 .08em .2em oklch(0 0 0 / .45),0 0 0 .09em color-mix(in oklch,var(--w),#000 18%),0 0 0 .55em color-mix(in oklch,var(--w),transparent 100%)}}
.just{animation:arrive 1s var(--ease-expo)}
@keyframes arrive{from{background:color-mix(in oklch,var(--hl),var(--bg-2) 70%)}}
.sent{align-items:flex-start}
.sent details{margin-top:.35rem}
.sent summary{font-size:.88rem}
.mini-paper{margin-top:.6rem;padding:1rem 1.15rem;border-radius:.4rem;background:var(--pp);color:var(--pi);font:400 1.02rem/1.85 var(--font-letter);white-space:pre-wrap;overflow-wrap:anywhere;max-height:22rem;overflow:auto}
.mini-paper .sign{font-size:1rem;margin:.5rem 0 0}
.share{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:1rem 2rem;align-items:center;margin-top:2.75rem}
.share p{margin:0}
.share h2{margin-bottom:.35rem}
.copy-field{display:flex;gap:.5rem;align-items:center}
.copy-field input{font-size:.9rem!important;font-family:ui-monospace,Consolas,monospace!important;color:var(--fg-2)!important;text-overflow:ellipsis}
.empty{text-align:center;display:grid;justify-items:center;padding:3rem 1.5rem 2.5rem}
.empty .env{margin-bottom:1.75rem}
.empty p{max-width:28rem;color:var(--fg-2)}
.empty .btn{margin-top:.5rem}

/* ── compose ───────────────────────────── */
.compose{display:grid;grid-template-columns:minmax(0,1fr) 19rem;gap:clamp(1.25rem,3vw,2.25rem);align-items:start}
.preview{position:sticky;top:5.5rem;display:grid;justify-items:center;gap:.6rem;padding:1.75rem 1.5rem;border-radius:var(--r-lg);border:1px solid var(--line-soft);
  background:radial-gradient(ellipse 80% 55% at 50% 30%,oklch(.83 .135 75 / .13),transparent 70%),var(--bg-2)}
.preview-label{font-size:.85rem;color:var(--fg-3);margin:0}
.preview-stage{padding:1.75rem 0 1rem}
.env-preview{font-size:4.2rem;animation:float 7s ease-in-out infinite}
.env-preview,.env-preview .env-flap,.env-preview::before{transition:background .45s var(--ease)}
.preview-hint{font:400 1.1rem/1.4 var(--font-letter);color:var(--fg);margin:0;min-height:1.4em;text-align:center}
.preview-when{font-size:.85rem;color:var(--hl);margin:0;min-height:1.3em;text-align:center}
.preview-paper{width:100%;margin-top:.75rem;padding:.9rem 1rem;border-radius:.35rem;background:var(--pp);color:var(--pi);font:400 .98rem/1.8rem var(--font-letter);min-height:8rem;max-height:11rem;overflow:hidden;white-space:pre-wrap;overflow-wrap:anywhere;
  background-image:repeating-linear-gradient(transparent 0 calc(1.8rem - 1px),color-mix(in oklch,var(--pi),transparent 85%) calc(1.8rem - 1px) 1.8rem);background-position:0 .9rem;
  -webkit-mask-image:linear-gradient(#000 55%,transparent);mask-image:linear-gradient(#000 55%,transparent);transition:background-color .45s var(--ease),color .45s var(--ease)}
.preview-paper p{margin:0}
.parent{margin:0 0 1.5rem;padding:1rem 1.25rem;border-radius:var(--r);border:1px dashed var(--line);font-family:var(--font-letter);color:var(--fg-2);white-space:pre-wrap;overflow-wrap:anywhere}
.parent .help{font-family:var(--font-ui);margin-bottom:.35rem}
.parent p:last-child{margin:0}
${previewRules}

/* ── reading ───────────────────────────── */
.reading{position:relative;max-width:46rem;margin:0 auto;display:grid;gap:1.5rem}
.paper{position:relative;background:var(--pp);color:var(--pi);border-radius:.35rem;padding:clamp(2rem,6vw,4rem) clamp(1.4rem,6vw,4.25rem) clamp(2.25rem,6vw,3.75rem);
  box-shadow:0 2.5rem 5rem -2rem var(--shadow),0 0 0 1px oklch(0 0 0 / .06),inset 0 0 6rem color-mix(in oklch,var(--pe),transparent 55%)}
.paper-wax{left:auto;top:-1.35rem;right:clamp(1.25rem,5vw,2.75rem);translate:none;font-size:1.3rem;width:3.4rem;height:3.4rem;rotate:-14deg}
.paper-head{margin-bottom:1.5rem}
.paper-head h1{font:400 clamp(1.8rem,1.4rem + 1.5vw,2.4rem)/1.25 var(--font-letter);color:var(--pi);margin:0 0 .35rem}
.paper-meta{font-size:.9rem;color:color-mix(in oklch,var(--pi),var(--pp) 28%);margin:0}
.stamp{display:inline-flex;align-items:center;gap:.4rem;font-size:.85rem;font-weight:500;padding:.25rem .8rem;margin:0 0 1rem;border-radius:var(--pill);border:1px dashed color-mix(in oklch,var(--pi),transparent 50%);color:var(--pi)}
.paper-body{font:400 1.22rem/2.15rem var(--font-letter);white-space:pre-wrap;overflow-wrap:anywhere;
  background-image:repeating-linear-gradient(transparent 0 calc(2.15rem - 1px),color-mix(in oklch,var(--pi),transparent 86%) calc(2.15rem - 1px) 2.15rem);background-attachment:local}
.sign{text-align:right;font:italic 400 1.3rem/1.5 var(--font-letter);margin:1.5rem 0 0}
.after{display:flex;flex-wrap:wrap;gap:1rem 1.5rem;align-items:center;justify-content:space-between;padding:1rem 1.25rem;border-radius:var(--r-lg);background:var(--bg-2);border:1px solid var(--line-soft)}
.after-note{margin:0;flex:1 1 16rem}
.reactions{display:flex;flex-direction:column;gap:.5rem}
.reactions p{margin:0;color:var(--fg-2);font-size:.9rem}
.reactions div{display:flex;gap:.35rem;flex-wrap:wrap}
.react{display:grid;place-items:center;font-size:1.3rem;width:2.65rem;height:2.65rem;border-radius:50%;border:0;background:var(--bg-3);cursor:pointer;transition:scale .25s var(--ease),background .2s var(--ease),box-shadow .2s var(--ease)}
.react:hover{scale:1.12;background:var(--line-soft)}
.react:active{scale:.94}
.react.on{box-shadow:0 0 0 2px var(--hl);background:color-mix(in oklch,var(--hl),transparent 82%)}
.after-actions{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center}
.after-actions .muted{display:inline-flex;gap:.35rem;align-items:center}

/* the opening ceremony */
.ceremony{position:fixed;inset:0;z-index:var(--z-overlay);display:grid;place-items:center;cursor:pointer;
  background:radial-gradient(ellipse at 50% 50%,color-mix(in oklch,var(--bg),transparent 10%),var(--bg) 75%);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);
  animation:veil 3.2s var(--ease) forwards}
.ceremony::before{content:"";position:absolute;left:50%;top:50%;width:min(34rem,90vw);aspect-ratio:1;translate:-50% -50%;border-radius:50%;
  background:radial-gradient(closest-side,oklch(.88 .14 80 / .7),oklch(.83 .135 75 / .2) 45%,transparent);animation:burst 3.2s var(--ease) forwards;pointer-events:none}
.ceremony-stage{perspective:40em}
.env-ceremony{font-size:clamp(4.5rem,17vw,8rem);animation:env-out 3.2s var(--ease) forwards}
.env-ceremony::before{z-index:2;opacity:1}
.env-ceremony .env-flap{animation:flap 3.2s var(--ease) forwards;z-index:3}
.env-ceremony .wax{z-index:4;animation:crack 3.2s var(--ease) forwards}
.env-sheet{position:absolute;left:7%;right:7%;top:8%;height:84%;z-index:1;border-radius:.06em;background:var(--pp);box-shadow:0 0 0 1px oklch(0 0 0 / .08);background:repeating-linear-gradient(transparent 0 .16em,color-mix(in oklch,var(--pi),transparent 82%) .16em .175em) content-box,var(--pp);padding:.22em .25em;animation:sheet 3.2s var(--ease) forwards}
.ceremony-skip{position:absolute;bottom:2.5rem;left:0;right:0;text-align:center;color:var(--fg-3);font-size:.85rem;margin:0;animation:fade-in .6s .6s both}
@keyframes veil{0%,72%{opacity:1;visibility:visible}100%{opacity:0;visibility:hidden}}
@keyframes burst{0%,34%{opacity:0;scale:.3}58%{opacity:1;scale:1.1}100%{opacity:0;scale:1.6}}
@keyframes env-out{0%{opacity:0;transform:scale(.8) translateY(1rem);rotate:-8deg}14%{opacity:1;transform:none;rotate:-4deg}30%{rotate:-4deg}34%{rotate:-1deg}38%{rotate:-6deg}44%{rotate:0deg}
  66%{opacity:1;transform:none}100%{opacity:0;transform:translateY(35%) scale(.92)}}
@keyframes crack{0%,30%{scale:1;opacity:1;filter:none}38%{scale:1.22;filter:brightness(1.5)}48%{scale:.35;opacity:0}100%{scale:.35;opacity:0}}
@keyframes flap{0%,44%{transform:rotateX(0);z-index:3}54%{z-index:0}64%,100%{transform:rotateX(178deg);z-index:0}}
@keyframes sheet{0%,56%{translate:0 0}78%,100%{translate:0 -62%}}
@keyframes fade-in{from{opacity:0}}
.fresh .paper{animation:paper-rise 1.2s var(--ease-expo) 2.05s both}
.fresh .after,.fresh .parent{animation:fade-up .8s var(--ease-expo) 2.6s both}
@keyframes paper-rise{from{opacity:0;transform:translateY(4rem) scale(.96);filter:blur(4px)}}
@keyframes fade-up{from{opacity:0;transform:translateY(1rem)}}

/* sealed vault */
.vault{display:grid;justify-items:center;text-align:center;gap:.5rem;max-width:42rem;margin:0 auto;padding:clamp(1rem,4vw,2.5rem) 0}
.halo{position:relative;padding:2.5rem 3rem;margin-bottom:1rem}
.halo::before{content:"";position:absolute;inset:-30% -20%;background:radial-gradient(closest-side,oklch(.83 .135 75 / .22),transparent);z-index:-1}
.vault .title{margin-bottom:.5rem}
.vault-hint{font:400 1.25rem/1.5 var(--font-letter);color:var(--fg-2);margin:0 0 .75rem}
.vault .clock{justify-content:center;margin:1rem 0 .5rem}
.vault .muted{margin-bottom:1.5rem}
.progress{width:min(100%,26rem);margin-bottom:1.5rem}
.progress svg{display:block;width:100%;height:6px;border-radius:3px;overflow:hidden}
.progress .track{fill:var(--bg-3)}
.progress .fill{fill:var(--candle);transition:width 1s linear}
html[data-theme=light] .progress .fill{fill:var(--hl)}
.progress p{font-size:.85rem;color:var(--fg-2);margin:.5rem 0 0}

/* ── notice, toast ─────────────────────── */
.notice{display:grid;justify-items:center;text-align:center;gap:.5rem;max-width:32rem;margin:clamp(1rem,6vh,4rem) auto}
.notice .env{margin-bottom:1.25rem}
.notice p{color:var(--fg-2)}
.sky-lane{height:7rem;display:grid;place-items:center;width:100%}
.fly{animation:fly 2.6s var(--ease) .3s both}
@keyframes fly{0%{transform:none;opacity:1}25%{transform:translate(-.2em,.1em) rotate(-6deg)}100%{transform:translate(9em,-3.5em) rotate(18deg) scale(.4);opacity:0}}
.toast{position:fixed;left:50%;top:5rem;translate:-50% 0;z-index:var(--z-toast);display:flex;gap:.6rem;align-items:center;max-width:calc(100vw - 2rem);margin:0;padding:.7rem 1.2rem;border-radius:var(--pill);
  background:var(--bg-3);color:var(--fg);border:1px solid var(--line);box-shadow:0 1.25rem 3rem -1rem var(--shadow);animation:toast-in .6s var(--ease-expo) both}
.toast .i{color:var(--ok)}
.toast.out{animation:toast-out .4s var(--ease) forwards}
@keyframes toast-in{from{opacity:0;translate:-50% -1rem;scale:.96}}
@keyframes toast-out{to{opacity:0;translate:-50% -.75rem}}

/* ── settings, owner ──────────────────── */
.settings{display:grid;gap:1.1rem;max-width:44rem}
.theme-pick{display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap}
.theme-pick p{margin:0}
.grid-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr));gap:0 1rem;align-items:end}
.grid-form .btn{grid-column:1/-1;justify-self:start}
.search{display:flex;gap:.25rem;align-items:center}
.search input{min-width:12rem;padding:.5rem .85rem!important}
.report{padding:1.25rem 0;border-top:1px solid var(--line-soft)}
.report:first-of-type{border-top:0;padding-top:0}
.report .mini-paper{margin:.4rem 0 .9rem}
.report-actions{display:flex;flex-wrap:wrap;gap:.5rem}
.table-wrap{overflow-x:auto;margin:0 calc(-1 * clamp(1.25rem,3vw,2rem));padding:0 clamp(1.25rem,3vw,2rem)}
.table{width:100%;border-collapse:collapse;font-size:.95rem}
.table th{text-align:start;font-weight:500;color:var(--fg-2);padding:.55rem .6rem;border-bottom:1px solid var(--line)}
.table td{padding:.5rem .6rem;border-bottom:1px solid var(--line-soft);white-space:nowrap}
.table tr:last-child td{border-bottom:0}
.table .num{text-align:end;font-variant-numeric:tabular-nums}
.table td:last-child{text-align:end}
.row-acts{display:flex;gap:.9rem;justify-content:flex-end}
.report details{margin-top:.35rem}

/* ── responsive ────────────────────────── */
@media (max-width:60rem){
  .compose{grid-template-columns:1fr}
  .preview{position:static;order:-1;grid-template-columns:auto 1fr;justify-items:start;align-items:center;padding:1rem 1.25rem;column-gap:1.25rem}
  .preview-label,.preview-paper{display:none}
  .preview-stage{grid-row:span 2;padding:.5rem}
  .env-preview{font-size:2.4rem}
  .preview-hint,.preview-when{text-align:start}
}
@media (max-width:52rem){
  .auth{grid-template-columns:1fr;min-height:0}
  .auth-hero{text-align:start}
  .ritual{margin-top:1.5rem}
  .share{grid-template-columns:1fr}
}
@media (max-width:48rem){
  .top{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--bg)}
  body.has-tabs main{padding-bottom:7rem}
  body.has-tabs footer{padding-bottom:6.5rem}
  .tabs{position:fixed;z-index:var(--z-nav);left:.75rem;right:.75rem;bottom:calc(.75rem + env(safe-area-inset-bottom));justify-content:space-around;margin:0;padding:.35rem;
    border-radius:1.35rem;border:1px solid var(--line);background:color-mix(in oklch,var(--bg-2) 86%,transparent);-webkit-backdrop-filter:blur(16px) saturate(1.3);backdrop-filter:blur(16px) saturate(1.3);box-shadow:0 1rem 2.5rem -1rem var(--shadow)}
  .tabs a{flex:1;flex-direction:column;gap:.1rem;font-size:.72rem;padding:.45rem .25rem;border-radius:1rem}
  .tabs a .i{width:1.35rem;height:1.35rem}
  .bar-end{margin-left:auto}
  .title{font-size:1.9rem}
  .page-head{margin-bottom:1.5rem}
  .page-head .btn{display:none}
  .next{grid-template-columns:1fr;justify-items:start}
  .next-env{padding:.25rem 0 0 .5rem}
  .next .env-lg{font-size:1.8rem}
  .toast{top:4.5rem}
}
@media (max-width:30rem){
  .row{gap:.85rem;padding:.9rem 1rem;flex-wrap:wrap}
  .row-main{flex:1 1 calc(100% - 5.5rem)}
  .row-cta,.pill{margin-left:calc(3.84rem + .85rem)}
  .row .env{font-size:1.2rem}
  .seg{min-width:0;flex:1}
  .clock{width:100%}
  .copy-field{flex-wrap:wrap}
  .copy-field input{flex:1 1 100%}
  .ritual{display:grid;gap:.75rem}
  .ritual li{max-width:none}
  .orbit{display:none}
}

/* ── reduced motion ───────────────────── */
@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;animation-delay:0s!important;transition-duration:.01ms!important;scroll-behavior:auto!important}
  .ceremony{display:none}
  .fresh .paper,.fresh .after,.fresh .parent{animation:none}
  .fly{animation:none;opacity:1}
}
@media (forced-colors:active){
  .env,.wax,.seg,.row,.panel{border:1px solid CanvasText}
}
`;
