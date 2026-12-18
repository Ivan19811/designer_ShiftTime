// 01258 · Canonical storefront visibility for Marketplace categories/products.
// Category K is an explicit storefront override. A hidden ancestor hides the full branch.

const arr=value=>Array.isArray(value)?value:[];
const str=value=>String(value??'').trim();
const flag=value=>value===true||value===1||value==='1'||String(value||'').toLowerCase()==='true';

export function isMarketplaceCategorySelfHidden01258(category){
  return flag(category?.attributes?.storefrontHidden01258);
}

export function getMarketplaceCategoryVisibility01258(state={},categoryOrId=''){
  const categories=arr(state?.categories),map=new Map(categories.map(category=>[str(category?.id),category]));
  const category=typeof categoryOrId==='object'&&categoryOrId?categoryOrId:map.get(str(categoryOrId));
  if(!category)return Object.freeze({exists:false,selfHidden:false,ancestorHidden:false,hidden:false,hiddenById:''});
  const selfHidden=isMarketplaceCategorySelfHidden01258(category);
  let parentId=str(category?.parentId),ancestorHidden=false,hiddenById='',guard=new Set();
  while(parentId&&!guard.has(parentId)){
    guard.add(parentId);const parent=map.get(parentId);if(!parent)break;
    if(isMarketplaceCategorySelfHidden01258(parent)){ancestorHidden=true;hiddenById=str(parent.id);break;}
    parentId=str(parent.parentId);
  }
  return Object.freeze({exists:true,selfHidden,ancestorHidden,hidden:selfHidden||ancestorHidden,hiddenById:selfHidden?str(category.id):hiddenById});
}

export function isMarketplaceCategoryStorefrontVisible01258(state={},categoryOrId=''){
  return !getMarketplaceCategoryVisibility01258(state,categoryOrId).hidden;
}

export function isMarketplaceProductStorefrontVisible01258(state={},product={}){
  const ids=arr(product?.categoryIds).map(str).filter(Boolean);
  if(!ids.length)return true;
  return ids.some(id=>isMarketplaceCategoryStorefrontVisible01258(state,id));
}
