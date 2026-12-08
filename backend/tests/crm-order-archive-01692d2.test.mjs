import test from 'node:test';import assert from 'node:assert/strict';import {generateKeyPairSync} from 'node:crypto';
import {ARCHIVE_HEADERS,archiveSnapshot01692D2,validateArchive01692D2,planArchive01692D2,validateArchiveBatch01692E2,checkArchiveBatch01692E2,planArchiveBatch01692E2} from '../src/crm-order-archive-01692d2.mjs';
import {createCrmSecureData01684,makeSheetsReader01684} from '../src/crm-secure-data-01684.mjs';
const head=Array(49).fill('');Object.assign(head,{0:1675,1:1,2:1,3:'BORO',4:'Test',5:'Тест',6:'Ім’я',8:'0501234567',13:46361,21:'Сковорода',22:'40',25:500,26:300,27:800,33:600,34:400,35:1000,36:1000,37:400,38:400,48:1675});const tail=Array(49).fill('');Object.assign(tail,{21:'Кришка',22:'40',25:100,26:100,27:200,48:1675});const neighbor=Array(49).fill('');Object.assign(neighbor,{0:1676,21:'Тест',48:1676});const header=Array(49).fill('');Object.assign(header,{0:'ID',21:'Товар',48:'Замовлення'});
const sheet=(id,rows,cols=49,rowCount=10)=>({sheetId:id,columnCount:cols,rowCount,raw:structuredClone(rows),formulas:structuredClone(rows),formatted:rows.map(r=>r.map(String))});const main=sheet(0,[[],header,head,tail,neighbor]),archive=sheet(1,[[],header]);const identity={storeId:'s',userId:'u'};const req=(action,source)=>validateArchive01692D2({action,orderGroup:'1675',revision:archiveSnapshot01692D2(source,'1675',action==='restore').revision,requestId:'12345678-1234-4123-8123-123456789abc'});
const plan=(over={})=>planArchive01692D2({main,archive,input:req('archive',main),identity,...over});
test('archive group in a single batch, preserve typed values, phone, finance and AW; only selected rows deleted',()=>{const p=plan();assert.equal(p.count,2);assert.deepEqual(p.requests[0].appendDimension,{sheetId:1,dimension:'COLUMNS',length:5});const hdr=p.requests[1].updateCells;assert.deepEqual(hdr.rows[0].values.map(c=>c.userEnteredValue.stringValue),ARCHIVE_HEADERS);const copy=p.requests.find(x=>x.copyPaste).copyPaste;assert.equal(copy.pasteType,'PASTE_FORMAT');assert.equal(copy.source.startRowIndex,2);assert.equal(copy.destination.sheetId,1);const rows=p.requests.at(-2).updateCells.rows;assert.equal(rows[0].values[8].userEnteredValue.stringValue,'0501234567');assert.equal(rows[0].values[35].userEnteredValue.numberValue,1000);assert.equal(rows[1].values[48].userEnteredValue.numberValue,1675);assert.equal(rows[0].values[50].userEnteredValue.stringValue,'1675');assert.deepEqual(p.requests.at(-1).deleteDimension.range,{sheetId:0,dimension:'ROWS',startIndex:2,endIndex:4});assert.equal(main.raw[4][0],1676);});
test('blank archive initialized with original header; destination grid expands',()=>{const p=plan({archive:sheet(1,[],49,2)});assert.equal(p.requests[1].copyPaste.pasteType,'PASTE_NORMAL');assert.ok(p.requests.some(x=>x.appendDimension?.dimension==='ROWS'&&x.appendDimension.length===2));});
test('restore original values only, no archive service fields; append to active sheet and remove exact archive group',()=>{const archived=sheet(1,[[],[...header,...ARCHIVE_HEADERS],...([head,tail].map(r=>[...r,'date','1675','CRM:u','id','note']))],54),active=sheet(0,[[],header,neighbor]);const p=planArchive01692D2({input:req('restore',archived),main:active,archive:archived,identity});assert.equal(p.requests[0].copyPaste.destination.startRowIndex,3);assert.equal(p.requests[1].updateCells.rows[0].values.length,49);assert.equal(p.requests[1].updateCells.rows[0].values[0].userEnteredValue.numberValue,1675);assert.equal(p.requests[2].deleteDimension.range.sheetId,1);});
test('reject duplicate destination AW, stale revision, disjoint/ambiguous group, incorrect archive header and unsupported data',()=>{assert.throws(()=>plan({archive:sheet(1,[[],header,head])}),/DUPLICATE/);assert.throws(()=>plan({input:{...req('archive',main),revision:'a'.repeat(64)}}),/CONFLICT/);assert.throws(()=>archiveSnapshot01692D2(sheet(0,[[],header,head,neighbor,tail]),'1675'),/AMBIGUOUS/);assert.throws(()=>plan({archive:sheet(1,[[],['bad']])}),/SCHEMA/);for(const col of [39,42,49]){const h=structuredClone(head);h[col]='blocked';assert.throws(()=>archiveSnapshot01692D2(sheet(0,[[],header,h,tail],54),'1675'),/LOCKED/);}const formula=structuredClone(main);formula.formulas[2][35]='=SUM(AB3:AB4)';assert.throws(()=>archiveSnapshot01692D2(formula,'1675'),/LOCKED/);});
test('archive operations require owner, TEST, explicit confirmed sheet and archive flag; readback redacts finance after revocation',async()=>{for(const [role,flag,confirm,target] of [['owner',true,true,'test'],['user',true,true,'test'],['owner',false,true,'test'],['owner',true,false,'test'],['owner',true,true,'production']]){let calls=0;const id='test_sheet_1234567890123456';const api=createCrmSecureData01684({env:{CRM_TEST_SHEET_ID_01685:id,CRM_TEST_DATA_ENABLED_01685:'true',CRM_TEST_ORDER_CREATE_ENABLED_01692D:'true',CRM_TEST_ORDER_CREATE_SHEET_ID_01692D:confirm?id:'wrong',CRM_TEST_ORDER_UPDATE_ENABLED_01692D1:'true',CRM_TEST_ORDER_ARCHIVE_ENABLED_01692D2:String(flag)},sessionTarget:async()=>target,restore:async()=>({scope:{storeId:'s',userId:'u',accountId:'a',role}}),policy:async()=>({storeId:'s',userId:'u',accountId:'a',scopeRole:role,permissions:['crm.page.enter','crm.page.all_orders','crm.page.nova_poshta']}),withWriteLock:async fn=>fn(),readArchive:async()=>[{id:'1675',purchase:'500',profit:'300'}],moveArchive:async(input,identity,recheck)=>{await recheck();calls++;return {ok:true};}});const context={session:{userId:'u',sessionId:'ss'},storeId:'s',origin:'https://shifttime-crm-test.netlify.app'};const write={...context,operation:'order-archive',method:'POST',body:req('archive',main)};const read={...context,operation:'archived-orders',method:'GET'};if(role==='owner'&&flag&&confirm&&target==='test'){assert.equal((await api(write)).ok,true);assert.deepEqual((await api(read)).rows,[{id:'1675'}]);assert.equal(calls,1);}else{await assert.rejects(()=>api(write));await assert.rejects(()=>api(read));assert.equal(calls,0);}}});
test('Sheets adapter confirms lost acknowledgment via metadata without second move',async()=>{const {privateKey}=generateKeyPairSync('rsa',{modulusLength:2048,privateKeyEncoding:{type:'pkcs8',format:'pem'},publicKeyEncoding:{type:'spki',format:'pem'}});let meta=null,writes=0;const r=makeSheetsReader01684({env:{CRM_TEST_SHEET_ID_01685:'test_sheet_1234567890123456',CRM_TEST_GOOGLE_SERVICE_ACCOUNT_JSON_01685:JSON.stringify({type:'service_account',client_email:'crm@test.iam.gserviceaccount.com',private_key:privateKey})},fetcher:async(url,opts)=>{const ok=x=>({ok:true,json:async()=>x});if(url.includes('oauth2'))return ok({access_token:'mock'});if(url.includes('developerMetadata:search'))return ok({matchedDeveloperMetadata:meta?[{developerMetadata:meta}]:[]});if(url.includes('fields=sheets'))return ok({sheets:[{properties:{title:'Замовлення',sheetId:0,gridProperties:{rowCount:10,columnCount:49}}},{properties:{title:'Видалені замовлення',sheetId:1,gridProperties:{rowCount:10,columnCount:49}}}]});if(url.includes('/values:batchGet')){const q=new URL(url),mode=q.searchParams.get('valueRenderOption');assert.equal(q.searchParams.getAll('ranges').length,2);return ok({valueRanges:[main,archive].map(source=>({values:mode==='FORMATTED_VALUE'?source.formatted:mode==='FORMULA'?source.formulas:source.raw}))});}if(url.endsWith(':batchUpdate')){writes++;const p=JSON.parse(opts.body).requests;assert.ok(p.some(x=>x.copyPaste));assert.ok(p.some(x=>x.deleteDimension));meta=p.at(-1).createDeveloperMetadata.developerMetadata;assert.equal(meta.metadataKey,'shifttime.crm.archive.v1');throw Error('response lost');}throw Error('unexpected');}});const input=req('archive',main);assert.equal((await r.moveArchive(input,identity,async()=>{})).orderGroup,'1675');assert.equal((await r.moveArchive(input,identity,async()=>{})).replayed,true);assert.equal(writes,1);});

