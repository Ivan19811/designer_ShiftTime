// TEST only. Reuse the normal Sheets reader and batch tracking write path.
const text=v=>String(v??'').trim();
const terminal=/^(отримано|відмова|повернення|повернено|скасовано|видалено|закрито)$/iu;
export const NP_INTERVAL_MIN_01693=1, NP_INTERVAL_MAX_01693=4320;
export function validNpInterval01693(value){return Number.isInteger(value)&&value>=NP_INTERVAL_MIN_01693&&value<=NP_INTERVAL_MAX_01693;}
export function autoNpSettings01693(env=process.env){
 const sheetId=text(env.CRM_TEST_SHEET_ID_01685??env.CRM_TEST_SHEET_ID_01684),prod=text(env.CRM_PROD_SHEET_ID_01685),storeId=text(env.CRM_ALLOWED_STORE_ID_01683);
 const enabled=env.CRM_TEST_NP_AUTO_ENABLED_01693==='true'&&env.CRM_TEST_DATA_ENABLED_01685==='true'&&env.CRM_TEST_ORDER_CREATE_ENABLED_01692D==='true'&&env.CRM_TEST_NP_TRACK_ENABLED_01692E==='true'&&env.CRM_TEST_NP_STATUS_WRITE_ENABLED_01692E==='true'&&/^[A-Za-z0-9_-]{20,150}$/.test(sheetId)&&sheetId!==prod&&sheetId===text(env.CRM_TEST_ORDER_CREATE_SHEET_ID_01692D)&&sheetId===text(env.CRM_TEST_NP_AUTO_SHEET_ID_01693)&&!!storeId&&!!text(env.CRM_TEST_GOOGLE_SERVICE_ACCOUNT_JSON_01685??env.CRM_TEST_GOOGLE_SERVICE_ACCOUNT_JSON_01684)&&!!text(env.NP_API_KEY);
 const interval=Number(env.CRM_TEST_NP_AUTO_INTERVAL_MIN_01693||30);
 return {enabled,storeId,sheetId,intervalMs:(validNpInterval01693(interval)?interval:30)*60000};
}
export function activeNpOrders01693(rows){
 if(!Array.isArray(rows))throw Error('CRM_NP_AUTO_INVALID_ROWS_01693');
 const groups=new Map();for(const r of rows){const group=text(r.orderGroup);if(!/^\d{1,20}$/.test(group))continue;const list=groups.get(group)||[];list.push(r);groups.set(group,list);}
 const out=[];for(const [orderGroup,list] of groups){const heads=list.filter(r=>text(r.id));if(heads.length!==1||heads[0]!==list[0])continue;const r=heads[0],expectedTtn=text(r.ttn).replace(/\s+/g,''),expectedStatus=text(r.status);if(!/^\d{14}$/.test(expectedTtn)||!/^нова\s+пошта$/iu.test(text(r.post))||terminal.test(expectedStatus)||expectedStatus.length>200)continue;out.push({orderGroup,expectedTtn,expectedStatus});}
 return out.sort((a,b)=>a.orderGroup.localeCompare(b.orderGroup));
}
export function createAutoNpCycle01693({env=process.env,readOrders,trackBatch,tryLock,report=()=>{},getSettings=()=>autoNpSettings01693(env),getCursor=null,saveCursor=async()=>{},onChanged=async()=>{},onProgress=async()=>{},detailed=false}){
 let running=false,cursor='';
 return async function run(){
  const initial=await getSettings();if(!initial.enabled||running)return {skipped:true};running=true;
  const check=async()=>{const fresh=await getSettings();if(!fresh.enabled||fresh.sheetId!==initial.sheetId||fresh.storeId!==initial.storeId)throw Error('CRM_NP_AUTO_DISABLED_01693');};
  let checked=0,changed=0,eligible=0,busy=false;
  try{await check();if(getCursor)cursor=await getCursor();const items=activeNpOrders01693(await readOrders({finance:false}));let start=items.findIndex(x=>x.orderGroup.localeCompare(cursor)>0);if(start<0)start=0;const selected=items.slice(start,start+100);eligible=items.length;
   for(let i=0;i<selected.length;i+=20){const batch=selected.slice(i,i+20);await check();const result=await tryLock(async()=>{await check();return trackBatch({items:batch},check,{apply:true,clientId:initial.storeId+':auto-np',batch:true});});if(result==null){busy=true;break;}checked+=result.results.length;changed+=result.results.filter(r=>r.written).length;cursor=batch.at(-1).orderGroup;await saveCursor(cursor);await onProgress({checked,changed,eligible:items.length});}
   if(!items.length||start+checked>=items.length){cursor='';await saveCursor(cursor);}const result={checked,changed,eligible:items.length,...(detailed?{busy}:{})};report({status:busy?'retry':'completed',...result});return result;
  }catch(e){const code=String(e?.message||'');const reason=/^CRM_[A-Z0-9_]+$/.test(code)?code:'CRM_NP_AUTO_FAILED_01693';report({status:'failed',reason,upstreamStatus:Number(e?.upstreamStatus)||0});return {failed:true,reason,...(detailed?{checked,changed,eligible}:{})};}finally{running=false;if(changed)await onChanged();}
 };
}
export function startAutoNp01693({env=process.env,run,report=()=>{}}){
 const settings=autoNpSettings01693(env);if(!settings.enabled)return null;
 // No work on process boot; wait a full interval. Never overlap cycles.
 let stopped=false,timer;const tick=async()=>{try{await run();}catch{report({status:'failed',reason:'CRM_NP_AUTO_FAILED_01693'});}finally{if(!stopped){timer=setTimeout(tick,settings.intervalMs);timer.unref?.();}}};
 timer=setTimeout(tick,settings.intervalMs);timer.unref?.();report({status:'enabled',intervalMinutes:settings.intervalMs/60000});return ()=>{stopped=true;clearTimeout(timer);};
}

