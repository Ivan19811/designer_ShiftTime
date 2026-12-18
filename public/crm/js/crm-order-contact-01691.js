// Existing order form, authenticated local recovery and protected server operations.
import {getCrmAuthToken01581,getCrmAuthScope01581} from '../widgets/admin/auth.js';
import {ssoApiBase01581} from './sso-browser-01581.js';
import {initNovaPoshtaWidget} from '../widgets/nova-poshta/widgets/nova-poshta/np-widget.js';
import {initOrderWidget} from '../widgets/order/js/category.js';
import {initHeaderTabs} from '../components/widgets/header-orders-tabs.js';
import {validatePhone,preparePhoneForTable} from '../widgets/nova-poshta/js/helpers.js';
import {openOrderDraft01692D1} from './crm-order-draft-01692d1.js';
import {logCrm01587,crmLogErrorCode01587} from './crm-all-log-01587.js';
const ids={partner:'partner',surname:'surname',name:'name',patronymic:'patronymic',number:'number',email:'email',otherSurname:'otherSurname',otherName:'otherName',otherPhone:'otherPhone'};
async function request(group,body,signal){
 const token=getCrmAuthToken01581(),scope=getCrmAuthScope01581();if(!token||!scope?.storeId)throw Error('CRM_AUTH_REQUIRED_01684');
 const path='/crm-data/order-contact',url=ssoApiBase01581()+path+(body?'':'?'+new URLSearchParams({orderGroup:group}));
 const headers={authorization:'Bearer '+token,'x-st-store-id':scope.storeId};
 if(body)headers['content-type']='application/json';
 const res=await fetch(url,{method:body?'POST':'GET',headers,cache:'no-store',signal:body?AbortSignal.timeout(90000):AbortSignal.any([signal,AbortSignal.timeout(35000)]),...(body?{body:JSON.stringify(body)}:{})});
 const data=await res.json().catch(()=>({}));logCrm01587('crm.order-contact.response',{route:path,httpStatus:res.status,reason:res.ok?'none':crmLogErrorCode01587(data.error)});
 if(!res.ok)throw Error(/^[A-Z0-9_]+$/.test(data.error||'')?data.error:'HTTP_'+res.status);
 if(data.stage!=='01691'||!data.customer)throw Error('CRM_ORDER_RESPONSE_INVALID_01691');return data;
}
async function readCatalog(signal){
 const token=getCrmAuthToken01581(),scope=getCrmAuthScope01581();if(!token||!scope?.storeId)throw Error('CRM_AUTH_REQUIRED_01684');
 const path='/crm-data/catalog',res=await fetch(ssoApiBase01581()+path,{headers:{authorization:'Bearer '+token,'x-st-store-id':scope.storeId},cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(35000)])});
 const data=await res.json().catch(()=>({}));logCrm01587('crm.catalog.response',{route:path,httpStatus:res.status,reason:res.ok?'none':crmLogErrorCode01587(data.error)});
 if(!res.ok)throw Error(/^[A-Z0-9_]+$/.test(data.error||'')?data.error:'HTTP_'+res.status);
 if(data.stage!=='01692'||!Array.isArray(data.full)||!Array.isArray(data.categories)||!data.colIdx?.map)throw Error('CRM_CATALOG_INVALID_01692');return data;
}
async function readDirectory(kind,value,signal){
 const token=getCrmAuthToken01581(),scope=getCrmAuthScope01581();if(!token||!scope?.storeId)throw Error('CRM_AUTH_REQUIRED_01684');
 const path='/crm-data/directory',res=await fetch(ssoApiBase01581()+path+'?'+new URLSearchParams({kind,value}),{headers:{authorization:'Bearer '+token,'x-st-store-id':scope.storeId},cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(20000)])});
 const data=await res.json().catch(()=>({}));logCrm01587('crm.directory.response',{route:path,httpStatus:res.status,reason:res.ok?'none':crmLogErrorCode01587(data.error)});
 if(!res.ok)throw Error(/^[A-Z0-9_]+$/.test(data.error||'')?data.error:'HTTP_'+res.status);
 if(data.stage!=='01543'||!Array.isArray(data.items))throw Error('CRM_DIRECTORY_INVALID_01692A');return data.items;
}
// New-order writes have a stable request ID. An uncertain result can only be retried with the identical payload.
async function createOrder01692D(body,updating=false){
 const token=getCrmAuthToken01581(),scope=getCrmAuthScope01581();if(!token||!scope?.storeId)throw Error('CRM_AUTH_REQUIRED_01684');
 const route=updating?'/crm-data/order-update':'/crm-data/order-create';
 const res=await fetch(ssoApiBase01581()+route,{method:'POST',headers:{authorization:'Bearer '+token,'x-st-store-id':scope.storeId,'content-type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(120000)});
 const data=await res.json().catch(()=>({}));logCrm01587(updating?'crm.order-update.response':'crm.order-create.response',{route,httpStatus:res.status,reason:res.ok?'none':crmLogErrorCode01587(data.error)});
 if(!res.ok){const e=Error(/^[A-Z0-9_]+$/.test(data.error||'')?data.error:'HTTP_'+res.status);e.definite=[400,401,403,409].includes(res.status);throw e;}
 if(data.stage!==(updating?'01692D1':'01692D')||data.ok!==true||!/^\d+$/.test(data.orderGroup))throw Error('CRM_ORDER_WRITE_UNCONFIRMED_01692D');return data;
}
const read=(group,signal)=>request(group,null,signal);
const write=(group,revision,customer)=>request(group,{orderGroup:group,revision,customer});
// Reuse the existing validator for both contact inputs and submission.
function bindPhones(root,signal){
 const q=id=>root.querySelector('#'+id);
 const validate=(id,feedback,required)=>{const n=q(id);if(!required&&!n.value){q(feedback).textContent='';n.style.color='';return true;}const ok=validatePhone(n.value.trim(),id,feedback);if(!n.value.trim()){q(feedback).textContent='❌ Вкажіть номер телефону';q(feedback).style.color='red';n.style.color='red';}return ok;};
 const main=()=>validate('number','phoneFeedback',true),other=()=>validate('otherPhone','otherPhoneFeedback',q('otherRecipientToggle').checked);
 q('number').addEventListener('input',main,{signal});q('otherPhone').addEventListener('input',other,{signal});
 return ()=>{const a=main(),b=q('otherRecipientToggle').checked?other():true;return a&&b;};
}
const fragmentPaths=['components/widgets/header-orders.html','pages/order.html','pages/nova-poshta.html','widgets/nova-poshta/components/forms/form-customer.html','widgets/nova-poshta/components/forms/form-address.html','widgets/nova-poshta/components/forms/np-address-original-01691.html'];
export function clearContactForm01691(){document.getElementById('crm-order-contact-style-01691')?.remove();document.getElementById('crm-order-original-style-01691')?.remove();if(typeof window.__headerTabsResizeHandler==='function'){window.removeEventListener('resize',window.__headerTabsResizeHandler);window.__headerTabsResizeHandler=null;}document.body.classList.remove('order-note-modal-open');}
// Styles must finish loading before inserting any order form fragment.
export function stylesheet(id,href,signal){
 return new Promise((resolve,reject)=>{
  const link=document.createElement('link');link.id=id;link.rel='stylesheet';link.href=href;
  if(signal.aborted){reject(signal.reason);return;}
  const finish=error=>{clearTimeout(timer);signal.removeEventListener('abort',abort);link.onload=link.onerror=null;if(error){link.remove();reject(error);}else resolve(link);};
  const abort=()=>finish(signal.reason||Error('CRM_STYLE_ABORTED'));
  const timer=setTimeout(()=>finish(Error('CRM_STYLE_LOAD_TIMEOUT')),20000);
  link.onload=()=>finish();link.onerror=()=>finish(Error('CRM_STYLE_LOAD_FAILED'));
  signal.addEventListener('abort',abort,{once:true});document.head.append(link);
 });
}
function setFragment(target,html){const doc=new DOMParser().parseFromString(html,'text/html');doc.querySelectorAll('script,link,iframe,object,embed').forEach(n=>n.remove());target.replaceChildren(...Array.from(doc.body.childNodes));}
export async function mountContactForm01691(root,{group,policy,signal,isCurrent,back}){
 const preview=!group;
 if(preview?!policy.canReadCatalog:!policy.canReadOrderContact){root.textContent='Немає доступу до форми або прайсу.';return;}
 root.textContent='Завантаження замовлення…';
 const [data,fragments]=await Promise.all([preview?readCatalog(signal):read(group,signal),Promise.all(fragmentPaths.map(async path=>{const res=await fetch(path,{signal,cache:'no-store'});if(!res.ok)throw Error('CRM_PAGE_LOAD_FAILED');return res.text();}))]);
 if(!isCurrent())return;
 const fullEdit=!preview&&policy.canUpdateOrder===true&&data.canFullEdit===true;
 const catalog=fullEdit?await readCatalog(signal):preview?data:null;
 if(!isCurrent())return;
 await Promise.all([stylesheet('crm-order-contact-style-01691','css/order-form-01691.css',signal),stylesheet('crm-order-original-style-01691','widgets/order/CSS/main.css',signal)]);
 if(!isCurrent()||signal.aborted)return;
 setFragment(root,fragments[0]);const q=id=>root.querySelector('#'+id);
 setFragment(q('tovar'),fragments[1]);setFragment(q('nova-poshta'),fragments[2]);setFragment(q('form-customer-block'),fragments[3]);setFragment(q('form-address-block'),fragments[4]);setFragment(q('nova-poshta-widget'),fragments[5]);
 if(preview||fullEdit){
  // Restore original picker and recover the authenticated user’s draft.
  root.querySelector('#widget-header-origin h2').textContent=fullEdit?'Редагування замовлення №'+group:'Нове замовлення — TEST, чернетка'+(catalog.skipped?' (пропущено рядків: '+catalog.skipped+')':'');
  // Contact entry and a read-only carrier lookup are independent of the write gate.
  const allowCreate=fullEdit||policy.canCreateOrder===true;
  if(fullEdit)q('submitAll').textContent='Змінити';
  q('submitAll').disabled=!allowCreate;
  q('response').textContent=allowCreate?'TEST: оформлення у тестову таблицю.':'TEST: чернетка, запис вимкнено.';
  const toggle=(id,block)=>{const update=()=>q(block).classList.toggle('hidden',!q(id).checked);q(id).addEventListener('change',update);update();return update;};
  const toggles=[toggle('otherRecipientToggle','otherFields'),toggle('emailToggle','emailField')];
  const validatePhones=bindPhones(root,signal);
  let store=null,initial=null,pending=null,writing=false,picker,address,ready=false,storageFailed=false,finished=false;
  const response=q('response');
  const draftMessage=()=>fullEdit?'TEST: редагування незавершеного замовлення. Чернетка зберігається на цьому ПК.':allowCreate?'TEST: оформлення у тестову таблицю. Чернетка зберігається на цьому ПК.':'TEST: чернетка, запис вимкнено. Чернетка зберігається на цьому ПК.';
  const storageError=()=>{storageFailed=true;response.textContent='Не вдалося зберегти чернетку на цьому ПК (сховище недоступне або змінене в іншій вкладці). Не закривайте форму; запис заблоковано до відновлення.';q('submitAll').disabled=true;};
  try{const scope=getCrmAuthScope01581();store=openOrderDraft01692D1({accountId:policy.accountId||scope?.accountId,storeId:scope?.storeId,userId:policy.userId||scope?.userId},undefined,group||null);initial=store.initial;pending=initial?.pending||null;}catch{storageError();}
  const fieldIds=[...Object.values(ids),'otherRecipientToggle','emailToggle','discountInput','prepaymentInput','olxInput','promInput','deliveryInput'];
  if(fullEdit&&!initial){const fields=Object.fromEntries(Object.entries(ids).map(([k,id])=>[id,data.customer[k]??'']));fields.otherRecipientToggle=!!(data.customer.otherName||data.customer.otherSurname||data.customer.otherPhone);fields.emailToggle=!!data.customer.email;for(const [k,id] of [['discount','discountInput'],['prepay','prepaymentInput'],['olxDelivery','olxInput'],['promDelivery','promInput'],['paidDelivery','deliveryInput']])fields[id]=data.payments[k]||'';
   initial={fields,revision:data.revision,address:{cityText:data.address.city,district:data.address.district,legacy:data.address},picker:{order:data.items.map((i,index)=>({name:i.product,size:i.size,price:Number(String(i.price).replace(/\s/g,'').replace(',','.')),originalIndex:index,originalDescription:i.description})),entries:[['crm.orderNote.v1',data.customer.note||'']]}};
  }
  const revision=fullEdit?(initial?.revision||data.revision):null;
  if(fullEdit&&revision!==data.revision&&!pending){storageFailed=true;response.textContent='Замовлення змінилося після збереження чернетки. Скасуйте її та відкрийте замовлення знову.';q('submitAll').disabled=true;}

  for(const id of fieldIds){const n=q(id);if(initial?.fields&&Object.hasOwn(initial.fields,id)){if(n.type==='checkbox')n.checked=!!initial.fields[id];else n.value=initial.fields[id];}}
  toggles.forEach(fn=>fn());
  for(const id of ['olxInput','promInput','deliveryInput'])if(q(id).value)q(id).style.display='inline-block';
  const save=()=>{if(!ready||finished||signal.aborted||storageFailed)return false;try{const fields=Object.fromEntries(fieldIds.map(id=>[id,q(id).type==='checkbox'?q(id).checked:q(id).value])),pickerState=picker.draftState(),addressState=address.draftState();if(!fullEdit&&!pending&&!pickerState.order.length&&!picker.note()&&!pickerState.entries.some(([k,v])=>k==='noteEditorPending'&&v)&&!addressState.cityText&&!addressState.district&&fieldIds.every(id=>id==='partner'?q(id).selectedIndex===0:!fields[id]))store.clear();else store.save({fields,picker:pickerState,address:addressState,pending,revision});return true;}catch{storageError();return false;}};
  address=initNovaPoshtaWidget(root,{directory:readDirectory,signal,onChange:save,initial:initial?.address});
  const warnPending=e=>{if(writing||storageFailed){e.preventDefault();e.returnValue='';}};window.addEventListener('beforeunload',warnPending,{signal});
  const reset=()=>{q('form').reset();address.reset();toggles.forEach(fn=>fn());for(const id of ['number','otherPhone'])q(id).style.color='';for(const id of ['phoneFeedback','otherPhoneFeedback'])q(id).textContent='';try{store.clear();}catch{storageError();}};
  root.querySelector('.order-note-hint').textContent='Примітка зберігається разом із чернеткою на цьому ПК.';
  picker=initOrderWidget(root,catalog,signal,{initial:initial?.picker,onChange:save,canClear:()=>{if(fullEdit)return false;if(pending){response.textContent='Спочатку підтвердьте попереднє оформлення. Очищення заблоковано.';return false;}return !writing;},onClear:reset,hasExtraDraft:()=>[...q('form').querySelectorAll('input:not([type=hidden])')].some(n=>n.type==='checkbox'?n.checked:!!n.value.trim())||q('partner').selectedIndex!==0});
  ready=true;
  if(fullEdit){q('clear-all-btn').disabled=true;const cancel=document.createElement('button');cancel.type='button';cancel.id='cancelOrderEdit';cancel.className='bg-gray-500 hover:bg-gray-600 text-white font-semibold px-6 py-2 rounded shadow';cancel.textContent='Скасувати';cancel.onclick=()=>{if(writing||pending){response.textContent='Спочатку підтвердьте попередній запис.';return;}if(!confirm('Скасувати зміни та видалити чернетку редагування?'))return;try{store.clear();finished=true;back();}catch{storageError();}};q('submitAll').after(cancel);q('submitAll').parentElement.classList.add('flex','items-center','justify-center','gap-3');}
  for(const id of fieldIds){q(id).addEventListener('input',save,{signal});q(id).addEventListener('change',save,{signal});}
  window.addEventListener('pagehide',save,{signal});
  if(!storageFailed)response.textContent=pending?'Попередній запис не підтверджено. Повторне оформлення перевірить той самий запит.':initial?'Чернетку відновлено. '+draftMessage():draftMessage();
  const draftPayload=()=>{const customer=Object.fromEntries(Object.entries(ids).map(([k,id])=>[k,q(id).value.trim()]));if(!q('otherRecipientToggle').checked)for(const k of ['otherSurname','otherName','otherPhone'])customer[k]='';if(!q('emailToggle').checked)customer.email='';
   const payments=Object.fromEntries([['discount','discountInput'],['prepay','prepaymentInput'],['olxDelivery','olxInput'],['promDelivery','promInput'],['paidDelivery','deliveryInput']].map(([k,id])=>[k,q(id).value.trim()]));
   const items=picker.snapshot().map(i=>({...(fullEdit?{originalIndex:i.originalIndex??null}:{}),product:i.name,size:String(i.size),price:i.price,description:i.originalDescription??[['top','Напис в Верху'],['center','Напис по центру'],['bottom','Напис з низу'],['drawing','Рисунок']].filter(([k])=>i.details?.[k]).map(([k,label])=>label+': '+i.details[k]).join('\n')}));return {customer,address:address.snapshot(),payments,items,note:picker.note(),...(fullEdit?{orderGroup:group,revision}:{})};};
  q('form').onsubmit=async e=>{e.preventDefault();if(!allowCreate||writing||storageFailed||finished||!isCurrent())return;const response=q('response'),submit=q('submitAll');if(!pending&&!validatePhones()){response.textContent='Перевірте правильність номерів телефону.';return;}const payload=draftPayload();payload.customer.number=preparePhoneForTable(payload.customer.number);if(payload.customer.otherPhone)payload.customer.otherPhone=preparePhoneForTable(payload.customer.otherPhone);
   if(!pending&&!payload.items.length){response.textContent='Додайте хоча б один товар.';return;}
   if(!pending&&(!payload.customer.surname||!payload.customer.name||!/^\+?\d{9,15}$/.test(payload.customer.number)||(!fullEdit&&(!payload.address.cityRef||!payload.address.warehouseRef))|| (fullEdit&&!address.draftState().legacy&&(!payload.address.cityRef||!payload.address.warehouseRef)))){response.textContent='Заповніть контакти та оберіть місто і відділення.';return;}
   const fingerprint=JSON.stringify(payload);if(pending&&pending.fingerprint!==fingerprint&&!confirm('Поточні поля відрізняються від непідтвердженого замовлення. Перевірити саме попередній запит без запису змінених даних?')){response.textContent='Попередній запис не підтверджено. Перевірте саме попередній запит.';return;}
   const hadPending=!!pending;if(!pending)pending={fingerprint,body:{requestId:crypto.randomUUID(),...payload},uncertain:true};
   if(!save())return;
   writing=true;submit.disabled=true;root.inert=true;response.textContent='Оформлення замовлення…';
   try{const result=await createOrder01692D(pending.body,fullEdit);pending=null;finished=true;try{store.clear();}catch{if(isCurrent())response.textContent='Замовлення №'+result.orderGroup+' збережено, але не вдалося очистити локальну чернетку. Не створюйте повторно.';return;}if(isCurrent()){response.textContent='Замовлення №'+result.orderGroup+' збережено.';back();}}
   catch(error){const definite=error.definite&&!hadPending;if(definite)pending=null;else pending.uncertain=true;save();if(isCurrent())response.textContent=definite?'Оформлення відхилено. ['+error.message+']':'Результат запису не підтверджено. Не змінюйте чернетку; повторне натискання перевірить той самий запит. ['+error.message+']';}
   finally{writing=false;root.inert=false;if(isCurrent())submit.disabled=storageFailed||finished;}
  };
  initHeaderTabs(document);q('btnOrderWidget').click();return;
 }
 const edit=policy.canEditOrderContact===true,customer=data.customer;let note=customer.note,writing=false,needsReload=false;
 for(const [k,id] of Object.entries(ids)){const node=q(id);if(k==='partner'&&![...node.options].some(o=>o.value===customer[k]))node.add(new Option(customer[k],customer[k]));node.value=customer[k];node.disabled=!edit||k==='partner';}
 const setToggle=(id,block,checked)=>{const node=q(id);node.checked=checked;node.disabled=!edit;const update=()=>q(block).classList.toggle('hidden',!node.checked);node.addEventListener('change',update);update();};
 setToggle('otherRecipientToggle','otherFields',Boolean(customer.otherSurname||customer.otherName||customer.otherPhone));setToggle('emailToggle','emailField',Boolean(customer.email));const validatePhones=bindPhones(root,signal);
 for(const [id,key] of [['np-city-input','city'],['np-region-display','region'],['region','district']]){q(id).value=data.address[key];q(id).readOnly=true;}
 const wh=[data.address.warehouseType,data.address.warehouseNumber,data.address.street].filter(Boolean).join(': ');q('np-warehouse-select').replaceChildren(new Option(wh||'—',wh));q('np-warehouse-select').disabled=true;
 for(const [id,key] of [['discountInput','discount'],['prepaymentInput','prepay'],['olxInput','olxDelivery'],['promInput','promDelivery'],['deliveryInput','paidDelivery']]){const n=q(id);n.value=data.payments[key];n.disabled=true;if(n.value)n.style.display='inline-block';}
 for(const id of ['olxBtn','promBtn','deliveryBtn','clear-all-btn'])q(id).disabled=true;
 q('categoryContainer').textContent='Підбір товарів поки не підключено.';
 const body=q('orderBody');for(const [i,item] of data.items.entries()){const tr=document.createElement('tr');for(const [j,value] of [i+1,item.product,item.size,'',item.price?item.price+' грн':'','',''].entries()){const td=document.createElement('td');if(j!==1)td.className='center-column';td.textContent=value;if(j===3&&item.description){const b=document.createElement('button');b.type='button';b.className='category-button';b.textContent='ОПИС';b.title=item.description;b.disabled=true;td.append(b);}if(j===5){const b=document.createElement('button');b.type='button';b.textContent='❌';b.className='btn btn-danger btn-sm';b.disabled=true;td.append(b);}if(j===6){const h=document.createElement('span');h.className='order-drag-handle';h.innerHTML=`<svg viewBox="0 0 20 24" aria-hidden="true" focusable="false"><circle cx="6" cy="5" r="1.7"></circle><circle cx="14" cy="5" r="1.7"></circle><circle cx="6" cy="12" r="1.7"></circle><circle cx="14" cy="12" r="1.7"></circle><circle cx="6" cy="19" r="1.7"></circle><circle cx="14" cy="19" r="1.7"></circle></svg>`;td.classList.add('order-drag-cell');h.setAttribute('aria-disabled','true');td.append(h);}tr.append(td);}body.append(tr);}
 const total=data.items.reduce((sum,i)=>sum+(Number(String(i.price).replace(',','.'))||0),0);q('totalPrice').textContent='Загальна вартість: '+total+' грн';
 const noteModal=q('orderNoteModal'),noteInput=q('orderNoteInput');const close=()=>{noteModal.hidden=true;noteModal.setAttribute('aria-hidden','true');document.body.classList.remove('order-note-modal-open');};const updateNote=()=>{q('orderNoteBadge').hidden=!note;q('orderNoteBtn').classList.toggle('has-note',!!note);};updateNote();
 q('orderNoteBtn').onclick=()=>{noteInput.value=note;noteInput.readOnly=!edit||data.noteLocked;q('orderNoteSave').disabled=noteInput.readOnly;noteModal.hidden=false;noteModal.setAttribute('aria-hidden','false');document.body.classList.add('order-note-modal-open');};q('orderNoteSave').onclick=()=>{note=noteInput.value.trim();updateNote();close();};q('orderNoteCancel').onclick=close;q('orderNoteClose').onclick=close;noteModal.querySelector('[data-order-note-close]').onclick=close;
 const submit=q('submitAll'),response=q('response');submit.textContent='Змінити';submit.disabled=!edit;response.textContent=edit?'TEST: редагування контактів і примітки. Товари, доставка та фінанси — лише перегляд.':'TEST: редагування контактів вимкнено на сервері.';if(policy.canUpdateOrder&&!data.canFullEdit)response.textContent+=' Повне редагування цього замовлення заблоковано (відправлення, розрахунок або історичні дані).';
 const cancel=document.createElement('button');cancel.type='button';cancel.id='cancelOrderEdit';cancel.className='bg-gray-500 hover:bg-gray-600 text-white font-semibold px-6 py-2 rounded shadow';cancel.textContent='Скасувати';cancel.onclick=back;submit.parentElement.classList.add('flex','items-center','justify-center','gap-3');submit.after(cancel);
 root.querySelector('#widget-header-origin h2').textContent='Редагування замовлення №'+group;
 q('form').onsubmit=async e=>{e.preventDefault();if(!edit||writing||needsReload||!isCurrent())return;if(!validatePhones()){response.textContent='Перевірте правильність номерів телефону.';return;}const next={...customer,note};for(const [k,id] of Object.entries(ids))if(k!=='partner')next[k]=q(id).value===customer[k]?customer[k]:q(id).value.trim();for(const k of ['number','otherPhone'])if(next[k]&&next[k]!==customer[k])next[k]=preparePhoneForTable(next[k]);if(!q('emailToggle').checked)next.email='';if(!q('otherRecipientToggle').checked)for(const k of ['otherSurname','otherName','otherPhone'])next[k]='';writing=true;submit.disabled=true;cancel.disabled=true;response.textContent='Збереження…';
  try{let result;try{result=await write(group,data.revision,next);}catch(error){if(!isCurrent())return;try{const fresh=await read(group,signal);if(Object.keys(next).every(k=>fresh.customer[k]===next[k]))result={ok:true};else response.textContent='Збереження не підтверджено. Оновіть дані перед повторною спробою. ['+error.message+']';}catch{response.textContent='Результат запису невідомий. Перевірте таблицю перед повторною спробою.';}if(!result){needsReload=true;return;}}
   if(result.ok===true&&isCurrent())back();
  }finally{writing=false;if(isCurrent()){submit.disabled=needsReload;cancel.disabled=false;}}
 };
 initHeaderTabs(document);
}
