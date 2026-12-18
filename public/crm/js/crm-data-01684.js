import {logCrm01587,crmLogErrorCode01587} from './crm-all-log-01587.js';
import {getCrmAuthToken01581,getCrmAuthScope01581} from '../widgets/admin/auth.js';
import {ssoApiBase01581} from './sso-browser-01581.js';
export async function readOrders01684(signal){
 const token=getCrmAuthToken01581(),scope=getCrmAuthScope01581();
 if(!token||!scope?.storeId)throw new Error('CRM_AUTH_REQUIRED_01684');
 const res=await fetch(ssoApiBase01581()+'/crm-data/orders',{headers:{authorization:'Bearer '+token,'x-st-store-id':scope.storeId},cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(35000)])});
 const data=await res.json().catch(()=>({}));
 logCrm01587('crm.orders.response',{route:'/crm-data/orders',httpStatus:res.status,reason:res.ok?'none':crmLogErrorCode01587(data.error),upstreamStatus:data.upstreamStatus,upstreamReason:data.upstreamReason,requestId:data.requestId});
 if(!res.ok)throw new Error(/^[A-Z0-9_]+$/.test(data.error||'')?data.error:'HTTP_'+res.status);
 if(data.stage!=='01684'||data.readOnly!==true||!Array.isArray(data.rows))throw new Error('CRM_DATA_INVALID_01684');
 return data.rows;
}
const messages={CRM_SOURCE_COLLISION_01685:'Однакові ID тестової та робочої таблиць. Читання заблоковано.',CRM_TEST_DATA_DISABLED_01684:'Власник ще не ввімкнув тестове джерело даних.',CRM_SHEETS_NOT_CONFIGURED_01684:'На Render ще не налаштовано тестову Google таблицю.',CRM_SHEETS_CREDENTIALS_INVALID_01684:'Перевірте ключ сервісного облікового запису на Render.',CRM_SHEETS_QUOTA_01692E2:'Перевищено тимчасовий ліміт Google Sheets. Зачекайте хвилину та оновіть список.',CRM_SHEETS_UPSTREAM_FAILED_01684:'Не вдалося прочитати Google Sheets. Перевірте доступ сервісного акаунта та Sheets API.',CRM_ORDERS_READ_DENIED_01684:'Доступ до замовлень відкликано.'};
export function dataError01684(e){return (messages[e?.message]||'Не вдалося завантажити дані.')+' ['+(e?.message||'UNKNOWN')+']';}

// Original TTN prompt uses this authenticated server operation only.
export async function writeTtn01690(input){
 const token=getCrmAuthToken01581(),scope=getCrmAuthScope01581();
 if(!token||!scope?.storeId)throw new Error('CRM_AUTH_REQUIRED_01684');
 let res;try{res=await fetch(ssoApiBase01581()+'/crm-data/ttn',{method:'POST',headers:{authorization:'Bearer '+token,'x-st-store-id':scope.storeId,'content-type':'application/json'},body:JSON.stringify(input),cache:'no-store',signal:AbortSignal.timeout(90000)});}catch(e){logCrm01587('crm.ttn.network-error',{route:'/crm-data/ttn',reason:crmLogErrorCode01587(e)});throw e;}
 const data=await res.json().catch(()=>({}));
 logCrm01587('crm.ttn.response',{route:'/crm-data/ttn',httpStatus:res.status,reason:res.ok?'none':crmLogErrorCode01587(data.error),requestId:data.requestId});
 if(!res.ok)throw new Error(/^[A-Z0-9_]+$/.test(data.error||'')?data.error:'HTTP_'+res.status);
 if(data.stage!=='01690'||data.ok!==true)throw new Error('CRM_TTN_INVALID_RESPONSE_01690');
 return data;
}

export async function writeUkrStatus01692(input){
 const token=getCrmAuthToken01581(),scope=getCrmAuthScope01581();if(!token||!scope?.storeId)throw Error('CRM_AUTH_REQUIRED_01684');
 const path='/crm-data/ukr-status';const res=await fetch(ssoApiBase01581()+path,{method:'POST',headers:{authorization:'Bearer '+token,'x-st-store-id':scope.storeId,'content-type':'application/json'},body:JSON.stringify(input),cache:'no-store',signal:AbortSignal.timeout(90000)});
 const data=await res.json().catch(()=>({}));logCrm01587('crm.ukr-status.response',{route:path,httpStatus:res.status,reason:res.ok?'none':crmLogErrorCode01587(data.error)});
 if(!res.ok)throw Error(/^[A-Z0-9_]+$/.test(data.error||'')?data.error:'HTTP_'+res.status);
 if(data.stage!=='01692'||data.ok!==true)throw Error('CRM_STATUS_INVALID_RESPONSE_01692');return data;
}

