// Original A:AW mapping; first stage edits only customer fields and AR, never product or accounting cells.
import {createHash} from 'node:crypto';
const s=v=>String(v??'');
const fail=(code,statusCode=400)=>Object.assign(new Error(code),{statusCode});
const columns={partner:3,surname:5,name:6,patronymic:7,number:8,email:9,otherSurname:10,otherName:11,otherPhone:12,note:43};
const fields=Object.keys(columns);
const cleanPhone=v=>s(v).trim().replace(/^'/,'');
const legacyNote=v=>/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}$/.test(s(v).trim());
export function groupSnapshot01691(values,group){
 if(typeof group!=='string'||!/^\d{1,20}$/.test(group))throw fail('CRM_ORDER_GROUP_INVALID_01691');
 if(!Array.isArray(values)||values.some(r=>!Array.isArray(r)))throw fail('CRM_SHEETS_INVALID_RESPONSE_01684',502);
 const matches=values.map((r,i)=>({r,n:i+3})).filter(x=>s(x.r[48]).trim()===group);
 if(!matches.length)throw fail('CRM_ORDER_NOT_FOUND_01691',404);
 const {r,n}=matches[0];
 if(!s(r[0]).trim()||matches.slice(1).some((x,i)=>s(x.r[0]).trim()||x.n!==n+i+1))throw fail('CRM_ORDER_AMBIGUOUS_01691',409);
 const revision=createHash('sha256').update(JSON.stringify(matches.map(x=>[x.n,...Array.from({length:49},(_,i)=>s(x.r[i]))]))).digest('hex');
 return {r,n,matches,revision};
}
export function readContactOrder01691(values,group){
 const {r,matches,revision}=groupSnapshot01691(values,group);
 const customer=Object.fromEntries(fields.map(k=>[k,k==='note'&&legacyNote(r[43])?'':k==='number'||k==='otherPhone'?cleanPhone(r[columns[k]]):s(r[columns[k]])]));
 return {stage:'01691',orderGroup:group,revision,customer,noteLocked:legacyNote(r[43]),address:{region:s(r[14]),district:s(r[15]),city:s(r[16]),street:s(r[17]),warehouseNumber:s(r[18]),warehouseType:s(r[19])},payments:{olxDelivery:s(r[28]),promDelivery:s(r[29]),discount:s(r[30]),paidDelivery:s(r[31]),prepay:s(r[32])},items:matches.map(({r})=>({product:s(r[21]),size:s(r[22]),description:s(r[23]),comment:s(r[24]),price:s(r[27])}))};
}
export function planContactWrite01691(values,input){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!['orderGroup','revision','customer'].includes(k))||typeof input.revision!=='string'||! /^[a-f0-9]{64}$/.test(input.revision))throw fail('CRM_ORDER_INPUT_INVALID_01691');
 const {r,n,revision}=groupSnapshot01691(values,input.orderGroup);
 if(revision!==input.revision)throw fail('CRM_ORDER_CONFLICT_01691',409);
 const c=input.customer;
 if(!c||typeof c!=='object'||Array.isArray(c)||Object.keys(c).length!==fields.length||fields.some(k=>typeof c[k]!=='string'||c[k].length>(k==='note'?1500:250)))throw fail('CRM_ORDER_INPUT_INVALID_01691');
 const before=readContactOrder01691(values,input.orderGroup).customer;
 const next=Object.fromEntries(fields.map(k=>[k,c[k]===before[k]?before[k]:c[k].trim()]));
 if(next.partner!==before.partner)throw fail('CRM_ORDER_PARTNER_LOCKED_01691');
 if(!next.surname||!next.name||!next.number||!/^\+?\d{9,15}$/.test(next.number)||next.otherPhone&&!/^\+?\d{9,15}$/.test(next.otherPhone)||next.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email))throw fail('CRM_ORDER_CONTACT_INVALID_01691');
 if(legacyNote(r[43])&&next.note!==before.note)throw fail('CRM_ORDER_LEGACY_NOTE_LOCKED_01691',409);
 // Only changed cells: never touch TTN, IDs, formulas, financials, address, or adjacent rows.
 const data=fields.filter(k=>next[k]!==before[k]).map(k=>({range:`'Замовлення'!${k==='note'?'AR':String.fromCharCode(65+columns[k])}${n}`,values:[[next[k]]]}));
 return {data,customer:next};
}
