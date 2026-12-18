import {websiteIdentity01695A2,assertWebsiteColumns01695A2,planWebsiteCreate01695A2,websiteSyncSettings01695A2} from './crm-website-sync-01695a2.mjs';
import {listProductionOrders01566,updateCrmPackingOrder01694A4} from './orders-production-01566.mjs';
import {trackNp01692E,trackNpBatch01692E1,trackingBatchInput01692E1,telegramSettings01692E,telegramTemplates01692E,telegramSend01692E,telegramInput01692E,telegramDestination01693,trackingInput01692E} from './crm-delivery-01692e.mjs';
import {archiveVersion01692E2C,validateArchive01692D2,archiveIdentity01692D2,archiveSchema01692D2,archiveSnapshot01692D2,planArchive01692D2,validateArchiveBatch01692E2,checkArchiveBatch01692E2,planArchiveBatch01692E2} from './crm-order-archive-01692d2.mjs';
import {validateUpdate01692D1,updateIdentity01692D1,planUpdate01692D1,canUpdateGroup01692D1} from './crm-order-update-01692d1.mjs';
import {validateCreate01692D,createIdentity01692D,existingCreation01692D,planCreate01692D,creationBatch01692D} from './crm-order-create-01692d.mjs';
// 01685: fixed server-side sources, isolated credentials and session-bound environments.
import {hubDirectory01543} from './shipping-hub-01543.mjs';
import {validateNovaPoshtaQuery01542,novaPoshtaSenderDirectory01694A} from './nova-poshta-directory-01542.mjs';
import {createSign} from 'node:crypto';
import {planUkrStatus01692} from './crm-ukr-status-01692.mjs';
import {projectCatalog01692} from './crm-catalog-01692.mjs';
import {readContactOrder01691,planContactWrite01691,groupSnapshot01691} from './crm-order-contact-01691.mjs';
const err=(code,statusCode=403)=>Object.assign(new Error(code),{statusCode});
const str=v=>String(v??'');
const GOOGLE_TOKEN_URL='https://oauth2.googleapis.com/token';
const SCOPE='https://www.googleapis.com/auth/spreadsheets.readonly';
const RANGE="'Замовлення'!A3:AW";
export const CRM_ORIGINS_01685=Object.freeze({test:'https://shifttime-crm-test.netlify.app',production:'https://crm.shifttime.com.ua'});
export const crmTarget01685=uri=>Object.keys(CRM_ORIGINS_01685).find(k=>uri===CRM_ORIGINS_01685[k]+'/')||'';
export function sourceSettings01685(env,target){
 const prefix=target==='test'?'CRM_TEST_':'CRM_PROD_';
 const value=key=>String(env[prefix+key+'_01685']?? (target==='test'?env[prefix+key+'_01684']:'') ??'').trim();
 return {sheetId:value('SHEET_ID'),credentialsJson:value('GOOGLE_SERVICE_ACCOUNT_JSON'),enabled:value('DATA_ENABLED')==='true'};
}
export function sourceDiagnostics01685(env=process.env){
 const t=sourceSettings01685(env,'test'),p=sourceSettings01685(env,'production');
 const status=s=>({configured:/^[A-Za-z0-9_-]{20,150}$/.test(s.sheetId)&&!!s.credentialsJson,enabled:s.enabled});
 return {test:status(t),production:{...status(p),enabled:false},sameSheet:!!t.sheetId&&t.sheetId===p.sheetId,productionLocked:true};
}
const noStore={'cache-control':'no-store'};
const enc=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
// One redaction path for active and archived orders, including template financial totals.
function redactOrderFinance(row){const {purchase,margin_item,sale,profit,forClient,totalPurchaseSum,...safe}=row;return safe;}
export function projectOrders01684(values,{finance=false}={}){
 if(!Array.isArray(values)||values.some(r=>!Array.isArray(r)))throw err('CRM_SHEETS_INVALID_RESPONSE_01684',502);
 // Original listOrders_ mapping A:AW. Return purchase, margin, sale and profit only for a finance-authorized session; never return settlements.
 const out=[];
 for(const r of values){if(!(r[0]||r[21]||r[22]||r[48]))continue;
  if(str(r[0]).trim().toUpperCase()==='ID' && str(r[21]).trim()==='Товар')continue;
  out.push({...(finance?{purchase:str(r[25]),margin_item:str(r[26]),sale:str(r[35]),profit:str(r[37]),forClient:str(r[36]),totalPurchaseSum:str(r[33])}:{}),id:str(r[0]),orderGroup:str(r[48]),manager:str(r[4]),recipient:[r[5],r[6],r[7]].map(str).filter(Boolean).join(' '),phone:str(r[8]),createdAt:str(r[13]),city:str(r[16]),product:str(r[21]),size:str(r[22]),price:str(r[27]),ttn:str(r[39]),status:str(r[41]),id_month:str(r[1]),id_manager:str(r[2]),surname:str(r[5]),name:str(r[6]),patronymic:str(r[7]),region:str(r[14]),district:str(r[15]),street:str(r[17]),warehouseNumber:str(r[18]),warehouseType:str(r[19]),marketplace:str(r[20]),description:str(r[23]),comment:str(r[24]),post:str(r[40]),shop:str(r[45]),sender:str(r[46]),websiteOrderNumber:str(r[47]),note:/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}$/.test(str(r[43]).trim())?'':str(r[43])});
 }
 return out;
}
export function makeSheetsReader01684({env=process.env,target='test',fetcher=globalThis.fetch,now=Date.now}={}){
 const cached=new Map();
 function settings(){
  const {sheetId,credentialsJson}=sourceSettings01685(env,target);let credentials;
  if(sourceDiagnostics01685(env).sameSheet)throw err('CRM_SOURCE_COLLISION_01685',503);
  try{credentials=JSON.parse(credentialsJson||'{}');}catch{throw err('CRM_SHEETS_NOT_CONFIGURED_01684',503);}
  if(!/^[A-Za-z0-9_-]{20,150}$/.test(sheetId)||credentials.type!=='service_account'||!/^[-a-z0-9.]+@[-a-z0-9.]+\.iam\.gserviceaccount\.com$/i.test(str(credentials.client_email))||!str(credentials.private_key).includes('BEGIN PRIVATE KEY'))throw err('CRM_SHEETS_NOT_CONFIGURED_01684',503);
  return {sheetId,credentials};
 }
 async function json(url,options){
  const safeRead=(!options.method||options.method==='GET'||url.endsWith('/developerMetadata:search'));
  for(let attempt=0;;attempt++){
   let status=0,reason='NETWORK';
   try{const res=await fetcher(url,{...options,redirect:'error',signal:AbortSignal.timeout(15000)});if(res.ok)return await res.json();status=Number(res.status)||0;
    const body=await res.json().catch(()=>null);const candidate=body?.error?.status;
    reason=['RESOURCE_EXHAUSTED','PERMISSION_DENIED','UNAUTHENTICATED','INVALID_ARGUMENT','NOT_FOUND','ALREADY_EXISTS','FAILED_PRECONDITION','ABORTED','INTERNAL','UNAVAILABLE','DEADLINE_EXCEEDED','UNKNOWN','OUT_OF_RANGE','UNIMPLEMENTED','DATA_LOSS','CANCELLED'].includes(candidate)?candidate:'HTTP_ERROR';
   }catch{}
   const transient=[429,500,502,503,504].includes(status);
   if(safeRead&&transient&&attempt<2){await new Promise(r=>setTimeout(r,Math.min(4000,800*2**attempt+Math.floor(Math.random()*400))));continue;}
   // Log only provider status/category, never URLs, response messages or customer data.
   const e=err('CRM_SHEETS_UPSTREAM_FAILED_01684',502);e.upstreamStatus=status;e.upstreamReason=reason;
   if(status===429){e.message='CRM_SHEETS_QUOTA_01692E2';e.statusCode=429;}
   throw e;
  }
 }
 async function token(credentials,scope=SCOPE){
  const ts=Math.floor(now()/1000),prior=cached.get(scope);if(prior&&prior.email===credentials.client_email&&prior.keyId===credentials.private_key_id&&prior.until>ts+60)return prior.token;
  let assertion;try{const unsigned=enc({alg:'RS256',typ:'JWT'})+'.'+enc({iss:credentials.client_email,scope,aud:GOOGLE_TOKEN_URL,iat:ts,exp:ts+3600});assertion=unsigned+'.'+createSign('RSA-SHA256').update(unsigned).end().sign(credentials.private_key,'base64url');}catch{throw err('CRM_SHEETS_CREDENTIALS_INVALID_01684',503);}
  const data=await json(GOOGLE_TOKEN_URL,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded',...noStore},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion})});
  if(typeof data.access_token!=='string'||!data.access_token)throw err('CRM_SHEETS_UPSTREAM_FAILED_01684',502);
  cached.set(scope,{email:credentials.client_email,keyId:credentials.private_key_id,token:data.access_token,until:ts+Math.min(3600,Number(data.expires_in)||300)});return data.access_token;
 }
 const read=async({finance=false}={})=>{
  const {sheetId,credentials}=settings(),accessToken=await token(credentials);
  const url='https://sheets.googleapis.com/v4/spreadsheets/'+sheetId+'/values/'+encodeURIComponent(RANGE)+'?valueRenderOption=FORMATTED_VALUE';
  const result=await json(url,{headers:{authorization:'Bearer '+accessToken,...noStore}});
  if(!result||typeof result!=='object'||Array.isArray(result))throw err('CRM_SHEETS_INVALID_RESPONSE_01684',502);
  return projectOrders01684(result.values===undefined?[]:result.values,{finance});
 };
 read.writeTtn=async(input,recheck)=>{
  if(target!=='test')throw err('CRM_PRODUCTION_LOCKED_01685');
  const {sheetId,credentials}=settings(),accessToken=await token(credentials,'https://www.googleapis.com/auth/spreadsheets');
  const base='https://sheets.googleapis.com/v4/spreadsheets/'+sheetId+'/values';
  const headers={authorization:'Bearer '+accessToken,...noStore};
  const readRaw=()=>json(base+'/'+encodeURIComponent(RANGE)+'?valueRenderOption=FORMATTED_VALUE',{headers});
  const first=planTtnWrite01690((await readRaw()).values,input);
  const second=planTtnWrite01690((await readRaw()).values,input);
  if(JSON.stringify(first)!==JSON.stringify(second))throw err('CRM_ORDER_CONFLICT_01690',409);
  await recheck();
  if(second.data.length)await json(base+':batchUpdate',{method:'POST',headers:{...headers,'content-type':'application/json'},body:JSON.stringify({valueInputOption:'RAW',data:second.data})});
  return {ok:true,stage:'01690',ttn:second.ttn,post:second.post,status:second.status};
 };
 read.writeUkrStatus=async(input,recheck)=>{
  if(target!=='test')throw err('CRM_PRODUCTION_LOCKED_01685');
  const {sheetId,credentials}=settings(),accessToken=await token(credentials,'https://www.googleapis.com/auth/spreadsheets');
  const base='https://sheets.googleapis.com/v4/spreadsheets/'+sheetId+'/values',headers={authorization:'Bearer '+accessToken,...noStore};
  const raw=async()=> (await json(base+'/'+encodeURIComponent(RANGE)+'?valueRenderOption=FORMATTED_VALUE',{headers})).values;
  const first=planUkrStatus01692(await raw(),input),second=planUkrStatus01692(await raw(),input);
  if(JSON.stringify(first)!==JSON.stringify(second))throw err('CRM_STATUS_CONFLICT_01692',409);
  await recheck();if(second.data.length)await json(base+':batchUpdate',{method:'POST',headers:{...headers,'content-type':'application/json'},body:JSON.stringify({valueInputOption:'RAW',data:second.data})});
  return {ok:true,stage:'01692',status:second.status};
 };
 read.trackNp=async(input,recheck,{apply,clientId,batch=false})=>{
  if(target!=='test')throw err('CRM_PRODUCTION_LOCKED_01685');
  const {sheetId,credentials}=settings(),accessToken=await token(credentials,apply?'https://www.googleapis.com/auth/spreadsheets':SCOPE);
  const base='https://sheets.googleapis.com/v4/spreadsheets/'+sheetId+'/values',headers={authorization:'Bearer '+accessToken,...noStore};
  const readRaw=async()=> (await json(base+'/'+encodeURIComponent(RANGE)+'?valueRenderOption=FORMATTED_VALUE',{headers})).values;
  return (batch?trackNpBatch01692E1:trackNp01692E)({input,readRaw,recheck,apply,clientId,key:env.NP_API_KEY,writeRaw:data=>json(base+':batchUpdate',{method:'POST',headers:{...headers,'content-type':'application/json'},body:JSON.stringify({valueInputOption:'RAW',data})})});
 };
 const createOrderShared=async(input,identity,recheck,website=null)=>{
  if(target!=='test')throw err('CRM_PRODUCTION_LOCKED_01685');
  const {sheetId,credentials}=settings(),accessToken=await token(credentials,'https://www.googleapis.com/auth/spreadsheets');
  const base='https://sheets.googleapis.com/v4/spreadsheets/'+sheetId,headers={authorization:'Bearer '+accessToken,...noStore};
  const post=(suffix,body)=>json(base+suffix,{method:'POST',headers:{...headers,'content-type':'application/json'},body:JSON.stringify(body)});
  const key=website?websiteIdentity01695A2(website.row):createIdentity01692D(input,identity);
  const lookup=async()=>existingCreation01692D(await post('/developerMetadata:search',{dataFilters:[{developerMetadataLookup:{metadataId:key.id}}]}),key);
  const prior=await lookup();if(prior)return prior;
  const meta=await json(base+'?fields=sheets(properties(sheetId,title,gridProperties(columnCount)) )'.replace(/ /g,''),{headers});
  const main=meta.sheets?.find(s=>s.properties?.title==='Замовлення')?.properties,archive=meta.sheets?.find(s=>s.properties?.title==='Видалені замовлення')?.properties;
  if(!main||!archive||main.gridProperties?.columnCount<49||archive.gridProperties?.columnCount<49)throw err('CRM_ORDER_SCHEMA_INVALID_01692D',409);
  const ranges=["'Замовлення'!A2:AW","'Видалені замовлення'!A1:AW","'ПРАЙС'!A1:AZ"];
  const raw=async()=>{const query=new URLSearchParams({valueRenderOption:'UNFORMATTED_VALUE',dateTimeRenderOption:'SERIAL_NUMBER'});ranges.forEach(r=>query.append('ranges',r));const out=await json(base+'/values:batchGet?'+query,{headers});const [orders,archive,price]=out.valueRanges?.map(r=>r.values||[])||[];if(!orders||!archive||!price||String(orders[0]?.[0]).trim()!=='ID'||!String(orders[0]?.[48]??'').trim()||String(orders[0]?.[21]).trim()!=='Товар')throw err('CRM_ORDER_SCHEMA_INVALID_01692D',409);return {header:orders[0],orders:orders.slice(1),archived:archive.filter(r=>/^\d+$/.test(String(r[48]??'').trim())),priceRows:price};};
  const prepared=website?await website.prepare():null;
  const first=await raw(),second=await raw();if(JSON.stringify(first)!==JSON.stringify(second))throw err('CRM_ORDER_SOURCE_CHANGED_01692D',409);
  let plan;
  if(website){assertWebsiteColumns01695A2(second.header,second.orders,second.archived);if([...second.orders,...second.archived].some(r=>str(r[47]).trim()===website.row.order_number))throw err('CRM_WEBSITE_DUPLICATE_UNVERIFIED_01695A2',409);plan=planWebsiteCreate01695A2({...second,...prepared,row:website.row});}else plan=planCreate01692D({...second,input,manager:identity.manager});await recheck();
  try{await post(':batchUpdate',creationBatch01692D(plan,main.sheetId,key));}catch(e){const confirmed=await lookup();if(confirmed)return confirmed;throw err('CRM_ORDER_WRITE_UNCONFIRMED_01692D',502);}
  const confirmed=await lookup();if(!confirmed)throw err('CRM_ORDER_WRITE_UNCONFIRMED_01692D',502);return {...confirmed,replayed:false};
 };
 read.createOrder=(input,identity,recheck)=>createOrderShared(input,identity,recheck);
 read.createWebsiteOrder=(row,prepare,recheck)=>{if(target!=='test')throw err('CRM_PRODUCTION_LOCKED_01685');const cfg=websiteSyncSettings01695A2(env);if(!cfg.enabled||cfg.storeId!==row.store_id||!cfg.siteIds.includes(row.site_id))throw err('CRM_WEBSITE_SYNC_DISABLED_01695A2');return createOrderShared(null,null,recheck,{row,prepare});};
 read.updateOrder=async(input,identity,recheck)=>{
  if(target!=='test')throw err('CRM_PRODUCTION_LOCKED_01685');
  const {sheetId,credentials}=settings(),accessToken=await token(credentials,'https://www.googleapis.com/auth/spreadsheets');
  const base='https://sheets.googleapis.com/v4/spreadsheets/'+sheetId,headers={authorization:'Bearer '+accessToken,...noStore};
  const post=(suffix,body)=>json(base+suffix,{method:'POST',headers:{...headers,'content-type':'application/json'},body:JSON.stringify(body)});
  const key=updateIdentity01692D1(input,identity);
  const lookup=async()=>{const prior=existingCreation01692D(await post('/developerMetadata:search',{dataFilters:[{developerMetadataLookup:{metadataId:key.id}}]}),key);if(prior&&prior.orderGroup!==input.orderGroup)throw err('CRM_ORDER_REQUEST_CONFLICT_01692D',409);return prior?{...prior,stage:'01692D1'}:null;};
  const prior=await lookup();if(prior)return prior;
  const meta=await json(base+'?fields=sheets(properties(sheetId,title,gridProperties(columnCount)))',{headers});
  const main=meta.sheets?.find(s=>s.properties?.title==='Замовлення')?.properties;
  const columns=main?.gridProperties?.columnCount;if(!Number.isInteger(columns)||columns<49||columns>500)throw err('CRM_ORDER_SCHEMA_INVALID_01692D',409);
  let end='',i=columns;while(i){i--;end=String.fromCharCode(65+i%26)+end;i=Math.floor(i/26);}
  const range="'Замовлення'!A2:"+end;
  const raw=async()=>{
   const get=async(r,mode)=> (await json(base+'/values/'+encodeURIComponent(r)+'?valueRenderOption='+mode+'&dateTimeRenderOption=SERIAL_NUMBER',{headers})).values||[];
   const [formatted,raw,formulas,priceRows]=await Promise.all([get(range,'FORMATTED_VALUE'),get(range,'UNFORMATTED_VALUE'),get(range,'FORMULA'),get("'ПРАЙС'!A1:AZ",'UNFORMATTED_VALUE')]);
   if(formatted[0]?.[0]!=='ID'||formatted[0]?.[21]!=='Товар'||!str(formatted[0]?.[48]).trim())throw err('CRM_ORDER_SCHEMA_INVALID_01692D',409);
   return {formatted:formatted.slice(1),raw:raw.slice(1),formulas:formulas.slice(1),priceRows};
  };
  const first=await raw(),second=await raw();if(JSON.stringify(first)!==JSON.stringify(second))throw err('CRM_ORDER_SOURCE_CHANGED_01692D',409);
  const plan=planUpdate01692D1({...second,input,sheetId:main.sheetId});await recheck();
  plan.requests.push({createDeveloperMetadata:{developerMetadata:{metadataId:key.id,metadataKey:key.key,metadataValue:JSON.stringify({digest:key.digest,group:plan.group}),visibility:'DOCUMENT',location:{spreadsheet:true}}}});
  try{await post(':batchUpdate',{requests:plan.requests});}catch(e){const confirmed=await lookup();if(confirmed)return confirmed;throw err('CRM_ORDER_WRITE_UNCONFIRMED_01692D',502);}
  const confirmed=await lookup();if(!confirmed)throw err('CRM_ORDER_WRITE_UNCONFIRMED_01692D',502);return {...confirmed,replayed:false};
 };
 async function archiveContext(){
  if(target!=='test')throw err('CRM_PRODUCTION_LOCKED_01685');
  const {sheetId,credentials}=settings(),accessToken=await token(credentials,'https://www.googleapis.com/auth/spreadsheets');
  const base='https://sheets.googleapis.com/v4/spreadsheets/'+sheetId,headers={authorization:'Bearer '+accessToken,...noStore};
  const post=(suffix,body)=>json(base+suffix,{method:'POST',headers:{...headers,'content-type':'application/json'},body:JSON.stringify(body)});
  const read=async()=>{
   const meta=await json(base+'?fields=sheets(properties(sheetId,title,gridProperties(columnCount,rowCount)))',{headers});
   const specs=['Замовлення','Видалені замовлення'].map(title=>{const p=meta.sheets?.find(x=>x.properties?.title===title)?.properties;const columnCount=p?.gridProperties?.columnCount,rowCount=p?.gridProperties?.rowCount;
    if(!Number.isInteger(columnCount)||columnCount<49||columnCount>500||!Number.isInteger(rowCount)||rowCount<2)throw err('CRM_ARCHIVE_SCHEMA_01692D2',409);
    let end='',i=columnCount;while(i){i--;end=String.fromCharCode(65+i%26)+end;i=Math.floor(i/26);}
    return {sheetId:p.sheetId,columnCount,rowCount,range:"'"+title+"'!A1:"+end};});
   const get=async mode=>{const q=new URLSearchParams({valueRenderOption:mode,dateTimeRenderOption:'SERIAL_NUMBER'});specs.forEach(s=>q.append('ranges',s.range));const result=await json(base+'/values:batchGet?'+q,{headers});if(!Array.isArray(result.valueRanges)||result.valueRanges.length!==2)throw err('CRM_SHEETS_INVALID_RESPONSE_01684',502);return result.valueRanges.map(r=>r.values||[]);};
   const [formatted,raw,formulas]=await Promise.all([get('FORMATTED_VALUE'),get('UNFORMATTED_VALUE'),get('FORMULA')]);
   const [main,archive]=specs.map(({range,...p},i)=>({...p,formatted:formatted[i],raw:raw[i],formulas:formulas[i]}));archiveSchema01692D2(main,archive);return {main,archive};
  };return {post,read};
 }
 read.readArchive=async({finance=false}={})=>{
  if(target!=='test')throw err('CRM_PRODUCTION_LOCKED_01685');
  const {sheetId,credentials}=settings(),accessToken=await token(credentials),url='https://sheets.googleapis.com/v4/spreadsheets/'+sheetId+'/values/'+encodeURIComponent("'Видалені замовлення'")+'?valueRenderOption=FORMATTED_VALUE';
  const result=await json(url,{headers:{authorization:'Bearer '+accessToken,...noStore}}),rows=result.values||[];
  if(!Array.isArray(rows)||rows.some(r=>!Array.isArray(r)))throw err('CRM_SHEETS_INVALID_RESPONSE_01684',502);
  if(rows.every(r=>r.every(v=>v===null||v===undefined||v==='')))return [];
  if(str(rows[1]?.[0]).trim()!=='ID'||str(rows[1]?.[21]).trim()!=='Товар'||!str(rows[1]?.[48]).trim())throw err('CRM_ARCHIVE_SCHEMA_01692D2',409);
  const versions=new Map();for(const r of rows.slice(2)){const version=archiveVersion01692E2C(r[53]);if(version)versions.set(str(r[48]),version);}
  return projectOrders01684(rows.slice(2),{finance}).map(r=>({...r,...(versions.get(r.orderGroup)||{})}));
 };
 read.checkArchiveBatch=async(input)=>{const ctx=await archiveContext(),data=await ctx.read();return {stage:'01692E2',items:checkArchiveBatch01692E2({...data,input})};};
 read.checkArchive=async(input)=>{const validated=validateArchiveBatch01692E2({action:input?.action,groups:[input?.orderGroup]},{check:true});const result=await read.checkArchiveBatch(validated),p=result.items[0];if(p.error)throw err(p.error,p.error.includes('NOT_FOUND')?404:409);return {stage:'01692D2',...p};};
 // The same engine handles single and bulk moves. The existing metadata contract remains valid for single moves.
 async function moveArchive(input,identity,recheck,bulk){
  const ctx=await archiveContext(),items=bulk?input.items:[{orderGroup:input.orderGroup,revision:input.revision}],groups=items.map(i=>i.orderGroup);
  const key=bulk?{...createIdentity01692D({...input,requestId:'archive-batch:'+input.requestId},identity),key:'shifttime.crm.archive.batch.v1'}:archiveIdentity01692D2(input,identity);
  const lookup=async()=>{const v=existingCreation01692D(await ctx.post('/developerMetadata:search',{dataFilters:[{developerMetadataLookup:{metadataId:key.id}}]}),key);if(v&&v.orderGroup!==groups[0])throw err('CRM_ORDER_REQUEST_CONFLICT_01692D',409);return v?(bulk?{ok:true,stage:'01692E2',groups,replayed:true}:{...v,stage:'01692D2'}):null;};
  const prior=await lookup();if(prior)return prior;
  // Re-read inside the shared DB write lock and validate every revision before writing.
  const data=await ctx.read(),plan=planArchiveBatch01692E2({...data,input:{action:input.action,requestId:input.requestId,items},identity});await recheck();
  plan.requests.push({createDeveloperMetadata:{developerMetadata:{metadataId:key.id,metadataKey:key.key,metadataValue:JSON.stringify({digest:key.digest,group:groups[0]}),visibility:'DOCUMENT',location:{spreadsheet:true}}}});
  try{await ctx.post(':batchUpdate',{requests:plan.requests});}catch(e){let confirmed;try{confirmed=await lookup();}catch{}if(confirmed)return confirmed;if(e.statusCode===429)throw e;const uncertain=err('CRM_ORDER_WRITE_UNCONFIRMED_01692D',502);uncertain.upstreamStatus=e.upstreamStatus;uncertain.upstreamReason=e.upstreamReason;throw uncertain;}
  // A successful atomic batch response is already confirmation; no extra read needed.
  return bulk?{ok:true,stage:'01692E2',groups,replayed:false}:{ok:true,stage:'01692D2',orderGroup:groups[0],replayed:false};
 }
 read.moveArchive=(input,identity,recheck)=>moveArchive(input,identity,recheck,false);
 read.moveArchiveBatch=(input,identity,recheck)=>moveArchive(input,identity,recheck,true);
 read.readCatalog=async()=>{
  const {sheetId,credentials}=settings(),accessToken=await token(credentials);
  const url='https://sheets.googleapis.com/v4/spreadsheets/'+sheetId+'/values/'+encodeURIComponent("'ПРАЙС'!A1:AZ")+'?valueRenderOption=UNFORMATTED_VALUE';
  const result=await json(url,{headers:{authorization:'Bearer '+accessToken,...noStore}});
  return projectCatalog01692(result.values);
 };
 read.readContactOrder=async(group)=>{
  const {sheetId,credentials}=settings(),accessToken=await token(credentials);
  const url='https://sheets.googleapis.com/v4/spreadsheets/'+sheetId+'/values/'+encodeURIComponent(RANGE)+'?valueRenderOption=FORMATTED_VALUE';
  const result=await json(url,{headers:{authorization:'Bearer '+accessToken,...noStore}});
  return {...readContactOrder01691(result.values,group),canFullEdit:canUpdateGroup01692D1(groupSnapshot01691(result.values,group).matches)};
 };
 read.writeContactOrder=async(input,recheck)=>{
  if(target!=='test')throw err('CRM_PRODUCTION_LOCKED_01685');
  const {sheetId,credentials}=settings(),accessToken=await token(credentials,'https://www.googleapis.com/auth/spreadsheets');
  const base='https://sheets.googleapis.com/v4/spreadsheets/'+sheetId+'/values',headers={authorization:'Bearer '+accessToken,...noStore};
  const raw=async()=> (await json(base+'/'+encodeURIComponent(RANGE)+'?valueRenderOption=FORMATTED_VALUE',{headers})).values;
  const first=planContactWrite01691(await raw(),input),second=planContactWrite01691(await raw(),input);
  if(JSON.stringify(first)!==JSON.stringify(second))throw err('CRM_ORDER_CONFLICT_01691',409);
  await recheck();
  if(second.data.length)await json(base+':batchUpdate',{method:'POST',headers:{...headers,'content-type':'application/json'},body:JSON.stringify({valueInputOption:'RAW',data:second.data})});
  return {ok:true,stage:'01691',customer:second.customer};
 };
 return read;
}
// Preserve original AW grouping and AN/AO/AP head/tail semantics. Refuse ambiguous groups.
export function planTtnWrite01690(values,input){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!['orderGroup','expectedTtn','ttn'].includes(k)))throw err('CRM_TTN_INVALID_01690',400);
 const group=str(input.orderGroup).trim(),ttn=str(input.ttn).replace(/\s+/g,''),expected=str(input.expectedTtn).replace(/\s+/g,'');
 if(!/^\d{1,20}$/.test(group)||! /^(?:\d{12}|\d{14})$/.test(ttn)||typeof input.expectedTtn!=='string'||typeof input.ttn!=='string'||expected.length>32)throw err('CRM_TTN_INVALID_01690',400);
 if(!Array.isArray(values)||values.some(r=>!Array.isArray(r)))throw err('CRM_SHEETS_INVALID_RESPONSE_01684',502);
 const matches=values.map((r,i)=>({r,n:i+3})).filter(x=>str(x.r[48]).trim()===group);
 if(!matches.length)throw err('CRM_ORDER_NOT_FOUND_01690',404);
 const {r,n}=matches[0];
 if(!str(r[0]).trim()||matches.slice(1).some((x,i)=>str(x.r[0]).trim()||x.n!==n+i+1))throw err('CRM_ORDER_AMBIGUOUS_01690',409);
 const old=str(r[39]).replace(/\s+/g,'');if(old!==expected)throw err('CRM_ORDER_CONFLICT_01690',409);
 const ukr=ttn.length===12,post=ukr?'Укрпошта':'Нова Пошта',status=old===ttn&&str(r[41]).trim()?str(r[41]):ukr?'Створено ТТН УП':'Комплектується';
 const data=[{range:`'Замовлення'!AN${n}:AP${n}`,values:[[ttn,post,status]]},...matches.slice(1).map(x=>({range:`'Замовлення'!AN${x.n}:AP${x.n}`,values:[['','','']]}))];
 return {ttn,post,status,data};
}
export function createCrmSecureData01684({restore,policy,readOrders,readCatalog,sessionTarget,writeTtn,readContactOrder,writeContactOrder,writeUkrStatus,readDirectory,createOrder,updateOrder,readArchive,checkArchive,moveArchive,trackNp,trackNpBatch,telegramSend,telegramLedger,templateStore,deliverySettings,readNpSenderDirectory,readWebsiteOrders,updateWebsiteShipment,withIntegrationLock,withWriteLock,env=process.env}={}){
 if(typeof restore!=='function'||typeof policy!=='function'||typeof sessionTarget!=='function')throw new Error('CRM secure data dependencies required');
 const readers={test:makeSheetsReader01684({env,target:'test'}),production:makeSheetsReader01684({env,target:'production'})};
 async function authorize(session,storeId,origin){
  const target=crmTarget01685(origin+'/');
  if(!target)throw err('CRM_ENVIRONMENT_DENIED_01685');
  if(!session?.userId||!session.sessionId||!storeId)throw err('CRM_AUTH_REQUIRED_01684',401);
  if(await sessionTarget(session,storeId)!==target)throw err('CRM_SESSION_ENVIRONMENT_MISMATCH_01685');
  if(target==='production')throw err('CRM_PRODUCTION_LOCKED_01685');
  const restored=await restore(session,storeId,origin+'/'),scope=restored?.scope;
  if(scope?.storeId!==storeId||scope.userId!==session.userId||!scope.accountId)throw err('CRM_SCOPE_MISMATCH_01684');
  const grants=await policy(scope,session.userId);
  if(grants?.storeId!==storeId||grants?.userId!==session.userId||grants?.accountId!==scope.accountId||grants?.scopeRole!==scope.role||!Array.isArray(grants.permissions))throw err('CRM_SCOPE_MISMATCH_01684');
  if(!grants.permissions.includes('crm.page.enter'))throw err('CRM_ENTRY_DENIED_01684');
  return {grants,target,scope};
 }
 const writeEnabled=()=>env.CRM_TEST_TTN_WRITE_ENABLED_01690==='true';
 const canWrite=(grants,target)=>target==='test'&&grants.scopeRole==='owner'&&grants.permissions.includes('crm.page.all_orders')&&writeEnabled()&&sourceSettings01685(env,target).enabled&&!sourceDiagnostics01685(env).sameSheet;
 const canReadContact=(grants,target)=>target==='test'&&grants.scopeRole==='owner'&&grants.permissions.includes('crm.page.all_orders')&&grants.permissions.includes('crm.page.nova_poshta')&&sourceSettings01685(env,target).enabled&&!sourceDiagnostics01685(env).sameSheet;
 const canWriteContact=(grants,target)=>canReadContact(grants,target)&&env.CRM_TEST_ORDER_CONTACT_WRITE_ENABLED_01691==='true';
 const canWriteStatus=(grants,target)=>target==='test'&&grants.scopeRole==='owner'&&grants.permissions.includes('crm.page.all_orders')&&env.CRM_TEST_UKR_STATUS_WRITE_ENABLED_01692==='true'&&sourceSettings01685(env,target).enabled&&!sourceDiagnostics01685(env).sameSheet;
 const canReadCatalog=(grants,target)=>target==='test'&&grants.scopeRole==='owner'&&grants.permissions.includes('crm.page.nova_poshta')&&sourceSettings01685(env,target).enabled&&!sourceDiagnostics01685(env).sameSheet;
 const canCreateOrder=(grants,target)=>canReadCatalog(grants,target)&&grants.permissions.includes('crm.page.all_orders')&&env.CRM_TEST_ORDER_CREATE_ENABLED_01692D==='true'&&env.CRM_TEST_ORDER_CREATE_SHEET_ID_01692D===sourceSettings01685(env,target).sheetId;
 const canUpdateOrder=(grants,target)=>canReadContact(grants,target)&&canCreateOrder(grants,target)&&env.CRM_TEST_ORDER_UPDATE_ENABLED_01692D1==='true';
 const canArchiveOrder=(grants,target)=>canUpdateOrder(grants,target)&&env.CRM_TEST_ORDER_ARCHIVE_ENABLED_01692D2==='true';
 const canTrackNp=(grants,target)=>target==='test'&&grants.scopeRole==='owner'&&grants.permissions.includes('crm.page.all_orders')&&sourceSettings01685(env,target).enabled&&!sourceDiagnostics01685(env).sameSheet&&env.CRM_TEST_NP_TRACK_ENABLED_01692E==='true'&&!!str(env.NP_API_KEY).trim();
 const canWriteNp=(grants,target)=>canTrackNp(grants,target)&&canCreateOrder(grants,target)&&env.CRM_TEST_NP_STATUS_WRITE_ENABLED_01692E==='true';
 const canTelegram=(grants,target,tgEnv=env)=>canCreateOrder(grants,target)&&grants.permissions.includes('crm.page.messages')&&tgEnv.CRM_TEST_TELEGRAM_ENABLED_01692E==='true'&&telegramSettings01692E(tgEnv).configured;
 const effectiveTelegram=async storeId=>deliverySettings?await deliverySettings.effective(storeId):env;
 const telegramAllowed=async(grants,target,storeId)=>{if(!canCreateOrder(grants,target)||!grants.permissions.includes('crm.page.messages'))return false;try{return canTelegram(grants,target,await effectiveTelegram(storeId));}catch{return false;}};
 const canManageTemplates=(grants,target)=>target==='test'&&grants.permissions.includes('crm.page.settings_template')&&!!templateStore;
 const canPreviewMessage=(grants,target)=>canReadContact(grants,target)&&grants.permissions.includes('crm.page.messages');

 return async function({session,storeId,origin,operation,method,body}){
  if(operation==='website-orders'&&['GET','POST'].includes(method)){
   const check=async()=>{const {grants,target,scope}=await authorize(session,storeId,origin);if(target!=='test'||grants.scopeRole!=='owner'||!grants.permissions.includes('crm.page.all_orders')||storeId!==str(env.CRM_ALLOWED_STORE_ID_01683).trim())throw err('CRM_WEBSITE_ORDERS_DENIED_01694A3');return scope;};
   const scope=await check();
   const siteIds=[...new Set(str(env.CRM_TEST_WEBSITE_SITE_IDS_01694A3).split(',').map(x=>x.trim()).filter(Boolean))];
   if(!siteIds.length){if(method==='POST')throw err('CRM_WEBSITE_ORDERS_DENIED_01694A3');return {stage:'01694A3',enabled:false,items:[],total:0,offset:0,limit:20,readOnly:true};}
   if(siteIds.length>50||siteIds.some(x=>!/^[-\w:]{1,160}$/.test(x)))throw err('CRM_WEBSITE_SITE_CONFIG_INVALID_01694A3',503);
   if(method==='POST'){
    if(env.CRM_TEST_WEBSITE_SHIPMENT_EDIT_ENABLED_01694A4!=='true')throw err('CRM_SHIPMENT_EDIT_DISABLED_01694A4');
    const recheck=async()=>{await check();if(env.CRM_TEST_WEBSITE_SHIPMENT_EDIT_ENABLED_01694A4!=='true')throw err('CRM_SHIPMENT_EDIT_DISABLED_01694A4');};
    const order=await (updateWebsiteShipment||updateCrmPackingOrder01694A4)(scope,body,{crmSiteIds:siteIds,recheck});return {stage:'01694A4',ok:true,order};
   }
   const offset=body?.offset===undefined?0:Number(body.offset);if(!Number.isInteger(offset)||offset<0||offset>1000000)throw err('CRM_WEBSITE_PAGE_INVALID_01694A3',400);
   const exact=body?.orderGroup!==undefined||body?.orderNumber!==undefined;
   if(exact&&(typeof body.orderGroup!=='string'||!/^\d{1,20}$/.test(body.orderGroup)||typeof body.orderNumber!=='string'||!/^ST-\d{1,30}$/.test(body.orderNumber)||offset!==0))throw err('CRM_WEBSITE_ORDER_KEY_INVALID_01695A2A',400);
   const result=await (readWebsiteOrders||listProductionOrders01566)(scope,exact?{limit:2,offset:0,orderGroup:body.orderGroup,orderNumber:body.orderNumber}:{limit:20,offset},{crmSiteIds:siteIds});await check();
   if(exact){if(result.total>1||result.items.length>1)throw err('CRM_WEBSITE_ORDER_AMBIGUOUS_01695A2A',409);if(result.items.some(item=>item.orderNumber!==body.orderNumber||String(item.sheetSync?.group)!==body.orderGroup||item.sheetSync?.status!=='synced'))throw err('CRM_WEBSITE_ORDER_MISMATCH_01695A2A',409);}
   return {...result,stage:'01694A3',enabled:true,readOnly:true,canEdit:env.CRM_TEST_WEBSITE_SHIPMENT_EDIT_ENABLED_01694A4==='true'};
  }
  if(operation==='np-sender-directory'&&method==='POST'){
   const check=async()=>{const {grants,target}=await authorize(session,storeId,origin);if(target!=='test'||grants.scopeRole!=='owner'||!grants.permissions.includes('crm.page.settings')||storeId!==str(env.CRM_ALLOWED_STORE_ID_01683).trim()||!str(env.NP_API_KEY).trim())throw err('CRM_NP_SENDER_LOOKUP_DENIED_01694A');};await check();
   const result=await (readNpSenderDirectory||novaPoshtaSenderDirectory01694A)(body?.kind,body?.value,{clientId:storeId+':'+session.userId,key:env.NP_API_KEY});await check();return {stage:'01694A',items:result.items};
  }
  if(operation==='delivery-settings'&&(method==='GET'||method==='POST')){
   const check=async()=>{const {grants,target}=await authorize(session,storeId,origin);if(target!=='test'||grants.scopeRole!=='owner'||!deliverySettings)throw err('CRM_DELIVERY_SETTINGS_DENIED_01693B');};await check();
   if(method==='GET'){const result=await deliverySettings.read(storeId);await check();return result;}
   if(!withIntegrationLock)throw err('CRM_DELIVERY_LOCK_UNAVAILABLE_01693B',503);return withIntegrationLock(storeId,async()=>{await check();return deliverySettings.save(storeId,body,check);});
  }
  if(['np-status','np-status-batch'].includes(operation)&&method==='POST'){
   const initial=await authorize(session,storeId,origin);if(!canTrackNp(initial.grants,initial.target))throw err('CRM_NP_TRACK_DENIED_01692E');const batch=operation==='np-status-batch';if(batch)trackingBatchInput01692E1(body);const input=batch?body:trackingInput01692E(body),apply=canWriteNp(initial.grants,initial.target);
   const check=async()=>{const {grants,target}=await authorize(session,storeId,origin);if(!canTrackNp(grants,target)||apply&&!canWriteNp(grants,target))throw err('CRM_NP_TRACK_DENIED_01692E');};
   if(typeof withWriteLock!=='function')throw err('CRM_TTN_LOCK_UNAVAILABLE_01690',503);
   return withWriteLock(async()=>{await check();return ((batch?trackNpBatch:trackNp)||readers.test.trackNp)(input,check,{apply,clientId:storeId+':'+session.userId,batch});});
  }
  if(operation==='message-templates'&&method==='GET'){
   const check=async()=>{const {grants,target}=await authorize(session,storeId,origin);if(!canPreviewMessage(grants,target))throw err('CRM_TG_DENIED_01692E');};await check();
   const templates=templateStore?(await templateStore.read(storeId,()=>telegramTemplates01692E(env))).templates:telegramTemplates01692E(env);
   // Existing template-only request remains supported. The send dialog requests the selected AW
   // and receives fresh, authorized financial values instead of relying on a possibly stale list.
   if(body?.orderGroup===undefined){await check();return {stage:'01692E',templates};}
   const group=body.orderGroup;if(typeof group!=='string'||!/^\d{1,20}$/.test(group))throw err('CRM_ORDER_GROUP_INVALID_01691',400);
   const initial=await authorize(session,storeId,origin);if(!canPreviewMessage(initial.grants,initial.target))throw err('CRM_TG_DENIED_01692E');
   const finance=initial.grants.permissions.includes('crm.page.finance_widget');
   const rows=await (readOrders?readOrders(initial.target):readers[initial.target]({finance}));
   const matches=rows.filter(r=>str(r.orderGroup).trim()===group),heads=matches.filter(r=>str(r.id).trim());
   if(!matches.length)throw err('CRM_ORDER_NOT_FOUND_01691',404);
   if(heads.length!==1||matches[0]!==heads[0])throw err('CRM_ORDER_AMBIGUOUS_01691',409);
   const fresh=await authorize(session,storeId,origin);if(!canPreviewMessage(fresh.grants,fresh.target))throw err('CRM_TG_DENIED_01692E');
   const allowed=finance&&fresh.grants.permissions.includes('crm.page.finance_widget');
   const totals=Object.fromEntries(['forClient','totalPurchaseSum','sale'].map(k=>[k,allowed?str(heads[0][k]).trim():'']));
   let destination;
   if(deliverySettings||str(env.CRM_TEST_TELEGRAM_PARTNER_CHATS_JSON_01693).trim()){
    try{const tgEnv=await effectiveTelegram(storeId);if(!canTelegram(fresh.grants,fresh.target,tgEnv))throw err('CRM_TG_DENIED_01692E');const order=await (readContactOrder||readers.test.readContactOrder)(group);destination=telegramDestination01693(tgEnv,{storeId,userId:session.userId},order,group);}
    catch(e){destination={blocked:true,reason:/^CRM_[A-Z0-9_]+$/.test(e?.message||'')?e.message:'CRM_TG_DESTINATION_UNAVAILABLE_01693'};}
    const last=await authorize(session,storeId,origin);if(!canPreviewMessage(last.grants,last.target)||allowed&&!last.grants.permissions.includes('crm.page.finance_widget'))throw err('CRM_TG_DENIED_01692E');if(!await telegramAllowed(last.grants,last.target,storeId))destination={blocked:true,reason:'CRM_TG_DENIED_01692E'};
   }
   return {stage:'01692E',templates,messageContext:'01692E2E',orderGroup:group,financeAllowed:allowed,totals,...(destination?{destination}:{})};
  }
  if(operation==='template-settings'&&(method==='GET'||method==='POST')){
   const check=async()=>{const {grants,target}=await authorize(session,storeId,origin);if(!canManageTemplates(grants,target)||method==='POST'&&env.CRM_TEST_TEMPLATE_WRITE_ENABLED_01692E1!=='true')throw err('CRM_TEMPLATE_DENIED_01692E1');return {userId:session.userId,scopeRole:grants.scopeRole};};const actor=await check();
   const recheck=async()=>{const fresh=await check();if(fresh.scopeRole!==actor.scopeRole||fresh.userId!==actor.userId)throw err('CRM_TEMPLATE_DENIED_01692E1');};
   if(method==='GET'){const result=await templateStore.read(storeId,()=>telegramTemplates01692E(env),actor);await recheck();return {stage:'01692E1',...result};}
   const result=await templateStore.save(storeId,body,actor,()=>telegramTemplates01692E(env),recheck);return {stage:'01692E1',...result};
  }
  if(operation==='telegram-send'&&method==='POST'){
   const send=async()=>{const {grants,target}=await authorize(session,storeId,origin);const tgEnv=await effectiveTelegram(storeId);if(!canTelegram(grants,target,tgEnv))throw err('CRM_TG_DENIED_01692E');
    const check=async()=>{const fresh=await authorize(session,storeId,origin);if(!canTelegram(fresh.grants,fresh.target,tgEnv))throw err('CRM_TG_DENIED_01692E');};
    await check();const input=telegramInput01692E(body);return (telegramSend||telegramSend01692E)({input,identity:{storeId,userId:session.userId},env:tgEnv,recheck:check,verifyGroup:group=>(readContactOrder||readers.test.readContactOrder)(group),ledger:telegramLedger});};
   if(deliverySettings){if(!withIntegrationLock)throw err('CRM_DELIVERY_LOCK_UNAVAILABLE_01693B',503);return withIntegrationLock(storeId,send);}return send();
  }
  if(['archived-orders','order-archive-check','order-archive','order-archive-batch-check','order-archive-batch'].includes(operation)){
   const check=async()=>{const {grants,target}=await authorize(session,storeId,origin);if(!canArchiveOrder(grants,target))throw err('CRM_ARCHIVE_DENIED_01692D2');return grants;};
   const grants=await check();
   if(operation==='archived-orders'&&method==='GET'){const finance=grants.permissions.includes('crm.page.finance_widget'),rows=await (readArchive||readers.test.readArchive)({finance});const fresh=await check();return {stage:'01692D2',rows:finance&&fresh.permissions.includes('crm.page.finance_widget')?rows:rows.map(redactOrderFinance)};}
   if(operation==='order-archive-batch-check'&&method==='POST'){const input=validateArchiveBatch01692E2(body,{check:true});const data=await readers.test.checkArchiveBatch(input);await check();return data;}
   if(operation==='order-archive-batch'&&method==='POST'){const input=validateArchiveBatch01692E2(body);if(typeof withWriteLock!=='function')throw err('CRM_TTN_LOCK_UNAVAILABLE_01690',503);return withWriteLock(async()=>{await check();return readers.test.moveArchiveBatch(input,{storeId,userId:session.userId},check);});}
   if(operation==='order-archive-check'&&method==='GET'){const data=await (checkArchive||readers.test.checkArchive)(body);await check();return data;}
   if(operation==='order-archive'&&method==='POST'){const input=validateArchive01692D2(body);if(typeof withWriteLock!=='function')throw err('CRM_TTN_LOCK_UNAVAILABLE_01690',503);return withWriteLock(async()=>{await check();return (moveArchive||readers.test.moveArchive)(input,{storeId,userId:session.userId},check);});}
   throw err('CRM_ARCHIVE_METHOD_01692D2',405);
  }

  if(operation==='order-update'&&method==='POST'){
   const check=async()=>{const {grants,target}=await authorize(session,storeId,origin);if(!canUpdateOrder(grants,target))throw err('CRM_ORDER_UPDATE_DENIED_01692D1');};
   await check();const input=validateUpdate01692D1(body);if(typeof withWriteLock!=='function')throw err('CRM_TTN_LOCK_UNAVAILABLE_01690',503);
   return withWriteLock(async()=>{await check();return (updateOrder||readers.test.updateOrder)(input,{storeId,userId:session.userId},check);});
  }
  if(operation==='order-create'&&method==='POST'){
   const check=async()=>{const {grants,target}=await authorize(session,storeId,origin);if(!canCreateOrder(grants,target))throw err('CRM_ORDER_CREATE_DENIED_01692D');};
   await check();const input=validateCreate01692D(body),manager=str(session.name).trim().split(/\s+/).pop();if(!manager)throw err('CRM_ORDER_MANAGER_REQUIRED_01692D',409);
   if(typeof withWriteLock!=='function')throw err('CRM_TTN_LOCK_UNAVAILABLE_01690',503);
   return withWriteLock(async()=>{await check();return (createOrder||readers.test.createOrder)(input,{storeId,userId:session.userId,manager},check);});
  }

  if(operation==='ukr-status'&&method==='POST'){
   const check=async()=>{const {grants,target}=await authorize(session,storeId,origin);if(!canWriteStatus(grants,target))throw err('CRM_STATUS_DENIED_01692');};
   await check();if(typeof withWriteLock!=='function')throw err('CRM_TTN_LOCK_UNAVAILABLE_01690',503);
   return withWriteLock(async()=>{await check();return (writeUkrStatus||readers.test.writeUkrStatus)(body,check);});
  }
  if(operation==='directory'&&method==='GET'){
   const check=async()=>{const {grants,target}=await authorize(session,storeId,origin);if(!canReadCatalog(grants,target))throw err('CRM_DIRECTORY_DENIED_01692A');};
   await check();const kind=body?.kind,value=validateNovaPoshtaQuery01542(kind,body?.value);
   const result=await (readDirectory||hubDirectory01543)(kind,value,{source:'crm',clientId:storeId+':'+session.userId});await check();return result;
  }
  if(operation==='catalog'&&method==='GET'){
   const check=async()=>{const {grants,target}=await authorize(session,storeId,origin);if(!canReadCatalog(grants,target))throw err('CRM_CATALOG_DENIED_01692');};
   await check();const data=await (readCatalog||readers.test.readCatalog)();await check();return data;
  }
  if(operation==='order-contact'&&(method==='GET'||method==='POST')){
   const check=async()=>{const {grants,target}=await authorize(session,storeId,origin);if(!(method==='POST'?canWriteContact(grants,target):canReadContact(grants,target)))throw err('CRM_ORDER_CONTACT_DENIED_01691');};
   await check();
   if(method==='GET'){
    const data=await (readContactOrder||readers.test.readContactOrder)(body?.orderGroup);await check();return data;
   }
   if(typeof withWriteLock!=='function')throw err('CRM_TTN_LOCK_UNAVAILABLE_01690',503);
   return withWriteLock(async()=>{await check();return (writeContactOrder||readers.test.writeContactOrder)(body,check);});
  }
  if(operation==='ttn'&&method==='POST'){
   const check=async()=>{const {grants,target}=await authorize(session,storeId,origin);if(!canWrite(grants,target))throw err('CRM_TTN_WRITE_DENIED_01690');};
   await check();
   const write=async()=>{await check();return (writeTtn||readers.test.writeTtn)(body,check);};
   if(typeof withWriteLock!=='function')throw err('CRM_TTN_LOCK_UNAVAILABLE_01690',503);
   return withWriteLock(write);
  }
  if(method!=='GET')throw err('CRM_READ_ONLY_01684',405);
  if(!['permissions','orders'].includes(operation))throw err('CRM_DATA_ROUTE_NOT_FOUND_01684',404);
  const {grants,target}=await authorize(session,storeId,origin);
  if(operation==='permissions')return {...grants,stage:'01684',environment:target,source:sourceDiagnostics01685(env)[target],canEditTtn:canWrite(grants,target),canReadOrderContact:canReadContact(grants,target),canEditOrderContact:canWriteContact(grants,target),canReadCatalog:canReadCatalog(grants,target),canEditUkrStatus:canWriteStatus(grants,target),canCreateOrder:canCreateOrder(grants,target),canUpdateOrder:canUpdateOrder(grants,target),canArchiveOrder:canArchiveOrder(grants,target),canTrackNp:canTrackNp(grants,target),canWriteNpStatus:canWriteNp(grants,target),canPreviewMessage:canPreviewMessage(grants,target),canSendTestTelegram:await telegramAllowed(grants,target,storeId),canManageTemplates:canManageTemplates(grants,target),canWriteTemplates:canManageTemplates(grants,target)&&env.CRM_TEST_TEMPLATE_WRITE_ENABLED_01692E1==='true'};
  if(!sourceSettings01685(env,target).enabled)throw err('CRM_TEST_DATA_DISABLED_01684',503);
  if(!grants.permissions.includes('crm.page.all_orders'))throw err('CRM_ORDERS_READ_DENIED_01684');
  if(sourceDiagnostics01685(env).sameSheet)throw err('CRM_SOURCE_COLLISION_01685',503);
  const finance=grants.permissions.includes('crm.page.finance_widget');
  const rows=await (readOrders?readOrders(target):readers[target]({finance}));
  // Recheck permissions after upstream I/O, before returning private data.
  const {grants:fresh}=await authorize(session,storeId,origin);
  if(!fresh.permissions.includes('crm.page.all_orders'))throw err('CRM_ORDERS_READ_DENIED_01684');
  const allowFinance=finance&&fresh.permissions.includes('crm.page.finance_widget');
  return {stage:'01684',rows:allowFinance?rows:rows.map(redactOrderFinance),readOnly:true};
 };
}
