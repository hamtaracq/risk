/* Risk Limit, open site. Everything is calculated in the visitor's browser; the amount never leaves it. Built by main_engine/build_site.js: edit site/src, not this file. */
(()=>{
'use strict';
/*__ENGINES__*/
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(v,d=0)=>v==null||!isFinite(v)?'—':Number(v).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d});
const am=v=>(v<0?'−':'')+nf(Math.abs(v)<1e4?Math.abs(v):Math.round(Math.abs(v)/100)*100)+' ֏',pc=(v,d=0)=>(v<0?'−':'')+nf(Math.abs(v*100),d)+'%';
const COL={btc:'#ff8fa3',eth:'#c9a6e8',gold:'#e8c66a',spx:'#7fc4e0'},DTAX=.10,DEF={cst:[.3,.3,2,.15],fxc:.5},T={own:false};
/* prices.json is written twice a day by tools/update.mjs. If it does not load, the prices the model was released with are used, and the page says how old they are. */
let days_=[__SNAPSHOT__];
const good=p=>p&&/^\d{4}-\d\d-\d\d$/.test(p.d)&&[['btc',1e3,1e7],['eth',10,1e6],['gold',200,1e5],['fx',100,5000]].every(([k,a,b])=>typeof p[k]==='number'&&p[k]>=a&&p[k]<=b)&&(p.vix==null||typeof p.vix==='number'&&p.vix>=5&&p.vix<=200);
function solve(){const l=days_[days_.length-1],q={d:l.d,btc:l.btc,eth:l.eth,gold:l.gold,fx:l.fx,vix:l.vix??null,id:JSON.stringify(days_),age:days(l.d,new Date().toLocaleDateString('en-CA')),vixAge:l.vix==null?99:days(l.vix_d||l.d,new Date().toLocaleDateString('en-CA'))},P=days_.filter(p=>p.d>B.r2End),sg=sigmas(B,P,q.vix);return{q,sg,P,F:shocks(B,sg.v)}}

let qL='hy';
/*__QUICK__*/

/* language: the link (?lang=ru), then the last choice, then the browser */
const LG=Object.keys(QT),pick=()=>{let k=null;try{k=localStorage.getItem('risk-lang')}catch(e){}const u=new URLSearchParams(location.search).get('lang');return[u,k,...(navigator.languages||[]).map(x=>x.slice(0,2))].find(x=>LG.includes(x))||'hy'};
function speak(l){qL=l;document.documentElement.lang=l==='zh'?'zh-Hans':l;document.title=tx('title');for(const e of document.querySelectorAll('[data-t]'))e.textContent=tx(e.dataset.t);$('lang').value=l;$('lang').setAttribute('aria-label',tx('lang'))}
$('lang').onchange=e=>{speak(e.target.value);try{localStorage.setItem('risk-lang',qL)}catch(x){}const u=new URL(location.href);u.searchParams.set('lang',qL);history.replaceState(null,'',u);quick()};
speak(pick());

const ready=fetch('prices.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{const d=(Array.isArray(j?.days)?j.days:[]).filter(good).sort((a,b)=>a.d<b.d?-1:1);if(d.length&&d[d.length-1].d>=days_[0].d)days_=d}).catch(()=>{});
ready.then(()=>{quick();document.documentElement.dataset.ready='1'});
})();
