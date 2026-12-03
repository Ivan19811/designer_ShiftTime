// ShiftTime ID · browser-side PKCE, one-time server handoff. No secrets in diagnostics.
import {logCrm01587,crmLogErrorCode01587} from './crm-all-log-01587.js';
const STORAGE='st_sso_pkce_transaction_01581';
export const ssoApiBase01581=()=>String(globalThis.ST_SSO_API_BASE_01581||'https://designer-shifttime.onrender.com/api/v1').replace(/\/$/,'');
export const ssoRedirectUri01581=()=>location.origin+location.pathname;
function randomString(bytes){const a=new Uint8Array(bytes);crypto.getRandomValues(a);return btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
async function challenge(verifier){const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier));return btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
export async function ssoAuthorize01581(clientId,requestedRedirectUri=ssoRedirectUri01581()){
 logCrm01587('sso.authorize.begin',{client:clientId,stage:'prepare'});
 try{
  const verifier=randomString(32),state=randomString(24),redirectUri=requestedRedirectUri;
  // The redirect override must stay on the current site: never trust a caller-supplied external URI.
  if(new URL(redirectUri).origin!==location.origin)throw new Error('SSO_REDIRECT_ORIGIN_MISMATCH_01591');
  sessionStorage.setItem(STORAGE,JSON.stringify({verifier,state,clientId,redirectUri,createdAt:Date.now()}));
  const url=new URL(ssoApiBase01581()+'/auth/sso/authorize');
  for(const [key,val] of Object.entries({client_id:clientId,redirect_uri:redirectUri,state,code_challenge:await challenge(verifier),code_challenge_method:'S256'}))url.searchParams.set(key,val);
  logCrm01587('sso.authorize.navigate',{route:'/auth/sso/authorize',stage:'redirecting',hasTransaction:true});
  location.assign(url.href); // URI deliberately NOT logged: it includes PKCE and state.
 }catch(err){logCrm01587('sso.authorize.error',{reason:crmLogErrorCode01587(err)});throw err;}
}
export async function ssoFinish01581(clientId){
 const url=new URL(location.href),code=url.searchParams.get('code'),error=url.searchParams.get('error'),state=url.searchParams.get('state');
 if(!code&&!error)return {handled:false};
 logCrm01587('sso.callback.received',{hasCode:!!code,hasError:!!error,client:clientId});
 url.searchParams.delete('code');url.searchParams.delete('error');url.searchParams.delete('state');
 history.replaceState(history.state,'',url.pathname+(url.search||'')+url.hash);
 const raw=sessionStorage.getItem(STORAGE);sessionStorage.removeItem(STORAGE);
 let transaction;try{transaction=JSON.parse(raw||'null');}catch{transaction=null;}
 if(!transaction||transaction.clientId!==clientId||transaction.redirectUri!==ssoRedirectUri01581()||transaction.state!==state||Date.now()-transaction.createdAt>120000){
  logCrm01587('sso.callback.invalid-state',{reason:'SSO_STATE_MISMATCH_01581',hasTransaction:!!transaction});
  return {handled:true,error:'SSO_STATE_MISMATCH_01581'};
 }
 if(error){logCrm01587('sso.callback.error',{reason:crmLogErrorCode01587(error)});return {handled:true,error};}
 try{
  logCrm01587('sso.exchange.begin',{route:'/auth/sso/exchange'});
  const result=await fetch(ssoApiBase01581()+'/auth/sso/exchange',{method:'POST',cache:'no-store',headers:{'content-type':'application/json','accept':'application/json'},body:JSON.stringify({code,codeVerifier:transaction.verifier,clientId,redirectUri:transaction.redirectUri})});
  const data=await result.json().catch(()=>({}));
  logCrm01587('sso.exchange.response',{httpStatus:result.status,hasToken:!!data.token,reason:result.ok?'none':crmLogErrorCode01587(data.error)});
  if(!result.ok||!data.token)return {handled:true,error:data.error||'SSO_EXCHANGE_FAILED_01581'};
  return {handled:true,session:data};
 }catch(err){logCrm01587('sso.exchange.network-error',{reason:crmLogErrorCode01587(err)});throw err;}
}
export async function ssoEstablish01581(token,clientId,redirectUri=ssoRedirectUri01581()){
 logCrm01587('sso.handoff.begin',{route:'/auth/sso/handoff',client:clientId});
 try{
  const res=await fetch(ssoApiBase01581()+'/auth/sso/handoff',{method:'POST',cache:'no-store',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify({clientId,redirectUri})});
  const payload=await res.json().catch(()=>({}));
  logCrm01587('sso.handoff.response',{httpStatus:res.status,reason:res.ok?'none':crmLogErrorCode01587(payload.error)});
  if(!res.ok||!payload.ticket)throw new Error(payload.error||'SSO_HANDOFF_FAILED_01581');
  // Top-level form POST establishes first-party SameSite cookie; never log ticket.
  const form=document.createElement('form');form.action=ssoApiBase01581()+'/auth/sso/establish';form.method='POST';form.hidden=true;
  for(const [key,val] of Object.entries({ticket:payload.ticket,client_id:clientId,redirect_uri:redirectUri})){const input=document.createElement('input');input.type='hidden';input.name=key;input.value=val;form.appendChild(input);}
  document.body.appendChild(form);
  logCrm01587('sso.handoff.form-submit',{route:'/auth/sso/establish',stage:'redirecting'});
  form.submit();
 }catch(err){logCrm01587('sso.handoff.error',{reason:crmLogErrorCode01587(err)});throw err;}
}
