// 01581 · ShiftTime ID for CRM. Only Render auth/session is authoritative.
// Legacy GAS /api/auth, mock Google owner and localStorage st_user identity have been removed.
import {ssoApiBase01581,ssoRedirectUri01581,ssoAuthorize01581,ssoFinish01581,ssoEstablish01581} from '../../js/sso-browser-01581.js';
import {t01581 as t} from '../../js/i18n/uk-01581.js';
import {logCrm01587,crmLogErrorCode01587,mountCrmLog01587} from '../../js/crm-all-log-01587.js';
const TOKEN_KEY='st_crm_render_session_01581';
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
 try{await ssoAuthorize01581('crm');}
 catch(err){redirectInProgress01587=false;ssoStatus01585('failed',crmLogErrorCode01587(err));}
}

const getToken=()=>token||sessionStorage.getItem(TOKEN_KEY)||'';
function updateSession(payload){
 token=String(payload?.token||'');scope=payload?.scope||null;
 user=token&&payload?.user?Object.freeze({...payload.user,uid:payload.user.id,roles:[scope?.role||'user'],scope}):null;
 if(token)sessionStorage.setItem(TOKEN_KEY,token);else sessionStorage.removeItem(TOKEN_KEY);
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
 const headers={'accept':'application/json'};if(body!==undefined)headers['content-type']='application/json';if(auth)headers.authorization='Bearer '+getToken();
 logCrm01587('auth.api.request',{route:path,method,hasToken:auth&&!!getToken()});
 let res;try{res=await fetch(ssoApiBase01581()+path,{method,headers,cache:'no-store',body:body===undefined?undefined:JSON.stringify(body)});}
 catch(err){logCrm01587('auth.api.network-error',{route:path,reason:crmLogErrorCode01587(err)});throw err;}
 const data=await res.json().catch(()=>({}));
 logCrm01587('auth.api.response',{route:path,httpStatus:res.status,reason:res.ok?'none':crmLogErrorCode01587(data.error)});
 if(!res.ok)throw new Error(data?.error||'HTTP '+res.status);return data;
}
export async function signOut(){return revokeAndSignOut();}
// Correct sign-out: call revoke-all with the former token, after clearing browser state.
async function revokeAndSignOut(){
 const prior=getToken();updateSession(null);
 sessionStorage.setItem(SSO_BOOT_ERROR_KEY_01591,'login_required');
 if(prior){try{await fetch(ssoApiBase01581()+'/auth/sso/logout-all',{method:'POST',cache:'no-store',headers:{authorization:'Bearer '+prior}});}catch(_){} }
}
function roleName(role){return t('role.'+role)===('role.'+role)?t('role.user'):t('role.'+role);}
function show(id,visible){const el=document.getElementById(id);if(el)el.classList.toggle('hidden',!visible);}
function refreshUi(){
 const builderButton=document.getElementById('global-open-builder-01581');if(builderButton)builderButton.textContent=t('auth.openBuilder');
 const logged=!!user;
 show(currentTargets?.loginBtn||'global-login-btn',!logged);
 show(currentTargets?.badgeEl||'global-user-badge',logged);
 const badge=document.getElementById(currentTargets?.badgeEl||'global-user-badge');
 if(badge&&logged)badge.textContent=roleName(scope?.role||'user')+' — '+(user.name||user.email||t('auth.unknown'));
 show('admin-btn-login',!logged);show('admin-user-badge',logged);
 const name=document.getElementById('admin-user-name'),email=document.getElementById('admin-user-email');
 if(name)name.textContent=user?.name||'';if(email)email.textContent=user?.email||'';
 if(typeof currentOnAuth==='function')currentOnAuth(user);
 renderSsoNotice01585();
}
async function openLoginModal(){
 if(!document.getElementById('admin-login-modal')){
   location.hash='#admin';
   for(let i=0;i<40&&!document.getElementById('admin-login-modal');i++)await new Promise(r=>setTimeout(r,100));
 }
 const mock=document.getElementById('btnLoginWithGoogle');if(mock)mock.hidden=true;
 show('admin-login-modal',true);
}
function switchPane(register=false){show('pane-login',!register);show('pane-register',register);}
function errorTo(elKey,message){const el=document.getElementById(elKey);if(el){el.textContent=message;el.classList.remove('hidden');}}
async function login(){
 const email=String(document.getElementById('login-identifier')?.value||'').trim(),password=String(document.getElementById('login-password')?.value||'');
 if(!email||!password){errorTo('login-error',t('auth.required'));return;}
 try{
  const result=await api('/auth/login',{method:'POST',body:{email,password}});updateSession(result);ssoStatus01585('authenticated');show('admin-login-modal',false);
  // Off-Render origins establish first-party SSO cookie without exposing the bearer to the URL.
  if(location.origin!==new URL(ssoApiBase01581()).origin){
    try{await ssoEstablish01581(result.token,'crm');}catch(err){ssoStatus01585('cookie-sync-failed',err);}
  }
 }catch(e){errorTo('login-error',e instanceof TypeError?t('auth.networkFailure'):(e.message||t('auth.invalid')));}

}
async function register(){
 const name=[document.getElementById('reg-name')?.value,document.getElementById('reg-surname')?.value].map(x=>String(x||'').trim()).filter(Boolean).join(' ');
 const email=String(document.getElementById('reg-email')?.value||'').trim(),password=String(document.getElementById('reg-password')?.value||'');
 if(!name||!email||password.length<10){errorTo('reg-error',t('auth.registerFields'));return;}
 try{const result=await api('/auth/register',{method:'POST',body:{name,email,password}});updateSession(result);ssoStatus01585('authenticated');show('admin-login-modal',false);
  if(location.origin!==new URL(ssoApiBase01581()).origin){try{await ssoEstablish01581(result.token,'crm');}catch(err){ssoStatus01585('cookie-sync-failed',err);}}
 }catch(e){errorTo('reg-error',e instanceof TypeError?t('auth.networkFailure'):(e.message||t('auth.invalid')));}

}
async function start(){
 if(initializing)return;initializing=true;logCrm01587('auth.boot.check',{hasToken:!!getToken()});ssoStatus01585('checking');
 try{
  const returned=await ssoFinish01581('crm');
  if(returned.session){logCrm01587('auth.callback.accepted',{stage:'restored'});sessionStorage.removeItem(SSO_BOOT_ERROR_KEY_01591);updateSession(returned.session);ssoStatus01585('authenticated');restoreRoute01591();return;}
  if(returned.handled){
    logCrm01587('auth.callback.rejected',{reason:crmLogErrorCode01587(returned.error||'SSO_RETURN_EMPTY_01585')});
    sessionStorage.setItem(SSO_BOOT_ERROR_KEY_01591,crmLogErrorCode01587(returned.error||'SSO_RETURN_EMPTY_01585'));
    ssoStatus01585(returned.error==='login_required'?'login-required':'failed',returned.error||'SSO_RETURN_EMPTY_01585');
    restoreRoute01591();return;
  }
  if(getToken()){
   try{
     const restored=await api('/auth/session',{auth:true});updateSession({...restored,token:getToken()});
     sessionStorage.removeItem(SSO_BOOT_ERROR_KEY_01591);ssoStatus01585('authenticated');return;
   }catch(err){
     // 01585: A stale local session must not block a valid Render SSO cookie.
     logCrm01587('auth.session.expired',{reason:crmLogErrorCode01587(err)});
     updateSession(null);ssoStatus01585('stale-session',err);
   }
  }
  const bootError=sessionStorage.getItem(SSO_BOOT_ERROR_KEY_01591);
  if(bootError){ssoStatus01585('failed',bootError);restoreRoute01591();return;}
  redirectInProgress01587=true;ssoStatus01585('redirecting');
  await ssoAuthorize01581('crm');
 }catch(err){redirectInProgress01587=false;ssoStatus01585('failed',crmLogErrorCode01587(err));console.warn('[crm-sso-01585]',crmLogErrorCode01587(err));}
 finally{initializing=false;refreshUi();}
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
  if(node.closest('#global-logout-btn, #admin-btn-logout')){e.preventDefault();await revokeAndSignOut();ssoStatus01585('login-required');show('global-user-dropdown',false);return;}
  if(node.closest('#global-open-builder-01581')){
    e.preventDefault();const href=String(window.ST_SSO_BUILDER_URL_01581||'').trim();if(!href)return;
    const url=new URL(href);url.searchParams.set('st_sso','1');location.assign(url.href);return;
  }
  if(!node.closest('#user-menu'))show('global-user-dropdown',false);
 });
 let lastFocusCheck01581=0;
 window.addEventListener('focus',()=>{
   const now=Date.now();if(!getToken()||now-lastFocusCheck01581<4000)return;
   lastFocusCheck01581=now;
   void api('/auth/session',{auth:true}).then(restored=>updateSession({...restored,token:getToken()})).catch(()=>updateSession(null));
 });
 window.addEventListener('components:loaded',()=>{mountCrmLog01587();refreshUi();});
 window.addEventListener('st:crm-retry-sso-01585',()=>{void retrySso01585();});
 window.addEventListener('hashchange',()=>{refreshUi();});
 refreshUi();return start();
}
