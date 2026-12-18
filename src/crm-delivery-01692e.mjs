// TEST-only shipment tracking and explicit Telegram test messages. No carrier creation.
import {createHash,createHmac} from 'node:crypto';
import {groupSnapshot01691} from './crm-order-contact-01691.mjs';
import {novaPoshtaTracking01692E,novaPoshtaTrackingBatch01692E1,assertNovaPoshtaRateLimit01542} from './nova-poshta-directory-01542.mjs';
const s=v=>String(v??'').trim();
const err=(code,statusCode=400)=>Object.assign(new Error(code),{statusCode});
const codes=Object.freeze({'1':'Комплектується','4':'Відправлено','41':'Відправлено','5':'В дорозі','6':'В дорозі','7':'Прибув у відділення','8':'Прибув у відділення','9':'Отримано','10':'Отримано','11':'Отримано','101':'В дорозі','102':'Відмова','103':'Відмова','108':'Відмова','106':'Повернення'});
export function trackingInput01692E(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!['orderGroup','expectedTtn','expectedStatus'].includes(k))||!['orderGroup','expectedTtn','expectedStatus'].every(k=>typeof input[k]==='string')||!/^\d{1,20}$/.test(input.orderGroup)||!/^\d{14}$/.test(input.expectedTtn)||input.expectedStatus.length>200)throw err('CRM_NP_TRACK_INVALID_01692E');
 return input;
}
export function trackingSnapshot01692E(values,input){
 trackingInput01692E(input);const {r,n}=groupSnapshot01691(values,input.orderGroup);
 if(s(r[39]).replace(/\s+/g,'')!==input.expectedTtn||s(r[41])!==input.expectedStatus||/укр\s*пошт/i.test(s(r[40])))throw err('CRM_NP_TRACK_CONFLICT_01692E',409);
 // Tracking allows the stored recipient phone, never an arbitrary browser-supplied number.
 let phone=s(r[8]).replace(/\D/g,'');if(/^0\d{9}$/.test(phone))phone='38'+phone;if(!/^380\d{9}$/.test(phone))phone='';
 return {n,phone};
}
export function trackingResult01692E(data,ttn,current){
 if(!data||s(data.Number)!==ttn||!/^\d{1,4}$/.test(s(data.StatusCode)))throw err('CRM_NP_TRACK_RESPONSE_INVALID_01692E',502);
 const code=s(data.StatusCode),providerStatus=s(data.Status).slice(0,300),mapped=Object.hasOwn(codes,code)?codes[code]:null;
 // Missing/unknown/deleted shipments cannot erase known history. Never downgrade a received shipment.
 const status=mapped&&(!(current==='Отримано')||mapped==='Отримано'||mapped==='Повернення')?mapped:null;
 return {code,providerStatus,status};
}
export async function trackNp01692E({input,readRaw,writeRaw,recheck,lookup=novaPoshtaTracking01692E,apply=false,clientId,key}){
 const first=trackingSnapshot01692E(await readRaw(),input);await recheck();assertNovaPoshtaRateLimit01542('crm-track:'+clientId);
 const provider=trackingResult01692E(await lookup(input.expectedTtn,first.phone,{key}),input.expectedTtn,input.expectedStatus);
 const second=trackingSnapshot01692E(await readRaw(),input);if(JSON.stringify(first)!==JSON.stringify(second))throw err('CRM_NP_TRACK_CONFLICT_01692E',409);
 await recheck();let written=false;
 if(apply&&provider.status&&provider.status!==input.expectedStatus){await writeRaw([{range:`'Замовлення'!AP${second.n}`,values:[[provider.status]]}]);written=true;}
 return {ok:true,stage:'01692E',ttn:input.expectedTtn,...provider,written};
}
export function telegramSettings01692E(env){
 const token=s(env.CRM_TEST_TELEGRAM_BOT_TOKEN_01692E),chatId=s(env.CRM_TEST_TELEGRAM_CHAT_ID_01692E);
 return {token,chatId,configured:/^\d{5,20}:[A-Za-z0-9_-]{20,100}$/.test(token)&&/^-?\d{1,20}$/.test(chatId)};
}
// Optional TEST partner routing. The partner is read from the verified order, never from the browser.
export function telegramPartnerChat01693(env,identity,order){
 const config=s(env.CRM_TEST_TELEGRAM_PARTNER_CHATS_JSON_01693);
 if(!config)return telegramSettings01692E(env).chatId;
 if(!s(env.CRM_ALLOWED_STORE_ID_01683)||identity.storeId!==s(env.CRM_ALLOWED_STORE_ID_01683))throw err('CRM_TG_PARTNER_STORE_DENIED_01693',403);
 let routes;try{routes=JSON.parse(config);}catch{throw err('CRM_TG_PARTNER_CONFIG_INVALID_01693',503);}
 if(!Array.isArray(routes)||!routes.length||routes.length>100||routes.some(r=>!r||typeof r.partner!=='string'||!s(r.partner)||typeof r.chatId!=='string'||!/^[-]?\d{1,20}$/.test(r.chatId)||Object.keys(r).some(k=>!['partner','chatId'].includes(k)))||new Set(routes.map(r=>s(r.partner))).size!==routes.length)throw err('CRM_TG_PARTNER_CONFIG_INVALID_01693',503);
 const partner=s(order?.customer?.partner),route=routes.find(r=>s(r.partner)===partner);
 if(!partner||!route)throw err('CRM_TG_PARTNER_NOT_CONFIGURED_01693',409);
 return route.chatId;
}
export function telegramDestination01693(env,identity,order,group){
 if(!s(env.CRM_TEST_TELEGRAM_PARTNER_CHATS_JSON_01693)&&env.CRM_TG_DESTINATION_PROOF_01693B===undefined)return null;
 const chatId=telegramPartnerChat01693(env,identity,order),partner=s(order?.customer?.partner),{token,configured}=telegramSettings01692E(env);
 if(!configured)throw err('CRM_TG_NOT_CONFIGURED_01692E',503);
 const proof=createHmac('sha256',token).update(JSON.stringify([identity.storeId,identity.userId,group,partner,chatId,...(env.CRM_TG_DESTINATION_PROOF_01693B===undefined?[]:[env.CRM_TG_DESTINATION_PROOF_01693B])])).digest('hex');
 return {partner,proof};
}
export function telegramTemplates01692E(env){
 // Original template format. The safe default contains no contact data.
 const fallback=[{id:'test-order',name:'TEST — замовлення',content:'TEST ShiftTime\nЗамовлення №{{orderId}}\n{{itemsList}}\nСтатус: {{status}}'}];
 if(!s(env.CRM_TEST_TELEGRAM_TEMPLATES_JSON_01692E))return fallback;
 try{const a=JSON.parse(env.CRM_TEST_TELEGRAM_TEMPLATES_JSON_01692E);if(!Array.isArray(a)||!a.length||a.length>50||a.some(t=>!t||typeof t.id!=='string'||t.id.length>100||typeof t.name!=='string'||t.name.length>150||typeof t.content!=='string'||t.content.length>8000)||new Set(a.map(t=>t.id)).size!==a.length)throw Error();return a.map(({id,name,content})=>({id,name,content}));}catch{throw err('CRM_TG_TEMPLATES_INVALID_01692E',503);}
}
export function telegramInput01692E(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!['orderGroup','requestId','text','destinationProof'].includes(k))||!['orderGroup','requestId','text'].every(k=>typeof input[k]==='string')||!/^\d{1,20}$/.test(input.orderGroup)||! /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.requestId)||!s(input.text)||input.text.length>4000||input.destinationProof!==undefined&&(typeof input.destinationProof!=='string'||! /^[a-f0-9]{64}$/.test(input.destinationProof)))throw err('CRM_TG_INPUT_INVALID_01692E');return input;
}
export async function telegramSend01692E({input,identity,env,recheck,verifyGroup,ledger,fetcher=globalThis.fetch}){
 telegramInput01692E(input);const {token,configured}=telegramSettings01692E(env);if(!configured)throw err('CRM_TG_NOT_CONFIGURED_01692E',503);
 if(!ledger)throw err('CRM_TG_LEDGER_UNAVAILABLE_01692E',503);
 const order=await verifyGroup(input.orderGroup);const chatId=telegramPartnerChat01693(env,identity,order),dest=telegramDestination01693(env,identity,order,input.orderGroup);if(dest?input.destinationProof!==dest.proof:input.destinationProof!==undefined)throw err('CRM_TG_DESTINATION_CHANGED_01693',409);await recheck();
 const digest=createHash('sha256').update(JSON.stringify([input.orderGroup,chatId,input.text])).digest('hex');
 const key={...identity,requestId:input.requestId,digest,orderGroup:input.orderGroup};
 const reservation=await ledger.reserve(key);
 if(!reservation.fresh){if(reservation.digest!==digest)throw err('CRM_TG_REQUEST_CONFLICT_01692E',409);if(reservation.state==='sent')return {ok:true,stage:'01692E',messageId:reservation.messageId,replayed:true};throw err('CRM_TG_UNCONFIRMED_01692E',409);}
 // Reservation is committed BEFORE the external call. Uncertain requests are never re-sent automatically.
 try{await recheck();if(dest&&telegramDestination01693(env,identity,await verifyGroup(input.orderGroup),input.orderGroup)?.proof!==dest.proof)throw Error('route changed');await recheck();const response=await fetcher('https://api.telegram.org/bot'+token+'/sendMessage',{method:'POST',redirect:'error',headers:{'content-type':'application/json'},body:JSON.stringify({chat_id:chatId,text:'[TEST CRM]\n'+input.text,link_preview_options:{is_disabled:true}}),signal:AbortSignal.timeout(15000)});
  const data=await response.json();if(!response.ok||data?.ok!==true||!Number.isInteger(data?.result?.message_id)||String(data.result.chat?.id)!==chatId)throw Error('provider');
  const messageId=String(data.result.message_id);await ledger.confirm(key,messageId);return {ok:true,stage:'01692E',messageId,replayed:false};
 }catch{throw err('CRM_TG_UNCONFIRMED_01692E',502);}
}