test('batch archive: all groups preflight, one atomic move, offsets and bottom-up deletion; duplicate prevents entire batch',()=>{
 const input=validateArchiveBatch01692E2({action:'archive',groups:['1675','1676']},{check:true});
 const checked=checkArchiveBatch01692E2({main,archive,input});assert.deepEqual(checked.map(x=>x.count),[2,1]);
 const body=validateArchiveBatch01692E2({action:'archive',items:checked.map(({orderGroup,revision})=>({orderGroup,revision})),requestId:'12345678-1234-4123-8123-123456789abc'});
 const p=planArchiveBatch01692E2({main,archive,input:body,identity});assert.equal(p.count,3);assert.deepEqual(p.groups,['1675','1676']);
 assert.deepEqual(p.requests.filter(x=>x.copyPaste).map(x=>x.copyPaste.destination.startRowIndex),[2,4]);
 assert.deepEqual(p.requests.filter(x=>x.deleteDimension).map(x=>x.deleteDimension.range.startIndex),[4,2]);
 const different=structuredClone(neighbor);different[21]='Інший товар';const duplicate=sheet(1,[[],header,different]);assert.equal(checkArchiveBatch01692E2({main,archive:duplicate,input})[1].error,'CRM_ARCHIVE_DUPLICATE_01692D2');assert.throws(()=>planArchiveBatch01692E2({main,archive:duplicate,input:body,identity}),/DUPLICATE/);
 assert.throws(()=>validateArchiveBatch01692E2({action:'archive',groups:['1675','1675']},{check:true}),/INPUT/);
 const stale={...body,items:[body.items[0],{...body.items[1],revision:'a'.repeat(64)}]};assert.throws(()=>planArchiveBatch01692E2({main,archive,input:stale,identity}),/CONFLICT/);
});
test('bulk restore retains original row content and removes exact archive ranges',()=>{
 const archived=sheet(1,[[],[...header,...ARCHIVE_HEADERS],...[head,tail,neighbor].map(r=>[...r,'date',String(r[48]),'CRM:u','id','note'])],54);
 const active=sheet(0,[[],header]);const input={action:'restore',groups:['1676','1675']};
 const checked=checkArchiveBatch01692E2({main:active,archive:archived,input});assert.deepEqual(checked.map(x=>x.count),[1,2]);
 const p=planArchiveBatch01692E2({main:active,archive:archived,input:{action:'restore',items:checked,requestId:'12345678-1234-4123-8123-123456789abc'},identity});
 assert.deepEqual(p.requests.filter(x=>x.deleteDimension).map(x=>x.deleteDimension.range.startIndex),[4,2]);assert.ok(p.requests.filter(x=>x.updateCells).every(x=>x.updateCells.rows.every(r=>r.values.length===49)));
});
test('batch Sheets adapter uses two ranges per read, one mutation for 2 groups and metadata replay without another write',async()=>{
 const {privateKey}=generateKeyPairSync('rsa',{modulusLength:2048,privateKeyEncoding:{type:'pkcs8',format:'pem'},publicKeyEncoding:{type:'spki',format:'pem'}});let writes=0,reads=0,metadata=null;
 const r=makeSheetsReader01684({env:{CRM_TEST_SHEET_ID_01685:'test_sheet_1234567890123456',CRM_TEST_GOOGLE_SERVICE_ACCOUNT_JSON_01685:JSON.stringify({type:'service_account',client_email:'crm@test.iam.gserviceaccount.com',private_key:privateKey})},fetcher:async(url,opts)=>{
  const ok=x=>({ok:true,json:async()=>x});if(url.includes('oauth2'))return ok({access_token:'mock'});if(url.includes('developerMetadata:search'))return ok({matchedDeveloperMetadata:metadata?[{developerMetadata:metadata}]:[]});
  if(url.includes('fields=sheets')){reads++;return ok({sheets:[{properties:{title:'Замовлення',sheetId:0,gridProperties:{rowCount:10,columnCount:49}}},{properties:{title:'Видалені замовлення',sheetId:1,gridProperties:{rowCount:10,columnCount:49}}}]});}
  if(url.includes('/values:batchGet')){reads++;const q=new URL(url),mode=q.searchParams.get('valueRenderOption');assert.equal(q.searchParams.getAll('ranges').length,2);return ok({valueRanges:[main,archive].map(source=>({values:mode==='FORMATTED_VALUE'?source.formatted:mode==='FORMULA'?source.formulas:source.raw}))});}
  if(url.endsWith(':batchUpdate')){writes++;const p=JSON.parse(opts.body).requests;assert.equal(p.filter(x=>x.deleteDimension).length,2);metadata=p.at(-1).createDeveloperMetadata.developerMetadata;return ok({});}throw Error('unexpected');}});
 const checked=(await r.checkArchiveBatch({action:'archive',groups:['1675','1676']})).items;assert.equal(reads,4);
 const input=validateArchiveBatch01692E2({action:'archive',items:checked.map(({orderGroup,revision})=>({orderGroup,revision})),requestId:'12345678-1234-4123-8123-123456789abc'});
 const result=await r.moveArchiveBatch(input,identity,async()=>{});assert.deepEqual(result.groups,['1675','1676']);assert.equal(reads,8);assert.equal(writes,1);assert.equal((await r.moveArchiveBatch(input,identity,async()=>{})).replayed,true);assert.equal(writes,1);assert.equal(reads,8);
});

