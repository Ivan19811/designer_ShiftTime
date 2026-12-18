import {getCrmAuthToken01581,getCrmAuthScope01581} from '../widgets/admin/auth.js';
import {ssoApiBase01581} from './sso-browser-01581.js';
import {logCrm01587,crmLogErrorCode01587} from './crm-all-log-01587.js';
// Authenticated fetch stream: bearer never appears in URL. No periodic policy fetch.
export function startCrmPermissionEvents01690A(onEvent){
 const token=getCrmAuthToken01581(),storeId=getCrmAuthScope01581()?.storeId;if(!token||!storeId)return ()=>{};
 const controller=new AbortController();let timer,attempt=0;
 const valid=()=>!controller.signal.aborted&&token===getCrmAuthToken01581()&&storeId===getCrmAuthScope01581()?.storeId;
 async function connect(){if(!valid())return;let reader,watchdog;const connection=new AbortController();const arm=()=>{clearTimeout(watchdog);watchdog=setTimeout(()=>connection.abort(),65000);};arm();
  try{const res=await fetch(ssoApiBase01581()+'/crm-data/events',{headers:{authorization:'Bearer '+token,'x-st-store-id':storeId,accept:'text/event-stream'},cache:'no-store',signal:AbortSignal.any([controller.signal,connection.signal])});
   if(res.status===401||res.status===403){if(valid())onEvent('denied');return;}
   if(!res.ok||!res.body||!res.headers.get('content-type')?.includes('text/event-stream'))throw new Error('HTTP_'+res.status);
   reader=res.body.getReader();const decoder=new TextDecoder();let pending='';
   while(valid()){const {done,value}=await reader.read();if(done)break;arm();pending+=decoder.decode(value,{stream:true});if(pending.length>65536)throw new Error('CRM_EVENT_STREAM_INVALID_01690A');let i;
    while((i=pending.indexOf('\n\n'))>=0){const frame=pending.slice(0,i);pending=pending.slice(i+2);const event=frame.split('\n').find(x=>x.startsWith('event: '))?.slice(7);if(valid()&&(['ready','permissions.changed','delivery.changed','orders.changed','tracking.changed'].includes(event))){attempt=0;logCrm01587('crm.permissions.event',{status:event});onEvent(event);}}
   }
  }catch(e){if(valid())logCrm01587('crm.events.disconnect',{reason:crmLogErrorCode01587(e)});}
  finally{clearTimeout(watchdog);connection.abort();try{await reader?.cancel();}catch{}}
  if(valid()){attempt++;timer=setTimeout(connect,Math.min(60000,1000*2**Math.min(attempt,6)));}
 }
 void connect();return ()=>{controller.abort();clearTimeout(timer);};
}
