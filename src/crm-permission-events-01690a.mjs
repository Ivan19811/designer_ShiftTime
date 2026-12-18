// One PostgreSQL LISTEN connection per process. Notifications are invalidations,
// never grants or customer data. Existing HTTP endpoints remain authoritative.
export const CRM_PERMISSION_CHANNEL_01690A='st_crm_permissions_01690a';
export function createCrmPermissionEvents01690A({connect,heartbeatMs=20000,maxStreams=200}={}){
 const streams=new Set();let listener=null,connecting=null;
 const same=(s,p)=>s.userId===p.userId&&s.storeId===p.storeId;
 const send=(s,event)=>{if(s.res.destroyed||s.res.writableEnded)return s.close();try{if(!s.res.write(event))s.close();}catch{s.close();}};
 function invalidate(payload){let p;try{p=JSON.parse(payload);}catch{return;}if(!p?.storeId)return;if(['delivery.changed','orders.changed','tracking.changed'].includes(p.event)){for(const s of streams)if(s.storeId===p.storeId)send(s,'event: '+p.event+'\ndata: {}\n\n');return;}if(!p.userId)return;for(const s of streams)if(same(s,p))send(s,'event: permissions.changed\ndata: {}\n\n');}
 async function ensureListener(){if(listener)return;if(connecting)return connecting;connecting=(async()=>{
  const c=await connect();let failed=false;
  const fail=()=>{if(failed)return;failed=true;if(listener===c)listener=null;for(const s of [...streams])s.close();try{c.release(true);}catch{}};
  c.on('error',fail);c.on('end',fail);c.on('notification',n=>{if(n.channel===CRM_PERMISSION_CHANNEL_01690A)invalidate(n.payload);});
  try{await c.query('LISTEN '+CRM_PERMISSION_CHANNEL_01690A);if(failed)throw new Error('CRM_EVENT_STREAM_UNAVAILABLE_01690A');listener=c;}catch(e){fail();throw e;}
 })().finally(()=>{connecting=null;});return connecting;}
 async function open(res,{session,storeId,authorize}){
  if(streams.size>=maxStreams)throw Object.assign(new Error('CRM_EVENT_STREAM_LIMIT_01690A'),{statusCode:503});
  // Authorize before allocating the shared database listener. The browser
  // re-reads policy after ready, closing the handshake race.
  let timer=null,expiry=null,closed=false,ready=false;
  const s={res,userId:session.userId,storeId,close(){if(closed)return;closed=true;clearInterval(timer);clearTimeout(expiry);streams.delete(s);res.off('close',s.close);if(ready&&!res.writableEnded)res.end();}};
  res.once('close',s.close);
  try{await authorize();if(closed||res.destroyed)return;await ensureListener();if(closed||res.destroyed)return;if(!listener)throw Object.assign(new Error('CRM_EVENT_STREAM_UNAVAILABLE_01690A'),{statusCode:503});if(streams.size>=maxStreams)throw Object.assign(new Error('CRM_EVENT_STREAM_LIMIT_01690A'),{statusCode:503});
   res.writeHead(200,{'content-type':'text/event-stream; charset=utf-8','cache-control':'private, no-cache, no-store, no-transform','x-accel-buffering':'no'});ready=true;streams.add(s);send(s,'event: ready\ndata: {}\n\n');
   if(closed)return;timer=setInterval(()=>send(s,': heartbeat\n\n'),heartbeatMs);timer.unref?.();
   if(session.expiresAt){const ms=new Date(session.expiresAt).getTime()-Date.now();if(Number.isFinite(ms)&&ms<2147483647){expiry=setTimeout(s.close,Math.max(0,ms));expiry.unref?.();}}
  }catch(e){s.close();throw e;}
 }
 return {open};
}