test('bulk routes deny worker or production before Sheets I/O',async()=>{
 for(const [role,target] of [['worker','test'],['owner','production']]){
  const id='test_sheet_1234567890123456',api=createCrmSecureData01684({env:{CRM_TEST_SHEET_ID_01685:id,CRM_TEST_DATA_ENABLED_01685:'true',CRM_TEST_ORDER_CREATE_ENABLED_01692D:'true',CRM_TEST_ORDER_CREATE_SHEET_ID_01692D:id,CRM_TEST_ORDER_UPDATE_ENABLED_01692D1:'true',CRM_TEST_ORDER_ARCHIVE_ENABLED_01692D2:'true'},sessionTarget:async()=>target,restore:async()=>({scope:{storeId:'s',userId:'u',accountId:'a',role}}),policy:async()=>({storeId:'s',userId:'u',accountId:'a',scopeRole:role,permissions:['crm.page.enter','crm.page.all_orders','crm.page.nova_poshta']}),withWriteLock:async()=>{assert.fail('lock acquired for denied request');}});
  const context={session:{userId:'u',sessionId:'ss'},storeId:'s',origin:target==='test'?'https://shifttime-crm-test.netlify.app':'https://crm.shifttime.com.ua',method:'POST'};
  await assert.rejects(()=>api({...context,operation:'order-archive-batch-check',body:{action:'archive',groups:['1675']}}),/DENIED|LOCKED/);await assert.rejects(()=>api({...context,operation:'order-archive-batch',body:{}}),/DENIED|LOCKED/);
 }
});
test('Google rate limit on read is retried, terminal upstream status is preserved without payload',async()=>{
 const {privateKey}=generateKeyPairSync('rsa',{modulusLength:2048,privateKeyEncoding:{type:'pkcs8',format:'pem'},publicKeyEncoding:{type:'spki',format:'pem'}});let reads=0;const env={CRM_TEST_SHEET_ID_01685:'test_sheet_1234567890123456',CRM_TEST_GOOGLE_SERVICE_ACCOUNT_JSON_01685:JSON.stringify({type:'service_account',client_email:'crm@test.iam.gserviceaccount.com',private_key:privateKey})};
 const r=makeSheetsReader01684({env,fetcher:async url=>{if(url.includes('oauth2'))return {ok:true,json:async()=>({access_token:'mock'})};reads++;return reads===1?{ok:false,status:429,json:async()=>({error:{status:'RESOURCE_EXHAUSTED',message:'private data'}})}:{ok:true,json:async()=>({values:[head,tail]})};}});assert.equal((await r()).length,2);assert.equal(reads,2);
 const bad=makeSheetsReader01684({env,fetcher:async url=>url.includes('oauth2')?{ok:true,json:async()=>({access_token:'mock'})}:{ok:false,status:403,json:async()=>({error:{status:'PERMISSION_DENIED',message:'private data'}})}});await assert.rejects(()=>bad(),e=>e.upstreamStatus===403&&e.upstreamReason==='PERMISSION_DENIED'&&!e.message.includes('private data'));
});