// Persistent due time; one scheduler lock per enterprise/source. No Sheets calls until due.
export function npDue01693B(state,intervalMs,now=Date.now()){
 if(!state?.last_attempt)return true;
 const at=new Date(state.last_attempt).getTime();if(!Number.isFinite(at))return false;
 const delay=state.result?.status==='completed'?intervalMs:Math.min(intervalMs,5*60000);
 return now-at>=delay;
}
export function createPersistentNp01693B({getSettings,withScheduleLock,run,db,report=()=>{},onComplete=async()=>{},now=Date.now}){
 return async()=>{const settings=await getSettings();if(!settings.enabled)return {skipped:true};const ids=[settings.storeId,settings.sheetId];return withScheduleLock(settings.storeId,async()=>{
  const fresh=await getSettings();if(!fresh.enabled||fresh.sheetId!==settings.sheetId)return {skipped:true};
  const state=(await db.query('SELECT last_attempt,last_success,result FROM platform_crm_np_schedule_01693b WHERE store_id=$1 AND sheet_id=$2',ids)).rows[0];if(!npDue01693B(state,fresh.intervalMs,now()))return {skipped:true};
  await db.query(`INSERT INTO platform_crm_np_schedule_01693b(store_id,sheet_id,last_attempt,result) VALUES($1,$2,now(),'{"status":"running"}'::jsonb) ON CONFLICT(store_id,sheet_id) DO UPDATE SET last_attempt=now(),result='{"status":"running"}'::jsonb`,ids);
  let result;try{result=await run();}catch{result={failed:true,reason:'CRM_NP_AUTO_FAILED_01693'};}
  const checked=Number(result?.checked)||0,eligible=Number(result?.eligible)||0,changed=Number(result?.changed)||0;
  // If a batch was busy, retry rather than marking the schedule successful. 100 is the cycle cap.
  const completed=!result?.failed&&!result?.skipped&&result!=null&&!result.busy&&Number.isInteger(result.checked);const payload={status:completed?'completed':'retry',checked,changed,eligible,...(result?.reason?{reason:result.reason}:{})};
  await db.query(`UPDATE platform_crm_np_schedule_01693b SET result=$3::jsonb,last_success=CASE WHEN $4 THEN now() ELSE last_success END WHERE store_id=$1 AND sheet_id=$2`,[...ids,JSON.stringify(payload),completed]);report(payload);await onComplete(payload);return payload;
 });};
}
export function startPersistentNp01693B({tick,report=()=>{},pollMs=60000}){let stopped=false,timer;const loop=async()=>{try{await tick();}catch{report({status:'failed',reason:'CRM_NP_SCHEDULE_FAILED_01693B'});}finally{if(!stopped){timer=setTimeout(loop,pollMs);timer.unref?.();}}};timer=setTimeout(loop,1000);timer.unref?.();return ()=>{stopped=true;clearTimeout(timer);};}
