import {logCrm01587,crmLogErrorCode01587} from './crm-all-log-01587.js';
import {getCrmAuthToken01581,getCrmAuthScope01581} from '../widgets/admin/auth.js';
import {ssoApiBase01581} from './sso-browser-01581.js';
export async function readOrders01684(signal){
 const token=getCrmAuthToken01581(),scope=getCrmAuthScope01581();
 if(!token||!scope?.storeId)throw new Error('CRM_AUTH_REQUIRED_01684');
 const res=await fetch(ssoApiBase01581()+'/crm-data/orders',{headers:{authorization:'Bearer '+token,'x-st-store-id':scope.storeId},cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(35000)])});
 const data=await res.json().catch(()=>({}));
 logCrm01587('crm.orders.response',{route:'/crm-data/orders',httpStatus:res.status,reason:res.ok?'none':crmLogErrorCode01587(data.error),requestId:data.requestId});
 if(!res.ok)throw new Error(/^[A-Z0-9_]+$/.test(data.error||'')?data.error:'HTTP_'+res.status);
 if(data.stage!=='01684'||data.readOnly!==true||!Array.isArray(data.rows))throw new Error('CRM_DATA_INVALID_01684');
 return data.rows;
}
const fields=[['id','№'],['orderGroup','Група AW'],['createdAt','Створено'],['manager','Менеджер'],['recipient','Отримувач'],['phone','Телефон'],['city','Місто'],['product','Товар'],['size','Розмір'],['price','Ціна'],['ttn','ТТН'],['status','Статус']];
const messages={CRM_SOURCE_COLLISION_01685:'Однакові ID тестової та робочої таблиць. Читання заблоковано.',CRM_TEST_DATA_DISABLED_01684:'Власник ще не ввімкнув тестове джерело даних.',CRM_SHEETS_NOT_CONFIGURED_01684:'На Render ще не налаштовано тестову Google таблицю.',CRM_SHEETS_CREDENTIALS_INVALID_01684:'Перевірте ключ сервісного облікового запису на Render.',CRM_SHEETS_UPSTREAM_FAILED_01684:'Не вдалося прочитати Google Sheets. Перевірте доступ сервісного акаунта та Sheets API.',CRM_ORDERS_READ_DENIED_01684:'Доступ до замовлень відкликано.'};
export function dataError01684(e){return (messages[e?.message]||'Не вдалося завантажити дані.')+' ['+(e?.message||'UNKNOWN')+']';}
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
export function renderOrders01684(host,rows){
 const section=el('section',undefined,'st-orders-1684');
 const toolbar=el('div',undefined,'st-orders-toolbar');
 const search=el('input');search.type='search';search.placeholder='Пошук за №, клієнтом, товаром…';search.setAttribute('aria-label','Пошук замовлень');
 const status=el('select');status.setAttribute('aria-label','Статус замовлення');status.append(new Option('Усі статуси',''));
 for(const s of [...new Set(rows.map(r=>r.status).filter(Boolean))].sort())status.append(new Option(s,s));
 const count=el('span');toolbar.append(search,status,count);
 const scroller=el('div',undefined,'st-orders-scroll'),table=el('table',undefined,'st-orders-table'),head=el('thead'),hr=el('tr'),body=el('tbody');
 for(const [,label] of fields){const h=el('th',label);h.scope='col';hr.append(h);}head.append(hr);table.append(head,body);scroller.append(table);
 const nav=el('div',undefined,'st-orders-toolbar'),prev=el('button','Назад'),next=el('button','Далі'),pageLabel=el('span');prev.type=next.type='button';nav.append(prev,pageLabel,next);
 let page=0;const pageSize=50;
 function draw(){const q=search.value.trim().toLocaleLowerCase('uk'),filter=status.value;const filtered=rows.filter(r=>(!filter||r.status===filter)&&(!q||fields.some(([k])=>String(r[k]??'').toLocaleLowerCase('uk').includes(q))));const pages=Math.max(1,Math.ceil(filtered.length/pageSize));page=Math.max(0,Math.min(page,pages-1));body.replaceChildren();
  for(const row of filtered.slice(page*pageSize,(page+1)*pageSize)){const tr=el('tr');for(const [k] of fields)tr.append(el('td',String(row[k]??'')));body.append(tr);}
  if(!filtered.length){const tr=el('tr'),td=el('td','Немає записів');td.colSpan=fields.length;tr.append(td);body.append(tr);}
  count.textContent=`Рядків: ${filtered.length} із ${rows.length}`;pageLabel.textContent=`Сторінка ${page+1} / ${pages}`;prev.disabled=page===0;next.disabled=page===pages-1;
 }
 search.addEventListener('input',()=>{page=0;draw()});status.addEventListener('change',()=>{page=0;draw()});prev.addEventListener('click',()=>{page--;draw()});next.addEventListener('click',()=>{page++;draw()});section.append(toolbar,scroller,nav);host.replaceChildren(section);draw();
}