test('exact duplicate is reconciled only after explicit confirmation: preserve archive values and metadata, no second copy',()=>{
 const archived=sheet(1,[[],[...header,...ARCHIVE_HEADERS],...[head,tail].map(r=>[...r,'old date','1675','CRM:u','old id','old note'])],54);
 const checked=checkArchiveBatch01692E2({main,archive:archived,input:{action:'archive',groups:['1675','1676']}});
 assert.equal(checked[0].alreadyPresent,true);assert.equal(checked[0].count,2);assert.equal(checked[1].alreadyPresent,undefined);
 const input={action:'archive',items:checked.map(({orderGroup,revision})=>({orderGroup,revision})),requestId:'12345678-1234-4123-8123-123456789abc'};
 const p=planArchiveBatch01692E2({main,archive:archived,input,identity});assert.equal(p.count,3);
 assert.equal(p.requests.filter(x=>x.copyPaste).length,1);assert.equal(p.requests.filter(x=>x.copyPaste)[0].copyPaste.source.startRowIndex,4);
 assert.equal(p.requests.filter(x=>x.updateCells).length,1);assert.equal(p.requests.find(x=>x.updateCells).updateCells.start.rowIndex,4);
 assert.deepEqual(p.requests.filter(x=>x.deleteDimension).map(x=>x.deleteDimension.range.startIndex),[4,2]);
 const only=planArchiveBatch01692E2({main,archive:archived,input:{...input,items:[input.items[0]]},identity});assert.equal(only.requests.length,1);assert.equal(only.requests[0].deleteDimension.range.sheetId,0);
 assert.equal(archived.raw[2][49],'old date');
 const changed=structuredClone(archived);changed.raw[2][54]='unexpected';changed.formatted[2][54]='unexpected';assert.throws(()=>planArchiveBatch01692E2({main,archive:changed,input,identity}),/DUPLICATE/);
 const changedMetadata=structuredClone(archived);changedMetadata.raw[2][53]='changed note';changedMetadata.formulas[2][53]='changed note';changedMetadata.formatted[2][53]='changed note';assert.throws(()=>planArchiveBatch01692E2({main,archive:changedMetadata,input,identity}),/CONFLICT/);
 const changedData=structuredClone(archived);changedData.raw[2][27]=999;changedData.formulas[2][27]=999;changedData.formatted[2][27]='999';assert.equal(checkArchiveBatch01692E2({main,archive:changedData,input:{action:'archive',groups:['1675']}})[0].error,'CRM_ARCHIVE_DUPLICATE_01692D2');
});
test('duplicate with missing rows, ambiguous destination, or different typed values is never reconciled',()=>{
 const variants=[sheet(1,[[],header,head]),sheet(1,[[],header,head,tail,head,tail]),sheet(1,[[],header,head,neighbor,tail])];
 const altered=structuredClone(head);altered[27]='800';variants.push(sheet(1,[[],header,altered,tail]));
 for(const archive of variants)assert.equal(checkArchiveBatch01692E2({main,archive,input:{action:'archive',groups:['1675']}})[0].error,'CRM_ARCHIVE_DUPLICATE_01692D2');
});
test('exact copy in active list allows restore without overwriting active rows; stale destination cannot be confirmed',()=>{
 const archived=sheet(1,[[],[...header,...ARCHIVE_HEADERS],...[head,tail].map(r=>[...r,'date','1675','CRM:u','id','note'])],54);
 const checked=checkArchiveBatch01692E2({main,archive:archived,input:{action:'restore',groups:['1675']}})[0];assert.equal(checked.alreadyPresent,true);
 const p=planArchiveBatch01692E2({main,archive:archived,input:{action:'restore',items:[{orderGroup:checked.orderGroup,revision:checked.revision}],requestId:'12345678-1234-4123-8123-123456789abc'},identity});assert.equal(p.requests.length,1);assert.equal(p.requests[0].deleteDimension.range.sheetId,1);
});

