// Virtual collections over existing store-scoped Media IDs. No file copies.
export const SMART_FIELD='smartMedia01696B12';
export const TOPICS_FIELD='smartTopics01696B12';
const arr=x=>Array.isArray(x)?x:[];
const clean=x=>typeof x==='string'?x.normalize('NFKC').trim().replace(/\s+/g,' ').slice(0,100):'';
export const topicKey=x=>isFolderToken(x)?clean(x):clean(x).toLocaleLowerCase('uk');
const uniqueTopics=xs=>[...new Map(arr(xs).filter(x=>typeof x==='string'&&clean(x)).map(x=>[topicKey(x),clean(x)])).values()];
export const topicNames=xs=>uniqueTopics(xs).slice(0,64);
const topicRegistry=(state,names)=>({...state.settings,[TOPICS_FIELD]:uniqueTopics([...arr(state.settings?.[TOPICS_FIELD]),...names.filter(t=>!isFolderToken(t))]).filter(t=>!isFolderToken(t)).slice(0,2000)});
export function smartMedia(x={}){x=x||{};return {kind:['photo','sketch','drawing'].includes(x.kind)?x.kind:'',title:clean(x.title),number:clean(x.number),topics:topicNames(x.topics),visible:x.visible!==false,...(Array.isArray(x.productIds)?{productIds:productIds(x.productIds)}:{}),relatedIds:[...new Set(arr(x.relatedIds).filter(id=>typeof id==='string'&&id&&id.length<=240))].slice(0,32)};}
export function smartFolders(xs){const out=new Map();for(const x of arr(xs)){if(!x||!['photo','sketch','drawing'].includes(x.kind)||!clean(x.topic))continue;const k=x.kind+':'+topicKey(x.topic);if(!out.has(k))out.set(k,{kind:x.kind,topic:clean(x.topic)});}return [...out.values()].slice(0,64);}
export const folderKey=x=>x.kind+':'+topicKey(x.topic);
// 01696B122: immutable dictionary IDs; old unassigned names remain recoverable.
export const FOLDER_TYPE='thematic-folder';
export const LIBRARIES_FIELD='smartFolderLibraries01696B122';
export const folderToken=(attributeId,valueId)=>`@folder:${attributeId}/${valueId}`;
export const isFolderToken=t=>typeof t==='string'&&t.startsWith('@folder:');
export function folderAttributes(state={}){return arr(state.attributes).filter(a=>a.type===FOLDER_TYPE).sort((a,b)=>(Number(a.sortOrder)||0)-(Number(b.sortOrder)||0)||String(a.name).localeCompare(String(b.name),'uk'));}
export function libraryAttributes(state={}){const ids=new Set(arr(state.settings?.[LIBRARIES_FIELD]));return folderAttributes(state).filter(a=>ids.has(a.id));}
export function dictionaryFolders(state,attributeId){return arr(state.attributeValues).filter(v=>v.attributeId===attributeId).sort((a,b)=>(Number(a.sortOrder)||0)-(Number(b.sortOrder)||0)||String(a.label||a.value).localeCompare(String(b.label||b.value),'uk')).map(v=>({token:folderToken(attributeId,v.id),label:clean(v.label||v.value),value:v}));}
export function folderRecord(state,token){if(!isFolderToken(token))return null;const [aid,vid]=token.slice(8).split('/');const a=arr(state.attributes).find(x=>x.id===aid&&x.type===FOLDER_TYPE),v=arr(state.attributeValues).find(x=>x.id===vid&&x.attributeId===aid);return a&&v&&folderToken(aid,vid)===token?{token,label:clean(v.label||v.value),value:v,attribute:a}:null;}
export function topicLabel(state,t,{qualified=true}={}){const f=folderRecord(state,t);return f?(qualified?f.attribute.name+' / ':'')+f.label:isFolderToken(t)?'Недоступна папка':t;}
export function legacyTopics(state={}){return uniqueTopics([...arr(state.settings?.[TOPICS_FIELD]),...arr(state.media).flatMap(m=>smartMedia(m[SMART_FIELD]).topics),...[...arr(state.products),...arr(state.variants)].flatMap(e=>arr(e.namedGalleries01696B1).flatMap(g=>smartFolders(g.folders).map(f=>f.topic)))].filter(t=>!isFolderToken(t)));}
export function listTopics(state={},kind=''){return [...libraryAttributes(state).flatMap(a=>dictionaryFolders(state,a.id).map(v=>v.token)),...legacyTopics(state)];}
export function matchesTopic(state,sm,topic){if(!topic)return true;if(topic.startsWith('@library:'))return sm.topics.some(t=>folderRecord(state,t)?.attribute.id===topic.slice(9));return sm.topics.some(t=>topicKey(t)===topicKey(topic));}
// 01696C: texts share the immutable thematic dictionary, not the image files.
export const TEXT_FIELD_C='textLibrary01696C';
export function textLibraryC(state){return arr(state?.settings?.[TEXT_FIELD_C]);}
function validateTextsC(state,records){
 const fail=message=>{throw Object.assign(new Error(message),{statusCode:400});};
 if(!Array.isArray(records)||records.length>2000)fail('До 2000 написів у магазині.');
 const ids=new Set();return records.map(r=>{
  if(!r||typeof r.id!=='string'||!/^text_[a-zA-Z0-9_-]{1,90}$/.test(r.id)||ids.has(r.id)||typeof r.title!=='string'||r.title.length>120||!r.title.trim()||typeof r.text!=='string'||!r.text.trim()||r.text.length>500||typeof r.active!=='boolean'||!folderAttributes(state).some(a=>a.id===r.libraryId)||!Array.isArray(r.topics)||r.topics.length>64||r.topics.some(t=>folderRecord(state,t)?.attribute.id!==r.libraryId))fail('Некоректний напис або тематика.');
  ids.add(r.id);return {id:r.id,libraryId:r.libraryId,title:r.title.trim(),text:r.text.trim(),active:r.active,topics:[...new Set(r.topics)]};
 });
}

