import {sourceDiagnostics01685} from './crm-secure-data-01684.mjs';
// 01683: one operator-anchored CRM store. Never infer it from the user's default role.
import {ssoRedirectAllowed01581} from './sso-core-01581.mjs';
const fail=(code,statusCode=403)=>{throw Object.assign(new Error(code),{statusCode});};
const defaultRun=async fn=>(await import('./db.mjs')).withClient(fn);
const defaultResolve=async (uid,storeId)=>(await import('./auth.mjs')).resolveAuthorizedStore(uid,storeId);
const clean=v=>String(v??'').trim();
export function normalizeCrmCallback01683(value){
 try{const u=new URL(clean(value));return u.protocol==='https:'&&!u.username&&!u.password&&!u.hash&&!u.search&&u.pathname==='/'?u.href:'';}catch{return '';}
}
export function createCrmConnectionService01683({run=defaultRun,resolve=defaultResolve,env=process.env}={}){
 const anchor=()=>clean(env.CRM_ALLOWED_STORE_ID_01683);
 const isAllowed=uri=>ssoRedirectAllowed01581('crm',uri,env.SSO_ALLOWED_CALLBACKS||'');
 async function read(){return run(async c=>(await c.query('SELECT store_id, test_url, production_url FROM platform_crm_connection_01683 WHERE id=1')).rows[0]||null);}
 async function connected(){const row=await read();if(!anchor())fail('CRM_STORE_NOT_CONFIGURED_01683');if(!row||row.store_id!==anchor())fail('CRM_CONNECTION_REQUIRED_01683');return row;}
 async function admin(scope,input){
  if(scope?.role!=='owner')fail('CRM_CONNECTION_ADMIN_DENIED_01683');
  if(!anchor())fail('CRM_STORE_NOT_CONFIGURED_01683');
  if(scope.storeId!==anchor())fail('CRM_CONNECTION_WRONG_STORE_01683');
  if(input!==undefined){
   const test=normalizeCrmCallback01683(input?.testUrl),prod=normalizeCrmCallback01683(input?.productionUrl);
   if(!test||!isAllowed(test)||(clean(input?.productionUrl)&&(!prod||!isAllowed(prod)||prod===test)))fail('CRM_CALLBACK_NOT_ALLOWED_01683',400);
   await run(c=>c.query(`INSERT INTO platform_crm_connection_01683(id,store_id,test_url,production_url) VALUES(1,$1,$2,$3) ON CONFLICT(id) DO UPDATE SET store_id=EXCLUDED.store_id,test_url=EXCLUDED.test_url,production_url=EXCLUDED.production_url,updated_at=now()`,[scope.storeId,test,prod]));
  }
  const row=await read(),same=row?.store_id===scope.storeId;
  return {connected:!!same&&isAllowed(row.test_url),storeId:scope.storeId,testUrl:same?row.test_url:'https://shifttime-crm-test.netlify.app/',productionUrl:same?row.production_url:'',dataSources:sourceDiagnostics01685(env)};
 }
 async function callback(target){
  const row=await connected();
  if(!['test','production'].includes(target))fail('CRM_TARGET_INVALID_01683',400);
  const uri=target==='test'?row.test_url:row.production_url;
  if(!uri||!isAllowed(uri))fail('CRM_CALLBACK_NOT_ALLOWED_01683');return uri;
 }
 async function scope(userId,uri){
  const row=await connected();
  if(!uri||![row.test_url,row.production_url].filter(Boolean).includes(uri)||!isAllowed(uri))fail('CRM_CALLBACK_NOT_ALLOWED_01683');
  try{
   const out=await resolve(userId,row.store_id);
   if(out?.userId!==userId||out.storeId!==row.store_id||!out.role)fail('CRM_SCOPE_MISMATCH_01683');
   return out;
  }catch(e){if(e?.message==='CRM_SCOPE_MISMATCH_01683')throw e;if(e.statusCode===403)fail('CRM_MEMBERSHIP_REQUIRED_01683');throw e;}
 }
 async function status(uri){
  const row=await read(),configured=!!anchor(),ok=configured&&row?.store_id===anchor(),allowed=!!ok&&[row.test_url,row.production_url].filter(Boolean).includes(uri)&&isAllowed(uri);
  return {stage:'01683',configured,connected:!!ok,callbackAllowed:!!allowed};
 }
 return {read,admin,callback,scope,status};
}
const service=createCrmConnectionService01683();
export const readCrmConnection01683=service.read;
export const adminCrmConnection01683=service.admin;
export const resolveCrmCallback01683=service.callback;
export const connectedCrmScope01683=service.scope;
export const crmConnectionStatus01683=service.status;
