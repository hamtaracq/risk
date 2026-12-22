/* The detailed page was written for claude.ai, where a database keeps the data. Here the same calls are answered by prices.json and by this browser's own storage; nothing is sent anywhere. */
{
/* ---- language and money, chosen before the bots start; a change reloads the page ---- */
const TX=__TEXTS__,CUR=__CUR__,LG=['hy','ru','en','zh'],HOME={hy:'AMD',ru:'RUB',en:'USD',zh:'CNY'};
const par=k=>new URLSearchParams(location.search).get(k),mem=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null};
const lang=[par('lang'),mem('risk-lang'),...(navigator.languages||[]).map(x=>x.slice(0,2))].find(x=>LG.includes(x))||'hy';
/* dep: usual deposit rate; ins: state deposit guarantee per bank; k: how many of this money one dram is worth, about; rates: how far the yearly deposit rate may drift in the goal bot; miss and hz: this money's own one-month test (currencies.py, usd_test.py) */
const C={AMD:{y:'֏',tax:.10,ins:16e6,rates:[.018,.126],k:1,fx:357.7,miss:'3.8%',hz:'4 / 83',ci:'1–12%',def:{}},
 USD:{y:'$',tax:0,ins:250000,rates:[.002,.09],k:1/357.7,fx:1,miss:'4.1%',hz:'4 / 83',ci:'1–12%',def:{d:1400,r:4.75,nG:13000,nC:100,fxc:0}},
 RUB:{y:'₽',tax:0,ins:1.4e6,rates:[.03,.21],k:83.21/357.7,fx:83.21,miss:'4.5%',hz:'4 / 83',ci:'1–12%',def:{d:120000,r:13,nG:1200000,nC:5000}},
 CNY:{y:'¥',tax:0,ins:500000,rates:[.002,.05],k:6.726/357.7,fx:6.726,miss:'4.0%',hz:'3 / 83',ci:'1–10%',def:{d:10000,r:.95,nG:65000,nC:500}}};
const cur=[par('cur')?.toUpperCase(),mem('risk-cur')].find(x=>Object.hasOwn(C,x||''))||HOME[lang],c=C[cur],dram=cur==='AMD',missing=new Set;
const RATE={AMD:p=>p.fx,USD:()=>1,RUB:p=>p.rub>=20&&p.rub<=1000?p.rub:null,CNY:p=>p.cny>=2&&p.cny<=30?p.cny:null}[cur];
const W={USD:['դոլարով','Դոլարային'],RUB:['ռուբլով','Ռուբլային'],CNY:['յուանով','Յուանային']}[cur];
/* the text for an Armenian key, with {0}, {1}... filled in. "a¦b": a when counting in drams, b otherwise */
function tt(key,args=[]){let s;if(lang==='hy'){s=dram?key:TX.dramOnly.includes(key)?'':TX.other[key]??key;if(!dram&&!TX.keepDram.includes(key))s=s.replace(/դրամով(?![ա-և])/g,W[0]).replace(/Դրամային/g,W[1]).replace(/դրամային/g,W[1].toLowerCase()).replace(/Դրամդ/g,'Գումարդ').replace(/դրամդ/g,'գումարդ').replace(/դրամը(?![ա-և])/g,'գումարը')}
 else{const t=TX.t[key];if(!t){missing.add(key);s=key}else{const v=t[LG.indexOf(lang)-1].split('¦');s=!dram&&TX.dramOnly.includes(key)?'':dram||v.length<2?v[0]:v[1]}}
 if(cur==='USD')s=s.replace(' · 1 $ = {6} ֏','');if(!TX.keepDram.includes(key))s=s.replaceAll('֏',c.y);return s.replace(/\{(\d+)\}/g,(m,n)=>n<args.length?args[n]:m)}
