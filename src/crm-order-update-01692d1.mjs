// TEST-only order update: existing original rows are identified by their index in the
// revision-checked AW group. New lines use the same authoritative pricing as creation.
import {validateCreate01692D,priceItems01692D,paymentTotals01692D,money,createIdentity01692D} from './crm-order-create-01692d.mjs';
import {groupSnapshot01691,readContactOrder01691} from './crm-order-contact-01691.mjs';
const str=v=>String(v??'');
const fail=(code,statusCode=409)=>Object.assign(new Error(code),{statusCode});
export function canUpdateGroup01692D1(matches){
 const head=matches[0]?.r;
 return !!head&&!matches.some(({r})=>/^ST-\d{9,}$/.test(str(r[47]).trim()))&&!str(head[39]).trim()&&['','комплектується'].includes(str(head[41]).trim().toLowerCase())&&!str(head[42]).trim()&&!/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}$/.test(str(head[43]).trim())&&matches.every(({r},index)=>(index===0||!r.slice(0,20).some(v=>str(v).trim())&&!r.slice(28,48).some(v=>str(v).trim()))&&str(r[21]).trim()&&str(r[22]).trim()&&str(r[25]).trim()&&str(r[27]).trim()&&!r.slice(49).some(v=>str(v).trim()));
}
export function validateUpdate01692D1(body){
 if(!body||typeof body!=='object'||Array.isArray(body)||!/^\d{1,20}$/.test(body.orderGroup)||!(/^[a-f0-9]{64}$/.test(body.revision))||!Array.isArray(body.items))throw fail('CRM_ORDER_UPDATE_INVALID_01692D1',400);
 const {orderGroup,revision,items,...rest}=body;
 const indexes=items.map(i=>{const n=i?.originalIndex;if(n!==null&&(!Number.isInteger(n)||n<0||n>10000))throw fail('CRM_ORDER_LINE_INVALID_01692D1',400);return n;});
 if(new Set(indexes.filter(i=>i!==null)).size!==indexes.filter(i=>i!==null).length)throw fail('CRM_ORDER_LINE_DUPLICATE_01692D1',400);
 const without=items.map(({originalIndex,...i})=>i);
 const keepAddress=rest.address?.cityRef===''&&rest.address?.warehouseRef==='';
 // The existing address may be incomplete in legacy orders; do not manufacture carrier refs.
 const address=keepAddress?{...rest.address,cityRef:'existing',warehouseRef:'existing',city:rest.address.city||'existing',region:rest.address.region||'existing',warehouse:rest.address.warehouse||'existing',warehouseNumber:rest.address.warehouseNumber||'existing'}:rest.address;
 const validated=validateCreate01692D({...rest,address,items:without});
 if(keepAddress)validated.address=Object.fromEntries(Object.entries(rest.address).map(([k,v])=>{if(typeof v!=='string'||v.length>500)throw fail('CRM_ORDER_ADDRESS_INVALID_01692D',400);return [k,v.trim()];}));
 return {...validated,orderGroup,revision,keepAddress,items:validated.items.map((i,k)=>({...i,originalIndex:indexes[k]}))};
}
export function updateIdentity01692D1(input,identity){
 // separate metadata namespace, still atomic with the actual sheet write
 const original=createIdentity01692D({...input,requestId:'update:'+input.requestId},identity);
 return {...original,key:'shifttime.crm.update.v1'};
}
export function planUpdate01692D1({input,formatted,raw,formulas,priceRows,sheetId}){
 const snapshot=groupSnapshot01691(formatted,input.orderGroup);
 if(snapshot.revision!==input.revision)throw fail('CRM_ORDER_CONFLICT_01691');
 const {n,matches}=snapshot,start=n-1,oldCount=matches.length;
 const rawRows=raw.slice(n-3,n-3+oldCount),formulaRows=formulas.slice(n-3,n-3+oldCount);
 if(!canUpdateGroup01692D1(matches)||rawRows.length!==oldCount||formulaRows.length!==oldCount||rawRows.some(r=>str(r[48]).trim()!==input.orderGroup||r.slice(49).some(v=>str(v).trim()))||formulaRows.some(r=>r.some(v=>typeof v==='string'&&v.startsWith('='))))throw fail('CRM_ORDER_UPDATE_LOCKED_01692D1');
 const head=rawRows[0],before=readContactOrder01691(formatted,input.orderGroup);
 if(input.keepAddress){for(const key of ['city','region','district','street','warehouseNumber','warehouseType'])if(str(input.address[key]).trim()!==str(before.address[key]).trim())throw fail('CRM_ORDER_ADDRESS_RESELECT_01692D1',400);}
 const priced=priceItems01692D(input.items.filter(i=>i.originalIndex===null),priceRows);let j=0;
 const items=input.items.map(i=>{
  if(i.originalIndex===null)return {...priced[j++],marketplace:'',comment:''};
  const old=rawRows[i.originalIndex],oldView=before.items[i.originalIndex];if(!old||!oldView||str(oldView.product).trim()!==i.product||str(oldView.size).trim()!==i.size||money(old[27])!==i.price)throw fail('CRM_ORDER_LINE_CONFLICT_01692D1');
  return {...i,buy:money(old[25]),marketplace:old[20]??'',comment:old[24]??''};
 });
 const p=input.payments,c=input.customer,a=input.address,{purchase,margin,sale,profit,forClient}=paymentTotals01692D(items,p),nMoney=v=>v/100;
 const rows=items.map((i,k)=>{const r=Array(49).fill('');if(k===0){for(let z=0;z<20;z++)r[z]=head[z]??'';r.splice(3,1,c.partner);r.splice(5,8,c.surname,c.name,c.patronymic,c.number,c.email,c.otherSurname,c.otherName,c.otherPhone);if(!input.keepAddress)r.splice(14,6,a.region,a.district,a.city,a.street,a.warehouseNumber,a.warehouseType);r.splice(28,11,nMoney(p.olxDelivery),nMoney(p.promDelivery),nMoney(p.discount),nMoney(p.paidDelivery),nMoney(p.prepay),nMoney(purchase),nMoney(margin),nMoney(sale),nMoney(forClient),nMoney(profit),nMoney(forClient-purchase-p.paidDelivery));for(let z=39;z<48;z++)r[z]=head[z]??'';r[43]=input.note;}
  r[20]=i.marketplace;r[21]=i.product;r[22]=i.size;r[23]=i.description;r[24]=i.comment;r[25]=nMoney(i.buy);r[26]=nMoney(i.price-i.buy);r[27]=nMoney(i.price);r[48]=head[48];return r;});
 const requests=[];const count=rows.length;
 if(count>oldCount)requests.push({insertDimension:{range:{sheetId,dimension:'ROWS',startIndex:start+oldCount,endIndex:start+count},inheritFromBefore:true}});
 if(count<oldCount)requests.push({deleteDimension:{range:{sheetId,dimension:'ROWS',startIndex:start+count,endIndex:start+oldCount}}});
 // Keep number formats and untouched columns; only A:AW values rewritten for this AW group.
 requests.push({updateCells:{start:{sheetId,rowIndex:start,columnIndex:0},rows:rows.map(r=>({values:r.map(v=>v===''?{}:{userEnteredValue:typeof v==='number'?{numberValue:v}:{stringValue:str(v)}})})),fields:'userEnteredValue'}});
 const border={style:'SOLID',color:{red:0,green:0,blue:0}};requests.push({updateBorders:{range:{sheetId,startRowIndex:start,endRowIndex:start+count,startColumnIndex:0,endColumnIndex:49},top:border,bottom:border,left:border,right:border,innerHorizontal:{style:'NONE'},innerVertical:{style:'NONE'}}});
 const bg=(column)=>({repeatCell:{range:{sheetId,startRowIndex:start,endRowIndex:start+count,startColumnIndex:column,endColumnIndex:column+1},cell:{userEnteredFormat:{}},fields:'userEnteredFormat.backgroundColor'}});
 requests.push(bg(3),bg(8),bg(12));
 const colored=(column,color)=>({repeatCell:{range:{sheetId,startRowIndex:start,endRowIndex:start+1,startColumnIndex:column,endColumnIndex:column+1},cell:{userEnteredFormat:{backgroundColor:color}},fields:'userEnteredFormat.backgroundColor'}});
 if(c.partner==='BORO')requests.push(colored(3,{red:1,green:192/255,blue:203/255}));if(c.partner==='Intex')requests.push(colored(3,{red:173/255,green:216/255,blue:230/255}));for(const [column,phone] of [[8,c.number],[12,c.otherPhone]])if(phone.startsWith('+'))requests.push(colored(column,{red:1,green:165/255,blue:0}));
 return {group:input.orderGroup,requests,rows,previousRows:oldCount};
}
