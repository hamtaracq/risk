/* Adds today's prices to public/prices.json. Two exchanges must agree within 1.5%; otherwise the file is left as it is and the page itself says how old the prices are. */
import fs from 'node:fs';import {fileURLToPath} from 'node:url';import {Prices} from './prices.js';
const F=process.env.PRICES_FILE||fileURLToPath(new URL('../public/prices.json',import.meta.url)),days=JSON.parse(fs.readFileSync(F,'utf8')).days;
let row=null;const db={get:()=>null,run:(_,id,d,body)=>{row=JSON.parse(body)}};
class Store extends Prices{latest(){const p=row||days[days.length-1];return p?{...p}:null}}
const s=new Store(db,(l,m,x)=>console.log(l,m,JSON.stringify(x))),r=await s.refresh();
if(!r||!row){console.log(`::warning::prices not updated: ${s.status.packet?.error}`);process.exit(0)}
const {by,...p}=row,out=[...days.filter(x=>x.d!==p.d),p];
fs.writeFileSync(F,'{"days":[\n'+out.map(x=>JSON.stringify(x)).join(',\n')+'\n]}\n');console.log('prices updated',p.d);
for(const k of['vix','spx'])if(!s.status[k].ok)console.log(`::warning::${k} not updated: ${s.status[k].error}`);
