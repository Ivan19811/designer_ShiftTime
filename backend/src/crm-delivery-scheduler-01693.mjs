// TEST only. Reuse the normal Sheets reader and batch tracking write path.
const text=v=>String(v??'').trim();
const terminal=/^(отримано|відмова|повернення|повернено|скасовано|видалено|закрито)$/iu;
export function autoNpSettings01693(env=process.env){
 const sheetId=text(env.CRM_TEST_SHEET_ID_01685??env.CRM_TEST_SHEET_ID_01684),prod=text(env.CRM_PROD_SHEET_ID_01685),storeId=text(env.CRM_ALLOWED_STORE_ID_01683);
 const enabled=env.CRM_TEST_NP_AUTO_ENABLED_01693==='true'&&env.CRM_TEST_DATA_ENABLED_01685==='true'&&env.CRM_TEST_ORDER_CREATE_ENABLED_01692D==='true'&&env.CRM_TEST_NP_TRACK_ENABLED_01692E==='true'&&env.CRM_TEST_NP_STATUS_WRITE_ENABLED_01692E==='true'&&/^[A-Za-z0-9_-]{20,150}$/.test(sheetId)&&sheetId!==prod&&sheetId===text(env.CRM_TEST_ORDER_CREATE_SHEET_ID_01692D)&&sheetId===text(env.CRM_TEST_NP_AUTO_SHEET_ID_01693)&&!!storeId&&!!text(env.CRM_TEST_GOOGLE_SERVICE_ACCOUNT_JSON_01685??env.CRM_TEST_GOOGLE_SERVICE_ACCOUNT_JSON_01684)&&!!text(env.NP_API_KEY);
 const interval=Number(env.CRM_TEST_NP_AUTO_INTERVAL_MIN_01693||30);
 return {enabled,storeId,sheetId,intervalMs:(Number.isInteger(interval)&&interval>=15&&interval<=1440?interval:30)*60000};
}
export function activeNpOrders01693(rows){
 if(!Array.isArray(rows))throw Error('CRM_NP_AUTO_INVALID_ROWS_01693');
 const groups=new Map();for(const r of rows){const group=text(r.orderGroup);if(!/^\d{1,20}$/.test(group))continue;const list=groups.get(group)||[];list.push(r);groups.set(group,list);}
 const out=[];for(const [orderGroup,list] of groups){const heads=list.filter(r=>text(r.id));if(heads.length!==1||heads[0]!==list[0])continue;const r=heads[0],expectedTtn=text(r.ttn).replace(/\s+/g,''),expectedStatus=text(r.status);if(!/^\d{14}$/.test(expectedTtn)||!/^нова\s+пошта$/iu.test(text(r.post))||terminal.test(expectedStatus)||expectedStatus.length>200)continue;out.push({orderGroup,expectedTtn,expectedStatus});}
 return out.sort((a,b)=>a.orderGroup.localeCompare(b.orderGroup));
}
export function createAutoNpCycle01693({env=process.env,readOrders,trackBatch,tryLock,report=()=>{}}){
 let running=false,cursor='';
 return async function run(){
  const initial=autoNpSettings01693(env);if(!initial.enabled||running)return {skipped:true};running=true;
  const check=async()=>{const fresh=autoNpSettings01693(env);if(!fresh.enabled||fresh.sheetId!==initial.sheetId||fresh.storeId!==initial.storeId)throw Error('CRM_NP_AUTO_DISABLED_01693');};
  try{await check();const items=activeNpOrders01693(await readOrders({finance:false}));let start=items.findIndex(x=>x.orderGroup.localeCompare(cursor)>0);if(start<0)start=0;const selected=items.slice(start,start+100);let checked=0,changed=0;
   for(let i=0;i<selected.length;i+=20){const batch=selected.slice(i,i+20);await check();const result=await tryLock(async()=>{await check();return trackBatch({items:batch},check,{apply:true,clientId:initial.storeId+':auto-np',batch:true});});if(result==null)break;checked+=result.results.length;changed+=result.results.filter(r=>r.written).length;cursor=batch.at(-1).orderGroup;}
   if(!items.length||start+checked>=items.length)cursor='';const result={checked,changed,eligible:items.length};report({status:'completed',...result});return result;
  }catch(e){const code=String(e?.message||'');const reason=/^CRM_[A-Z0-9_]+$/.test(code)?code:'CRM_NP_AUTO_FAILED_01693';report({status:'failed',reason,upstreamStatus:Number(e?.upstreamStatus)||0});return {failed:true,reason};}finally{running=false;}
 };
}
export function startAutoNp01693({env=process.env,run,report=()=>{}}){
 const settings=autoNpSettings01693(env);if(!settings.enabled)return null;
 // No work on process boot; wait a full interval. Never overlap cycles.
 let stopped=false,timer;const tick=async()=>{try{await run();}catch{report({status:'failed',reason:'CRM_NP_AUTO_FAILED_01693'});}finally{if(!stopped){timer=setTimeout(tick,settings.intervalMs);timer.unref?.();}}};
 timer=setTimeout(tick,settings.intervalMs);timer.unref?.();report({status:'enabled',intervalMinutes:settings.intervalMs/60000});return ()=>{stopped=true;clearTimeout(timer);};
}
