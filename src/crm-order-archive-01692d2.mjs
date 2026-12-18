import {createHash} from 'node:crypto';
import {createIdentity01692D} from './crm-order-create-01692d.mjs';
const s=v=>String(v??'').trim();
const fail=(code,statusCode=409)=>Object.assign(new Error('CRM_ARCHIVE_'+code+'_01692D2'),{statusCode});
export const archiveVersion01692E2C=v=>{const m=String(v??'').match(/^CRM_CONFLICT_(HISTORY|COPY):([0-9]{1,15})(?:;|$)/);return m?{archiveHistory:m[1]==='HISTORY',archiveOrigin:m[2]}:null;};
const resolutions=new Set(['keep-archive','replace-archive','keep-both']);
export const ARCHIVE_HEADERS=['DELETED_AT','DELETED_ORDER_GROUP','DELETED_SOURCE','DELETED_DIAGNOSTIC_ID','DELETE_NOTE'];
export function validateArchive01692D2(input){
 if(!input||typeof input!=='object'||Object.keys(input).length!==4||!['archive','restore'].includes(input.action)||typeof input.orderGroup!=='string'||!/^\d{1,15}$/.test(input.orderGroup)||typeof input.revision!=='string'||! /^[a-f0-9]{64}$/.test(input.revision)||typeof input.requestId!=='string'||! /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(input.requestId))throw fail('INPUT',400);
 return {action:input.action,orderGroup:input.orderGroup,revision:input.revision,requestId:input.requestId.toLowerCase()};
}
export function archiveIdentity01692D2(input,identity){return {...createIdentity01692D({...input,requestId:'archive:'+input.requestId},identity),key:'shifttime.crm.archive.v1'};}
const has=v=>v!==undefined&&v!==null&&v!=='';
const extra=(r,start)=>r.slice(start).some(has);
const headerOk=r=>s(r?.[0])==='ID'&&s(r?.[21])==='Товар'&&!!s(r?.[48]);
export function archiveSchema01692D2(main,archive){
 const blank=archive.formatted.every(r=>!r.some(has))&&archive.raw.every(r=>!r.some(has))&&archive.formulas.every(r=>!r.some(has));
 if(!headerOk(main.formatted[1])||(!blank&&!headerOk(archive.formatted[1]))||main.columnCount<49||archive.columnCount<49)throw fail('SCHEMA');
 const h=(archive.formatted[1]||[]).slice(49,54),empty=!h.some(has);
 if(!empty&&ARCHIVE_HEADERS.some((v,i)=>s(h[i])!==v))throw fail('SCHEMA');
 if(empty&&archive.formatted.slice(2).some(r=>extra(r,49)))throw fail('SCHEMA');
 return {initialize:empty,blank};
}
export function archiveSnapshot01692D2(source,group,archived=false){
 if(typeof group!=='string'||!/^\d{1,15}$/.test(group))throw fail('INPUT',400);
 const matches=source.formatted.slice(2).map((r,i)=>({r,index:i+2})).filter(x=>s(x.r[48])===group);
 if(!matches.length)throw fail('NOT_FOUND',404);
 const start=matches[0].index, count=matches.length,head=matches[0].r;
 if(s(head[0])!==group||matches.some((x,i)=>x.index!==start+i||(i>0&&has(x.r[0])))||source.formatted.slice(2).some((r,i)=>s(r[0])===group&&i+2!==start))throw fail('AMBIGUOUS');
 const values=source.raw.slice(start,start+count),formulas=source.formulas.slice(start,start+count);
 if(values.length!==count||formulas.length!==count||values.some((r,i)=>s(r[48])!==group||extra(r,archived?54:49)||s(r[0])!==(i===0?group:''))||formulas.some(r=>r.some(v=>typeof v==='string'&&v.startsWith('='))))throw fail('LOCKED');
 // Do not move dispatched/settled orders, or rows with unexpected financial/shipment information.
 if(matches.some(({r})=>s(r[39])||s(r[42])||!['','комплектується','виготовляється'].includes(s(r[41]).toLowerCase())||/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}$/.test(s(r[43]))||r.slice(44,48).some(has)))throw fail('LOCKED');
 if(archived&&matches.some(({r})=>s(r[50])&&s(r[50])!==group))throw fail('AMBIGUOUS');
 if(archived&&matches.some(({r})=>archiveVersion01692E2C(r[53])?.archiveHistory))throw fail('HISTORY');
 const formatted=matches.map(x=>x.r);
 const revision=createHash('sha256').update(JSON.stringify([start,values,formulas,formatted])).digest('hex');
 return {start,count,values,formulas,formatted,revision};
}
const range=(sheetId,start,count,endColumnIndex)=>({sheetId,startRowIndex:start,endRowIndex:start+count,startColumnIndex:0,endColumnIndex});
const cells=rows=>rows.map(r=>({values:r.map(v=>!has(v)?{}:{userEnteredValue:typeof v==='number'?{numberValue:v}:typeof v==='boolean'?{boolValue:v}:{stringValue:String(v)}})}));
const write=(sheetId,rowIndex,columnIndex,rows)=>({updateCells:{start:{sheetId,rowIndex,columnIndex},rows:cells(rows),fields:'userEnteredValue'}});
// Single and bulk moves use the same planner. All groups are checked before any write.
export function validateArchiveBatch01692E2(input,{check=false}={}){
 const validGroup=g=>typeof g==='string'&&/^\d{1,15}$/.test(g);
 if(!input||typeof input!=='object'||Array.isArray(input)||!['archive','restore'].includes(input.action))throw fail('INPUT',400);
 if(check){if(Object.keys(input).length!==2||!Array.isArray(input.groups)||input.groups.length<1||input.groups.length>100||!input.groups.every(validGroup)||new Set(input.groups).size!==input.groups.length)throw fail('INPUT',400);return {action:input.action,groups:input.groups};}
 if(Object.keys(input).length!==3||!Array.isArray(input.items)||input.items.length<1||input.items.length>100)throw fail('INPUT',400);
 const items=input.items.map(i=>{if(!i||Object.keys(i).some(k=>!['orderGroup','revision','resolution'].includes(k))||!Object.hasOwn(i,'orderGroup')||!Object.hasOwn(i,'revision')||(Object.hasOwn(i,'resolution')&&(input.action!=='archive'||!resolutions.has(i.resolution))))throw fail('INPUT',400);const v=validateArchive01692D2({action:input.action,orderGroup:i.orderGroup,revision:i.revision,requestId:input.requestId});return {orderGroup:v.orderGroup,revision:v.revision,...(i.resolution?{resolution:i.resolution}:{})};});
 if(new Set(items.map(i=>i.orderGroup)).size!==items.length)throw fail('INPUT',400);
 return {action:input.action,items,requestId:input.requestId.toLowerCase()};
}
function checkedSnapshot(main,archive,action,group,{compare=false,resolution}={}){
 const restoring=action==='restore',from=restoring?archive:main,to=restoring?main:archive;
 const snap=archiveSnapshot01692D2(from,group,restoring);
 if(!to.formatted.slice(2).some(r=>s(r[48])===group||s(r[0])===group)){if(resolution)throw fail('CONFLICT');return snap;}
 // Only reconcile one complete, unambiguous, eligible group in each sheet.
 // Exact equality of typed values, formulas and displayed cells A:AW; no fuzzy match or overwrite.
 let other;try{other=archiveSnapshot01692D2(to,group,!restoring);}catch{throw fail('DUPLICATE');}
 const canonical=rows=>rows.map(r=>Array.from({length:49},(_,i)=>r[i]??''));
 const same=['values','formulas','formatted'].every(k=>JSON.stringify(canonical(snap[k]))===JSON.stringify(canonical(other[k])));
 if(!same){
  if(restoring)throw fail('DUPLICATE');
  const revision=createHash('sha256').update(JSON.stringify(['different-destination',snap.revision,other.revision])).digest('hex');
  if(resolution&&resolutions.has(resolution))return {...snap,revision,other,resolution};
  if(!compare)throw fail('DUPLICATE');
  const summarize=x=>{const r=x.formatted[0],prices=x.values.map(r=>s(r[27]));return {count:x.count,recipient:r.slice(5,8).map(s).filter(Boolean).join(' '),phone:s(r[8]),city:r.slice(14,20).map(s).filter(Boolean).join(', '),createdAt:s(r[13]),itemTotal:prices.every(v=>/^-?\d+(?:[.,]\d+)?$/.test(v))?prices.reduce((n,v)=>n+Number(v.replace(',','.')),0):null,items:x.formatted.slice(0,50).map(r=>({product:s(r[21]),size:s(r[22]),price:s(r[27]),description:s(r[23]),comment:s(r[24])}))};};
  const cols=[];for(let i=0;i<49;i++)if(['values','formulas','formatted'].some(k=>JSON.stringify(snap[k].map(r=>r[i]??''))!==JSON.stringify(other[k].map(r=>r[i]??'')))){let n=i+1,label='';while(n){n--;label=String.fromCharCode(65+n%26)+label;n=Math.floor(n/26);}cols.push(label);}
  return {...snap,revision,conflict:{revision,active:summarize(snap),archived:summarize(other),columns:cols}};
 }
 if(resolution)throw fail('CONFLICT');
 const revision=createHash('sha256').update(JSON.stringify(['identical-existing-destination',snap.revision,other.revision])).digest('hex');
 return {...snap,revision,alreadyPresent:true};
}
export function checkArchiveBatch01692E2({main,archive,input}){
 archiveSchema01692D2(main,archive);
 return input.groups.map(orderGroup=>{try{const snap=checkedSnapshot(main,archive,input.action,orderGroup,{compare:true});return {orderGroup,revision:snap.revision,count:snap.count,...(snap.alreadyPresent?{alreadyPresent:true}:{}),...(snap.conflict?{error:'CRM_ARCHIVE_DUPLICATE_01692D2',conflict:snap.conflict}:{})};}catch(e){if(!/^CRM_ARCHIVE_(NOT_FOUND|LOCKED|AMBIGUOUS|DUPLICATE|HISTORY)_01692D2$/.test(e.message))throw e;return {orderGroup,error:e.message};}});
}
export function planArchiveBatch01692E2({input,main,archive,identity,now=new Date()}){
 const {initialize,blank}=archiveSchema01692D2(main,archive),restoring=input.action==='restore',from=restoring?archive:main,to=restoring?main:archive;
 const snaps=input.items.map(i=>{const snap=checkedSnapshot(main,archive,input.action,i.orderGroup,{resolution:i.resolution});if(snap.revision!==i.revision)throw fail('CONFLICT');return {...snap,group:i.orderGroup};});
 const count=snaps.reduce((n,x)=>n+x.count,0),copyCount=snaps.filter(x=>!x.alreadyPresent).reduce((n,x)=>n+x.count,0),end=Math.max(2,to.raw.length,to.formatted.length,to.formulas.length),requests=[];
 if(copyCount&&!restoring&&to.columnCount<54)requests.push({appendDimension:{sheetId:to.sheetId,dimension:'COLUMNS',length:54-to.columnCount}});
 if(copyCount&&!restoring&&blank)requests.push({copyPaste:{source:range(main.sheetId,0,2,49),destination:range(archive.sheetId,0,2,49),pasteType:'PASTE_NORMAL',pasteOrientation:'NORMAL'}});
 if(copyCount&&!restoring&&initialize)requests.push(write(to.sheetId,1,49,[ARCHIVE_HEADERS]));
 if(end+copyCount>to.rowCount&&copyCount)requests.push({appendDimension:{sheetId:to.sheetId,dimension:'ROWS',length:end+copyCount-to.rowCount}});
 let dest=end;const stamp=now.toISOString();
 // Reserve a new numeric ID/AW across both sheets. Preserve the original group in archive metadata.
 // The noncanonical version remains stored; HISTORY copies cannot be restored accidentally.
 let maxId=0;if(snaps.some(x=>x.resolution))for(const source of [main,archive])for(const r of source.formatted.slice(2))for(const i of [0,48]){const v=s(r[i]);if(/^\d{1,15}$/.test(v))maxId=Math.max(maxId,Number(v));else if(v)throw fail('SCHEMA');}
 const allocate=()=>{if(maxId>=999999999999999)throw fail('SCHEMA');return ++maxId;};
 const versionNote=(kind,group,old='')=>{const value='CRM_CONFLICT_'+kind+':'+group+';'+String(old??'');if(value.length>49000)throw fail('LOCKED');return value;};
 const rekeyArchive=(other,newId,group)=>{
  requests.push(write(to.sheetId,other.start,0,[[newId]]));
  requests.push(write(to.sheetId,other.start,48,other.values.map(()=>[newId])));
  requests.push(write(to.sheetId,other.start,50,other.values.map(()=>[String(newId)])));
  requests.push(write(to.sheetId,other.start,53,other.values.map(r=>[versionNote('HISTORY',group,r[53])])));
 };
 for(const snap of snaps){
  if(snap.alreadyPresent)continue; // Existing verified copy stays untouched.
  requests.push({copyPaste:{source:range(from.sheetId,snap.start,snap.count,49),destination:range(to.sheetId,dest,snap.count,49),pasteType:'PASTE_FORMAT',pasteOrientation:'NORMAL'}});
  const rows=snap.values.map(r=>Array.from({length:49},(_,i)=>r[i]??''));
  let destinationGroup=snap.group,note='Moved from Замовлення';
  if(snap.resolution){const newId=allocate();if(snap.resolution==='replace-archive'){rekeyArchive(snap.other,newId,snap.group);}else{
   destinationGroup=String(newId);rows[0][0]=newId;for(const r of rows)r[48]=newId;
   note=versionNote(snap.resolution==='keep-both'?'COPY':'HISTORY',snap.group,note);
  }}
  if(!restoring)for(const r of rows)r.push(stamp,destinationGroup,'CRM:'+identity.userId,input.requestId,note);
  requests.push(write(to.sheetId,dest,0,rows));dest+=snap.count;
 }
 // Delete bottom-up so deleting one group cannot shift another group's row indices.
 for(const snap of [...snaps].sort((a,b)=>b.start-a.start))requests.push({deleteDimension:{range:{sheetId:from.sheetId,dimension:'ROWS',startIndex:snap.start,endIndex:snap.start+snap.count}}});
 return {requests,groups:snaps.map(x=>x.group),count};
}
export function planArchive01692D2({input,...rest}){
 const plan=planArchiveBatch01692E2({...rest,input:{action:input.action,requestId:input.requestId,items:[{orderGroup:input.orderGroup,revision:input.revision}]}});
 return {...plan,group:input.orderGroup};
}
