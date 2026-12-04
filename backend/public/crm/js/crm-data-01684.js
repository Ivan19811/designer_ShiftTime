import {logCrm01587,crmLogErrorCode01587} from './crm-all-log-01587.js';
import {getCrmAuthToken01581,getCrmAuthScope01581} from '../widgets/admin/auth.js';
import {ssoApiBase01581} from './sso-browser-01581.js';
export async function readOrders01684(signal){
 const token=getCrmAuthToken01581(),scope=getCrmAuthScope01581();
 if(!token||!scope?.storeId)throw new Error('CRM_AUTH_REQUIRED_01684');
 const res=await fetch(ssoApiBase01581()+'/crm-data/orders',{headers:{authorization:'Bearer '+token,'x-st-store-id':scope.storeId},cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(35000)])});
 const data=await res.json().catch(()=>({}));
 logCrm01587('crm.orders.response',{route:'/crm-data/orders',httpStatus:res.status,reason:res.ok?'none':crmLogErrorCode01587(data.error),requestId:data.requestId});
 if(!res.ok)throw new Error(/^[A-Z0-9_]+$/.test(data.error||'')?data.error:'HTTP_'+res.status);
 if(data.stage!=='01684'||data.readOnly!==true||!Array.isArray(data.rows))throw new Error('CRM_DATA_INVALID_01684');
 return data.rows;
}
const messages={CRM_SOURCE_COLLISION_01685:'Однакові ID тестової та робочої таблиць. Читання заблоковано.',CRM_TEST_DATA_DISABLED_01684:'Власник ще не ввімкнув тестове джерело даних.',CRM_SHEETS_NOT_CONFIGURED_01684:'На Render ще не налаштовано тестову Google таблицю.',CRM_SHEETS_CREDENTIALS_INVALID_01684:'Перевірте ключ сервісного облікового запису на Render.',CRM_SHEETS_UPSTREAM_FAILED_01684:'Не вдалося прочитати Google Sheets. Перевірте доступ сервісного акаунта та Sheets API.',CRM_ORDERS_READ_DENIED_01684:'Доступ до замовлень відкликано.'};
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
