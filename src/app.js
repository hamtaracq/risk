/* Risk Limit, open site. Everything is calculated in the visitor's browser; the amount never leaves it. Built by main_engine/build_site.js: edit site/src, not this file. */
(()=>{
'use strict';
/*__ENGINES__*/
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(v,d=0)=>v==null||!isFinite(v)?'—':Number(v).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d});
const pc=(v,d=0)=>(v<0?'−':'')+nf(Math.abs(v*100),d)+'%';
const COL={btc:'#ff8fa3',eth:'#c9a6e8',gold:'#e8c66a',spx:'#7fc4e0'},DTAX=.10,DEF={cst:[.3,.3,2,.15],fxc:.5},T={own:false};
/* prices.json is written twice a day by tools/update.mjs. If it does not load, the prices the model was released with are used, and the page says how old they are. */
let days_=[__SNAPSHOT__];
const good=p=>p&&/^\d{4}-\d\d-\d\d$/.test(p.d)&&[['btc',1e3,1e7],['eth',10,1e6],['gold',200,1e5],['fx',100,5000]].every(([k,a,b])=>typeof p[k]==='number'&&p[k]>=a&&p[k]<=b)&&(p.vix==null||typeof p.vix==='number'&&p.vix>=5&&p.vix<=200);
/* one model per currency: only the exchange-rate column differs (currencies.json); in dollars there is none */
const W={},world=k=>W[k]??=k==='AMD'?{B,A:mkAudit(AD)}:k==='USD'?{B:{...B,_p:undefined,p:{...B.p,fx:B.p.fx.map(()=>1)}},A:mkAudit({...AD,fx:AD.fx.map(()=>1)})}:{B:{...B,_p:undefined,z:B.z.map((r,i)=>[...r.slice(0,4),CUR[k].z[i]]),fxSd:CUR[k].fxSd,fxM:CUR[k].fxM,p:{...B.p,fx:CUR[k].p}},A:mkAudit({...AD,fx:CUR[k].audit})};
const RATE={AMD:p=>p.fx,USD:()=>1,RUB:p=>p.rub>=20&&p.rub<=1000?p.rub:null,CNY:p=>p.cny>=2&&p.cny<=30?p.cny:null};
function sigmaIn(k,b,P,vix){if(k==='AMD')return sigmas(b,P,vix);const s=sigmas({...b,fxSd:0},P,vix);/* the engine's 1.22 corrects monthly averages; these are month-end rates */s.fx=k==='USD'?0:Math.max(b.fxSd,s.fx/1.22);s.v[4]=s.fx;s.lr[4]=k==='USD'?0:b.fxSd;return s}
function solve(){const w=world(qK),D=days_.map(p=>({...p,fx:RATE[qK](p)})).filter(p=>p.fx),l=D[D.length-1],now=new Date().toLocaleDateString('en-CA'),q={d:l.d,btc:l.btc,eth:l.eth,gold:l.gold,fx:l.fx,vix:l.vix??null,id:JSON.stringify(D),age:days(l.d,now),vixAge:l.vix==null?99:days(l.vix_d||l.d,now)},P=D.filter(p=>p.d>B.r2End),sg=sigmaIn(qK,w.B,P,q.vix);return{q,sg,P,B:w.B,A:w.A,F:shocks(w.B,sg.v)}}

let qL='hy';
/*__QUICK__*/

/* language: the link (?lang=ru), then the last choice, then the browser. Currency: the link (?cur=USD), then the last choice, then the country of the language */
const LG=Object.keys(QT),HOME={hy:'AMD',ru:'RUB',en:'USD',zh:'CNY'},param=k=>new URLSearchParams(location.search).get(k),mem=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null};
const lang0=[param('lang'),mem('risk-lang'),...(navigator.languages||[]).map(x=>x.slice(0,2))].find(x=>LG.includes(x))||'hy';let own=[param('cur')?.toUpperCase(),mem('risk-cur')].find(x=>Object.hasOwn(QC,x||''))||null;
function speak(l){qL=l;document.documentElement.lang=l==='zh'?'zh-Hans':l;document.title=tx('title');for(const e of document.querySelectorAll('[data-t]'))e.textContent=tx(e.dataset.t);$('lang').value=l;$('lang').setAttribute('aria-label',tx('lang'));$('cur').setAttribute('aria-label',tx('cur'));money(own||HOME[l])}
function money(k){if(k!==qK){qK=k;qLoad()}$('cur').value=k;$('depN').textContent=tx('d'+k);$('lawN').textContent=tx('w'+k);for(const[i,h]of[['t2',''],['t3','#simulator']])$(i).href=`details.html?lang=${qL}&cur=${k}${h}`}
const link=(k,v)=>{const u=new URL(location.href);u.searchParams.set(k,v);history.replaceState(null,'',u)};
$('lang').onchange=e=>{speak(e.target.value);mem('risk-lang',qL);link('lang',qL);quick()};$('cur').onchange=e=>{own=e.target.value;mem('risk-cur',own);money(own);link('cur',own);quick()};
speak(lang0);

const ready=fetch('prices.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{const d=(Array.isArray(j?.days)?j.days:[]).filter(good).sort((a,b)=>a.d<b.d?-1:1);if(d.length&&d[d.length-1].d>=days_[0].d)days_=d}).catch(()=>{});
ready.then(()=>{quick();document.documentElement.dataset.ready='1'});
})();
