// 01542 · Server-only Nova Poshta directory adapter. NEVER ship NP_API_KEY to a browser.
// An adapted, security-hardened version of the CRM city/warehouse picker contract.
const API_URL='https://api.novaposhta.ua/v2.0/json/';
const cache=new Map();
const TTL_MS=5*60*1000;
const clean=v=>String(v??'').trim();
const fail=(code,statusCode=400)=>Object.assign(new Error(code),{statusCode});
export function novaPoshtaDirectoryConfigured01542(){return !!clean(process.env.NP_API_KEY);}
export function validateNovaPoshtaQuery01542(kind,value){
  const x=clean(value);
  if(kind==='cities'){
    if(x.length<3||x.length>100||/[<>\u0000-\u001f]/u.test(x))throw fail('NP_CITY_QUERY_INVALID_01542');
  }else if(kind==='warehouses'){
    if(!/^[0-9a-fA-F-]{36}$/u.test(x))throw fail('NP_CITY_REF_INVALID_01542');
  }else throw fail('NP_DIRECTORY_METHOD_INVALID_01542');
  return x;
}
function normalizeCity(x){return {ref:clean(x?.Ref),name:clean(x?.Description),region:clean(x?.AreaDescription),district:clean(x?.SettlementTypeDescription)};}
function normalizeWarehouse(x){return {ref:clean(x?.Ref),name:clean(x?.Description),number:clean(x?.Number),address:clean(x?.ShortAddress),typeRef:clean(x?.TypeOfWarehouse),isPostomat:/поштомат|parcel locker|postomat/iu.test(clean(x?.Description))};}
async function request(modelName,calledMethod,methodProperties,{fetchImpl=globalThis.fetch,key=process.env.NP_API_KEY}={}){
  if(!clean(key))throw fail('NP_API_NOT_CONFIGURED_01542',503);
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),11000);
  try{
    const response=await fetchImpl(API_URL,{method:'POST',headers:{'content-type':'application/json','accept':'application/json'},body:JSON.stringify({apiKey:clean(key),modelName,calledMethod,methodProperties}),signal:controller.signal});
    if(!response.ok)throw fail('NP_DIRECTORY_UPSTREAM_UNAVAILABLE_01542',502);
    const result=await response.json();
    if(result?.success!==true||!Array.isArray(result?.data))throw fail('NP_DIRECTORY_PROVIDER_ERROR_01542',502);
    return result.data;
  }catch(error){
    if(error?.statusCode)throw error;
    throw fail('NP_DIRECTORY_UPSTREAM_UNAVAILABLE_01542',502);
  }finally{clearTimeout(timer);}
}
export async function novaPoshtaDirectory01542(kind,query,{fetchImpl=globalThis.fetch,key=process.env.NP_API_KEY,now=Date.now()}={}){
  const value=validateNovaPoshtaQuery01542(kind,query);
  if(!clean(key))throw fail('NP_API_NOT_CONFIGURED_01542',503);
  const ck=kind+':'+value.toLowerCase();
  const existing=cache.get(ck);
  if(existing&&existing.expires>now)return {items:existing.items,source:'cache'};
  let items;
  if(kind==='cities'){
    const data=await request('Address','getCities',{FindByString:value,Page:'1',Limit:'100'},{fetchImpl,key});
    items=data.map(normalizeCity).filter(x=>x.ref&&x.name).slice(0,100);
  }else{
    const data=await request('AddressGeneral','getWarehouses',{CityRef:value,Page:'1',Limit:'5000'},{fetchImpl,key});
    items=data.map(normalizeWarehouse).filter(x=>x.ref&&x.name).slice(0,5000);
  }
  if(cache.size>200)cache.clear();
  cache.set(ck,{items,expires:now+TTL_MS});
  return {items,source:'nova-poshta'};
}
// A minimal, process-local public request throttle. Reverse proxy can add stricter edge limits.
const hits=new Map();
export function assertNovaPoshtaRateLimit01542(clientId,now=Date.now()){
  const id=clean(clientId).slice(0,150)||'unknown';const minute=Math.floor(now/60000);const key=id+':'+minute;
  const next=(hits.get(key)||0)+1;
  if(hits.size>10000){for(const k of hits.keys())if(!k.endsWith(':'+minute))hits.delete(k);}
  hits.set(key,next);if(next>60)throw fail('NP_DIRECTORY_RATE_LIMIT_01542',429);
}

