import test from 'node:test';
import assert from 'node:assert/strict';
import {CRM_PERMISSIONS_01677,normalizeCrmPermissions01677,normalizeSharedRoleInput01677,mergeAccessGrants01597} from '../src/access-policy-core-01597.mjs';
import {createAccessPolicyService01597} from '../src/access-policy-service-01597.mjs';
const owner={accountId:'account_test',workspaceId:'workspace_test',storeId:'store_test',role:'owner'};
const member='member_0123456789abcdefabcd', user='usr_0123456789abcdefabcd', actor='usr_abcdefabcdefabcdefab';
const valid=['crm.page.enter','crm.page.all_orders'];
const qrows=rows=>({rows,rowCount:rows.length});
function mock({allowMember=true,memberOwner=false,grants=[],failInsert=false}={}){
 const events=[];
 const c={async query(sql,params=[]){events.push({sql,params});
  if(sql.includes('SELECT m.id,m.user_id FROM platform_memberships'))return qrows(allowMember?[{id:member,user_id:user}]:[]);
  if(sql.includes("AND role='owner'"))return qrows(memberOwner?[{}]:[]);
  if(sql.includes('SELECT r.permissions FROM platform_role_assignments'))return qrows(grants.length?[{permissions:grants}]:[]);
  if(sql.includes('INSERT INTO platform_custom_roles'))return qrows(failInsert?[]:[{id:params[0]}]);
  return qrows([]);
 }};
 return {events,service:createAccessPolicyService01597({run:fn=>fn(c)})};
}
test('01677 separate vocabulary, unknown permissions and mixed builder grants rejected',()=>{
 assert.equal(CRM_PERMISSIONS_01677.length,20);
 assert.deepEqual(normalizeCrmPermissions01677([...valid,valid[0]]),[...valid].sort());
 assert.throws(()=>normalizeCrmPermissions01677(['shop.orders.view']),{code:'ST_CRM_PERMISSION_INVALID_01677'});
 assert.throws(()=>normalizeSharedRoleInput01677({name:'test role',permissions:valid}),{code:'ST_CRM_USE_ACCESS_CENTER_01677'});
 assert.deepEqual(mergeAccessGrants01597([{scopeKind:'crm',status:'active',roleStatus:'active',permissions:valid,roleId:'crm-role'}]).permissions,[]);
});
test('01677 manager cannot edit CRM access; invalid target is denied',async()=>{
 const {service}=mock({allowMember:false});
 await assert.rejects(service.setCrmMemberAccess01677({...owner,role:'manager'},actor,member,{permissions:valid}),{statusCode:403});
 await assert.rejects(service.crmMemberAccess01677(owner,member),{statusCode:403});
});
test('01677 owner is not configurable as a manager',async()=>{
 const {service}=mock({memberOwner:true});
 await assert.rejects(service.crmMemberAccess01677(owner,member),{code:'ST_CRM_OWNER_IMPLICIT_01677'});
});
test('01677 save uses current Store and CRM scope only, writes audit, never enrolls Builder',async()=>{
 const {service,events}=mock();
 const out=await service.setCrmMemberAccess01677(owner,actor,member,{permissions:valid,storeId:'evil'});
 assert.deepEqual(out.permissions,[...valid].sort());assert.equal(out.storeId,owner.storeId);
 assert.ok(events.some(e=>e.sql.includes("NULL,'crm'")&&e.params.includes(owner.storeId)));
 assert.ok(events.some(e=>e.params.includes('access.crm.update')));
 assert.ok(!events.some(e=>e.sql.includes('platform_access_enrollments')));
 assert.equal(events.at(-1).sql,'COMMIT');
});
test('01677 revoke clears CRM assignments only, preserving Builder and role identity',async()=>{
 const {service,events}=mock({grants:valid});
 await service.setCrmMemberAccess01677(owner,actor,member,{permissions:[]});
 const revoke=events.find(e=>e.sql.startsWith('UPDATE platform_role_assignments'));
 assert.match(revoke.sql,/scope_kind='crm'/);assert.equal(revoke.params[3],true);
 assert.ok(!events.some(e=>e.sql.includes('INSERT INTO platform_custom_roles')));
 assert.equal(events.at(-1).sql,'COMMIT');
});
test('01677 failed upsert rolls back without assignments',async()=>{
 const {service,events}=mock({failInsert:true});
 await assert.rejects(service.setCrmMemberAccess01677(owner,actor,member,{permissions:valid}),{code:'ST_CRM_ROLE_CONFLICT_01677'});
 assert.equal(events.at(-1).sql,'ROLLBACK');
 assert.ok(!events.some(e=>e.sql.includes('INSERT INTO platform_role_assignments')));
});
test('01677 self-access explicit only, owner retains all, no fallback',async()=>{
 const {service,events}=mock({grants:[...valid,'shop.orders.view']});
 assert.deepEqual((await service.myCrmAccess01677({...owner,role:'manager'},user)).permissions,[...valid].sort());
 assert.equal((await service.myCrmAccess01677(owner,user)).permissions.length,20);
 assert.ok(events.some(e=>e.sql.includes("a.scope_kind='crm'")&&e.params.includes(user)&&e.params.includes(owner.storeId)));
 assert.deepEqual((await mock().service.myCrmAccess01677({...owner,role:'manager'},user)).permissions,[]);
});
