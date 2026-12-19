// Private personal documents: identity is resolved by the server, not supplied in request JSON.
export const MAX_DESIGN_BYTES=8*1024*1024;
const slots=['black','steel','case','custom'];
const fail=(statusCode,code)=>{throw Object.assign(new Error(code),{statusCode,code});};
const slotFor=d=>d.template||'custom';
const validId=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/i.test(id);
export function validateDesignD3(d){
 if(!d||d.version!==1||!['','black','steel','case'].includes(d.template)||!['square','portrait','landscape'].includes(d.format)||!Array.isArray(d.layers)||d.layers.length>40)fail(400,'SKETCH_INVALID_01696D3');
 const ids=new Set();
 for(const l of d.layers){
  if(!l||typeof l.id!=='string'||!l.id||l.id.length>100||ids.has(l.id)||!['text','shape','image'].includes(l.kind))fail(400,'SKETCH_LAYER_INVALID_01696D3');
  ids.add(l.id);
  if(l.kind==='text'&&(typeof l.text!=='string'||l.text.length>500))fail(400,'SKETCH_TEXT_INVALID_01696D3');
  if(l.kind==='image'){
   const s=l.src;
   if(typeof s!=='string'||s.length>4000000||!( /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s)||/^\/assets\/(?!.*\.\.)[^\s\\]+$/.test(s)||(/^https?:\/\//i.test(s)&&(()=>{try{const u=new URL(s);return !u.username&&!u.password;}catch{return false;}})())))fail(400,'SKETCH_IMAGE_INVALID_01696D3');
  }
 }
 const json=JSON.stringify(d),bytes=Buffer.byteLength(json);
 if(bytes>MAX_DESIGN_BYTES)fail(413,'SKETCH_SIZE_01696D3');
 return {json,bytes,slot:slotFor(d)};
}
export async function graphicSketchRequestD3(db,{userId,scopeKey,method,parts,input}){
 if(!userId||!scopeKey)fail(401,'SKETCH_LOGIN_01696D3');
 const params=[userId,scopeKey], [action,id]=parts;
 if(method==='GET'&&action==='identity'&&parts.length===1)return {userId};
 if(action==='drafts'&&parts.length===2&&slots.includes(id)){
  if(method==='GET'){
   const q=await db.query('SELECT design,revision,updated_at AS "updatedAt" FROM graphic_design_drafts_01696d3 WHERE user_id=$1 AND scope_key=$2 AND template=$3',[...params,id]);
   return {draft:q.rows[0]||null};
  }
  if(method==='PUT'){
   const {json,slot}=validateDesignD3(input?.design),expected=input?.revision;
   if(slot!==id||!Number.isInteger(expected)||expected<0||expected>=2147483647)fail(400,'SKETCH_REVISION_INVALID_01696D3');
   const values=[...params,id,json,expected];
   const q=expected===0?await db.query(`INSERT INTO graphic_design_drafts_01696d3(user_id,scope_key,template,design)
     SELECT $1,$2,$3,$4::jsonb WHERE $5::integer=0 ON CONFLICT DO NOTHING RETURNING revision`,values):await db.query(`UPDATE graphic_design_drafts_01696d3 SET design=$4::jsonb,revision=revision+1,updated_at=now()
     WHERE user_id=$1 AND scope_key=$2 AND template=$3 AND revision=$5 RETURNING revision`,values);
   if(!q.rows.length)fail(409,'SKETCH_CONFLICT_01696D3');
   return {revision:q.rows[0].revision};
  }
 }
 if(action==='items'&&parts.length===1&&method==='GET'){
  const q=await db.query('SELECT id,name,template,created_at AS "createdAt" FROM graphic_design_sketches_01696d3 WHERE user_id=$1 AND scope_key=$2 ORDER BY created_at DESC LIMIT 100',params);
  return {items:q.rows};
 }
 if(action==='items'&&parts.length===2&&validId(id)){
  if(method==='GET'){
   const q=await db.query('SELECT id,name,design,template,created_at AS "createdAt" FROM graphic_design_sketches_01696d3 WHERE user_id=$1 AND scope_key=$2 AND id=$3',[...params,id]);
   if(!q.rows.length)fail(404,'SKETCH_NOT_FOUND_01696D3');return {item:q.rows[0]};
  }
  if(method==='PUT'){
   const {json,bytes,slot}=validateDesignD3(input?.design),name=typeof input?.name==='string'?input.name.trim():'';
   if(!name||name.length>160)fail(400,'SKETCH_NAME_INVALID_01696D3');
   // Serialize quota checks per authenticated user and scope. Idempotent immutable sketch ID.
   await db.query('BEGIN');
   try{
    await db.query('SELECT pg_advisory_xact_lock(hashtext($1),hashtext($2))',params);
    const existing=await db.query('SELECT id FROM graphic_design_sketches_01696d3 WHERE user_id=$1 AND scope_key=$2 AND id=$3',[...params,id]);
    if(!existing.rows.length){
     const q=await db.query('SELECT count(*) AS count,coalesce(sum(size_bytes),0) AS bytes FROM graphic_design_sketches_01696d3 WHERE user_id=$1 AND scope_key=$2',params);
     if(Number(q.rows[0].count)>=100||Number(q.rows[0].bytes)+bytes>64*1024*1024)fail(413,'SKETCH_QUOTA_01696D3');
     await db.query('INSERT INTO graphic_design_sketches_01696d3(user_id,scope_key,id,name,template,design,size_bytes) VALUES($1,$2,$3,$4,$5,$6::jsonb,$7)',[...params,id,name,slot,json,bytes]);
    }
    await db.query('COMMIT');return {id,ok:true};
   }catch(e){await db.query('ROLLBACK').catch(()=>{});throw e;}
  }
  if(method==='DELETE'){
   const q=await db.query('DELETE FROM graphic_design_sketches_01696d3 WHERE user_id=$1 AND scope_key=$2 AND id=$3 RETURNING id',[...params,id]);
   if(!q.rows.length)fail(404,'SKETCH_NOT_FOUND_01696D3');
   return {id,ok:true};
  }
 }
 fail(404,'SKETCH_ROUTE_01696D3');
}