const nf=(v,d=0)=>Number(v).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d});
const money=v=>{const a=Math.abs(v),two=cur==='USD'||cur==='CNY',t=v==null||!isFinite(v)?'—':nf(a<1e4?a:Math.round(a/100)*100,two&&a<100&&a>0?2:0);return(v<0?'−':'')+(two?c.y+t:t+' '+c.y)};
/* only the exchange-rate part of the model differs between currencies */
const world=B=>dram?B:cur==='USD'?{...B,p:{...B.p,fx:B.p.fx.map(()=>1)}}:{...B,z:B.z.map((r,i)=>[...r.slice(0,4),CUR[cur].z[i]]),fxSd:CUR[cur].fxSd,fxM:CUR[cur].fxM,p:{...B.p,fx:CUR[cur].p}},audit=D=>dram?D:{...D,fx:cur==='USD'?D.fx.map(()=>1):CUR[cur].audit};
const sigma=f=>dram?f:(b,P,v,d)=>{const s=f({...b,fxSd:0},P,v,d);/* the engine's 1.22 corrects monthly averages; these are month-end rates */s.fx=cur==='USD'?0:Math.max(b.fxSd,s.fx/1.22);s.v[4]=s.fx;s.lr[4]=cur==='USD'?0:b.fxSd;return s};
/* the fixed words of the bots' part and the menu */
function words(){const HY=/[Ա-Ֆա-և]/,put=t=>{const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(t);return HY.test(m[2])||m[2].includes('֏')?m[1]+tt(m[2])+m[3]:t};
 for(const root of[document.getElementById('vBots'),document.querySelector('nav.tabs')]){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode())if(!w.currentNode.parentElement.closest('style,option,[data-skip]'))L.push(w.currentNode);for(const n of L){const v=put(n.data);if(v!==n.data)n.data=v}for(const e of root.querySelectorAll('[aria-label],[placeholder]'))if(!e.closest('[data-skip]'))for(const k of['aria-label','placeholder'])if(e.hasAttribute(k))e.setAttribute(k,put(e.getAttribute(k)))}
 const st=document.createElement('style');st.textContent=`@media(max-width:600px){#aT td:nth-child(2)::before{content:${JSON.stringify(tt('Խոստացված կամ համեմատվող')+': ')}!important}#aT td:nth-child(3)::before{content:${JSON.stringify(tt('Եղավ')+': ')}!important}}`;document.head.append(st);
 document.documentElement.lang=lang==='zh'?'zh-Hans':lang;document.title=tt('Ռիսկի բոտեր');const n=document.getElementById('curN');n.hidden=dram;if(!dram)n.textContent=tt('Ստորև բերված թեստերն արված են դրամով։ Նույն հիմնական մոդելը քո ընտրած փողով առանձին է ստուգված 1 ամսվա համար. 2020–2026-ի 83 ամսում, 7 պորտֆելի միջինով, սահմանն անցնվել է {0} դեպքում (նպատակը՝ 5%)։ Մնացած թեստերն այդ փողով չեն արվել։',[c.miss]);
 document.getElementById('tQ').href=`./?lang=${lang}&cur=${cur}`;
 for(const[id,v,k,l]of[['sLang',lang,'risk-lang','Լեզու'],['sCur',cur,'risk-cur','Արժույթ']]){const e=document.getElementById(id);e.value=v;e.setAttribute('aria-label',tt(l));e.onchange=()=>{mem(k,e.value);const u=new URL(location.href);if(id==='sLang'){u.searchParams.set('lang',e.value);if(!mem('risk-cur'))u.searchParams.set('cur',HOME[e.value])}else u.searchParams.set('cur',e.value);location.href=u}}}
window.SITE={lang,cur,...c,tt,money,world,audit,sigma,words,missing,key:k=>dram?k:k+'-'+cur};
const days=fetch('prices.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>j.days.filter(p=>p.btc>1000&&p.eth>10&&p.gold>200&&p.fx>100).sort((a,b)=>a.d<b.d?-1:1)).catch(()=>[]);
const row=p=>({asof:p.d,by:'daily',fxq:RATE(p),btc:p.btc,eth:p.eth,gold:p.gold,usdamd:p.fx,...(p.vix?{vix:p.vix}:{}),...(p.spx?{spx:p.spx}:{}),fs:{btc:{u:'https://www.coinbase.com/',d:p.d},eth:{u:'https://www.coinbase.com/',d:p.d},gold:{u:'https://www.coinbase.com/',d:p.d},usdamd:{u:'https://open.er-api.com/',d:p.d},...(p.vix?{vix:{u:'https://www.cboe.com/',d:p.vix_d||p.d}}:{})}});
const known=d=>{const r=[...d].reverse().find(p=>RATE(p));return r?RATE(r):c.fx};
const snap=v=>({exists:v!=null,data:()=>v}),KEY={bots:SITE.key('risk-doc-bots'),forecasts:SITE.key('risk-doc-forecasts')};
const doc=path=>{const k=KEY[path.split('/').pop()];return{
  get:async()=>{let v=null;try{v=k?JSON.parse(localStorage.getItem(k)):null}catch(e){}return snap(v)},
  set:async v=>{if(k)localStorage.setItem(k,JSON.stringify(v))},
  onSnapshot:f=>{days.then(d=>f(snap(path==='live/latest'&&d.length?{...row(d[d.length-1]),fxq:RATE(d[d.length-1])||known(d)}:null)))}}};
const collection=()=>{let n=1e9;const c={orderBy:()=>c,limit:x=>{n=x;return c},onSnapshot:f=>{days.then(d=>f({docs:d.slice(-n).reverse().map(p=>snap(row(p)))}))}};return c};
const save=async({filename,data})=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),1e4)};
const has={db:{doc,collection},user:{id:async()=>'me'},downloads:{save}};
window.claude={use:async n=>has[n]||null};
}
