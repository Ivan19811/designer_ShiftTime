import {mountWebsiteOrders01694A3} from './crm-site-orders-01694a3.js';
import {readWebsiteOrders01694A3,saveWebsiteShipment01694A4} from './crm-data-01684.js';
import {mountDeliverySettings01693B} from './crm-delivery-settings-01693b.js';
import {readDeliverySettings01693B,saveDeliverySettings01693B,readNpSenderDirectory01694A} from './crm-data-01684.js';
// 01690A: route loads are separate from permission invalidations and writes.
import {fetchCrmAccess01677,canOpen01677,renderMenu01677,canonicalPage01677} from './crm-access-01677.js';
import {getCurrentUser,getCrmAuthToken01581} from '../widgets/admin/auth.js';
import {readOrders01684,dataError01684,writeTtn01690,writeUkrStatus01692,readArchive01692D2,checkArchive01692D2,moveArchive01692D2,checkArchiveBatch01692E2,moveArchiveBatch01692E2,trackNp01692E,readMessageTemplates01692E,sendTestTelegram01692E,trackNpBatch01692E1,readTemplateSettings01692E1,saveTemplateSettings01692E1} from './crm-data-01684.js';
import '../widgets/template/engine.js';
import '../widgets/template/css.js';
import '../widgets/template/template-logics.js';
import {TemplateWidget} from '../widgets/template/template.js';
import {openSendModal01692E,closeSendModal01692E} from '../widgets/All-orders/js/orders-send.js';
import {initAllOrders} from '../widgets/All-orders/js/all-orders.js';
import {mountContactForm01691,clearContactForm01691,stylesheet} from './crm-order-contact-01691.js';
import {logCrm01587,crmLogErrorCode01587} from './crm-all-log-01587.js';
import {startCrmPermissionEvents01690A} from './crm-permission-events-01690a.js';
let showArchive=false,editGroup=null,sequence=0,activeController=null,activePage=null,activePolicyKey='',checking=false,pending=false,initialized=false,activePolicy=null,stopEvents=()=>{},view=null,viewState=null,liveReload=null,deliveryPanel=null;
const route=()=>canonicalPage01677((location.hash||'').slice(1)||'dashboard');
const host=()=>document.getElementById('main-content');
const badge=message=>{const n=document.getElementById('global-sync-status');if(n)n.textContent=message;};
const fingerprint=p=>JSON.stringify([p?.userId,p?.storeId,p?.scopeRole,p?.canEditTtn===true,p?.canReadOrderContact===true,p?.canEditOrderContact===true,p?.canReadCatalog===true,p?.canCreateOrder===true,p?.canUpdateOrder===true,p?.canArchiveOrder===true,p?.canEditUkrStatus===true,p?.canTrackNp===true,p?.canWriteNpStatus===true,p?.canPreviewMessage===true,p?.canSendTestTelegram===true,p?.canManageTemplates===true,p?.canWriteTemplates===true,[...(p?.permissions||[])].sort()]);
function clear(message){document.getElementById('crm-template-framework-01692e1')?.remove();document.getElementById('tpl-css')?.remove();closeSendModal01692E();clearContactForm01691();activeController?.abort();activeController=null;activePage=null;view=null;liveReload=null;deliveryPanel=null;const target=host();if(target)target.textContent=message;}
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
 if(page==='settings'&&policy.scopeRole==='owner'){
  const token=getCrmAuthToken01581(),current=()=>seq===sequence&&!ctrl.signal.aborted&&token===getCrmAuthToken01581();
  const panel=await mountDeliverySettings01693B(target,{load:()=>readDeliverySettings01693B(ctrl.signal),save:body=>saveDeliverySettings01693B(body,ctrl.signal),lookup:(kind,value,requestSignal)=>readNpSenderDirectory01694A(kind,value,requestSignal||ctrl.signal),signal:ctrl.signal,isCurrent:current});if(current())deliveryPanel=panel;return;
 }
 if(page==='settings-template'){
  if(!policy.canManageTemplates){target.textContent='Немає доступу до шаблонів.';return;}
  const token=getCrmAuthToken01581(),current=()=>seq===sequence&&!ctrl.signal.aborted&&token===getCrmAuthToken01581();
  try{const [data,res]=await Promise.all([readTemplateSettings01692E1(ctrl.signal),fetch('pages/settings-template.html',{signal:ctrl.signal})]);if(!res.ok)throw Error('CRM_PAGE_LOAD_FAILED');const html=await res.text();if(!current())return;
   await stylesheet('crm-template-framework-01692e1','css/order-form-01691.css',ctrl.signal);if(!current())return;
   target.innerHTML=html;window.mountTemplateCss();TemplateWidget.initTemplateSettings({data,signal:ctrl.signal,isCurrent:current,canWrite:policy.canWriteTemplates===true,save:saveTemplateSettings01692E1});if(policy.canWriteTemplates)window.mountLogicSnippets(target,ctrl.signal);
  }catch(e){if(current())target.textContent='Не вдалося завантажити шаблони. ['+e.message+']';}return;
 }
 if(page!=='all-orders'){
  appendText(target,'h2','Доступ надано','st-crm-title');appendText(target,'p','Цей модуль ще не перенесено на захищений серверний доступ.','st-crm-copy');return;
 }
 target.textContent='Завантаження з Google Sheets…';
 try{if(policy.canArchiveOrder!==true)showArchive=false;const archived=showArchive;const read=archived?readArchive01692D2:readOrders01684;const [rows,res]=await Promise.all([read(ctrl.signal),fetch('pages/all-orders.html',{signal:ctrl.signal})]);if(!res.ok)throw new Error('CRM_PAGE_LOAD_FAILED');const html=await res.text();if(seq!==sequence||ctrl.signal.aborted)return;target.innerHTML=html;
  const token=getCrmAuthToken01581();const current=()=>seq===sequence&&!ctrl.signal.aborted&&token===getCrmAuthToken01581();
  const reload=async()=>{if(!current())return null;const updated=await read(ctrl.signal);if(!current())return null;view?.updateRows(updated);badge('Дані оновлено');return updated;};
  view=initAllOrders(target,rows,{signal:ctrl.signal,archiveLog:detail=>logCrm01587('crm.archive.ui',{...detail,reason:crmLogErrorCode01587(detail.reason)==='unknown'&&detail.reason==='none'?'none':crmLogErrorCode01587(detail.reason)}),trackNpBatch:!archived&&policy.canTrackNp===true?trackNpBatch01692E1:null,trackNp:!archived&&policy.canTrackNp===true?trackNp01692E:null,openMessage:!archived&&policy.canPreviewMessage===true?async g=>{try{await openSendModal01692E(g,{getTemplates:()=>readMessageTemplates01692E(String(g.head.orderGroup),ctrl.signal),diagnostic:(status,reason)=>logCrm01587('crm.message.finance',{stage:'01692E2E',status,reason}),send:policy.canSendTestTelegram===true?sendTestTelegram01692E:null,scope:policy,isCurrent:current});}catch(e){if(current())alert('Не вдалося відкрити повідомлення. ['+e.message+']');}}:null,writeTtn:!archived&&policy.canEditTtn===true?input=>writeTtn01690(input):null,writeUkrStatus:!archived&&policy.canEditUkrStatus===true?input=>writeUkrStatus01692(input):null,reload,isCurrent:current,state:viewState,archived,toggleArchive:policy.canArchiveOrder===true?()=>{if(!current())return;showArchive=!archived;view=null;viewState=null;void loadPage('all-orders');}:null,checkArchive:policy.canArchiveOrder===true?(action,group)=>checkArchive01692D2(action,group,ctrl.signal):null,moveArchive:policy.canArchiveOrder===true?moveArchive01692D2:null,checkArchiveBatch:policy.canArchiveOrder===true?(action,groups)=>checkArchiveBatch01692E2(action,groups,ctrl.signal):null,moveArchiveBatch:policy.canArchiveOrder===true?moveArchiveBatch01692E2:null,openOrder:policy.canReadOrderContact===true&&!archived&&canOpen01677(policy,'nova-poshta')?group=>{editGroup=group;location.hash='nova-poshta';}:null});if(!archived&&policy.scopeRole==='owner')mountWebsiteOrders01694A3(target,{read:offset=>readWebsiteOrders01694A3(offset,ctrl.signal),save:body=>saveWebsiteShipment01694A4(body,ctrl.signal),signal:ctrl.signal,isCurrent:current});viewState=null;if(!archived)liveReload=async()=>{if(!current()||!view)return;if(view.isBusy()||document.querySelector('#send-tpl-modal:not(.hidden)')){badge('Є нові статуси НП — оновіть список після завершення операції');return;}const updated=await read(ctrl.signal);if(current()&&!view.isBusy()&&!document.querySelector('#send-tpl-modal:not(.hidden)')){view.updateRows(updated);badge('Статуси НП оновлено');}else if(current())badge('Є нові статуси НП — оновіть список');};badge('Дані оновлено');}
 catch(e){if(seq!==sequence||ctrl.signal.aborted)return;target.textContent=dataError01684(e);if(!showArchive&&policy.scopeRole==='owner')mountWebsiteOrders01694A3(target,{read:offset=>readWebsiteOrders01694A3(offset,ctrl.signal),save:body=>saveWebsiteShipment01694A4(body,ctrl.signal),signal:ctrl.signal,isCurrent:()=>seq===sequence&&!ctrl.signal.aborted});badge('Дані Google Sheets недоступні');}
}
async function refreshPolicy(){
 if(!getCurrentUser())return;if(checking){pending=true;return;}checking=true;const seq=sequence;
 try{let p=null;try{p=await fetchCrmAccess01677();}catch{}if(seq!==sequence){pending=true;return;}const key=fingerprint(p);if(key===activePolicyKey&&canOpen01677(p,route()))return;
  const page=route(),prior=activePolicy,finance=x=>x?.permissions?.includes('crm.page.finance_widget')===true;
  if(p&&prior&&activePage===page&&canOpen01677(p,page)&&p.userId===prior.userId&&p.storeId===prior.storeId&&p.scopeRole===prior.scopeRole&&(page!=='all-orders'||(p.canEditTtn===prior.canEditTtn&&p.canEditUkrStatus===prior.canEditUkrStatus&&p.canTrackNp===prior.canTrackNp&&p.canWriteNpStatus===prior.canWriteNpStatus&&p.canPreviewMessage===prior.canPreviewMessage&&p.canSendTestTelegram===prior.canSendTestTelegram&&p.canReadOrderContact===prior.canReadOrderContact&&p.canArchiveOrder===prior.canArchiveOrder&&finance(p)===finance(prior)))&&(page!=='settings-template'||(p.canManageTemplates===prior.canManageTemplates&&p.canWriteTemplates===prior.canWriteTemplates))&&(page!=='nova-poshta'||(p.canReadOrderContact===prior.canReadOrderContact&&p.canEditOrderContact===prior.canEditOrderContact&&p.canReadCatalog===prior.canReadCatalog&&p.canCreateOrder===prior.canCreateOrder&&p.canUpdateOrder===prior.canUpdateOrder))){renderMenu01677(p);activePolicy=p;activePolicyKey=key;return;}
  await loadPage(page,p);}
 finally{checking=false;if(pending){pending=false;void refreshPolicy();}}
}
function restartEvents(){stopEvents();stopEvents=startCrmPermissionEvents01690A(event=>{if(event==='tracking.changed'){if(deliveryPanel)void deliveryPanel.refreshState();return;}if(event==='orders.changed'){if(liveReload)void liveReload().catch(()=>badge('Оновіть список замовлень'));if(deliveryPanel)void deliveryPanel.refreshState();return;}if(event==='delivery.changed'&&deliveryPanel)void deliveryPanel.refreshState();void refreshPolicy();});}
export async function initRouting(){
 if(initialized)return;initialized=true;renderMenu01677(null);
 document.addEventListener('click',e=>{const a=e.target.closest?.('a.menu-item[data-page]');if(!a)return;e.preventDefault();editGroup=null;showArchive=false;if(location.hash==='#'+a.dataset.page)void loadPage(a.dataset.page);else location.hash=a.dataset.page;});
 document.getElementById('global-sync-now')?.addEventListener('click',()=>void loadPage());
 window.addEventListener('hashchange',()=>void loadPage());window.addEventListener('st:crm-auth-changed-01581',()=>{editGroup=null;showArchive=false;viewState=null;activePolicy=null;activePage=null;view=null;restartEvents();void loadPage();});
 await loadPage();restartEvents();
}
