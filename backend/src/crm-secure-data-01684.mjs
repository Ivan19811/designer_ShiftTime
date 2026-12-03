// 01684: read-only test CRM. No browser-supplied spreadsheet, URL, range or credentials.
import {createSign} from 'node:crypto';
const err=(code,statusCode=403)=>Object.assign(new Error(code),{statusCode});
const str=v=>String(v??'');
const GOOGLE_TOKEN_URL='https://oauth2.googleapis.com/token';
const SCOPE='https://www.googleapis.com/auth/spreadsheets.readonly';
const RANGE="'Замовлення'!A2:AW";
const TEST_ORIGIN='https://shifttime-crm-test.netlify.app';
const noStore={'cache-control':'no-store'};
const enc=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
export function projectOrders01684(values){
 if(!Array.isArray(values)||values.some(r=>!Array.isArray(r)))throw err('CRM_SHEETS_INVALID_RESPONSE_01684',502);
 // Original listOrders_ mapping A:AW. Exclude purchase, margin, profit, settlement and unrelated finance fields.
 const out=[];
 for(const r of values){if(!(r[0]||r[21]||r[22]||r[48]))continue;
  out.push({id:str(r[0]),orderGroup:str(r[48]),manager:str(r[4]),recipient:[r[5],r[6],r[7]].map(str).filter(Boolean).join(' '),phone:str(r[8]),createdAt:str(r[13]),city:str(r[16]),product:str(r[21]),size:str(r[22]),price:str(r[27]),ttn:str(r[39]),status:str(r[41])});
 }
 return out;
}
export function makeSheetsReader01684({env=process.env,fetcher=globalThis.fetch,now=Date.now}={}){
 let cached=null;
 function settings(){
  const sheetId=str(env.CRM_TEST_SHEET_ID_01684).trim();let credentials;
  try{credentials=JSON.parse(env.CRM_TEST_GOOGLE_SERVICE_ACCOUNT_JSON_01684||'{}');}catch{throw err('CRM_SHEETS_NOT_CONFIGURED_01684',503);}
  if(!/^[A-Za-z0-9_-]{20,150}$/.test(sheetId)||credentials.type!=='service_account'||!/^[-a-z0-9.]+@[-a-z0-9.]+\.iam\.gserviceaccount\.com$/i.test(str(credentials.client_email))||!str(credentials.private_key).includes('BEGIN PRIVATE KEY'))throw err('CRM_SHEETS_NOT_CONFIGURED_01684',503);
  return {sheetId,credentials};
 }
 async function json(url,options){
  try{const res=await fetcher(url,{...options,redirect:'error',signal:AbortSignal.timeout(15000)});if(!res.ok)throw new Error('upstream');return await res.json();}catch{throw err('CRM_SHEETS_UPSTREAM_FAILED_01684',502);}
 }
 async function token(credentials){
  const ts=Math.floor(now()/1000);if(cached&&cached.email===credentials.client_email&&cached.keyId===credentials.private_key_id&&cached.until>ts+60)return cached.token;
  let assertion;try{const unsigned=enc({alg:'RS256',typ:'JWT'})+'.'+enc({iss:credentials.client_email,scope:SCOPE,aud:GOOGLE_TOKEN_URL,iat:ts,exp:ts+3600});assertion=unsigned+'.'+createSign('RSA-SHA256').update(unsigned).end().sign(credentials.private_key,'base64url');}catch{throw err('CRM_SHEETS_CREDENTIALS_INVALID_01684',503);}
  const data=await json(GOOGLE_TOKEN_URL,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded',...noStore},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion})});
  if(typeof data.access_token!=='string'||!data.access_token)throw err('CRM_SHEETS_UPSTREAM_FAILED_01684',502);
  cached={email:credentials.client_email,keyId:credentials.private_key_id,token:data.access_token,until:ts+Math.min(3600,Number(data.expires_in)||300)};return cached.token;
 }
 return async()=>{
  const {sheetId,credentials}=settings(),accessToken=await token(credentials);
  const url='https://sheets.googleapis.com/v4/spreadsheets/'+sheetId+'/values/'+encodeURIComponent(RANGE)+'?valueRenderOption=FORMATTED_VALUE';
  const result=await json(url,{headers:{authorization:'Bearer '+accessToken,...noStore}});
  if(!result||typeof result!=='object'||Array.isArray(result))throw err('CRM_SHEETS_INVALID_RESPONSE_01684',502);
  return projectOrders01684(result.values===undefined?[]:result.values);
 };
}
export function createCrmSecureData01684({restore,policy,readOrders=makeSheetsReader01684(),env=process.env}={}){
 if(typeof restore!=='function'||typeof policy!=='function')throw new Error('CRM secure data dependencies required');
 async function authorize(session,storeId,origin){
  if(origin!==TEST_ORIGIN)throw err('CRM_TEST_DATA_DISABLED_01684',403);
  if(!session?.userId||!storeId)throw err('CRM_AUTH_REQUIRED_01684',401);
  const restored=await restore(session,storeId,TEST_ORIGIN+'/'),scope=restored?.scope;
  if(scope?.storeId!==storeId||scope.userId!==session.userId||!scope.accountId)throw err('CRM_SCOPE_MISMATCH_01684');
  const grants=await policy(scope,session.userId);
  if(grants?.storeId!==storeId||grants?.userId!==session.userId||grants?.accountId!==scope.accountId||grants?.scopeRole!==scope.role||!Array.isArray(grants.permissions))throw err('CRM_SCOPE_MISMATCH_01684');
  if(!grants.permissions.includes('crm.page.enter'))throw err('CRM_ENTRY_DENIED_01684');
  return grants;
 }
 return async function({session,storeId,origin,operation,method}){
  if(method!=='GET')throw err('CRM_READ_ONLY_01684',405);
  if(!['permissions','orders'].includes(operation))throw err('CRM_DATA_ROUTE_NOT_FOUND_01684',404);
  const grants=await authorize(session,storeId,origin);
  if(operation==='permissions')return {...grants,stage:'01684'};
  if(env.CRM_TEST_DATA_ENABLED_01684!=='true')throw err('CRM_TEST_DATA_DISABLED_01684',503);
  if(!grants.permissions.includes('crm.page.all_orders'))throw err('CRM_ORDERS_READ_DENIED_01684');
  const rows=await readOrders();
  // Recheck permissions after upstream I/O, before returning private data.
  const fresh=await authorize(session,storeId,origin);
  if(!fresh.permissions.includes('crm.page.all_orders'))throw err('CRM_ORDERS_READ_DENIED_01684');
  return {stage:'01684',rows,readOnly:true};
 };
}
