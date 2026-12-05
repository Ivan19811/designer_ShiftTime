import {createHash} from 'node:crypto';
import {createIdentity01692D} from './crm-order-create-01692d.mjs';
const s=v=>String(v??'').trim();
const fail=(code,statusCode=409)=>Object.assign(new Error('CRM_ARCHIVE_'+code+'_01692D2'),{statusCode});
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
 const revision=createHash('sha256').update(JSON.stringify([start,values,formulas,matches.map(x=>x.r)])).digest('hex');
 return {start,count,values,revision};
}
const range=(sheetId,start,count,endColumnIndex)=>({sheetId,startRowIndex:start,endRowIndex:start+count,startColumnIndex:0,endColumnIndex});
const cells=rows=>rows.map(r=>({values:r.map(v=>!has(v)?{}:{userEnteredValue:typeof v==='number'?{numberValue:v}:typeof v==='boolean'?{boolValue:v}:{stringValue:String(v)}})}));
const write=(sheetId,rowIndex,columnIndex,rows)=>({updateCells:{start:{sheetId,rowIndex,columnIndex},rows:cells(rows),fields:'userEnteredValue'}});
export function planArchive01692D2({input,main,archive,identity,now=new Date()}){
 const {initialize,blank}=archiveSchema01692D2(main,archive),restoring=input.action==='restore',from=restoring?archive:main,to=restoring?main:archive;
 const snap=archiveSnapshot01692D2(from,input.orderGroup,restoring);
 if(snap.revision!==input.revision)throw fail('CONFLICT');
 if(to.formatted.slice(2).some(r=>s(r[48])===input.orderGroup||s(r[0])===input.orderGroup))throw fail('DUPLICATE');
 const end=Math.max(2,to.raw.length,to.formatted.length,to.formulas.length),requests=[];
 if(!restoring&&to.columnCount<54)requests.push({appendDimension:{sheetId:to.sheetId,dimension:'COLUMNS',length:54-to.columnCount}});
 if(!restoring&&blank)requests.push({copyPaste:{source:range(main.sheetId,0,2,49),destination:range(archive.sheetId,0,2,49),pasteType:'PASTE_NORMAL',pasteOrientation:'NORMAL'}});
 if(!restoring&&initialize)requests.push(write(to.sheetId,1,49,[ARCHIVE_HEADERS]));
 if(end+snap.count>to.rowCount)requests.push({appendDimension:{sheetId:to.sheetId,dimension:'ROWS',length:end+snap.count-to.rowCount}});
 // Copy visual formatting only. Explicit typed values preserve leading-zero phones and literal text.
 requests.push({copyPaste:{source:range(from.sheetId,snap.start,snap.count,49),destination:range(to.sheetId,end,snap.count,49),pasteType:'PASTE_FORMAT',pasteOrientation:'NORMAL'}});
 const stamp=now.toISOString();const rows=snap.values.map(r=>Array.from({length:49},(_,i)=>r[i]??''));
 if(!restoring)for(const r of rows)r.push(stamp,input.orderGroup,'CRM:'+identity.userId,input.requestId,'Moved from Замовлення');
 requests.push(write(to.sheetId,end,0,rows));
 requests.push({deleteDimension:{range:{sheetId:from.sheetId,dimension:'ROWS',startIndex:snap.start,endIndex:snap.start+snap.count}}});
 return {requests,group:input.orderGroup,count:snap.count};
}
