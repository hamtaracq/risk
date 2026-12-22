/* The detailed page was written for claude.ai, where a database keeps the data. Here the same calls are answered by prices.json and by this browser's own storage; nothing is sent anywhere. */
{
const days=fetch('prices.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>j.days.filter(p=>p.btc>1000&&p.eth>10&&p.gold>200&&p.fx>100).sort((a,b)=>a.d<b.d?-1:1)).catch(()=>[]);
const row=p=>({asof:p.d,by:'daily',btc:p.btc,eth:p.eth,gold:p.gold,usdamd:p.fx,...(p.vix?{vix:p.vix}:{}),...(p.spx?{spx:p.spx}:{}),fs:{btc:{u:'https://www.coinbase.com/',d:p.d},eth:{u:'https://www.coinbase.com/',d:p.d},gold:{u:'https://www.coinbase.com/',d:p.d},usdamd:{u:'https://open.er-api.com/',d:p.d},...(p.vix?{vix:{u:'https://www.cboe.com/',d:p.vix_d||p.d}}:{})}});
const snap=v=>({exists:v!=null,data:()=>v}),KEY={bots:'risk-doc-bots',forecasts:'risk-doc-forecasts'};
const doc=path=>{const k=KEY[path.split('/').pop()];return{
  get:async()=>{let v=null;try{v=k?JSON.parse(localStorage.getItem(k)):null}catch(e){}return snap(v)},
  set:async v=>{if(k)localStorage.setItem(k,JSON.stringify(v))},
  onSnapshot:f=>{days.then(d=>f(snap(path==='live/latest'&&d.length?row(d[d.length-1]):null)))}}};
const collection=()=>{let n=1e9;const c={orderBy:()=>c,limit:x=>{n=x;return c},onSnapshot:f=>{days.then(d=>f({docs:d.slice(-n).reverse().map(p=>snap(row(p)))}))}};return c};
const save=async({filename,data})=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),1e4)};
const has={db:{doc,collection},user:{id:async()=>'me'},downloads:{save}};
window.claude={use:async n=>has[n]||null};
}