// One provider request and one AP write per bounded batch, with the same mapping and stale-group checks as single tracking.
export function trackingBatchInput01692E1(body){
 if(!body||!Array.isArray(body.items)||!body.items.length||body.items.length>20||Object.keys(body).some(k=>k!=='items'))throw err('CRM_NP_BATCH_INVALID_01692E1');
 const items=body.items.map(trackingInput01692E);if(new Set(items.map(x=>x.orderGroup)).size!==items.length)throw err('CRM_NP_BATCH_INVALID_01692E1');return items;
}
export async function trackNpBatch01692E1({input,readRaw,writeRaw,recheck,lookup=novaPoshtaTrackingBatch01692E1,apply=false,clientId,key}){
 const items=trackingBatchInput01692E1(input),first=await readRaw();const snapshots=items.map(x=>trackingSnapshot01692E(first,x));
 const docs=new Map();for(let i=0;i<items.length;i++){const ttn=items[i].expectedTtn,phone=snapshots[i].phone;if(docs.has(ttn)&&docs.get(ttn).phone!==phone)throw err('CRM_NP_BATCH_AMBIGUOUS_01692E1',409);docs.set(ttn,{ttn,phone});}
 await recheck();assertNovaPoshtaRateLimit01542('crm-track:'+clientId);
 const data=await lookup([...docs.values()],{key});if(!Array.isArray(data))throw err('CRM_NP_TRACK_RESPONSE_INVALID_01692E',502);
 const byNumber=new Map();for(const row of data){const n=s(row?.Number);if(!docs.has(n)||byNumber.has(n))throw err('CRM_NP_TRACK_RESPONSE_INVALID_01692E',502);byNumber.set(n,row);}
 const second=await readRaw();const changes=[],results=[];for(let i=0;i<items.length;i++){const x=items[i],snapshot=trackingSnapshot01692E(second,x);if(JSON.stringify(snapshot)!==JSON.stringify(snapshots[i]))throw err('CRM_NP_TRACK_CONFLICT_01692E',409);
  const d=byNumber.get(x.expectedTtn);if(!d){results.push({orderGroup:x.orderGroup,code:null,written:false});continue;}
  const result=trackingResult01692E(d,x.expectedTtn,x.expectedStatus),written=!!(apply&&result.status&&result.status!==x.expectedStatus);if(written)changes.push({range:`'Замовлення'!AP${snapshot.n}`,values:[[result.status]]});results.push({orderGroup:x.orderGroup,...result,written});}
 await recheck();if(changes.length)await writeRaw(changes);return {ok:true,stage:'01692E1',results};
}