// Apply the relevant atomic batch requests to a typed test grid, not just inspect the plan.
function applyArchivePlan(main,archive,plan){
 const grids=new Map([[main.sheetId,structuredClone(main)],[archive.sheetId,structuredClone(archive)]]);
 for(const q of plan.requests){
  if(q.appendDimension){const d=q.appendDimension,g=grids.get(d.sheetId);if(d.dimension==='COLUMNS')g.columnCount+=d.length;else g.rowCount+=d.length;}
  if(q.updateCells){const d=q.updateCells,g=grids.get(d.start.sheetId);d.rows.forEach((r,i)=>{const ri=d.start.rowIndex+i;while(g.raw.length<=ri)g.raw.push([]);r.values.forEach((cell,j)=>{const v=cell.userEnteredValue;g.raw[ri][d.start.columnIndex+j]=v?(v.numberValue??v.boolValue??v.stringValue):'';});});}
  if(q.deleteDimension){const d=q.deleteDimension.range;grids.get(d.sheetId).raw.splice(d.startIndex,d.endIndex-d.startIndex);}
 }
 for(const g of grids.values()){g.formulas=structuredClone(g.raw);g.formatted=g.raw.map(r=>Array.from(r,v=>String(v??'')));}
 return [...grids.values()];
}
test('conflict resolution preserves BOTH versions with unique IDs; choice and stale dual revision enforced',()=>{
 const old=structuredClone(head);old[21]='Стара сковорода';old[27]=700;old[35]=900;
 const dest=sheet(1,[[],[...header,...ARCHIVE_HEADERS],...[old,tail].map(r=>[...r,'old date','1675','CRM:u','old request','old note'])],54);
 const preflight=checkArchiveBatch01692E2({main,archive:dest,input:{action:'archive',groups:['1675']}})[0];assert.equal(preflight.error,'CRM_ARCHIVE_DUPLICATE_01692D2');assert.equal(preflight.conflict.active.items[0].price,'800');assert.equal(preflight.conflict.archived.items[0].price,'700');assert.equal(preflight.conflict.active.itemTotal,1000);assert.ok(preflight.conflict.columns.includes('AB'));assert.equal(preflight.conflict.active.purchase,undefined);
 const id='12345678-1234-4123-8123-123456789abc';
 for(const resolution of ['keep-archive','replace-archive','keep-both']){
  const input=validateArchiveBatch01692E2({action:'archive',requestId:id,items:[{orderGroup:'1675',revision:preflight.revision,resolution}]});
  const p=planArchiveBatch01692E2({input,main,archive:dest,identity});const [a,b]=applyArchivePlan(main,dest,p);
  assert.equal(a.raw.length,3);assert.equal(a.raw[2][0],1676);assert.equal(b.raw.length,6);
  const canonical=b.raw.filter(r=>String(r[48])==='1675'),secondary=b.raw.filter(r=>String(r[48])==='1677');assert.equal(canonical.length,2);assert.equal(secondary.length,2);
  assert.equal(canonical[0][27],resolution==='replace-archive'?800:700);assert.equal(secondary[0][27],resolution==='replace-archive'?700:800);assert.equal(secondary[0][0],1677);assert.equal(secondary[1][0],'');assert.equal(secondary[0][50],'1677');assert.equal(secondary[0][8],head[8]);assert.match(secondary[0][53],new RegExp('^CRM_CONFLICT_'+(resolution==='keep-both'?'COPY':'HISTORY')+':1675;'));
  if(resolution==='replace-archive')assert.match(secondary[0][53],/old note$/);else assert.deepEqual(canonical,dest.raw.slice(2));
  const restore=checkArchiveBatch01692E2({main:a,archive:b,input:{action:'restore',groups:['1677']}})[0];assert.equal(restore.error,resolution==='keep-both'?undefined:'CRM_ARCHIVE_HISTORY_01692D2');
  const changed=structuredClone(dest);changed.raw[2][27]=1;assert.throws(()=>planArchiveBatch01692E2({input,main,archive:changed,identity}),/CONFLICT/);
 }
 assert.throws(()=>planArchiveBatch01692E2({input:{action:'archive',requestId:id,items:[{orderGroup:'1675',revision:preflight.revision}]},main,archive:dest,identity}),/DUPLICATE/);
 assert.throws(()=>validateArchiveBatch01692E2({action:'restore',requestId:id,items:[{orderGroup:'1675',revision:preflight.revision,resolution:'keep-both'}]}),/INPUT/);
});
test('multiple resolved conflicts reserve different IDs in a single write; ambiguous or dispatched records remain blocked',()=>{
 const h=structuredClone(head),n=structuredClone(neighbor);h[27]=777;n[21]='Змінено';
 const dest=sheet(1,[[],header,h,tail,n]);const checks=checkArchiveBatch01692E2({main,archive:dest,input:{action:'archive',groups:['1675','1676']}});const input=validateArchiveBatch01692E2({action:'archive',requestId:'12345678-1234-4123-8123-123456789abc',items:checks.map(c=>({orderGroup:c.orderGroup,revision:c.revision,resolution:'keep-both'}))});
 const [a,b]=applyArchivePlan(main,dest,planArchiveBatch01692E2({main,archive:dest,input,identity}));assert.equal(a.raw.length,2);assert.deepEqual(b.raw.slice(5).filter(r=>r[0]).map(r=>r[0]),[1677,1678]);
 const shipped=structuredClone(h);shipped[39]='20451234567890';const bad=sheet(1,[[],header,shipped,tail]);const c=checkArchiveBatch01692E2({main,archive:bad,input:{action:'archive',groups:['1675']}})[0];assert.equal(c.conflict,undefined);assert.equal(c.error,'CRM_ARCHIVE_DUPLICATE_01692D2');assert.throws(()=>planArchiveBatch01692E2({main,archive:bad,input:{...input,items:[input.items[0]]},identity}),/DUPLICATE/);
});
