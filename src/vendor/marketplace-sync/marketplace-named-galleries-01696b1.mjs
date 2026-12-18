import {smartFolders,folderRecord,isFolderToken,folderAttributes} from './marketplace-smart-media-01696b12.mjs';
// 01696B1 · named galleries use existing store-scoped media IDs. No image copies.
export const NAMED_GALLERY_FIELD='namedGalleries01696B1';
export const MAX_GALLERIES=32, MAX_GALLERY_IMAGES=50;
const arr=v=>Array.isArray(v)?v:[];
export const galleryName=v=>String(v??'').normalize('NFKC').trim().replace(/\s+/g,' ').slice(0,100);
export const galleryTypeId=name=>'gallery:'+galleryName(name).toLocaleLowerCase('uk');
export function normalizeNamedGalleries(value){
 const seen=new Set(),out=[];
 for(const raw of arr(value)){
  if(!raw||typeof raw!=='object')continue;
  const name=galleryName(raw.name);if(!name)continue;
  const typeId=galleryTypeId(name);if(seen.has(typeId))continue;seen.add(typeId);
  const mediaIds=[...new Set(arr(raw.mediaIds).filter(v=>typeof v==='string').map(v=>v.trim()).filter(v=>v&&v.length<=240))].slice(0,MAX_GALLERY_IMAGES);
  const folders=smartFolders(raw.folders);out.push({typeId,name,mediaIds,...(folders.length?{folders}:{}),...(typeof raw.folderAttributeId==='string'&&raw.folderAttributeId?{folderAttributeId:raw.folderAttributeId}:{})});if(out.length===MAX_GALLERIES)break;
 }return out;
}
export function listNamedGalleryTypes(state={},draft=[]){
 const types=new Map();for(const entity of [...arr(state.products),...arr(state.variants),{[NAMED_GALLERY_FIELD]:draft}])for(const g of normalizeNamedGalleries(entity?.[NAMED_GALLERY_FIELD]))if(!types.has(g.typeId))types.set(g.typeId,{typeId:g.typeId,name:g.name});
 return [...types.values()].sort((a,b)=>a.name.localeCompare(b.name,'uk'));
}
export function namedGalleryMediaIds(entity){return [...new Set(normalizeNamedGalleries(entity?.[NAMED_GALLERY_FIELD]).flatMap(g=>g.mediaIds))];}
export function validateNamedGalleries(value,state){
 const fail=message=>{throw Object.assign(new Error(message),{statusCode:400});};
 if(!Array.isArray(value)||value.length>MAX_GALLERIES)fail('Некоректний список додаткових галерей.');
 const ids=new Set(arr(state?.media).filter(m=>m.kind==='image').map(m=>m.id)),seen=new Set();
 for(const g of value){if(!g||typeof g.name!=='string'||!galleryName(g.name)||g.name.length>100||g.typeId!==galleryTypeId(g.name)||seen.has(g.typeId)||!Array.isArray(g.mediaIds)||g.mediaIds.length>MAX_GALLERY_IMAGES||g.mediaIds.some(id=>typeof id!=='string'||!ids.has(id))||new Set(g.mediaIds).size!==g.mediaIds.length)fail('Некоректна галерея або зображення відсутнє в медіатеці цього магазину.');if(Object.hasOwn(g,'folders')&&(!Array.isArray(g.folders)||g.folders.length>64||smartFolders(g.folders).length!==g.folders.length||new Set(g.folders.map(f=>f.kind)).size>1))fail('Некоректні тематичні папки.');if(g.folderAttributeId&&!folderAttributes(state).some(a=>a.id===g.folderAttributeId))fail('Оберіть характеристику типу «Тематична папка».');if(smartFolders(g.folders).some(f=>isFolderToken(f.topic)&&!folderRecord(state,f.topic)))fail('Тематична папка не існує.');seen.add(g.typeId);}
 return normalizeNamedGalleries(value);
}