export function folderUse(state,attributeId,valueId=''){
 const token=valueId?folderToken(attributeId,valueId):null, prefix='@folder:'+attributeId+'/';const matches=t=>token?t===token:String(t).startsWith(prefix);
 const photos=arr(state.media).filter(m=>smartMedia(m[SMART_FIELD]).topics.some(matches));
 const galleries=[...arr(state.products),...arr(state.variants)].flatMap(e=>arr(e.namedGalleries01696B1)).filter(g=>(!valueId&&g.folderAttributeId===attributeId)||smartFolders(g.folders).some(f=>matches(f.topic)));
 const texts=textLibraryC(state).filter(r=>!valueId?r.libraryId===attributeId:arr(r.topics).some(matches)).length;
 return {photos:photos.length,galleries:galleries.length,...(texts?{texts}:{}),connected:!valueId&&arr(state.settings?.[LIBRARIES_FIELD]).includes(attributeId)};
}
const conflict=msg=>{throw Object.assign(new Error(msg),{statusCode:409});};
export function assertFolderRemoval(state,attributeId,valueId=''){const u=folderUse(state,attributeId,valueId);if(u.photos||u.galleries||u.texts||u.connected)conflict(`Тематична папка використовується: фото ${u.photos}, галереї ${u.galleries}, написи ${u.texts||0}${u.connected?', бібліотека підключена':''}. Спочатку зніміть прив’язки.`);}
export function assertFolderTransition(before,after){
 for(const a of folderAttributes(after)){
  const prev=arr(before.attributes).find(x=>x.id===a.id);if(prev&&prev.type!==FOLDER_TYPE&&(arr(before.variants).some(v=>Object.hasOwn(v.options||{},prev.key))||arr(before.products).some(p=>arr(p.configuration?.variantEngine01260?.attributeOrder).includes(prev.key))))conflict('Характеристика використовується у товарних варіаціях. Створіть окрему тематичну характеристику.');
 }

 for(const a of folderAttributes(before)){const next=arr(after.attributes).find(x=>x.id===a.id&&x.type===FOLDER_TYPE);if(!next){assertFolderRemoval(before,a.id);continue;}for(const v of dictionaryFolders(before,a.id)){if(!arr(after.attributeValues).some(x=>x.id===v.value.id&&x.attributeId===a.id))assertFolderRemoval(before,a.id,v.value.id);}}
 if(after.settings?.[TEXT_FIELD_C]!==undefined)validateTextsC(after,after.settings[TEXT_FIELD_C]);
 const connected=arr(after.settings?.[LIBRARIES_FIELD]);if(connected.some(id=>!folderAttributes(after).some(a=>a.id===id)))conflict('Тематична бібліотека не існує.');
 for(const m of arr(after.media))for(const t of smartMedia(m[SMART_FIELD]).topics)if(isFolderToken(t)&&!folderRecord(after,t))conflict('Тематична папка зображення не існує.');
 for(const e of [...arr(after.products),...arr(after.variants)])for(const g of arr(e.namedGalleries01696B1)){if(g.folderAttributeId&&!folderAttributes(after).some(a=>a.id===g.folderAttributeId))conflict('Характеристика тематичної галереї не існує.');for(const f of smartFolders(g.folders))if(isFolderToken(f.topic)&&!folderRecord(after,f.topic))conflict('Тематична папка галереї не існує.');}
}
export function virtualGalleryRows(g,state){if(!g.folderAttributeId)return [];return dictionaryFolders(state,g.folderAttributeId).flatMap(v=>['photo','sketch'].map(kind=>({typeId:`${g.typeId}::${kind}::${v.token}`,name:kind==='photo'?'Фото готових робіт':'Ескізи',mediaIds:[],folders:[{kind,topic:v.token}],virtual:true,topic:v.label,parentTypeId:g.typeId})));}
// B44: explicit product membership; legacy inference uses only physical references/upload owner, never virtual folders.
export const UNSCOPED='@unassigned';
const productIds=x=>[...new Set(arr(x).filter(id=>typeof id==='string'&&id&&id.length<=240))];
export function mediaProductIds(state,m){
 if(!m?.id)return [];const raw=m?.[SMART_FIELD]||{};const known=new Set(arr(state.products).map(p=>p.id));
 if(Array.isArray(raw.productIds))return productIds(raw.productIds).filter(id=>known.has(id));
 const ids=new Set();const direct=e=>e.primaryMediaId===m?.id||arr(e.mediaIds).includes(m?.id)||arr(e.namedGalleries01696B1).some(g=>arr(g.mediaIds).includes(m?.id));
 for(const p of arr(state.products))if(direct(p))ids.add(p.id);
 for(const v of arr(state.variants))if(direct(v))ids.add(v.productId);
 const owner=m?.metadata?.productId01344;if(known.has(owner))ids.add(owner);
 return [...ids].filter(id=>known.has(id));
}
export function matchesProduct(state,m,id){if(!id)return true;const ids=mediaProductIds(state,m);return id===UNSCOPED?!ids.length:ids.includes(id);}
export function libraryProducts(state,topic=''){
 const aid=topic.startsWith('@library:')?topic.slice(9):folderRecord(state,topic)?.attribute.id;
 const libs=new Set(aid?[aid]:libraryAttributes(state).map(a=>a.id));
 const tokens=t=>libs.has(folderRecord(state,t)?.attribute.id);
 const connected=e=>arr(e.namedGalleries01696B1).some(g=>libs.has(g.folderAttributeId)||smartFolders(g.folders).some(f=>tokens(f.topic)));
 const ids=new Set(arr(state.products).filter(connected).map(p=>p.id));
 for(const v of arr(state.variants))if(connected(v))ids.add(v.productId);
 for(const m of arr(state.media))if(smartMedia(m[SMART_FIELD]).topics.some(tokens))for(const id of mediaProductIds(state,m))ids.add(id);
 return arr(state.products).filter(p=>ids.has(p.id)).sort((a,b)=>String(a.name||a.id).localeCompare(String(b.name||b.id),'uk'));
}
export function galleryIds(g,state={},productId=''){const direct=arr(g?.mediaIds),folders=smartFolders(g?.folders);if(g?.folderAttributeId)for(const v of virtualGalleryRows(g,state))folders.push(...v.folders);const ids=new Set(direct);if(!folders.length)return [...ids];for(const m of arr(state.media).slice().sort((a,b)=>(Number(a.sortOrder)||0)-(Number(b.sortOrder)||0)||String(a.id).localeCompare(String(b.id)))){const s=smartMedia(m[SMART_FIELD]);if(m.kind==='image'&&s.visible&&(!productId||matchesProduct(state,m,productId))&&folders.some(f=>f.kind===s.kind&&s.topics.some(t=>topicKey(t)===topicKey(f.topic))))ids.add(m.id);}return [...ids];}
export function smartUsage(id,state){const m=arr(state.media).find(x=>x.id===id);const s=smartMedia(m?.[SMART_FIELD]);return !!(s.kind||s.topics.length||arr(state.media).some(x=>smartMedia(x[SMART_FIELD]).relatedIds.includes(id))||[...arr(state.products),...arr(state.variants)].some(e=>arr(e.namedGalleries01696B1).some(g=>galleryIds(g,state).includes(id))));}
export function validateSmartMedia(raw,state,id,kind){const fail=()=>{throw Object.assign(new Error('Некоректні тематичні дані або пов’язане зображення.'),{statusCode:400});};if(!raw||typeof raw!=='object'||Array.isArray(raw)||!['','photo','sketch','drawing'].includes(raw.kind)||typeof raw.title!=='string'||raw.title.length>100||typeof raw.number!=='string'||raw.number.length>100||typeof raw.visible!=='boolean'||!Array.isArray(raw.topics)||raw.topics.length>64||raw.topics.some(t=>typeof t!=='string'||!clean(t)||t.length>100)||!Array.isArray(raw.relatedIds)||raw.relatedIds.length>32||raw.relatedIds.some(x=>x===id||!arr(state.media).some(m=>m.id===x&&m.kind==='image'))||raw.topics.some(t=>isFolderToken(t)&&!folderRecord(state,t))||kind!=='image'||(raw.topics.length&&!raw.kind))fail();if(Object.hasOwn(raw,'productIds')&&(!Array.isArray(raw.productIds)||raw.productIds.length>500||raw.productIds.some(id=>typeof id!=='string'||!arr(state.products).some(p=>p.id===id))))fail();if(raw.number.trim()&&arr(state.media).some(m=>m.id!==id&&topicKey(smartMedia(m[SMART_FIELD]).number)===topicKey(raw.number)))throw Object.assign(new Error('Цей номер рисунка вже використовується.'),{statusCode:409});return smartMedia(raw);}
export function assignFolders(raw,folders){const next=smartMedia(raw),fs=smartFolders(folders);if(!fs.length)return next;const kind=fs[0].kind;if(fs.some(f=>f.kind!==kind)||next.kind&&next.kind!==kind)throw new Error('Тип зображення не збігається з типом підключеної папки.');const topics=uniqueTopics([...next.topics,...fs.map(f=>f.topic)]);if(topics.length>64)throw Error('Максимум 64 тематики для одного зображення.');return {...next,kind,topics};}

