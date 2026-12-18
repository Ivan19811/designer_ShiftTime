// Shared TEST templates, isolated by enterprise; compare-and-swap prevents lost edits.
const fail=(code,statusCode=400)=>Object.assign(Error(code),{statusCode});
export function validateTemplates01692E1(templates){
 if(!Array.isArray(templates)||templates.length>50)throw fail('CRM_TEMPLATE_INVALID_01692E1');
 const ids=new Set();return templates.map(t=>{
  if(!t||typeof t.id!=='string'||!t.id||t.id.length>100||ids.has(t.id)||typeof t.name!=='string'||!t.name.trim()||t.name.length>150||typeof t.content!=='string'||t.content.length>8000)throw fail('CRM_TEMPLATE_INVALID_01692E1');
  ids.add(t.id);const actions=t.actions??[];
  if(!Array.isArray(actions)||actions.length>20||actions.some(a=>!a||a.type!=='telegram'||typeof a.label!=='string'||a.label.length>150))throw fail('CRM_TEMPLATE_ACTION_INVALID_01692E1');
  return {id:t.id,name:t.name,content:t.content,actions:actions.map(a=>({type:a.type,label:a.label})),updatedAt:Number.isSafeInteger(t.updatedAt)&&t.updatedAt>=0&&t.updatedAt<=8640000000000000?t.updatedAt:0};
 });
}
// Ownership comes exclusively from the authenticated session and persisted JSONB.
// Legacy / environment templates have no verified author: owner-only mutations.
const ownerOf=t=>typeof t?.createdByUserId==='string'&&t.createdByUserId.trim()?t.createdByUserId:null;
const storedTemplates=(raw,legacy=false)=>validateTemplates01692E1(raw).map((t,i)=>({...t,createdByUserId:legacy?null:ownerOf(raw[i])}));
const mayChange=(t,actor)=>actor?.scopeRole==='owner'||(!!actor?.userId&&t.createdByUserId===actor.userId);
const publicTemplates=(templates,actor)=>templates.map(t=>{
 const {createdByUserId,...value}=t;
 return actor?{...value,ownership:createdByUserId===actor.userId?'mine':'shared',canEdit:mayChange(t,actor),canDelete:mayChange(t,actor)}:value;
});
export function createTemplateStore01692E1(db){
 async function readStored(storeId,fallback){const q=await db.query('SELECT revision, templates FROM platform_crm_test_templates_01692e1 WHERE store_id=$1',[storeId]);const r=q.rows[0];return r?{revision:r.revision,templates:storedTemplates(r.templates)}:{revision:0,templates:storedTemplates(fallback(),true)};}
 const response=(data,actor)=>({revision:data.revision,templates:publicTemplates(data.templates,actor),...(actor?{canImport:actor.scopeRole==='owner',ownershipVersion:'01692E2F'}:{})});
 return {
  async read(storeId,fallback,actor){return response(await readStored(storeId,fallback),actor);},
  async save(storeId,input,actor,fallback,recheck=async()=>{}){
   if(!actor?.userId||typeof actor.userId!=='string'||typeof actor.scopeRole!=='string'||!actor.scopeRole||typeof fallback!=='function')throw fail('CRM_TEMPLATE_DENIED_01692E1',403);
   if(!input||!Number.isSafeInteger(input.revision)||input.revision<0||input.revision>=2147483647)throw fail('CRM_TEMPLATE_INVALID_01692E1');
   const incoming=validateTemplates01692E1(input.templates),current=await readStored(storeId,fallback);
   if(current.revision!==input.revision)throw fail('CRM_TEMPLATE_CONFLICT_01692E1',409);
   const old=new Map(current.templates.map(t=>[t.id,t])),next=new Map(incoming.map(t=>[t.id,t]));
   // A full-list save must not omit, edit, or relabel any protected template.
   for(const t of current.templates){if(mayChange(t,actor))continue;const candidate=next.get(t.id);const {createdByUserId,...original}=t;
    if(!candidate||JSON.stringify(candidate)!==JSON.stringify(original))throw fail('CRM_TEMPLATE_NOT_AUTHOR_01692E2F',403);
   }
   const templates=incoming.map(t=>({...t,createdByUserId:old.has(t.id)?old.get(t.id).createdByUserId:actor.userId}));
   const payload=JSON.stringify(templates);if(Buffer.byteLength(payload)>1600000)throw fail('CRM_TEMPLATE_TOO_LARGE_01692E1');
   await recheck();
   const q=input.revision===0?await db.query('INSERT INTO platform_crm_test_templates_01692e1(store_id,revision,templates) VALUES($1,1,$2::jsonb) ON CONFLICT DO NOTHING RETURNING revision',[storeId,payload]):await db.query('UPDATE platform_crm_test_templates_01692e1 SET revision=revision+1,templates=$3::jsonb WHERE store_id=$1 AND revision=$2 RETURNING revision',[storeId,input.revision,payload]);
   if(q.rowCount!==1)throw fail('CRM_TEMPLATE_CONFLICT_01692E1',409);
   return response({revision:q.rows[0].revision,templates},actor);
  }
 };
}
