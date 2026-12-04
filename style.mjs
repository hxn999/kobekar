export const stylesheet = String.raw`
:root{color-scheme:light;--ink:#212b39;--paper:#fbf8f2;--line:#ded8cb;--accent:#a9352a;--blue:#293e68;font:16px/1.6 "Noto Sans Bengali","Nirmala UI",system-ui,sans-serif}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink)}
header{border-bottom:1px solid var(--line);background:#fffdf8}
.bar{max-width:62rem;margin:auto;padding:.8rem 1.25rem;display:flex;align-items:center;justify-content:space-between;gap:1rem}
.brand{font-family:Georgia,serif;font-size:2rem;letter-spacing:-.07em;text-decoration:none;font-weight:700;color:var(--ink)}
.brand span{color:var(--accent)}
nav,.heading,.admin-row{display:flex;align-items:center;gap:1rem;flex-wrap:wrap}
nav a,.text,main a{color:var(--blue)}
nav a{text-decoration:none}
main{width:min(100% - 2rem,44rem);min-height:70vh;margin:2.7rem auto}
h1,h2,p{margin:0 0 .7rem}
h1{font-size:clamp(2rem,6vw,3.55rem);line-height:1.18;letter-spacing:-.055em;color:var(--ink)}
h2{font-size:1.25rem}
.hero{text-align:center;padding:1rem 0 1.8rem}
.hero p{max-width:29rem;margin:auto}
.envelope{position:relative;display:grid;place-items:center;width:8rem;height:5rem;margin:0 auto 1.6rem;background:#eddbc2;border:1px solid #bba285;border-radius:.35rem;overflow:hidden;transform:rotate(-6deg);box-shadow:0 .4rem .8rem #63533a22}
.envelope:before{content:"";position:absolute;top:-3.3rem;width:7rem;height:7rem;background:#f6e9d5;border:1px solid #bba285;transform:rotate(45deg)}
.envelope b{position:relative;background:var(--accent);color:white;border-radius:100%;width:2rem;height:2rem;display:grid;place-items:center;margin-top:.75rem}
.card{background:#fffdf8;border:1px solid var(--line);border-radius:1rem;padding:clamp(1rem,4vw,1.8rem);margin:1rem 0;box-shadow:0 .2rem .65rem #332b1810}
label{display:grid;gap:.35rem;margin:0 0 1rem;font-weight:650}
input,textarea{width:100%;font:inherit;padding:.65rem .75rem;border:1px solid #a6a093;border-radius:.45rem;color:var(--ink);background:#fff}
textarea{resize:vertical}
button,.button{background:var(--blue);color:white;border:0;border-radius:.45rem;padding:.65rem 1rem;font:inherit;font-weight:650;text-decoration:none;cursor:pointer;display:inline-block}
main a.button{color:white}
button:hover,.button:hover{background:#1b2e50}
.text{background:none;text-decoration:underline;padding:.25rem;box-shadow:none}
.text:hover{background:#ede8dd}
:focus-visible{outline:3px solid #a9352a;outline-offset:3px}
.muted,footer{color:#58564f}
.error,.success{padding:.65rem .8rem;border-radius:.35rem}
.error{background:#fae6e2;color:#742c25}
.success{background:#e4efdf;color:#284525}
.heading,.admin-row{justify-content:space-between}
.admin-row{border-top:1px solid var(--line);padding:.45rem 0}
.letter{display:flex;align-items:center;gap:1rem;flex-wrap:wrap}
.letter div{flex:1 1 13rem}
.letter h2,.letter p{margin:0}
.mini{font-size:1.65rem;color:var(--accent)}
.tag{border:1px solid var(--line);border-radius:2rem;padding:.25rem .65rem}
.empty{text-align:center;padding:2rem 1rem}
.body{white-space:pre-wrap;overflow-wrap:anywhere}
details{margin-bottom:1rem}
summary{cursor:pointer;margin-bottom:.4rem}
footer{text-align:center;padding:1rem;border-top:1px solid var(--line)}
@media(max-width:32rem){.bar{align-items:flex-start}.bar nav{gap:.45rem .75rem}main{margin-top:1.6rem}}
`;