// Archive uses the same authorized API and a revision from the current source group.
async function archiveRequest01692D2(path,{method='GET',body,signal,stage='01692D2'}={}){
 const token=getCrmAuthToken01581(),scope=getCrmAuthScope01581();if(!token||!scope?.storeId)throw Error('CRM_AUTH_REQUIRED_01684');
 const timeout=AbortSignal.timeout(90000);const res=await fetch(ssoApiBase01581()+'/crm-data/'+path,{method,headers:{authorization:'Bearer '+token,'x-st-store-id':scope.storeId,...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),cache:'no-store',signal:signal?AbortSignal.any([signal,timeout]):timeout});
 const data=await res.json().catch(()=>({}));logCrm01587('crm.archive.response',{route:'/crm-data/'+path.split('?')[0],method,httpStatus:res.status,reason:res.ok?'none':crmLogErrorCode01587(data.error),upstreamStatus:data.upstreamStatus,upstreamReason:data.upstreamReason,requestId:data.requestId});
 if(!res.ok)throw Error(/^[A-Z0-9_]+$/.test(data.error||'')?data.error:'HTTP_'+res.status);
 if(data.stage!==stage)throw Error('CRM_ARCHIVE_RESPONSE_INVALID_01692D2');return data;
}
export async function readArchive01692D2(signal){const d=await archiveRequest01692D2('archived-orders',{signal});if(!Array.isArray(d.rows))throw Error('CRM_ARCHIVE_RESPONSE_INVALID_01692D2');return d.rows;}
export async function checkArchive01692D2(action,orderGroup,signal){const d=await archiveRequest01692D2('order-archive-check?'+new URLSearchParams({action,orderGroup}),{signal});if(d.orderGroup!==orderGroup||! /^[a-f0-9]{64}$/.test(d.revision)||!Number.isInteger(d.count)||d.count<1)throw Error('CRM_ARCHIVE_RESPONSE_INVALID_01692D2');return d;}
export async function moveArchive01692D2(body){const d=await archiveRequest01692D2('order-archive',{method:'POST',body});if(d.ok!==true||d.orderGroup!==body.orderGroup)throw Error('CRM_ARCHIVE_RESPONSE_INVALID_01692D2');return d;}

export async function checkArchiveBatch01692E2(action,groups,signal){const d=await archiveRequest01692D2('order-archive-batch-check',{method:'POST',body:{action,groups},signal,stage:'01692E2'});if(!Array.isArray(d.items)||d.items.length!==groups.length||d.items.some((x,i)=>x.orderGroup!==groups[i]||(!x.error&&(!/^[a-f0-9]{64}$/.test(x.revision)||!Number.isInteger(x.count)||x.count<1))))throw Error('CRM_ARCHIVE_RESPONSE_INVALID_01692D2');return d.items;}
export async function moveArchiveBatch01692E2(body){const d=await archiveRequest01692D2('order-archive-batch',{method:'POST',body,stage:'01692E2'});if(d.ok!==true||JSON.stringify(d.groups)!==JSON.stringify(body.items.map(i=>i.orderGroup)))throw Error('CRM_ARCHIVE_RESPONSE_INVALID_01692D2');return d;}

