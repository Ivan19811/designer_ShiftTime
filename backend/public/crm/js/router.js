// 01684 TEST: single active route, authenticated policy on each route and every 30s.
import {fetchCrmAccess01677,canOpen01677,renderMenu01677,canonicalPage01677} from './crm-access-01677.js';
import {getCurrentUser} from '../widgets/admin/auth.js';
import {readOrders01684,renderOrders01684,dataError01684} from './crm-data-01684.js';
let sequence=0,activeController=null,activePage=null,activePolicyKey='',checking=false,initialized=false;
const route=()=>canonicalPage01677((location.hash||'').slice(1)||'dashboard');
const host=()=>document.getElementById('main-content');
const badge=message=>{const n=document.getElementById('global-sync-status');if(n)n.textContent=message;};
const fingerprint=p=>JSON.stringify([p?.userId,p?.storeId,p?.scopeRole,[...(p?.permissions||[])].sort()]);
function clear(message){activeController?.abort();activeController=null;activePage=null;const target=host();if(target)target.textContent=message;}
function appendText(target,tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;target.append(e);return e;}
export async function loadPage(name=route()){
 const page=canonicalPage01677(name),seq=++sequence;
 clear('Перевірка доступу…');badge('Перевірка доступу…');
 let policy,accessError='';try{policy=await fetchCrmAccess01677();}catch(e){policy=null;accessError=e.message;}
 if(seq!==sequence)return;
 renderMenu01677(policy);activePolicyKey=fingerprint(policy);
 if(!canOpen01677(policy,page)){
  if(!location.hash&&policy){const first=[...document.querySelectorAll('a.menu-item[data-page]')].find(a=>canOpen01677(policy,a.dataset.page));if(first){location.hash=first.dataset.page;return;}}
  clear(getCurrentUser()?'Немає доступу до цієї сторінки або сервер дозволів недоступний.'+(accessError?' ['+accessError+']':''):'Увійдіть у ShiftTime CRM.');badge('Доступ не підтверджено');return;
 }
 const target=host();if(!target)return;target.replaceChildren();activePage=page;badge('Права перевірено');
 if(page==='dashboard'){
  appendText(target,'h1','Вітаємо у ShiftTime CRM!','st-crm-title');
  appendText(target,'p','Користувач: '+(getCurrentUser()?.name||getCurrentUser()?.email||''),'st-crm-copy');
  appendText(target,'p',policy.source?.configured?'Google TEST: налаштування наявні (доступ перевіряється при читанні).':'Google TEST: налаштування відсутні.','st-crm-copy');
  appendText(target,'p','Підключені сторінки доступні в меню. Тестовий режим 01685: замовлення лише для читання.','st-crm-copy');return;
 }
 if(page!=='all-orders'){
  appendText(target,'h2','Доступ надано','st-crm-title');appendText(target,'p','Цей модуль ще не перенесено на захищений серверний доступ.','st-crm-copy');return;
 }
 appendText(target,'h1','Дані замовлень','st-crm-title');appendText(target,'p','Тестові дані · лише читання. Створення, редагування, видалення та відправлення вимкнено.','st-crm-copy');
 const panel=document.createElement('div');panel.className='st-crm-data';panel.textContent='Завантаження з Google Sheets…';target.append(panel);
 const ctrl=new AbortController();activeController=ctrl;
 try{const rows=await readOrders01684(ctrl.signal);if(seq!==sequence||ctrl.signal.aborted)return;renderOrders01684(panel,rows);badge('Дані оновлено');}
 catch(e){if(seq!==sequence||ctrl.signal.aborted)return;panel.textContent=dataError01684(e);badge('Дані недоступні');}
}
async function refreshPolicy(){
 if(checking||!getCurrentUser())return;checking=true;const seq=sequence;
 try{let p=null;try{p=await fetchCrmAccess01677();}catch{}if(seq!==sequence)return;const key=fingerprint(p);if(key!==activePolicyKey||!canOpen01677(p,route()))await loadPage();}
 finally{checking=false;}
}
export async function initRouting(){
 if(initialized)return;initialized=true;renderMenu01677(null);
 document.addEventListener('click',e=>{const a=e.target.closest?.('a.menu-item[data-page]');if(!a)return;e.preventDefault();if(location.hash==='#'+a.dataset.page)void loadPage(a.dataset.page);else location.hash=a.dataset.page;});
 document.getElementById('global-sync-now')?.addEventListener('click',()=>void loadPage());
 window.addEventListener('hashchange',()=>void loadPage());window.addEventListener('st:crm-auth-changed-01581',()=>void loadPage());
 window.addEventListener('focus',()=>void refreshPolicy());document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refreshPolicy();});
 setInterval(()=>{if(!document.hidden)void refreshPolicy();},30000);
 await loadPage();
}
