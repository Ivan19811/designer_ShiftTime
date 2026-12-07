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
export function createTemplateStore01692E1(db){return {
 async read(storeId,fallback){const q=await db.query('SELECT revision, templates FROM platform_crm_test_templates_01692e1 WHERE store_id=$1',[storeId]);const r=q.rows[0];return r?{revision:r.revision,templates:validateTemplates01692E1(r.templates)}:{revision:0,templates:validateTemplates01692E1(fallback())};},
 async save(storeId,input){if(!input||!Number.isSafeInteger(input.revision)||input.revision<0||input.revision>=2147483647)throw fail('CRM_TEMPLATE_INVALID_01692E1');const templates=validateTemplates01692E1(input.templates);const payload=JSON.stringify(templates);if(Buffer.byteLength(payload)>1600000)throw fail('CRM_TEMPLATE_TOO_LARGE_01692E1');
 const q=input.revision===0?await db.query('INSERT INTO platform_crm_test_templates_01692e1(store_id,revision,templates) VALUES($1,1,$2::jsonb) ON CONFLICT DO NOTHING RETURNING revision',[storeId,payload]):await db.query('UPDATE platform_crm_test_templates_01692e1 SET revision=revision+1,templates=$3::jsonb WHERE store_id=$1 AND revision=$2 RETURNING revision',[storeId,input.revision,payload]);if(q.rowCount!==1)throw fail('CRM_TEMPLATE_CONFLICT_01692E1',409);return {revision:q.rows[0].revision,templates};}
};}