async function deliveryRequest01692E(path,body,signal,stage='01692E'){
 const token=getCrmAuthToken01581(),scope=getCrmAuthScope01581();if(!token||!scope?.storeId)throw Error('CRM_AUTH_REQUIRED_01684');
 const timeout=AbortSignal.timeout(90000);const res=await fetch(ssoApiBase01581()+'/crm-data/'+path,{method:body?'POST':'GET',headers:{authorization:'Bearer '+token,'x-st-store-id':scope.storeId,...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),cache:'no-store',signal:signal?AbortSignal.any([signal,timeout]):timeout});
 const data=await res.json().catch(()=>({}));logCrm01587('crm.delivery.response',{route:'/crm-data/'+path.split('?')[0],httpStatus:res.status,reason:res.ok?'none':crmLogErrorCode01587(data.error)});
 if(!res.ok)throw Error(/^[A-Z0-9_]+$/.test(data.error||'')?data.error:'HTTP_'+res.status);
 if(data.stage!==stage)throw Error('CRM_DELIVERY_INVALID_RESPONSE_01692E');return data;
}
export async function trackNp01692E(body){const d=await deliveryRequest01692E('np-status',body);if(d.ok!==true||d.ttn!==body.expectedTtn||typeof d.code!=='string')throw Error('CRM_DELIVERY_INVALID_RESPONSE_01692E');return d;}
export async function readMessageTemplates01692E(orderGroup,signal){
 const d=await deliveryRequest01692E('message-templates?'+new URLSearchParams({orderGroup}),null,signal);
 if(d.messageContext!=='01692E2E')throw Error('CRM_TG_CONTEXT_VERSION_01692E2E');
 if(d.orderGroup!==orderGroup||!Array.isArray(d.templates)||typeof d.financeAllowed!=='boolean'||!['forClient','totalPurchaseSum','sale'].every(k=>typeof d.totals?.[k]==='string'))throw Error('CRM_TG_CONTEXT_INVALID_01692E2E');
 return d;
}
export async function sendTestTelegram01692E(body){const d=await deliveryRequest01692E('telegram-send',body);if(d.ok!==true||!/^\d+$/.test(d.messageId))throw Error('CRM_DELIVERY_INVALID_RESPONSE_01692E');return d;}

function templateOwnershipResponse01692E2F(d){if(d.ownershipVersion!=='01692E2F'||typeof d.canImport!=='boolean'||!Array.isArray(d.templates)||d.templates.some(t=>typeof t.canEdit!=='boolean'||typeof t.canDelete!=='boolean'||!['mine','shared'].includes(t.ownership)))throw Error('CRM_TEMPLATE_OWNERSHIP_VERSION_01692E2F');return d;}
export async function readTemplateSettings01692E1(signal){return templateOwnershipResponse01692E2F(await deliveryRequest01692E('template-settings',null,signal,'01692E1'));}
export async function saveTemplateSettings01692E1(body){return templateOwnershipResponse01692E2F(await deliveryRequest01692E('template-settings',body,undefined,'01692E1'));}

export async function trackNpBatch01692E1(body){const d=await deliveryRequest01692E('np-status-batch',body,undefined,'01692E1');if(d.ok!==true||!Array.isArray(d.results)||d.results.length!==body.items.length)throw Error('CRM_NP_BATCH_RESPONSE_INVALID_01692E1');return d;}

export const readDeliverySettings01693B=signal=>deliveryRequest01692E('delivery-settings',null,signal,'01693B');
export const saveDeliverySettings01693B=(body,signal)=>deliveryRequest01692E('delivery-settings',body,signal,'01693B');

export const readNpSenderDirectory01694A=async(kind,value,signal)=>{const d=await deliveryRequest01692E('np-sender-directory',{kind,value},signal,'01694A');if(!Array.isArray(d.items))throw Error('CRM_NP_SENDER_LOOKUP_INVALID_01694A');return d.items;};

export async function readWebsiteOrders01694A3(offset,signal){const d=await deliveryRequest01692E('website-orders?'+new URLSearchParams({offset}),null,signal,'01694A3');if(d.readOnly!==true||typeof d.enabled!=='boolean'||!Array.isArray(d.items)||!Number.isInteger(d.total)||!Number.isInteger(d.offset)||!Number.isInteger(d.limit))throw Error('CRM_WEBSITE_ORDERS_INVALID_01694A3');return d;}

export async function saveWebsiteShipment01694A4(body,signal){const d=await deliveryRequest01692E('website-orders',body,signal,'01694A4');if(d.ok!==true||d.order?.orderId!==body.orderId)throw Error('CRM_SHIPMENT_RESPONSE_INVALID_01694A4');return d.order;}

export async function readWebsiteShipment01695A2A(orderGroup,orderNumber,signal){const d=await deliveryRequest01692E('website-orders?'+new URLSearchParams({orderGroup,orderNumber}),null,signal,'01694A3');if(d.readOnly!==true||typeof d.enabled!=='boolean'||!Array.isArray(d.items)||!Number.isInteger(d.total)||d.total!==d.items.length||d.items.length>1||d.items.some(o=>o.orderNumber!==orderNumber||String(o.sheetSync?.group)!==orderGroup||o.sheetSync?.status!=='synced'))throw Error('CRM_WEBSITE_ORDER_MISMATCH_01695A2A');return d;}