export function selectSmartMedia(state={}, {kind='',topics=[],match='any',query='',includeHidden=false}={}){const keys=topicNames(topics).map(topicKey),q=topicKey(query);return arr(state.media).filter(m=>{const s=smartMedia(m[SMART_FIELD]),ts=s.topics.map(topicKey);return m.kind==='image'&&!!s.kind&&(includeHidden||s.visible)&&(!kind||s.kind===kind)&&(!keys.length||(match==='all'?keys.every(k=>ts.includes(k)):keys.some(k=>ts.includes(k))))&&(!q||[s.title,s.number,m.fileName,m.alt,...s.topics.map(t=>topicLabel(state,t))].some(x=>topicKey(x).includes(q)));});}
// C1: duplicate identity uses stored upload fingerprints or the very same image URL.
// No filename/dimension matching, network scan, or similarity-based automatic deletion.
function duplicateKeysC1(m){
 if(m?.kind!=='image')return [];
 const d=m.metadata||{},keys=[],hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/i.test(x)?x.toLowerCase():'';
 const h=hash(d.assetHash),s=hash(d.sourceAssetHash);
 if(h)keys.push('bytes:'+h);
 if(s&&Number(d.sourceSize)>0)keys.push('original:'+s+':'+Number(d.sourceSize));
 if(typeof m.url==='string'&&m.url.trim())keys.push('url:'+m.url.trim());
 return keys;
}
export function duplicateGroupsC1(state,ids=null){
 const filter=ids===null?null:new Set(ids),images=arr(state.media).filter(m=>m.kind==='image'&&(!filter||filter.has(m.id)));
 const parent=images.map((_,i)=>i),seen=new Map();
 const root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
 images.forEach((m,i)=>{for(const key of duplicateKeysC1(m)){if(seen.has(key))parent[root(i)]=root(seen.get(key));else seen.set(key,i);}});
 const groups=new Map();images.forEach((m,i)=>{const k=root(i);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(m);});
 const quality=m=>Number(m.width||0)*Number(m.height||0);
 return [...groups.values()].filter(g=>g.length>1).map(g=>g.sort((a,b)=>quality(b)-quality(a)||(Number(b.metadata?.size)||0)-(Number(a.metadata?.size)||0)||String(a.createdAt||'').localeCompare(String(b.createdAt||''))||String(a.id).localeCompare(String(b.id))));
}
function mergeDuplicatesC1(state,input,now){
 const fail=(msg,statusCode=400)=>{throw Object.assign(new Error(msg),{statusCode});};
 if(input.confirmed!==true||!Array.isArray(input.groups)||!input.groups.length||input.groups.length>500)fail('Потрібне підтвердження груп об’єднання.');
 const all=new Set(),replacements=new Map(),keepers=new Map(),byId=new Map(arr(state.media).map(m=>[m.id,m]));
 let count=0;
 for(const g of input.groups){
  if(!g||typeof g.keepId!=='string'||!Array.isArray(g.ids)||g.ids.length<2||!g.ids.includes(g.keepId)||g.ids.some(id=>typeof id!=='string'||!id||all.has(id))||new Set(g.ids).size!==g.ids.length)fail('Некоректний склад групи дублікатів.');
  count+=g.ids.length;if(count>1000)fail('Максимум 1000 фото за одну операцію.');
  for(const id of g.ids)all.add(id);
  const rows=g.ids.map(id=>byId.get(id));
  if(rows.some(m=>!m||m.kind!=='image')||duplicateGroupsC1({media:rows})[0]?.length!==rows.length)fail('Фото не є підтвердженими дублікатами або список змінився.',409);
  const keep=byId.get(g.keepId),ordered=[keep,...rows.filter(m=>m!==keep)],smart=ordered.map(m=>smartMedia(m[SMART_FIELD]));
  const kinds=new Set(smart.map(s=>s.kind).filter(Boolean));
  const visibility=new Set(smart.filter(s=>s.kind).map(s=>s.visible));
  if(kinds.size>1)fail('Не можна автоматично об’єднати фото, ескіз і рисунок різних типів. Спочатку узгодьте тип.',409);
  if(visibility.size>1)fail('У групі різна видимість. Спочатку узгодьте видимість фото.',409);
  const topics=uniqueTopics(smart.flatMap(s=>s.topics)),products=productIds(ordered.flatMap(m=>mediaProductIds(state,m)));
  if(topics.length>64||products.length>500)fail('Об’єднані прив’язки перевищують ліміт (64 тематики або 500 товарів).',409);
  for(const m of ordered.slice(1))replacements.set(m.id,keep.id);
  // Keep the chosen record and original binary metadata. A blank title/number inherits the first non-empty value.
  keepers.set(keep.id,{...keep,[SMART_FIELD]:{...smart[0],kind:[...kinds][0]||'',visible:[...visibility][0]??smart[0].visible,title:smart.find(s=>s.title)?.title||'',number:smart.find(s=>s.number)?.number||'',topics,productIds:products,relatedIds:smart.flatMap(s=>s.relatedIds)},updatedAt:now});
 }
 const remap=id=>replacements.get(id)||id;
 const remapArray=xs=>[...new Set(xs.map(remap))];
 // Only canonical media-id fields; historical orders, direct site URLs and binary asset records are not mutated.
 function rewrite(value){
  if(Array.isArray(value)){let changed=false;const next=value.map(v=>{const n=rewrite(v);if(n!==v)changed=true;return n;});return changed?next:value;}
  if(!value||typeof value!=='object')return value;
  let out=value;
  for(const [key,v] of Object.entries(value)){
   let n=v;
   if(typeof v==='string'&&/(?:^mediaId$|MediaId$)/.test(key))n=remap(v);
   else if(Array.isArray(v)&&/(?:^mediaIds$|MediaIds(?:\d+)?$)/.test(key)&&v.some(id=>replacements.has(id)))n=remapArray(v);
   else if(v&&typeof v==='object')n=rewrite(v);
   if(n!==v){if(out===value)out={...value};out[key]=n;}
  }
  return out;
 }
 const next={...state,media:arr(state.media).filter(m=>!replacements.has(m.id)).map(m=>{
  const base=keepers.get(m.id)||m,sm=base[SMART_FIELD];
  if(!sm)return base;
  const related=remapArray(arr(sm.relatedIds)).filter(id=>id!==m.id);
  if(related.length>32)fail('Об’єднані пов’язані зображення перевищують ліміт 32.',409);
  return keepers.has(m.id)||JSON.stringify(related)!==JSON.stringify(arr(sm.relatedIds))?{...base,[SMART_FIELD]:{...sm,relatedIds:related},updatedAt:now}:base;
 })};
 for(const key of ['products','variants','categories','attributeValues','collections','attributes','filters','recommendations','feeds'])if(Array.isArray(state[key]))next[key]=state[key].map(e=>{const n=rewrite(e);return n===e?e:{...n,updatedAt:now};});
 for(const key of ['seo','settings'])if(state[key])next[key]=rewrite(state[key]);
 // Revalidate the merged metadata against the final media set, not the deleted copies.
 for(const id of keepers.keys()){const m=next.media.find(x=>x.id===id);validateSmartMedia(m[SMART_FIELD],next,id,m.kind);}
 return {snapshot:next,changed:replacements.size};
}

