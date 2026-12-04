import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseActivatedCrmStore01682 as choose} from '../src/crm-direct-login-core-01682.mjs';
const manager={storeId:'store_managed',role:'manager'},owner={storeId:'store_own',role:'owner'};
test('no activated authorized store means no login',()=>assert.throws(()=>choose([]),/CRM_ACTIVATION_OR_ACCESS_REQUIRED/));
test('multiple eligible stores require explicit selection, never owner default',()=>{assert.equal(choose([owner,manager]).selectStore,true);assert.equal(choose([owner,manager],manager.storeId).scope,manager);});
test('unlisted store rejected without fallback',()=>assert.throws(()=>choose([manager],owner.storeId),/CRM_ENTRY_DENIED/));
test('single eligible store can be selected directly',()=>assert.equal(choose([manager]).scope,manager));
