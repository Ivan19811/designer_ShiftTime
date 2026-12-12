// CRM-only sender profiles. Preparation only: no carrier mutation or TTN creation.
import {isNovaPoshtaRef01544} from './nova-poshta-quote-01544.mjs';
const fail=()=>Object.assign(Error('CRM_NP_SENDER_INVALID_01694A'),{statusCode:400});
function text(v,max){if(typeof v!=='string'||!v.trim()||v.trim().length>max||/[<>\u0000-\u001f\u007f]/u.test(v))throw fail();return v.trim();}
function ref(v){if(typeof v!=='string'||!isNovaPoshtaRef01544(v))throw fail();return v.trim().toLowerCase();}
export function normalizeNpSenders01694A(input){
 if(!input||!Array.isArray(input.profiles)||input.profiles.length>10||typeof input.defaultId!=='string')throw fail();
 const ids=new Set(),names=new Set();
 const profiles=input.profiles.map(p=>{
  if(!p||typeof p!=='object')throw fail();
  const id=ref(p.id),label=text(p.label,80),nameKey=label.toLocaleLowerCase('uk-UA');
  if(ids.has(id)||names.has(nameKey))throw fail();ids.add(id);names.add(nameKey);
  if(typeof p.phone!=='string'||!/^380\d{9}$/.test(p.phone)||!['Sender','Recipient'].includes(p.payer)||!['Cash','NonCash'].includes(p.payment)||typeof p.weight!=='number'||!Number.isFinite(p.weight)||p.weight<0.001||p.weight>1000||Math.abs(p.weight*1000-Math.round(p.weight*1000))>0.00001||!Number.isInteger(p.seats)||p.seats<1||p.seats>100)throw fail();
  return {id,label,senderRef:ref(p.senderRef),senderName:text(p.senderName,240),contactRef:ref(p.contactRef),contactName:text(p.contactName,240),phone:p.phone,cityRef:ref(p.cityRef),cityName:text(p.cityName,240),warehouseRef:ref(p.warehouseRef),warehouseName:text(p.warehouseName,400),payer:p.payer,payment:p.payment,weight:p.weight,seats:p.seats,description:text(p.description,100)};
 });
 const defaultId=input.defaultId?ref(input.defaultId):'';
 if(profiles.length?!ids.has(defaultId):defaultId!=='')throw fail();
 return {defaultId,profiles};
}