// Narrow, revision-checked operations: never replace arbitrary catalog fields.
export function applySmartMediaCommand(state,input,now=new Date().toISOString()){
 const fail=(message,statusCode=400)=>{throw Object.assign(new Error(message),{statusCode});};
 if(!input||input.mode!=='smart-media-01696B12'||!Number.isSafeInteger(input.expectedRevision)||input.expectedRevision<0)fail('Некоректна операція медіатеки.');
 if(Number(state.revision)!==input.expectedRevision)fail('Медіатеку змінено в іншому вікні. Оновіть дані та повторіть.',409);
 if(input.action==='merge-duplicates')return mergeDuplicatesC1(state,input,now);
 if(input.action==='save-text-library'){const records=validateTextsC(state,input.records);return {snapshot:{...state,settings:{...state.settings,[TEXT_FIELD_C]:records}},changed:records.length};}
 if(input.action==='delete-images'){
  if(!Array.isArray(input.ids)||!input.ids.length||input.ids.length>1000||input.ids.some(id=>typeof id!=='string'||!id)||input.confirmed!==true)fail('Потрібне підтвердження видалення зображень.');
  const ids=new Set(input.ids), selected=arr(state.media).filter(m=>ids.has(m.id));
  if(selected.length!==ids.size||selected.some(m=>m.kind!=='image'))fail('Список зображень змінився. Оновіть медіатеку.',409);
  const without=xs=>arr(xs).filter(id=>!ids.has(id));
  const cleanEntity=e=>{let next=e;const set=(key,value)=>{if(JSON.stringify(e[key])!==JSON.stringify(value))next={...next,[key]:value};};
   for(const key of ['primaryMediaId','imageMediaId','imageSecondaryMediaId','mediaId'])if(ids.has(e[key]))set(key,'');
   for(const key of ['mediaIds','galleryMediaIds01650'])if(Array.isArray(e[key]))set(key,without(e[key]));
   if(Array.isArray(e.namedGalleries01696B1))set('namedGalleries01696B1',e.namedGalleries01696B1.map(g=>({...g,mediaIds:without(g.mediaIds)})));
   return next===e?e:{...next,updatedAt:now};};
  const next={...state,media:arr(state.media).filter(m=>!ids.has(m.id)).map(m=>{const s=smartMedia(m[SMART_FIELD]);return s.relatedIds.some(id=>ids.has(id))?{...m,[SMART_FIELD]:{...s,relatedIds:without(s.relatedIds)},updatedAt:now}:m;})};
  for(const key of ['products','variants','categories','attributeValues','collections'])next[key]=arr(state[key]).map(cleanEntity);
  if(ids.has(state.seo?.openGraph?.defaultImageMediaId))next.seo={...state.seo,openGraph:{...state.seo.openGraph,defaultImageMediaId:''}};
  return {snapshot:next,changed:ids.size};
 }
 if(input.action==='disconnect-library'){
  const id=input.attributeId,u=folderUse(state,id);if(u.photos||u.galleries||u.texts)fail('Бібліотека містить зображення або підключена до галереї.',409);
  return {snapshot:{...state,settings:{...state.settings,[LIBRARIES_FIELD]:arr(state.settings?.[LIBRARIES_FIELD]).filter(x=>x!==id)}},changed:1};
 }
 if(input.action==='connect-library'){
  const id=input.attributeId,a=folderAttributes(state).find(x=>x.id===id);if(!a)fail('Оберіть характеристику типу «Тематична папка».');
  const settings={...state.settings,[LIBRARIES_FIELD]:[...new Set([...arr(state.settings?.[LIBRARIES_FIELD]),id])]};let next={...state,settings};
  if(input.migrateLegacy===true){
   const candidates=new Map();for(const f of dictionaryFolders(state,id)){const k=topicKey(f.label);candidates.set(k,[...arr(candidates.get(k)),f.token]);}
   const convert=t=>isFolderToken(t)?t:(candidates.get(topicKey(t))?.length===1?candidates.get(topicKey(t))[0]:t);
   const media=arr(state.media).map(m=>m[SMART_FIELD]?{...m,[SMART_FIELD]:{...smartMedia(m[SMART_FIELD]),topics:topicNames(smartMedia(m[SMART_FIELD]).topics.map(convert))}}:m);
   const mapEntities=xs=>arr(xs).map(e=>Array.isArray(e.namedGalleries01696B1)?{...e,namedGalleries01696B1:e.namedGalleries01696B1.map(g=>({...g,...(g.folders?{folders:smartFolders(g.folders.map(f=>({...f,topic:convert(f.topic)})))}:{})}))}:e);
   next={...next,media,products:mapEntities(state.products),variants:mapEntities(state.variants),settings:{...settings,[TOPICS_FIELD]:arr(settings[TOPICS_FIELD]).filter(t=>convert(t)===t)}};
  }return {snapshot:next,changed:1};
 }
 if(input.action==='update'){
  if(!Array.isArray(input.updates)||!input.updates.length||input.updates.length>500||new Set(input.updates.map(x=>x?.id)).size!==input.updates.length)fail('Некоректний список зображень (1–500).');
  const byId=new Map(arr(state.media).map(m=>[m.id,m])),changes=new Map();
  for(const x of input.updates){const m=byId.get(x?.id);if(!m)fail('Фото не знайдено в цьому магазині.',404);const data=validateSmartMedia(x.value,state,m.id,m.kind);if(libraryAttributes(state).length&&data.topics.some(t=>!isFolderToken(t)&&!legacyTopics(state).some(l=>topicKey(l)===topicKey(t))))fail('Нові тематики створюються у словнику характеристик.');changes.set(m.id,{...m,[SMART_FIELD]:data,updatedAt:now});}
  const media=arr(state.media).map(m=>changes.get(m.id)||m),nums=new Set();for(const m of media){const n=topicKey(smartMedia(m[SMART_FIELD]).number);if(n&&nums.has(n))fail('Номер рисунка вже використовується.',409);if(n)nums.add(n);}return {snapshot:{...state,media,settings:topicRegistry(state,[...changes.values()].flatMap(m=>smartMedia(m[SMART_FIELD]).topics))},changed:changes.size};
 }
 if(input.action==='create-topic'){if(libraryAttributes(state).length)fail('Створюйте тематики у словнику характеристик.');const name=clean(input.name);if(!name||typeof input.name!=='string'||input.name.length>100)fail('Вкажіть назву тематики.');if(arr(state.settings?.[TOPICS_FIELD]).length>=2000)fail('Досягнуто ліміту тематик.');return {snapshot:{...state,settings:topicRegistry(state,[name])},changed:1};}
 if(input.action==='rename'){if(isFolderToken(input.from)||isFolderToken(input.to)||libraryAttributes(state).length)fail('Перейменовуйте тематики у словнику характеристик.');
  const old=topicKey(input.from),to=clean(input.to),nextKey=topicKey(to);if(!old||!nextKey||typeof input.to!=='string'||input.to.length>100)fail('Вкажіть коректну назву тематики.');
  const known=[...arr(state.settings?.[TOPICS_FIELD]),...arr(state.media).flatMap(m=>smartMedia(m[SMART_FIELD]).topics),...[...arr(state.products),...arr(state.variants)].flatMap(e=>arr(e.namedGalleries01696B1).flatMap(g=>smartFolders(g.folders).map(f=>f.topic)))];
  if(!known.some(t=>topicKey(t)===old))fail('Тематику не знайдено.',404);if(old!==nextKey&&known.some(t=>topicKey(t)===nextKey))fail('Така тематика вже існує. Оберіть іншу назву.',409);
  let changed=0;const media=arr(state.media).map(m=>{const x=smartMedia(m[SMART_FIELD]);if(!x.topics.some(t=>topicKey(t)===old))return m;changed++;return {...m,[SMART_FIELD]:{...x,topics:topicNames(x.topics.map(t=>topicKey(t)===old?to:t))},updatedAt:now};});
  const renameGalleries=xs=>arr(xs).map(e=>{let touched=false;const gs=arr(e.namedGalleries01696B1).map(g=>{const fs=smartFolders(g.folders);if(!fs.some(f=>topicKey(f.topic)===old))return g;touched=true;return {...g,folders:smartFolders(fs.map(f=>topicKey(f.topic)===old?{...f,topic:to}:f))};});if(!touched)return e;changed++;return {...e,namedGalleries01696B1:gs,updatedAt:now};});
  return {snapshot:{...state,media,settings:{...state.settings,[TOPICS_FIELD]:uniqueTopics([...arr(state.settings?.[TOPICS_FIELD]).map(t=>topicKey(t)===old?to:t),to])},products:renameGalleries(state.products),variants:renameGalleries(state.variants)},changed};
 }
 fail('Невідома операція медіатеки.');
}
