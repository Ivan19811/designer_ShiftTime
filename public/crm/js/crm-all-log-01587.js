// 01587 · CRM local troubleshooting log. Never store request bodies, credentials,
// access tokens, PKCE challenges/verifiers, auth codes, cookies or URLs with query strings.
import {t01581 as t} from './i18n/uk-01581.js';
const STORAGE='st_crm_all_log_01587';
const MAX=180;
const ALLOWED=new Set(['stage','status','source','reason','httpStatus','method','route','hasTransaction','hasCode','hasError','hasToken','authenticated','attempt','elapsedMs','client','requestId','upstreamStatus','upstreamReason','selectedCount','blockedCount']);
let rows=[];
try{
 const prior=JSON.parse(sessionStorage.getItem(STORAGE)||'[]');
 if(Array.isArray(prior))rows=prior.filter(x=>x&&typeof x.event==='string'&&typeof x.at==='string').slice(-MAX).map(x=>({at:String(x.at).slice(0,32),event:String(x.event).slice(0,70),detail:cleanDetails(x.detail)}));
}catch(_){rows=[];}
function cleanDetails(raw){
 const out={};
 if(!raw||typeof raw!=='object')return out;
 for(const [key,val] of Object.entries(raw)){
  if(!ALLOWED.has(key))continue;
  if(typeof val==='boolean')out[key]=val;
  else if(typeof val==='number'&&Number.isFinite(val))out[key]=Math.max(-9999999,Math.min(9999999,val));
  else if(typeof val==='string'){
   // Reject anything resembling a URL, email, token, query, or freeform secret.
   if(key==='route')out[key]=/^\/crm-data\/(permissions|orders|ttn|events|archived-orders|order-archive|order-archive-check|order-archive-batch-check|order-archive-batch|message-templates|delivery-settings|np-sender-directory|telegram-send)$/.test(val)?val:/^\/auth\/(?:login|register|session|crm-login|crm-session|crm-status|sso\/(?:authorize|exchange|handoff|crm-handoff-exchange|establish|logout-all))$/.test(val)?val:'REDACTED';
   else if(!/^[A-Za-z0-9_.:-]{1,85}$/.test(val))out[key]='REDACTED';
   else if(key==='reason'&&!/^(?:(?:ST_CRM|ST_ACCESS|CRM|SSO|SESSION|AUTH|LOGIN|INVALID|CORS|FORBIDDEN|ROLE|ACCESS|HTTP|REDIRECT|TOKEN|NOT|NO|PKCE)_[A-Z0-9_]{2,80}|NetworkError|AbortError|FailedToFetch|unknown|missing|none|login_required|access_denied|invalid_grant|invalid_request|unauthorized_client)$/.test(val))out[key]='REDACTED';
   else if(key==='requestId'&&!/^req_[a-z0-9_]{4,70}$/i.test(val))out[key]='REDACTED';
   else out[key]=val;
  }
 }
 return out;
}
export function logCrm01587(event,detail={}){
 if(typeof event!=='string'||!/^[a-z][a-z0-9_.:-]{1,70}$/.test(event))return;
 rows.push({at:new Date().toISOString(),event,detail:cleanDetails(detail)});
 rows=rows.slice(-MAX);
 try{sessionStorage.setItem(STORAGE,JSON.stringify(rows));}catch(_){}
 updateCount();
 if(document.getElementById('crmAllLogText01587'))renderLog();
}
export function crmLogErrorCode01587(value){
 const raw=String(value?.name==='TypeError'?'NetworkError':value?.message||value||'');
 if(raw==='Authorization Bearer token is required')return 'AUTH_BEARER_REQUIRED';
 if(raw==='Invalid or expired session')return 'AUTH_SESSION_INVALID';
 if(['login_required','access_denied','invalid_grant','invalid_request','unauthorized_client'].includes(raw))return raw;
 if(/^\s*(?:ST_CRM|ST_ACCESS|CRM|SSO|SESSION|AUTH|LOGIN|INVALID|CORS|FORBIDDEN|ROLE|ACCESS|HTTP|REDIRECT|TOKEN|NOT|NO|PKCE)_[A-Z0-9_]{2,80}\s*$/.test(raw))return raw.trim();
 if(/^HTTP (4|5)\d\d$/.test(raw))return raw.replace(' ','_');
 if(/failed to fetch/i.test(raw))return 'FailedToFetch';
 if(/abort/i.test(raw))return 'AbortError';
 return 'unknown';
}
const id=x=>document.getElementById(x);
function updateCount(){const count=id('crmAllLogCount01587');if(count)count.textContent=String(rows.length);}
function report(){
 const info={version:'01587',generatedAt:new Date().toISOString(),origin:location.origin,pathname:location.pathname,entries:rows.length};
 return 'SHIFTTIME CRM · ALL LOG 01587\n'+JSON.stringify(info,null,2)+'\n\n'+rows.map(x=>x.at+'  '+x.event+'  '+JSON.stringify(x.detail)).join('\n')+'\n';
}
function renderLog(){const el=id('crmAllLogText01587');if(el)el.value=report();}
const el=(tag,attrs={})=>{const node=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='className')node.className=v;else node.setAttribute(k,v);}return node;};
function createModal(){
 if(id('crmAllLogModal01587'))return;
 const modal=el('section',{id:'crmAllLogModal01587',role:'dialog','aria-modal':'true','aria-label':t('log.title')});
 modal.style.cssText='display:none;position:fixed;z-index:999999;right:24px;top:90px;width:min(880px,calc(100vw - 28px));height:min(640px,calc(100vh - 110px));min-width:320px;min-height:220px;max-width:calc(100vw - 10px);max-height:calc(100vh - 10px);resize:both;overflow:hidden;background:#0e1625;color:#e5f0ff;border:1px solid #426286;border-radius:14px;box-shadow:0 20px 70px #0009;font:13px/1.45 system-ui,sans-serif;flex-direction:column;';
 const header=el('div',{id:'crmAllLogHeader01587'});header.style.cssText='display:flex;align-items:center;gap:10px;padding:12px 14px;background:#172840;border-bottom:1px solid #365170;cursor:move;user-select:none;';
 const title=el('strong');title.textContent=t('log.title');title.style.flex='1';header.append(title);
 const close=el('button',{type:'button','aria-label':t('log.close')});close.textContent='×';close.style.cssText='font-size:22px;background:transparent;border:0;color:#fff;cursor:pointer';close.onclick=()=>{modal.style.display='none';};header.append(close);modal.append(header);
 const actions=el('div');actions.style.cssText='display:flex;flex-wrap:wrap;gap:8px;padding:10px 12px;border-bottom:1px solid #365170;';
 function action(key,handler){const b=el('button',{type:'button'});b.textContent=t(key);b.style.cssText='padding:7px 11px;border:1px solid #45648c;background:#233a59;color:#fff;border-radius:8px;cursor:pointer;';b.addEventListener('click',handler);actions.append(b);return b;}
 action('log.copy',async()=>{const content=report();try{if(!navigator.clipboard?.writeText)throw new Error('unavailable');await navigator.clipboard.writeText(content);setStatus(t('log.copied'));}catch(_){const output=id('crmAllLogText01587');output?.focus();output?.select();setStatus(t('log.selectCopy'));}});
 action('log.download',()=>{const blob=new Blob([report()],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const link=el('a',{href:url,download:'ShiftTime-CRM-ALL-LOG-01587.txt'});document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);setStatus(t('log.saved'));});
 action('log.refresh',()=>{renderLog();setStatus(t('log.refreshed'));});
 action('log.clear',()=>{rows=[];try{sessionStorage.removeItem(STORAGE);}catch(_){}updateCount();renderLog();setStatus(t('log.cleared'));});
 modal.append(actions);
 const expl=el('div');expl.style.cssText='padding:7px 12px;color:#b8cce5';expl.textContent=t('log.safeNote');modal.append(expl);
 const area=el('textarea',{id:'crmAllLogText01587',readonly:'readonly','aria-label':t('log.title')});area.spellcheck=false;area.style.cssText='display:block;flex:1;resize:none;min-height:0;width:100%;background:#070d17;color:#dbebff;border:0;padding:14px;font:12px/1.55 ui-monospace,SFMono-Regular,Consolas,monospace;white-space:pre;';modal.append(area);
 const status=el('div',{id:'crmAllLogStatus01587',role:'status'});status.style.cssText='padding:7px 12px;color:#b5d5ff;min-height:29px';modal.append(status);
 document.body.append(modal);
 let drag=null;header.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=modal.getBoundingClientRect();drag={x:e.clientX,y:e.clientY,left:r.left,top:r.top};header.setPointerCapture(e.pointerId);});
 header.addEventListener('pointermove',e=>{if(!drag)return;modal.style.left=Math.max(0,Math.min(window.innerWidth-110,drag.left+e.clientX-drag.x))+'px';modal.style.top=Math.max(0,Math.min(window.innerHeight-55,drag.top+e.clientY-drag.y))+'px';modal.style.right='auto';});
 header.addEventListener('pointerup',()=>drag=null);header.addEventListener('pointercancel',()=>drag=null);
}
function setStatus(text){const node=id('crmAllLogStatus01587');if(node)node.textContent=text;}
export function mountCrmLog01587(){
 const host=id('header');if(!host)return;
 if(!id('crmAllLogButton01587')){
  const button=el('button',{id:'crmAllLogButton01587',type:'button','aria-label':t('log.title')});button.style.cssText='padding:5px 9px;border:1px solid #7595bf;border-radius:7px;background:#162238;color:#e5f0ff;cursor:pointer;display:inline-flex;align-items:center;gap:7px;font:600 11px system-ui;';
  const label=el('span');label.textContent=t('log.button');button.append(label);
  const count=el('span',{id:'crmAllLogCount01587'});count.style.cssText='color:#a7bfe0;font-variant-numeric:tabular-nums';button.append(count);
  const area=host.querySelector('header > div:last-child')||host;area.insertBefore(button,area.firstChild);
  button.addEventListener('click',()=>{createModal();const modal=id('crmAllLogModal01587');modal.style.display='flex';renderLog();});
  updateCount();
 }
}
try{window.addEventListener('error',event=>logCrm01587('runtime.error',{reason:crmLogErrorCode01587(event.error?.name||'unknown')}));
 window.addEventListener('unhandledrejection',event=>logCrm01587('runtime.rejection',{reason:crmLogErrorCode01587(event.reason)}));
 window.addEventListener('components:loaded',mountCrmLog01587);
}catch(_){}
logCrm01587(location.pathname.endsWith('/sso-entry.html')?'sso.entry.loaded':'crm.boot',{stage:'loaded',source:'Netlify'});
