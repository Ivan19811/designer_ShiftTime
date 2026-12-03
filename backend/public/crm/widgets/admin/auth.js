// 01581 · ShiftTime ID for CRM. Only Render auth/session is authoritative.
// Legacy GAS /api/auth, mock Google owner and localStorage st_user identity have been removed.
import {ssoApiBase01581,ssoRedirectUri01581,ssoAuthorize01581,ssoFinish01581,ssoEstablish01581} from '../../js/sso-browser-01581.js';
import {t01581 as t} from '../../js/i18n/uk-01581.js';
import {logCrm01587,crmLogErrorCode01587,mountCrmLog01587} from '../../js/crm-all-log-01587.js';
const TOKEN_KEY='st_crm_render_session_01581';
const SCOPE_KEY='st_crm_scope_01682';
const SSO_BOOT_ERROR_KEY_01591='st_crm_sso_boot_error_01591';
const SSO_RETURN_HASH_KEY_01591='st_crm_sso_return_hash_01591';
function restoreRoute01591(){
 const hash=sessionStorage.getItem(SSO_RETURN_HASH_KEY_01591);
 sessionStorage.removeItem(SSO_RETURN_HASH_KEY_01591);
 if(hash&&/^#[a-zA-Z0-9_-]{1,80}$/.test(hash) && location.hash!==hash)location.hash=hash;
}

let user=null,scope=null,token='',initializing=false,initialized=false;
let currentOnAuth=null,currentTargets=null;
let ssoDiagnostic01585={status:'initializing',reason:''};
let redirectInProgress01587=false;
const reason01585=value=>String(value?.message||value||'').replace(/[^A-Za-z0-9_:-]/g,'').slice(0,100);
function ssoStatus01585(status,reason=''){
 ssoDiagnostic01585={status,reason:crmLogErrorCode01587(reason)};
 logCrm01587('auth.status',{status,reason:crmLogErrorCode01587(reason),authenticated:!!user});
 // A diagnostic only: do not persist tokens, codes or account data.
 window.__ST_CRM_SSO_DIAGNOSTIC_01585={...ssoDiagnostic01585,authenticated:!!user};
 window.dispatchEvent(new CustomEvent('st:crm-sso-status-01585',{detail:{...ssoDiagnostic01585,authenticated:!!user}}));
 renderSsoNotice01585();
}
function renderSsoNotice01585(){
 const host=document.getElementById('header');if(!host)return;
 let el=document.getElementById('crmSsoNotice01585');
 const showNotice=!user&&['login-required','failed','redirecting','busy'].includes(ssoDiagnostic01585.status);
 if(!showNotice){el?.remove();return;}
 if(!el){
   el=document.createElement('div');el.id='crmSsoNotice01585';el.setAttribute('role','status');
   el.style.cssText='position:fixed;bottom:16px;right:16px;z-index:11000;max-width:min(410px,calc(100vw - 32px));background:#171d29;color:#eaf1ff;border:1px solid #f2ad68;border-radius:14px;padding:13px 15px;box-shadow:0 12px 40px rgba(0,0,0,.35);font:13px/1.45 system-ui,sans-serif;display:flex;gap:12px;align-items:center;flex-wrap:wrap;';
   const message=document.createElement('span');message.setAttribute('data-sso-message-01585','1');message.style.flex='1 1 190px';el.appendChild(message);
   const retry=document.createElement('button');retry.type='button';retry.setAttribute('data-sso-retry-01585','1');retry.textContent=t('auth.retrySso');retry.style.cssText='color:#121926;background:#e8f0ff;border:0;border-radius:9px;padding:7px 11px;cursor:pointer;font:600 12px system-ui';retry.addEventListener('click',()=>{void retrySso01585();});el.appendChild(retry);
   host.appendChild(el);
 }
 const msg=ssoDiagnostic01585.status==='login-required'?t('auth.ssoLoginRequired'):ssoDiagnostic01585.status==='redirecting'?t('auth.ssoRedirecting'):ssoDiagnostic01585.status==='busy'?t('auth.ssoBusy'):t('auth.ssoRetryNeeded');
 const retryBtn=el.querySelector('[data-sso-retry-01585]');if(retryBtn)retryBtn.disabled=redirectInProgress01587;
 const messageEl=el.querySelector('[data-sso-message-01585]');
 if(messageEl)messageEl.textContent=msg+(ssoDiagnostic01585.reason&&ssoDiagnostic01585.status==='failed'?' ['+ssoDiagnostic01585.reason+']':'');
 else logCrm01587('auth.notice.node-missing',{reason:'AUTH_NOTICE_MESSAGE_MISSING'});
}
async function retrySso01585(){
 logCrm01587('auth.retry.clicked',{stage:'retry',status:initializing?'busy':redirectInProgress01587?'redirecting':'ready'});
 if(initializing){ssoStatus01585('busy','INITIALIZING');return;}
 if(redirectInProgress01587){ssoStatus01585('busy','REDIRECT_PENDING');return;}
 sessionStorage.removeItem(SSO_BOOT_ERROR_KEY_01591);
 redirectInProgress01587=true;
 ssoStatus01585('redirecting');
 try{openLoginModal();redirectInProgress01587=false;ssoStatus01585('login-required');}
 catch(err){redirectInProgress01587=false;ssoStatus01585('failed',crmLogErrorCode01587(err));}
}

const getToken=()=>token||sessionStorage.getItem(TOKEN_KEY)||'';
function updateSession(payload){
 token=String(payload?.token||'');scope=payload?.scope||null;
 user=token&&payload?.user?Object.freeze({...payload.user,uid:payload.user.id,roles:[scope?.role||'user'],scope}):null;
 if(token&&scope?.storeId&&user?.id){sessionStorage.setItem(TOKEN_KEY,token);sessionStorage.setItem(SCOPE_KEY,JSON.stringify({storeId:scope.storeId,userId:user.id}));}else{token='';user=null;scope=null;sessionStorage.removeItem(TOKEN_KEY);sessionStorage.removeItem(SCOPE_KEY);}
 logCrm01587('auth.session.changed',{authenticated:!!user,hasToken:!!token,status:!!user?'authenticated':'anonymous'});
 window.dispatchEvent(new CustomEvent('st:crm-auth-changed-01581',{detail:{authenticated:!!user,userId:user?.id||'',storeId:scope?.storeId||''}}));
 refreshUi();
 return user;
}
export function getCurrentUser(){return user;}
export function getCrmAuthToken01581(){return getToken();}
export function getCrmAuthScope01581(){return scope;}
// Compatibility: cannot set a privileged identity without server-verified session.
export function setCurrentUser(_u){return getCurrentUser();}
async function api(path,{method='GET',body,auth=false}={}){
 const headers={'accept':'application/json'};if(body!==undefined)headers['content-type']='application/json';if(auth){headers.authorization='Bearer '+getToken();const saved=JSON.parse(sessionStorage.getItem(SCOPE_KEY)||'null');if(!saved?.storeId)throw new Error('CRM_SCOPE_REQUIRED_01682');headers['x-st-store-id']=saved.storeId;}
 logCrm01587('auth.api.request',{route:path,method,hasToken:auth&&!!getToken()});
 let res;try{res=await fetch(ssoApiBase01581()+path+(['/auth/crm-session','/auth/crm-status'].includes(path)?'?'+new URLSearchParams({redirectUri:ssoRedirectUri01581()}):''),{method,headers,cache:'no-store',body:body===undefined?undefined:JSON.stringify(body)});}
 catch(err){logCrm01587('auth.api.network-error',{route:path,reason:crmLogErrorCode01587(err)});throw err;}
 const data=await res.json().catch(()=>({}));
 logCrm01587('auth.api.response',{route:path,httpStatus:res.status,reason:res.ok?'none':(crmLogErrorCode01587(data.error)==='unknown'?'HTTP_'+res.status:crmLogErrorCode01587(data.error)),requestId:res.headers?.get?.('x-st-request-id')||''});
 if(!res.ok)throw new Error(crmLogErrorCode01587(data?.error)==='unknown'?'HTTP_'+res.status:crmLogErrorCode01587(data.error));return data;
}
async function ensureCrmConnection01683(){
 let status;try{status=await api('/auth/crm-status');}catch(e){if(['HTTP_401','HTTP_404','AUTH_BEARER_REQUIRED'].includes(e.message))throw new Error('CRM_BACKEND_UPGRADE_REQUIRED_01683');throw e;}
 if(status.stage!=='01683')throw new Error('CRM_BACKEND_UPGRADE_REQUIRED_01683');
 if(!status.configured)throw new Error('CRM_STORE_NOT_CONFIGURED_01683');
 if(!status.connected)throw new Error('CRM_CONNECTION_REQUIRED_01683');
 if(!status.callbackAllowed)throw new Error('CRM_CALLBACK_NOT_ALLOWED_01683');
}
function loginError01683(value){const code=crmLogErrorCode01587(value);const messages={CRM_BACKEND_UPGRADE_REQUIRED_01683:'Сервер не підтримує CRM 01683. Перевірте деплой Render.',CRM_STORE_NOT_CONFIGURED_01683:'Власник має вказати магазин CRM у налаштуваннях Render.',CRM_CONNECTION_REQUIRED_01683:'Власник має підключити магазин у Центрі доступів CRM.',CRM_CALLBACK_NOT_ALLOWED_01683:'Адресу CRM не дозволено в налаштуваннях сервера.',CRM_MEMBERSHIP_REQUIRED_01683:'Немає членства у підключеному магазині. Зверніться до власника.',CRM_ENTRY_DENIED_01682:'Власник не надав дозвіл на вхід у CRM.',CRM_ACTIVATION_OR_ACCESS_REQUIRED_01682:'Спочатку успішно увійдіть через конструктор або зверніться до власника щодо доступу.',CRM_CREDENTIALS_INVALID_01683:'Неправильна пошта або пароль.',SSO_CODE_EXPIRED_01581:'Код переходу недійсний або вже використаний. Повторіть вхід через конструктор.',SSO_SESSION_INVALID_01581:'Сесія конструктора недійсна. Увійдіть повторно.'};return (messages[code]||'Не вдалося увійти в CRM. Перевірте ALL LOG.')+' ['+code+']';}
export async function signOut(){return revokeAndSignOut();}
// Sign out from CRM only; revoke its former token after clearing browser state.
async function revokeAndSignOut(){
 const prior=getToken();updateSession(null);
 sessionStorage.setItem(SSO_BOOT_ERROR_KEY_01591,'login_required');
 if(prior){try{await fetch(ssoApiBase01581()+'/auth/logout',{method:'POST',cache:'no-store',headers:{authorization:'Bearer '+prior}});}catch(_){} }
}
function roleName(role){return t('role.'+role)===('role.'+role)?t('role.user'):t('role.'+role);}
function show(id,visible){const el=document.getElementById(id);if(el)el.classList.toggle('hidden',!visible);}
function refreshUi(){
 const builderButton=document.getElementById('global-open-builder-01581');if(builderButton)builderButton.textContent=t('auth.openBuilder');
 const logged=!!user;
 show(currentTargets?.loginBtn||'global-login-btn',!logged);
 show(currentTargets?.badgeEl||'global-user-badge',logged);
 const badge=document.getElementById(currentTargets?.badgeEl||'global-user-badge');
 if(badge&&logged)badge.textContent=(scope?.role==='owner'?roleName('owner'):'Працівник CRM ('+roleName(scope?.role||'user')+')')+' — '+(user.name||user.email||t('auth.unknown'));
 show('admin-btn-login',!logged);show('admin-user-badge',logged);
 const name=document.getElementById('admin-user-name'),email=document.getElementById('admin-user-email');
 if(name)name.textContent=user?.name||'';if(email)email.textContent=user?.email||'';
 if(typeof currentOnAuth==='function')currentOnAuth(user);
 renderSsoNotice01585();
}
function openLoginModal(){
 if(user)return;
 const existing=document.getElementById('crm-direct-login-01682');if(existing){if(!existing.open)existing.showModal();return;}
 const d=document.createElement('dialog');d.id='crm-direct-login-01682';d.style.cssText='position:fixed;inset:0;margin:auto;height:fit-content;max-height:90vh;overflow:auto;max-width:min(440px,92vw);width:100%;padding:24px;border:1px solid #cad1db;border-radius:16px;box-shadow:0 18px 80px #0005;color:#182232;background:white';
 d.innerHTML=`<form style="display:grid;gap:12px"><h2 style="font-size:22px;font-weight:700">Вхід у ShiftTime CRM</h2><p>Увійдіть із тим самим ShiftTime ID, який використовуєте в конструкторі.</p><label>Email<input name="email" type="email" autocomplete="username" required style="display:block;width:100%;border:1px solid #aaa;padding:10px;border-radius:8px"></label><label>Пароль<input name="password" type="password" autocomplete="current-password" required style="display:block;width:100%;border:1px solid #aaa;padding:10px;border-radius:8px"></label><p role="alert" style="color:#b42318"></p><button type="submit" style="background:#183c70;color:white;padding:10px;border-radius:8px">Увійти</button><button type="button" data-close>Закрити</button><a data-builder>Перший вхід через конструктор</a></form>`;
 document.body.append(d);const form=d.querySelector('form'),err=d.querySelector('[role=alert]'),btn=form.querySelector('[type=submit]');
 d.querySelector('[data-builder]').href=String(window.ST_SSO_BUILDER_URL_01581);d.querySelector('[data-close]').onclick=()=>d.close();
 d.addEventListener('close',()=>{form.reset();d.remove();});
 form.addEventListener('submit',async e=>{e.preventDefault();if(btn.disabled)return;btn.disabled=true;err.textContent='';try{
 await ensureCrmConnection01683();
 const result=await api('/auth/crm-login',{method:'POST',body:{email:form.elements.email.value,password:form.elements.password.value,redirectUri:ssoRedirectUri01581()}});
 if(result.stage!=='01683'||!result.token||!result.user?.id||result.scope?.userId!==result.user.id||!result.scope?.storeId)throw new Error('CRM_IDENTITY_INVALID_01682');
 updateSession(result);ssoStatus01585('authenticated');d.close();location.reload();
 }catch(e){updateSession(null);err.textContent=loginError01683(e);ssoStatus01585('failed',crmLogErrorCode01587(e));}finally{btn.disabled=false;}});
 if(ssoDiagnostic01585.status==='failed')err.textContent=loginError01683(ssoDiagnostic01585.reason);
 d.showModal();
}
function switchPane(register=false){show('pane-login',!register);show('pane-register',register);}
function errorTo(elKey,message){const el=document.getElementById(elKey);if(el){el.textContent=message;el.classList.remove('hidden');}}
async function login(){openLoginModal();}
async function register(){location.assign(String(window.ST_SSO_BUILDER_URL_01581));}
async function start(){
 if(initializing)return;initializing=true;logCrm01587('auth.boot.check',{hasToken:!!getToken()});ssoStatus01585('checking');
 try{
  const incoming=window.__ST_CRM_HANDOFF_01682;
  delete window.__ST_CRM_HANDOFF_01682;
  await ensureCrmConnection01683();
  if(incoming!==undefined){
   updateSession(null);
   if(!/^[A-Za-z0-9_-]{43}$/.test(incoming))throw new Error('CRM_HANDOFF_INVALID_01682');
   const result=await api('/auth/sso/crm-handoff-exchange',{method:'POST',body:{ticket:incoming,redirectUri:ssoRedirectUri01581()}});
   if(result.stage!=='01683'||!result.token||!result.user?.id||result.scope?.userId!==result.user.id||!result.scope?.storeId)throw new Error('CRM_IDENTITY_INVALID_01682');
   updateSession(result);ssoStatus01585('authenticated');logCrm01587('auth.handoff.01682',{status:'authenticated',stage:'identity-bound'});return;
  }
  const returned=await ssoFinish01581('crm');
  if(returned.handled){updateSession(null);ssoStatus01585('failed','CRM_UPGRADE_REQUIRED_01682');return;}
  if(getToken()){
   const saved=JSON.parse(sessionStorage.getItem(SCOPE_KEY)||'null');
   if(!saved?.storeId||!saved?.userId)throw new Error('CRM_SCOPE_REQUIRED_01682');
   const restored=await api('/auth/crm-session',{auth:true});
   if(restored.user?.id!==saved.userId||restored.scope?.storeId!==saved.storeId||restored.scope?.userId!==saved.userId)throw new Error('CRM_IDENTITY_MISMATCH_01682');
   updateSession({...restored,token:getToken()});ssoStatus01585('authenticated');return;
  }
  updateSession(null);ssoStatus01585('login-required');
 }catch(err){updateSession(null);redirectInProgress01587=false;ssoStatus01585('failed',crmLogErrorCode01587(err));console.warn('[crm-sso-01585]',crmLogErrorCode01587(err));}
 finally{initializing=false;refreshUi();if(!user&&typeof document.createElement==='function')openLoginModal();}
}

export function initAuth({onAuth,headerTargets}={}){
 if(onAuth)currentOnAuth=onAuth;if(headerTargets)currentTargets=headerTargets;
 if(initialized){refreshUi();return;}initialized=true;
 // Legacy localStorage identities never authorize. Delete just the obsolete identity key.
 try{localStorage.removeItem('st_user');}catch(_){ }
 document.addEventListener('click',async e=>{
  const node=e.target instanceof Element?e.target:null;if(!node)return;
  if(node.closest('#global-login-btn, #admin-btn-login')){e.preventDefault();if(!user)await retrySso01585();else await openLoginModal();return;}
  if(node.closest('#admin-modal-close')){show('admin-login-modal',false);return;}
  if(node.closest('#tab-login')){switchPane(false);return;}
  if(node.closest('#tab-register')){switchPane(true);return;}
  if(node.closest('#btnDoLogin')){e.preventDefault();await login();return;}
  if(node.closest('#btnDoRegister')){e.preventDefault();await register();return;}
  if(node.closest('#btnLoginWithGoogle')){e.preventDefault();errorTo('login-error',t('auth.disabledMock'));return;}
  if(node.closest('#global-user-badge')){e.preventDefault();const dd=document.getElementById('global-user-dropdown');dd?.classList.toggle('hidden');return;}
  if(node.closest('#global-logout-btn, #admin-btn-logout')){e.preventDefault();await revokeAndSignOut();location.reload();return;}
  if(node.closest('#global-open-builder-01581')){
    e.preventDefault();const href=String(window.ST_SSO_BUILDER_URL_01581||'').trim();if(!href)return;
    location.assign(href);return;
  }
  if(!node.closest('#user-menu'))show('global-user-dropdown',false);
 });
 let lastFocusCheck01581=0;
 window.addEventListener('focus',()=>{
   const now=Date.now();if(!getToken()||now-lastFocusCheck01581<4000)return;
   lastFocusCheck01581=now;
   const prior=getToken(),saved=JSON.parse(sessionStorage.getItem(SCOPE_KEY)||'null'),previousRole=scope?.role;
   void api('/auth/crm-session',{auth:true}).then(restored=>{if(getToken()!==prior)return;if(restored.user?.id!==saved?.userId||restored.scope?.storeId!==saved?.storeId||restored.scope?.userId!==saved?.userId)throw new Error('CRM_IDENTITY_MISMATCH_01682');updateSession({...restored,token:prior});if(previousRole!==restored.scope.role)location.reload();}).catch(()=>{if(getToken()===prior){updateSession(null);if(previousRole==='owner')location.reload();}});
 });
 window.addEventListener('components:loaded',()=>{mountCrmLog01587();refreshUi();});
 window.addEventListener('st:crm-retry-sso-01585',()=>{void retrySso01585();});
 window.addEventListener('hashchange',()=>{refreshUi();});
 refreshUi();return start();
}
