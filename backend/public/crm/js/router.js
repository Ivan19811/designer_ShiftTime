// 01690A: route loads are separate from permission invalidations and writes.
import {fetchCrmAccess01677,canOpen01677,renderMenu01677,canonicalPage01677} from './crm-access-01677.js';
import {getCurrentUser,getCrmAuthToken01581} from '../widgets/admin/auth.js';
import {readOrders01684,dataError01684,writeTtn01690,writeUkrStatus01692} from './crm-data-01684.js';
import {initAllOrders} from '../widgets/All-orders/js/all-orders.js';
import {mountContactForm01691,clearContactForm01691} from './crm-order-contact-01691.js';
import {startCrmPermissionEvents01690A} from './crm-permission-events-01690a.js';
let editGroup=null,sequence=0,activeController=null,activePage=null,activePolicyKey='',checking=false,pending=false,initialized=false,activePolicy=null,stopEvents=()=>{},view=null,viewState=null;
const route=()=>canonicalPage01677((location.hash||'').slice(1)||'dashboard');
const host=()=>document.getElementById('main-content');
const badge=message=>{const n=document.getElementById('global-sync-status');if(n)n.textContent=message;};
const fingerprint=p=>JSON.stringify([p?.userId,p?.storeId,p?.scopeRole,p?.canEditTtn===true,p?.canReadOrderContact===true,p?.canEditOrderContact===true,p?.canReadCatalog===true,p?.canCreateOrder===true,p?.canEditUkrStatus===true,[...(p?.permissions||[])].sort()]);
function clear(message){clearContactForm01691();activeController?.abort();activeController=null;activePage=null;view=null;const target=host();if(target)target.textContent=message;}
function appendText(target,tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;target.append(e);return e;}
export async function loadPage(name=route(),knownPolicy=undefined){
 const page=canonicalPage01677(name),seq=++sequence;
 if(activePage===page&&view)viewState=view.snapshot();else if(activePage&&activePage!==page)viewState=null;
 clear('Перевірка доступу…');badge('Перевірка доступу…');
 let policy=knownPolicy,accessError='';if(policy===undefined)try{policy=await fetchCrmAccess01677();}catch(e){policy=null;accessError=e.message;}
 if(seq!==sequence)return;
 renderMenu01677(policy);activePolicy=policy;activePolicyKey=fingerprint(policy);
 if(!canOpen01677(policy,page)){
  viewState=null;
  if(!location.hash&&policy){const first=[...document.querySelectorAll('a.menu-item[data-page]')].find(a=>canOpen01677(policy,a.dataset.page));if(first){location.hash=first.dataset.page;return;}}
  clear(getCurrentUser()?'Немає доступу до цієї сторінки або сервер дозволів недоступний.'+(accessError?' ['+accessError+']':''):'Увійдіть у ShiftTime CRM.');badge('Доступ не підтверджено');return;
 }
 const target=host();if(!target)return;target.replaceChildren();activePage=page;badge('Права перевірено');
 const ctrl=new AbortController();activeController=ctrl;
 if(page==='dashboard'){
  try{const res=await fetch('pages/dashboard.html',{signal:ctrl.signal});if(!res.ok)throw new Error('CRM_PAGE_LOAD_FAILED');const html=await res.text();if(seq!==sequence||ctrl.signal.aborted)return;target.innerHTML=html;appendText(target,'p',policy.source?.configured?'Google TEST: налаштування наявні.':'Google TEST: налаштування відсутні.','st-crm-copy');}catch(e){if(seq===sequence&&!ctrl.signal.aborted)target.textContent='Не вдалося відкрити головну.';}return;
 }
 if(page==='nova-poshta'){const token=getCrmAuthToken01581();const current=()=>seq===sequence&&!ctrl.signal.aborted&&token===getCrmAuthToken01581();try{await mountContactForm01691(target,{group:editGroup,policy,signal:ctrl.signal,isCurrent:current,back:()=>{editGroup=null;location.hash='all-orders';}});}catch(e){if(current()){clear('Не вдалося відкрити замовлення. ['+e.message+']');badge('Дані недоступні');}}return;}
 if(page!=='all-orders'){
  appendText(target,'h2','Доступ надано','st-crm-title');appendText(target,'p','Цей модуль ще не перенесено на захищений серверний доступ.','st-crm-copy');return;
 }
 target.textContent='Завантаження з Google Sheets…';
 try{const [rows,res]=await Promise.all([readOrders01684(ctrl.signal),fetch('pages/all-orders.html',{signal:ctrl.signal})]);if(!res.ok)throw new Error('CRM_PAGE_LOAD_FAILED');const html=await res.text();if(seq!==sequence||ctrl.signal.aborted)return;target.innerHTML=html;
  const token=getCrmAuthToken01581();const current=()=>seq===sequence&&!ctrl.signal.aborted&&token===getCrmAuthToken01581();
  const reload=async()=>{if(!current())return null;const updated=await readOrders01684(ctrl.signal);if(!current())return null;view?.updateRows(updated);badge('Дані оновлено');return updated;};
  view=initAllOrders(target,rows,{writeTtn:policy.canEditTtn===true?input=>writeTtn01690(input):null,writeUkrStatus:policy.canEditUkrStatus===true?input=>writeUkrStatus01692(input):null,reload,isCurrent:current,state:viewState,openOrder:policy.canReadOrderContact===true&&canOpen01677(policy,'nova-poshta')?group=>{editGroup=group;location.hash='nova-poshta';}:null});viewState=null;badge('Дані оновлено');}
 catch(e){if(seq!==sequence||ctrl.signal.aborted)return;target.textContent=dataError01684(e);badge('Дані недоступні');}
}
async function refreshPolicy(){
 if(!getCurrentUser())return;if(checking){pending=true;return;}checking=true;const seq=sequence;
 try{let p=null;try{p=await fetchCrmAccess01677();}catch{}if(seq!==sequence){pending=true;return;}const key=fingerprint(p);if(key===activePolicyKey&&canOpen01677(p,route()))return;
  const page=route(),prior=activePolicy,finance=x=>x?.permissions?.includes('crm.page.finance_widget')===true;
  if(p&&prior&&activePage===page&&canOpen01677(p,page)&&p.userId===prior.userId&&p.storeId===prior.storeId&&p.scopeRole===prior.scopeRole&&(page!=='all-orders'||(p.canEditTtn===prior.canEditTtn&&p.canEditUkrStatus===prior.canEditUkrStatus&&p.canReadOrderContact===prior.canReadOrderContact&&finance(p)===finance(prior)))&&(page!=='nova-poshta'||(p.canReadOrderContact===prior.canReadOrderContact&&p.canEditOrderContact===prior.canEditOrderContact&&p.canReadCatalog===prior.canReadCatalog&&p.canCreateOrder===prior.canCreateOrder))){renderMenu01677(p);activePolicy=p;activePolicyKey=key;return;}
  await loadPage(page,p);}
 finally{checking=false;if(pending){pending=false;void refreshPolicy();}}
}
function restartEvents(){stopEvents();stopEvents=startCrmPermissionEvents01690A(()=>void refreshPolicy());}
export async function initRouting(){
 if(initialized)return;initialized=true;renderMenu01677(null);
 document.addEventListener('click',e=>{const a=e.target.closest?.('a.menu-item[data-page]');if(!a)return;e.preventDefault();editGroup=null;if(location.hash==='#'+a.dataset.page)void loadPage(a.dataset.page);else location.hash=a.dataset.page;});
 document.getElementById('global-sync-now')?.addEventListener('click',()=>void loadPage());
 window.addEventListener('hashchange',()=>void loadPage());window.addEventListener('st:crm-auth-changed-01581',()=>{editGroup=null;viewState=null;activePolicy=null;activePage=null;view=null;restartEvents();void loadPage();});
 await loadPage();restartEvents();
}