// Reuse the existing carrier transport; no browser key or GAS fallback.
export async function novaPoshtaTracking01692E(ttn,phone='',options={}){
 if(!/^\d{14}$/.test(ttn)||phone&&!/^380\d{9}$/.test(phone))throw fail('CRM_NP_TRACK_INVALID_01692E');
 const data=await request('TrackingDocument','getStatusDocuments',{Documents:[{DocumentNumber:ttn,Phone:phone}]},options);
 if(data.length!==1)throw fail('CRM_NP_TRACK_RESPONSE_INVALID_01692E',502);return data[0];
}

// Bounded batch, same read-only carrier transport and method as single tracking.
export async function novaPoshtaTrackingBatch01692E1(documents,options={}){
 if(!Array.isArray(documents)||!documents.length||documents.length>20||documents.some(d=>!/^\d{14}$/.test(d.ttn)||d.phone&&!/^380\d{9}$/.test(d.phone)))throw fail('CRM_NP_BATCH_INVALID_01692E1');
 return request('TrackingDocument','getStatusDocuments',{Documents:documents.map(d=>({DocumentNumber:d.ttn,Phone:d.phone}))},options);
}

// 01694A: read-only owner sender directory, using the same carrier transport.
const senderRef01694A=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
function senderItem01694A(x){const ref=clean(x?.Ref).toLowerCase(),name=clean(x?.Description)||[x?.LastName,x?.FirstName,x?.MiddleName].map(clean).filter(Boolean).join(' ');return senderRef01694A.test(ref)&&name?{ref,name:name.slice(0,240)}:null;}
export async function novaPoshtaSenderDirectory01694A(kind,value,{clientId,fetchImpl=globalThis.fetch,key=process.env.NP_API_KEY}={}){
 assertNovaPoshtaRateLimit01542('crm-sender:'+clean(clientId));
 const opts={fetchImpl,key};
 if(kind==='cities'||kind==='warehouses')return novaPoshtaDirectory01542(kind,value,opts);
 if(kind!=='senders'&&kind!=='contacts')throw fail('CRM_NP_SENDER_LOOKUP_INVALID_01694A');
 if(kind==='contacts'&&!senderRef01694A.test(clean(value)))throw fail('CRM_NP_SENDER_LOOKUP_INVALID_01694A');
 const senders=(await request('Counterparty','getCounterparties',{CounterpartyProperty:'Sender',Page:'1',Limit:'100'},opts)).map(senderItem01694A).filter(Boolean).slice(0,100);
 if(kind==='senders')return {items:senders};
 const ref=clean(value).toLowerCase();if(!senders.some(x=>x.ref===ref))throw fail('CRM_NP_SENDER_NOT_FOUND_01694A',404);
 const items=(await request('Counterparty','getCounterpartyContactPersons',{Ref:ref,Page:'1'},opts)).map(x=>{const item=senderItem01694A(x);if(!item)return null;let phone=clean(x.Phones||x.Phone).replace(/[^\d]/g,'');if(/^0\d{9}$/.test(phone))phone='38'+phone;return {...item,phone:/^380\d{9}$/.test(phone)?phone:''};}).filter(Boolean).slice(0,100);
 return {items};
}

// Resolve immutable recipient refs for the Sheets projection. Never guess an address.
export async function websiteDestination01695A2(cityRef,warehouseRef,options={}){
 const cities=await request('Address','getCities',{Ref:validateNovaPoshtaQuery01542('warehouses',cityRef),Page:'1',Limit:'100'},options);
 let city=cities.map(normalizeCity).find(c=>c.ref===cityRef);
 if(!city){const raw=await request('AddressGeneral','getWarehouses',{CityRef:cityRef,Page:'1',Limit:'5000'},options);const name=clean(raw.find(w=>clean(w.Ref)===warehouseRef)?.CityDescription);if(name.length>=3)city=(await novaPoshtaDirectory01542('cities',name,options)).items.find(c=>c.ref===cityRef);}
 const warehouses=await novaPoshtaDirectory01542('warehouses',cityRef,options);
 const w=warehouses.items.find(x=>x.ref===warehouseRef);
 if(!city?.name||!city.region||!w?.number)throw fail('CRM_WEBSITE_DESTINATION_UNAVAILABLE_01695A2',409);
 const lower=w.name.toLowerCase();let number='№'+w.number;if(lower.includes('мобільне'))number='Мобільне відділення '+number;else if(lower.includes('склад'))number='СКЛАД '+number;else if(lower.includes('пункт'))number='ПУНКТ '+number;
 return {city:city.name,region:city.region,district:'',street:w.name.split(':').slice(1).join(':').trim()||w.address,warehouseNumber:number,warehouseType:lower.includes('поштомат')?'ПОШТОМАТ':lower.includes('до 10 кг')?'до 10 кг':lower.includes('до 30 кг')?'до 30 кг':'невідомий тип'};
}
