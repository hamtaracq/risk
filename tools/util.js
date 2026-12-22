import cr from 'node:crypto';
export const sha=t=>cr.createHash('sha256').update(t).digest('hex');
export const canon=o=>Array.isArray(o)?'['+o.map(canon).join(',')+']':o&&typeof o==='object'?'{'+Object.keys(o).filter(k=>o[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canon(o[k])).join(',')+'}':JSON.stringify(o===undefined?null:o);
export const id=p=>p+'_'+cr.randomBytes(12).toString('base64url');
export const token=()=>cr.randomBytes(32).toString('base64url');
export const same=(a,b)=>cr.timingSafeEqual(cr.createHash('sha256').update(String(a)).digest(),cr.createHash('sha256').update(String(b)).digest());
export const now=()=>new Date().toISOString();
export const today=()=>now().slice(0,10);
export const DAY=864e5;
export const daysBetween=(a,b)=>Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/DAY);
/* every error the client can see has a stable code; the text is for developers, the interface translates the code */
export class Err extends Error{constructor(status,code,message,extra){super(message||code);this.status=status;this.code=code;this.extra=extra}}
