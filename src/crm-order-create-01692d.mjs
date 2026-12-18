// TEST-only order creation. Original A:AW contract, server-side pricing, atomic Sheets batch.
import {createHash} from 'node:crypto';
import {projectCatalog01692} from './crm-catalog-01692.mjs';
const fail=(code,statusCode=400)=>Object.assign(new Error(code),{statusCode});
const text=v=>String(v??'').trim();
const norm=v=>text(v).toLowerCase().replace(/\s+/g,' ');
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const strict=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const customerKeys=['partner','surname','name','patronymic','number','email','otherSurname','otherName','otherPhone'];
const addressKeys=['cityRef','warehouseRef','city','region','district','warehouse','street','warehouseNumber','warehouseType'];
const paymentKeys=['discount','prepay','olxDelivery','promDelivery','paidDelivery'];
function sizeValue(v,unit='') {const raw=text(v),u=norm(unit).replace(/\.$/,'');const m=raw.match(/^([+-]?\d+(?:[.,]\d+)?)\s*(.*?)$/u);if(m){const suffix=norm(m[2]).replace(/\.$/,'');if(!suffix||['см','cm'].includes(suffix)||u&&suffix===u)return m[1];}return raw.match(/^[dø⌀]\s*([+-]?\d+(?:[.,]\d+)?)$/iu)?.[1]||raw;}
const sizeKey=(v,u)=>norm(sizeValue(v,u)).replace(',','.');
export function money(v,optional=false){if(optional&&text(v)==='')return 0; if(!/^[0-9]+(?:[.,][0-9]{1,2})?$/.test(text(v)))throw fail('CRM_ORDER_MONEY_INVALID_01692D');const n=Math.round(Number(text(v).replace(',','.'))*100);if(!Number.isSafeInteger(n)||n>1000000000)throw fail('CRM_ORDER_MONEY_INVALID_01692D');return n;}
function bounded(v,max=250){if(typeof v!=='string'||v.length>max)throw fail('CRM_ORDER_INPUT_INVALID_01692D');return v.trim();}
export function validateCreate01692D(input){
 if(!strict(input,['requestId','customer','address','payments','items','note'])||typeof input.requestId!=='string'||! /^[a-f0-9-]{36}$/i.test(input.requestId)||!strict(input.customer,customerKeys)||!strict(input.address,addressKeys)||!strict(input.payments,paymentKeys)||!Array.isArray(input.items)||!input.items.length||input.items.length>100)throw fail('CRM_ORDER_INPUT_INVALID_01692D');
 const customer=Object.fromEntries(customerKeys.map(k=>[k,bounded(input.customer[k])]));
 if(!customer.surname||!customer.name||!/^(?:\d{10}|\+[1-9]\d{8,14})$/.test(customer.number)||customer.otherPhone&&!/^(?:\d{10}|\+[1-9]\d{8,14})$/.test(customer.otherPhone)||customer.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)||!['BORO','Intex',''].includes(customer.partner))throw fail('CRM_ORDER_CONTACT_INVALID_01692D');
 const address=Object.fromEntries(addressKeys.map(k=>[k,bounded(input.address[k],500)]));
 if(!address.cityRef||!address.warehouseRef||!address.city||!address.region||!address.warehouse||!address.warehouseNumber)throw fail('CRM_ORDER_ADDRESS_INVALID_01692D');
 const payments=Object.fromEntries(paymentKeys.map(k=>[k,money(input.payments[k],true)]));
 const items=input.items.map(i=>{if(!strict(i,['product','size','price','description']))throw fail('CRM_ORDER_INPUT_INVALID_01692D');const product=bounded(i.product),size=bounded(i.size),description=bounded(i.description,1500);if(!product||!size)throw fail('CRM_ORDER_INPUT_INVALID_01692D');return {product,size,price:money(i.price),description};});
 return {requestId:input.requestId.toLowerCase(),customer,address,payments,items,note:bounded(input.note,1500)};
}
export function createIdentity01692D(input,identity){const digest=hash([identity.storeId,identity.userId,input.requestId]);return {id:parseInt(digest.slice(0,7),16)+1,key:'shifttime.crm.create.v1',digest:hash([identity.storeId,identity.userId,input])};}
export function existingCreation01692D(result,identity){const entries=result?.matchedDeveloperMetadata??[];if(!Array.isArray(entries))throw fail('CRM_ORDER_METADATA_INVALID_01692D',502);if(!entries.length)return null;const m=entries[0]?.developerMetadata;let v;try{v=JSON.parse(m.metadataValue);}catch{throw fail('CRM_ORDER_REQUEST_CONFLICT_01692D',409);}if(entries.length!==1||m.metadataKey!==identity.key||m.metadataId!==identity.id||v.digest!==identity.digest||!/^\d+$/.test(v.group))throw fail('CRM_ORDER_REQUEST_CONFLICT_01692D',409);return {ok:true,stage:'01692D',orderGroup:v.group,replayed:true};}
const dateParts=(now)=>Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Kyiv',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(now).map(x=>[x.type,x.value]));
function monthOf(v){if(typeof v==='number'&&Number.isFinite(v)){return new Date((v-25569)*86400000).toISOString().slice(0,7);}const s=text(v);return s.match(/^\d{4}-\d{2}/)?.[0]||s.match(/^\d{1,2}\.(\d{1,2})\.(\d{4})/)?.slice(1).reverse().map((x,i)=>i?x.padStart(2,'0'):x).join('-')||'';}
const nextId=(rows,col)=>rows.reduce((max,r)=>{const v=text(r[col]);if(!v)return max;if(!/^\d+$/.test(v)||!Number.isSafeInteger(Number(v)))throw fail('CRM_ORDER_ID_INVALID_01692D',409);return Math.max(max,Number(v));},0)+1;
export function priceItems01692D(inputItems,priceRows){
 // Validate using the exact catalog contract; purchase price is private.
 const catalog=projectCatalog01692(priceRows),header=priceRows[0].map(norm),buyIdx=header.findIndex(h=>['покупка','закупка','buy'].includes(h)),nameIdx=header.findIndex(h=>['підкатегорія','підкатегорія-товар','товар','назва'].includes(h)),sizeIdx=header.findIndex(h=>['розмір','d','ø','size','діаметр'].includes(h)),unitIdx=header.indexOf('найменування');
 if(buyIdx<0)throw fail('CRM_ORDER_PURCHASE_HEADER_01692D',409);
 return inputItems.map(i=>{
  const sale=catalog.full.filter(r=>norm(r[1])===norm(i.product)&&sizeKey(r[2],r[3])===sizeKey(i.size));
  const raw=priceRows.slice(1).filter(r=>norm(r[nameIdx])===norm(i.product)&&sizeKey(r[sizeIdx],r[unitIdx])===sizeKey(i.size));
  if(!sale.length||!raw.length)throw fail('CRM_ORDER_PRODUCT_NOT_FOUND_01692D',409);
  const prices=new Set(sale.map(r=>money(r[7]))),buys=new Set(raw.map(r=>money(r[buyIdx])));
  if(prices.size!==1||buys.size!==1)throw fail('CRM_ORDER_PRICE_AMBIGUOUS_01692D',409);
  const price=[...prices][0],buy=[...buys][0];if(price!==i.price)throw fail('CRM_ORDER_PRICE_CHANGED_01692D',409);
  return {...i,product:sale[0][1],size:sizeValue(sale[0][2],sale[0][3]),price,buy};
 });
}
export function paymentTotals01692D(items,p){
 const subtotal=items.reduce((s,i)=>s+i.price,0),purchase=items.reduce((s,i)=>s+i.buy,0);
 const sale=p.olxDelivery>0||p.promDelivery>0?0:subtotal;const margin=p.olxDelivery+p.promDelivery+sale-purchase,profit=margin-p.discount,forClient=sale>0?sale-p.discount-p.prepay:0;
 if(p.discount>subtotal||p.prepay>subtotal||forClient<0||p.olxDelivery&&p.promDelivery)throw fail('CRM_ORDER_PAYMENT_CONFLICT_01692D');
 return {purchase,margin,sale,profit,forClient};
}
export function allocateOrderIds01692D({orders,archived=[],manager,now=new Date()}){
 const all=[...orders,...archived];const d=dateParts(now),month=d.year+'-'+d.month;const serial=Date.UTC(+d.year,+d.month-1,+d.day,+d.hour,+d.minute,+d.second)/86400000+25569;
 const id=nextId(all,0),group=nextId(all,48),idMonth=nextId(all.filter(r=>monthOf(r[13])===month),1),idManager=nextId(all.filter(r=>norm(r[4])===norm(manager)),2);
 return {id,group,idMonth,idManager,serial};
}
export function planCreate01692D({input,priceRows,orders,archived=[],manager,now=new Date()}){
 if(!Array.isArray(orders)||!Array.isArray(archived)||!text(manager))throw fail('CRM_ORDER_SOURCE_INVALID_01692D',409);
 const items=priceItems01692D(input.items,priceRows);
 const {id,group,idMonth,idManager,serial}=allocateOrderIds01692D({orders,archived,manager,now});
 const p=input.payments,c=input.customer,a=input.address;const {purchase,margin,sale,profit,forClient}=paymentTotals01692D(items,p);
 const n=v=>v/100;
 const rows=items.map((i,k)=>{const r=Array(49).fill('');if(!k){r.splice(0,20,id,idMonth,idManager,c.partner,manager,c.surname,c.name,c.patronymic,c.number,c.email,c.otherSurname,c.otherName,c.otherPhone,serial,a.region,a.district,a.city,a.street,a.warehouseNumber,a.warehouseType);r.splice(28,11,n(p.olxDelivery),n(p.promDelivery),n(p.discount),n(p.paidDelivery),n(p.prepay),n(purchase),n(margin),n(sale),n(forClient),n(profit),n(forClient-purchase-p.paidDelivery));r[43]=input.note;}r[21]=i.product;r[22]=i.size;r[23]=i.description;r[25]=n(i.buy);r[26]=n(i.price-i.buy);r[27]=n(i.price);r[48]=group;return r;});
 return {group:String(group),rows};
}
export function creationBatch01692D(plan,sheetId,identity){
 const rows=plan.rows.map((row,i)=>({values:row.map((v,j)=>{const cell=v===''?{}:{userEnteredValue:typeof v==='number'?{numberValue:v}:{stringValue:v}};const fmt={};if(i===0&&j===13)fmt.numberFormat={type:'DATE_TIME',pattern:'yyyy-mm-dd hh:mm:ss'};
  const border={style:'SOLID',color:{red:0,green:0,blue:0}};const borders={};if(i===0)borders.top=border;if(i===plan.rows.length-1)borders.bottom=border;if(j===0)borders.left=border;if(j===48)borders.right=border;if(Object.keys(borders).length)fmt.borders=borders;
  if(i===0&&j===3){if(norm(v)==='boro')fmt.backgroundColor={red:1,green:192/255,blue:203/255};else if(norm(v)==='intex')fmt.backgroundColor={red:173/255,green:216/255,blue:230/255};}
  if(i===0&&[8,12].includes(j)&&text(v).startsWith('+'))fmt.backgroundColor={red:1,green:165/255,blue:0};if(i===0&&j===4&&norm(v)==='богдан')fmt.backgroundColor={red:208/255,green:235/255,blue:1};if(Object.keys(fmt).length)cell.userEnteredFormat=fmt;return cell;})}));
 return {requests:[{appendCells:{sheetId,rows,fields:'userEnteredValue,userEnteredFormat(numberFormat,borders,backgroundColor)'}},{createDeveloperMetadata:{developerMetadata:{metadataId:identity.id,metadataKey:identity.key,metadataValue:JSON.stringify({digest:identity.digest,group:plan.group}),visibility:'DOCUMENT',location:{spreadsheet:true}}}}]};
}
