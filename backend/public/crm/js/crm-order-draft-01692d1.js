// Local crash-recovery draft. Only open after server-authenticated policy.
// No auth tokens. Scope by account, store and user; no cross-user recovery.
export function openOrderDraft01692D1(scope,storage=globalThis.localStorage,group=null){
 const {accountId,storeId,userId}=scope||{};
 if(!accountId||!storeId||!userId)throw Error('CRM_DRAFT_SCOPE_REQUIRED_01692D1');
 const key='st.crm.order.draft.v1:'+JSON.stringify([accountId,storeId,userId,group]);
 let previous=storage.getItem(key);
 let initial=null;
 if(previous!==null){initial=JSON.parse(previous);if(initial?.version!==1||!initial.fields||!initial.picker||!Array.isArray(initial.picker.order)||!Array.isArray(initial.picker.entries))throw Error('CRM_DRAFT_INVALID_01692D1');}
 const check=()=>{if(storage.getItem(key)!==previous)throw Error('CRM_DRAFT_OTHER_TAB_01692D1');};
 return {initial,save(state){check();const next=JSON.stringify({...state,version:1});storage.setItem(key,next);previous=next;},clear(){check();storage.removeItem(key);previous=null;}};
}
