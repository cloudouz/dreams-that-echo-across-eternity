window.initLegacy = function(){
  /* --- Toolkit tabs --- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var panels = {};
  tabs.forEach(function(t){ panels[t.getAttribute('data-panel')] = document.getElementById(t.getAttribute('data-panel')); });

  function select(tab, focus){
    tabs.forEach(function(t){
      var isSel = t === tab;
      t.setAttribute('aria-selected', isSel ? 'true' : 'false');
      t.tabIndex = isSel ? 0 : -1;
      var p = panels[t.getAttribute('data-panel')];
      if(p){
        if(isSel){ p.classList.add('active'); p.removeAttribute('hidden'); }
        else { p.classList.remove('active'); p.setAttribute('hidden',''); }
      }
    });
    if(focus) tab.focus();
  }

  tabs.forEach(function(tab, idx){
    tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
    tab.addEventListener('click', function(){ select(tab, false); });
    tab.addEventListener('keydown', function(e){
      var next = null;
      if(e.key === 'ArrowRight') next = tabs[(idx + 1) % tabs.length];
      else if(e.key === 'ArrowLeft') next = tabs[(idx - 1 + tabs.length) % tabs.length];
      else if(e.key === 'Home') next = tabs[0];
      else if(e.key === 'End') next = tabs[tabs.length - 1];
      if(next){ e.preventDefault(); select(next, true); }
    });
  });

  /* --- Downloadable fill-in tools (generated in the browser, nothing uploaded) --- */
  var FILES = { emergency: window.hubData["emergency-plan"].download, documents: window.hubData.checklists.download, budget: window.hubData.budget.download };

  function downloadText(filename, text){
    var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
  }

  Array.prototype.slice.call(document.querySelectorAll('[data-download]')).forEach(function(btn){
    btn.addEventListener('click', function(){
      var key = btn.getAttribute('data-download');
      if(key === 'command-center'){ downloadHTML(); return; }
      var f = FILES[key];
      if(f) downloadText(f.name, f.text);
    });
  });

  /* --- The Command Center: a complete, self-contained dashboard generated
         in the browser and downloaded as one HTML file. It runs entirely on
         the reader's device, online or off, and sends nothing anywhere. --- */
  function buildCommandCenter(){
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>My Command Center — Dreams That Echo Across Eternity</title>
<style>
:root{--bg:#eef3ef;--surface:#ffffff;--surface2:#f7f9f7;--ink:#12201d;--muted:#4a5d58;--line:#cbd8cf;--teal:#0f3d36;--amber:#d98a16;--coral:#c94f2e;--sage:#7aa88f;--sage-soft:#dcebdd}
@media (prefers-color-scheme:dark){:root{--bg:#0c1714;--surface:#152622;--surface2:#182c27;--ink:#eef6f1;--muted:#a9bcb3;--line:#2a443d;--teal:#7ec8b8;--amber:#f2b04a;--coral:#ff9a7a;--sage:#8fc7a6;--sage-soft:#1e332a}}
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--ink);line-height:1.55}
header{background:#0f3d36;color:#fff;padding:22px 0}
@media (prefers-color-scheme:dark){header{background:#17332d}}
header h1{margin:0 0 4px;font-size:1.5rem}
header p{margin:0;color:#d9ebe4;font-size:.95rem}
.wrap{max-width:860px;margin:0 auto;padding:0 16px}
.helpbar{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0}
.helpbar a{flex:1 1 140px;text-align:center;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:10px;color:var(--ink);text-decoration:none;font-weight:700}
.helpbar a b{color:var(--coral);display:block;font-size:1.05rem}
nav.tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}
nav.tabs button{border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:10px 14px;font-weight:700;cursor:pointer;font-family:inherit;font-size:.92rem;min-height:44px}
nav.tabs button[aria-selected="true"]{background:#0f3d36;color:#fff;border-color:transparent}
@media (prefers-color-scheme:dark){nav.tabs button[aria-selected="true"]{background:var(--amber);color:#1a1405}}
section.panel{display:none;background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:18px;margin-bottom:20px}
section.panel.active{display:block}
h2{font-size:1.15rem;margin:0 0 4px}
.sub{color:var(--muted);font-size:.92rem;margin:0 0 14px}
h3{font-size:1rem;margin:18px 0 8px}
section.panel h3:first-of-type{margin-top:6px}
ul.check{list-style:none;margin:0;padding:0;display:grid;gap:6px}
ul.check li{display:flex;gap:10px;align-items:flex-start;background:var(--surface2);border:1px solid var(--line);border-radius:10px;padding:9px 11px;cursor:pointer;font-size:.95rem}
ul.check li .box{flex:0 0 20px;width:20px;height:20px;margin-top:1px;border-radius:6px;border:2px solid var(--sage);background:var(--sage-soft);text-align:center;line-height:17px;color:transparent;font-size:.8rem;font-weight:800}
ul.check li.done .box{background:var(--sage);color:#fff}
ul.check li.done .txt{color:var(--muted);text-decoration:line-through}
.progress{font-weight:700;color:#0f3d36;margin:0 0 6px}
@media (prefers-color-scheme:dark){.progress{color:var(--amber)}}
label{display:block;font-weight:600;font-size:.92rem;margin:10px 0 4px}
label input{margin-top:4px}
input[type="text"],input[type="tel"],input[type="number"]{width:100%;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface2);color:var(--ink);font:inherit;font-size:.95rem;min-height:44px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:0 16px}
table.budget{width:100%;border-collapse:collapse}
table.budget td{padding:5px 0;vertical-align:middle}
table.budget td.n{width:150px}
table.budget input{text-align:right}
tr.total td{font-weight:800;border-top:2px solid var(--line);padding-top:9px}
#leftover.pos{color:#0f3d36}
@media (prefers-color-scheme:dark){#leftover.pos{color:var(--amber)}}
#leftover.neg{color:var(--coral)}
.btn{display:inline-block;background:#0f3d36;color:#fff;border:none;border-radius:999px;padding:12px 20px;font-weight:700;cursor:pointer;font:inherit;min-height:48px;margin-top:14px}
@media (prefers-color-scheme:dark){.btn{background:var(--amber);color:#1a1405}}
.reslist{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.reslist li{background:var(--surface2);border:1px solid var(--line);border-radius:10px;padding:10px 12px}
.reslist b{display:block}
.reslist span{color:var(--muted);font-size:.9rem}
.stage{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-bottom:10px;background:var(--surface2)}
.stage b{display:block}
.stage span{color:var(--muted);font-size:.92rem}
footer{color:var(--muted);font-size:.88rem;padding-bottom:28px}
@media (max-width:560px){.grid2{grid-template-columns:1fr}}
.blank-print{display:none}
@media print{body>*{display:none!important}body>.blank-print{display:block!important;white-space:pre-wrap;color:#000;background:#fff}}
</style>
</head>
<body>
<header><div class="wrap"><h1>My Command Center</h1><p>Dreams That Echo Across Eternity — your whole kit on one screen. Works offline. Nothing here is uploaded, tracked, or sent anywhere.</p></div></header>
<div class="wrap">
<div class="helpbar">
<a href="tel:911">Emergency<b>911</b></a>
<a href="tel:988">Crisis — call or text<b>988</b></a>
<a href="tel:211">Local help<b>211</b></a>
<a href="tel:18007862929">Youth crisis<b>1-800-RUNAWAY</b></a>
</div>
<nav class="tabs" role="tablist" aria-label="Command Center modules">
<button type="button" role="tab" aria-selected="true" data-t="checklists">Checklists</button>
<button type="button" role="tab" aria-selected="false" data-t="plan">Emergency plan</button>
<button type="button" role="tab" aria-selected="false" data-t="budget">Budget</button>
<button type="button" role="tab" aria-selected="false" data-t="contacts">My contacts</button>
<button type="button" role="tab" aria-selected="false" data-t="resources">Resources</button>
<button type="button" role="tab" aria-selected="false" data-t="journey">My journey</button>
</nav>

${window.hubData["checklists"].dashboard}

${window.hubData["emergency-plan"].dashboard}

${window.hubData["budget"].dashboard}

<section class="panel" id="p-contacts">
<h2>My contacts</h2>
<p class="sub">The people you may need fast, in one list. Fill in what you have — you can add the rest as you get it.</p>
<h3>Caseworker</h3>
<div class="grid2"><div><label>Name<input type="text"></label></div><div><label>Phone<input type="tel"></label></div></div>
<h3>Independent-living coordinator</h3>
<div class="grid2"><div><label>Name<input type="text"></label></div><div><label>Phone<input type="tel"></label></div></div>
<h3>Lawyer / CASA</h3>
<div class="grid2"><div><label>Name<input type="text"></label></div><div><label>Phone<input type="tel"></label></div></div>
<h3>Trusted adult</h3>
<div class="grid2"><div><label>Name<input type="text"></label></div><div><label>Phone<input type="tel"></label></div></div>
<h3>Doctor</h3>
<div class="grid2"><div><label>Name<input type="text"></label></div><div><label>Phone<input type="tel"></label></div></div>
<h3>Pharmacy</h3>
<div class="grid2"><div><label>Name<input type="text"></label></div><div><label>Phone<input type="tel"></label></div></div>
<h3>School counselor / mentor</h3>
<div class="grid2"><div><label>Name<input type="text"></label></div><div><label>Phone<input type="tel"></label></div></div>
</section>

${window.hubData["resources"].dashboard}

${window.hubData["journey"].dashboard}
</div>
<footer><div class="wrap">Part of <b>Dreams That Echo Across Eternity</b> — a toolkit for current and former foster youth. What you type stays on this device, on this screen, while the page is open; nothing is collected or sent. Program rules vary by state and territory — confirm yours with your caseworker or a local program.</div></footer>
<pre class="blank-print">${window.hubData["emergency-plan"].download.text}</pre>
<script>
(function(){
var tabs=[].slice.call(document.querySelectorAll('nav.tabs button'));
function show(id){
  tabs.forEach(function(b){ b.setAttribute('aria-selected', b.getAttribute('data-t')===id ? 'true' : 'false'); });
  [].slice.call(document.querySelectorAll('section.panel')).forEach(function(p){ p.classList.toggle('active', p.id==='p-'+id); });
}
tabs.forEach(function(b){ b.addEventListener('click', function(){ show(b.getAttribute('data-t')); }); });
var items=[].slice.call(document.querySelectorAll('ul.check li'));
var prog=document.getElementById('progress');
function upd(){
  var d=items.filter(function(i){ return i.classList.contains('done'); }).length;
  prog.textContent=d+' of '+items.length+' done';
}
items.forEach(function(li){ li.addEventListener('click', function(){ li.classList.toggle('done'); upd(); }); });
upd();
function money(n){ return '$'+n.toFixed(2); }
function calc(){
  var sums={in:0,needs:0,wants:0};
  [].slice.call(document.querySelectorAll('.amt')).forEach(function(i){
    var v=parseFloat(i.value);
    if(!isNaN(v)) sums[i.getAttribute('data-g')]+=v;
  });
  var cush=parseFloat(document.getElementById('cushion').value);
  if(isNaN(cush)) cush=0;
  document.getElementById('t-in').textContent=money(sums.in);
  document.getElementById('t-needs').textContent=money(sums.needs);
  document.getElementById('t-wants').textContent=money(sums.wants);
  var left=sums.in-sums.needs-sums.wants-cush;
  var lo=document.getElementById('leftover');
  lo.textContent=money(left);
  lo.className=left<0?'neg':'pos';
}
[].slice.call(document.querySelectorAll('.amt')).forEach(function(i){ i.addEventListener('input', calc); });
document.getElementById('cushion').addEventListener('input', calc);
calc();
})();
<\/script>
</body>
</html>`;
  }

  function downloadHTML(){
    var blob = new Blob([buildCommandCenter()], { type: 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'dreams-command-center.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
  }

  /* --- Copy the caseworker questions --- */
  var copyBtn = document.getElementById('copy-questions');
  var copyStatus = document.getElementById('copy-status');
  var QUESTIONS = 'Questions to ask my caseworker:\n1. What am I eligible for?\n2. Until what age?\n3. What is my health coverage end date?\n4. Can I get all of that in writing?';
  if(copyBtn){
    copyBtn.addEventListener('click', function(){
      function done(){ if(copyStatus) copyStatus.textContent = 'Copied — paste it into your notes or messages.'; }
      function fallback(){
        var ta = document.createElement('textarea');
        ta.value = QUESTIONS;
        ta.setAttribute('readonly','');
        ta.style.position = 'absolute';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); }
        catch(e){ if(copyStatus) copyStatus.textContent = 'Copy did not work here — the questions are in the box above.'; }
        document.body.removeChild(ta);
      }
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(QUESTIONS).then(done, fallback);
      } else { fallback(); }
    });
  }

  /* --- Resource directory filter --- */
  var filters = Array.prototype.slice.call(document.querySelectorAll('.res-filter'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.res-card'));
  filters.forEach(function(btn){
    btn.addEventListener('click', function(){
      var f = btn.getAttribute('data-filter');
      filters.forEach(function(b){ b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      cards.forEach(function(card){
        var cats = (card.getAttribute('data-cat') || '').split(' ');
        var show = (f === 'all') || (cats.indexOf(f) !== -1);
        if(show){ card.removeAttribute('hidden'); } else { card.setAttribute('hidden',''); }
      });
    });
  });
};
