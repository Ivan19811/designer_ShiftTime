// Shared fail-closed store selection, independently testable.
export function chooseActivatedCrmStore01682(eligible,requested='') {
 const fail=code=>{throw Object.assign(new Error(code),{statusCode:403});};
 if(!eligible.length)fail('CRM_ACTIVATION_OR_ACCESS_REQUIRED_01682');
 if(!requested&&eligible.length>1)return {selectStore:true,stores:eligible.map(x=>({storeId:x.storeId,storeName:x.storeName,accountName:x.accountName,role:x.role}))};
 const scope=requested?eligible.find(x=>x.storeId===requested):eligible[0];
 if(!scope)fail('CRM_ENTRY_DENIED_01682');
 return {scope};
}
