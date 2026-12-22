/* Adds today's prices to public/prices.json. Two exchanges must agree within 1.5%; otherwise the file is left as it is and the page itself says how old the prices are. */
import fs from 'node:fs';import {fileURLToPath} from 'node:url';import {Prices} from './prices.js';
const F=process.env.PRICES_FILE||fileURLToPath(new URL('../public/prices.json',import.meta.url)),days=JSON.parse(fs.readFileSync(F,'utf8')).days;
let row=null;const db={get:()=>null,run:(_,id,d,body)=>{row=JSON.parse(body)}};
class Store extends Prices{latest(){const p=row||days[days.length-1];return p?{...p}:null}}
const s=new Store(db,(l,m,x)=>console.log(l,m,JSON.stringify(x))),r=await s.refresh();
if(!r||!row){console.log(`::warning::prices not updated: ${s.status.packet?.error}`);process.exit(0)}
/* rubles and yuan per dollar: one source, so a jump above 10% is not believed; a missing rate is filled from at most 4 days ago, then left out */
let R=null;try{const x=await fetch((process.env.FEED_FX||'https://open.er-api.com')+'/v6/latest/USD',{signal:AbortSignal.timeout(10000)});if(!x.ok)throw Error('HTTP '+x.status);R=(await x.json()).rates}catch(e){console.log('::warning::ruble and yuan rates not loaded: '+e.message)}
for(const[k,c,a,b]of[['rub','RUB',20,1000],['cny','CNY',2,30]]){const L=[...days].reverse().find(x=>x[k]>0),v=Number(R?.[c]),gap=L?(Date.parse(row.d)-Date.parse(L.d))/864e5:99;if(v>=a&&v<=b&&(!L||gap>30||Math.abs(v/L[k]-1)<=.1))row[k]=Math.round(v*1e4)/1e4;else{if(gap<=4)row[k]=L[k];console.log(`::warning::${c} not updated`)}}
const {by,...p}=row,out=[...days.filter(x=>x.d!==p.d),p];
fs.writeFileSync(F,'{"days":[\n'+out.map(x=>JSON.stringify(x)).join(',\n')+'\n]}\n');console.log('prices updated',p.d);
for(const k of['vix','spx'])if(!s.status[k].ok)console.log(`::warning::${k} not updated: ${s.status[k].error}`);
