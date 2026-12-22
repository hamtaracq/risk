/* Price packets. A packet is written only when it passes every check; a bad feed leaves the last good packet in place, and reports then say how old it is.
   BTC, ETH and gold (PAXG token) need two exchanges that agree within 1.5%. USD/AMD has one free source, so a jump above 10% is refused and must be entered by the operator. */
import {sha,canon,now,daysBetween,Err} from './util.js';
const URLS={coinbase:process.env.FEED_COINBASE||'https://api.coinbase.com',kraken:process.env.FEED_KRAKEN||'https://api.kraken.com',fx:process.env.FEED_FX||'https://open.er-api.com',cboe:process.env.FEED_CBOE||'https://cdn.cboe.com'};
const RANGE={btc:[1000,1e7],eth:[10,1e6],gold:[200,1e5],fx:[100,5000],vix:[5,200],spx:[500,1e5]};
export const inRange=(k,x)=>typeof x==='number'&&Number.isFinite(x)&&x>=RANGE[k][0]&&x<=RANGE[k][1];
export class Prices{
  constructor(db,log,modelEnd){this.db=db;this.log=log;this.modelEnd=modelEnd;this.status={}}
  latest(){const r=this.db.get('SELECT seq,id,d,body,at FROM packets ORDER BY d DESC,seq DESC LIMIT 1');return r?{seq:r.seq,id:r.id,at:r.at,...JSON.parse(r.body)}:null}
  bySeq(seq){const r=this.db.get('SELECT seq,id,at,body FROM packets WHERE seq=?',seq);return r?{seq:r.seq,id:r.id,at:r.at,...JSON.parse(r.body)}:null}
  /* the last packet of every day after the model's own data and before d, as it was known when packet `seq` was the newest */
  later(d,seq){return this.db.all('SELECT body FROM packets WHERE seq IN(SELECT MAX(seq) FROM packets WHERE d>? AND d<? AND seq<=? GROUP BY d) ORDER BY d',this.modelEnd,d,seq).map(r=>{const p=JSON.parse(r.body);return{d:p.d,btc:p.btc,eth:p.eth,gold:p.gold,fx:p.fx}})}
  /* first day on or after d, at most a week later */
  near(d){const r=this.db.get("SELECT MAX(seq) s FROM packets WHERE d=(SELECT MIN(d) FROM packets WHERE d>=? AND d<=date(?,'+7 day'))",d,d);return r?.s?this.bySeq(r.s):null}
  add(p,by){for(const k of['btc','eth','gold','fx'])if(!inRange(k,p[k]))throw new Err(422,'price_out_of_range',`${k} is missing or out of range`);for(const k of['vix','spx'])if(p[k]!=null&&!inRange(k,p[k]))throw new Err(422,'price_out_of_range',`${k} is out of range`);
    if(!/^\d{4}-\d\d-\d\d$/.test(p.d)||Number.isNaN(Date.parse(p.d))||Date.parse(p.d)>Date.now()+864e5)throw new Err(422,'bad_date');
    const L=this.latest();if(L&&p.d<L.d)throw new Err(409,'older_than_latest',`the newest packet is ${L.d}`);
    const b={d:p.d,btc:p.btc,eth:p.eth,gold:p.gold,fx:p.fx,vix:p.vix??null,vix_d:p.vix_d??(p.vix?p.d:null),spx:p.spx??null,spx_d:p.spx_d??(p.spx?p.d:null),by},pid=sha(canon(b)).slice(0,16);
    if(!this.db.get('SELECT 1 FROM packets WHERE id=?',pid))this.db.run('INSERT INTO packets(id,d,body,at) VALUES(?,?,?,?)',pid,b.d,canon(b),now());return this.latest()}
  async refresh(){
    const get=async(u,text)=>{const r=await fetch(u,{signal:AbortSignal.timeout(10000),redirect:'error',headers:{accept:text?'text/csv':'application/json','user-agent':'risk-limit-service'}});if(!r.ok)throw Error('HTTP '+r.status);const t=await r.text();if(t.length>5e6)throw Error('too large');return text?t:JSON.parse(t)};
    const safe=async(n,f)=>{try{const v=await f();this.status[n]={ok:true,at:now()};return v}catch(e){this.status[n]={ok:false,at:now(),error:String(e.message||e).slice(0,120)};return null}};
    const last=async f=>{const L=(await get(URLS.cboe+'/api/global/us_indices/daily_prices/'+f,true)).trim().split(/\r?\n/).pop().split(','),m=/^(\d\d)\/(\d\d)\/(\d{4})$/.exec(L[0]),v=Number(L[L.length-1]);if(!m||!Number.isFinite(v))throw Error('unexpected format');return{d:`${m[3]}-${m[1]}-${m[2]}`,v}};
    const [cb,kr,fx,vix,spx]=await Promise.all([
      safe('coinbase',async()=>Object.fromEntries(await Promise.all([['btc','BTC'],['eth','ETH'],['gold','PAXG']].map(async([k,s])=>[k,Number((await get(`${URLS.coinbase}/v2/prices/${s}-USD/spot`)).data.amount)])))),
      safe('kraken',async()=>{const j=await get(URLS.kraken+'/0/public/Ticker?pair=XBTUSD,ETHUSD,PAXGUSD');if(j.error?.length)throw Error(j.error[0]);const f=s=>{const k=Object.keys(j.result).find(x=>x.includes(s));return Number(j.result[k].c[0])};return{btc:f('XBT'),eth:f('ETH'),gold:f('PAXG')}}),
      safe('fx',async()=>{const j=await get(URLS.fx+'/v6/latest/USD');return Number(j.rates.AMD)}),safe('vix',()=>last('VIX_History.csv')),safe('spx',()=>last('SPX_History.csv'))]);
    const L=this.latest(),p={d:now().slice(0,10)},no=(why)=>{this.status.packet={ok:false,at:now(),error:why};this.log('warn','price packet refused',{why});return null};
    if(!cb||!kr)return no('both exchanges are needed');
    for(const k of['btc','eth','gold']){const a=cb[k],b=kr[k];if(!inRange(k,a)||!inRange(k,b))return no(k+' out of range');if(Math.abs(a-b)/((a+b)/2)>.015)return no(k+' differs between exchanges');p[k]=Math.round((a+b)/2*100)/100}
    if(inRange('fx',fx)&&(!L||Math.abs(fx/L.fx-1)<=.1||daysBetween(L.d,p.d)>30))p.fx=Math.round(fx*100)/100;else if(L&&daysBetween(L.d,p.d)<=4)p.fx=L.fx;else return no('no usable USD/AMD rate');
    for(const [k,x]of[['vix',vix],['spx',spx]]){if(x&&inRange(k,x.v)){p[k]=x.v;p[k+'_d']=x.d}else if(L?.[k]){p[k]=L[k];p[k+'_d']=L[k+'_d']}}
    try{const r=this.add(p,'feed');this.status.packet={ok:true,at:now(),id:r.id};return r}catch(e){return no(e.message)}
  }
}
