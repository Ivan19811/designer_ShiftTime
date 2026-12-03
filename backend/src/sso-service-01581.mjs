import {bindCrmSession01685} from './crm-session-environment-01685.mjs';
import {connectedCrmScope01683,resolveCrmCallback01683} from './crm-connection-01683.mjs';
// 01581 · Same Render/PostgreSQL identity for Builder and CRM, authorization-code + PKCE.
import {withClient} from './db.mjs';
import {createSessionForUser01581,loginUser01084,revokeSession01084} from './auth-service-01084.mjs';
import {resolveAuthorizedStore} from './auth.mjs';
import {createAccessPolicyService01597} from './access-policy-service-01597.mjs';
import {noteServiceUseSafely01592} from './platform-user-registry-service-01592.mjs';
import {hashSsoCode01581,newSsoCode01581,ssoChallenge01581,validChallenge01581,validVerifier01581,ssoRedirectAllowed01581,readSsoCookie01581,ssoCookieFromRequest01581} from './sso-core-01581.mjs';
const clean=x=>String(x??'').trim();
const failure=(code,statusCode=400)=>Object.assign(new Error(code),{statusCode});
const configured=()=>{
  if(String(process.env.SSO_COOKIE_SECRET||'').length<32||!String(process.env.SSO_ALLOWED_CALLBACKS||'').trim())throw failure('SSO_NOT_CONFIGURED_01581',503);
};
const allowed=(clientId,redirectUri)=>{configured();if(!ssoRedirectAllowed01581(clientId,redirectUri))throw failure('SSO_REDIRECT_DENIED_01581',400);};
async function validSession(client,sessionId){
 const q=await client.query(`SELECT s.id,s.user_id FROM api_sessions s JOIN platform_users u ON u.id=s.user_id WHERE s.id=$1 AND s.status='active' AND u.status='active' AND (s.expires_at IS NULL OR s.expires_at>now()) LIMIT 1`,[sessionId]);
 return q.rows[0]||null;
}
async function createCode(client,{kind,sessionId,userId,clientId,redirectUri,challenge='',storeId=null}){
 const code=newSsoCode01581();
 await client.query(`INSERT INTO platform_sso_codes_01581(code_hash,kind,session_id,user_id,client_id,redirect_uri,code_challenge,expires_at,store_id)
 VALUES($1,$2,$3,$4,$5,$6,$7,now()+interval '75 seconds',$8)`,[hashSsoCode01581(code),kind,sessionId,userId,clientId,redirectUri,challenge,storeId]);
 return code;
}
// Bearer-authenticated, backend-only one-time form ticket. No bearer token in URL.
export async function createSsoHandoff01581(session,{clientId,redirectUri,storeId,identityBound=false,crmTarget}={}){
  const client=clean(clientId);
  if(client==='crm'&&(!identityBound||!crmTarget))throw failure('CRM_UPGRADE_REQUIRED_01683',403);
  const uri=client==='crm'?await resolveCrmCallback01683(crmTarget):clean(redirectUri);allowed(client,uri);
  let scope=null;
  if(identityBound){if(client!=='crm')throw failure('CRM_SCOPE_REQUIRED_01682',403);scope=await connectedCrmScope01683(session.userId,uri);await assertCrmEntry01682(scope,session.userId);}
  return withClient(async db=>({ticket:await createCode(db,{kind:'handoff',sessionId:session.sessionId,userId:session.userId,clientId:client,redirectUri:uri,storeId:scope?.storeId||null}),expiresIn:75, ...(scope?{redirectUri:uri,scope:{userId:scope.userId,storeId:scope.storeId,role:scope.role}}:{})}));
}
async function assertCrmEntry01682(scope,userId){
 const policy=await createAccessPolicyService01597().myCrmAccess01677(scope,userId);
 if(policy.scopeRole!=='owner'&&!policy.permissions.includes('crm.page.enter'))throw failure('CRM_ENTRY_DENIED_01682',403);
}
export async function exchangeCrmHandoff01682({ticket,redirectUri}={}){
 const clientId='crm';allowed(clientId,redirectUri);
 const {row,session}=await consumeCode(ticket,'handoff',{clientId,redirectUri});
 if(!row.store_id)throw failure('CRM_SCOPE_REQUIRED_01682',403);
 const scope=await connectedCrmScope01683(session.user_id,redirectUri);
 if(scope.storeId!==row.store_id)throw failure('CRM_SCOPE_CHANGED_01683',403);
 await assertCrmEntry01682(scope,session.user_id);
 const fresh=await createSessionForUser01581(session.user_id);
 if(fresh.userId!==session.user_id)throw failure('CRM_IDENTITY_MISMATCH_01682',403);
 await withClient(db=>db.query(`INSERT INTO platform_crm_activated_01682(user_id,store_id) VALUES($1,$2) ON CONFLICT DO NOTHING`,[session.user_id,scope.storeId]));
 try{await bindCrmSession01685(fresh.sessionId,scope.storeId,redirectUri);}catch(e){await revokeSession01084(fresh.sessionId);throw e;}
 await noteServiceUseSafely01592(session.user_id,'crm','crm_sso_exchange');
 return {token:fresh.token,user:{id:fresh.userId,email:fresh.email,name:fresh.name},scope,expiresAt:fresh.expiresAt};
}
async function consumeCode(code,kind,{clientId,redirectUri}={}){
 if(!/^[A-Za-z0-9_-]{43}$/.test(clean(code)))throw failure('SSO_CODE_INVALID_01581',401);
 return withClient(async db=>{
  const q=await db.query(`UPDATE platform_sso_codes_01581 SET consumed_at=now() WHERE code_hash=$1 AND kind=$2 AND consumed_at IS NULL AND expires_at>now()
   AND client_id=$3 AND redirect_uri=$4 RETURNING *`,[hashSsoCode01581(code),kind,clientId,redirectUri]);
  const row=q.rows[0];if(!row)throw failure('SSO_CODE_EXPIRED_01581',401);
  const session=await validSession(db,row.session_id);if(!session||session.user_id!==row.user_id)throw failure('SSO_SESSION_INVALID_01581',401);
  return {row,session};
 });
}
export async function establishSso01581(ticket,{clientId,redirectUri}={}){
 allowed(clientId,redirectUri);
 if(clientId==='crm')throw failure('CRM_UPGRADE_REQUIRED_01682',403);
 const result=await consumeCode(ticket,'handoff',{clientId,redirectUri});
 return {sessionId:result.session.id,redirectUri};
}
// 01611F · A customer site sees only a one-time site-scoped code, not
// this first-party shared SSO session or the Bearer token behind it.
export async function ssoUserFromCookie01611F(req,{query=withClient,secret=process.env.SSO_COOKIE_SECRET}={}){
  const id=readSsoCookie01581(ssoCookieFromRequest01581(req),secret);
  if(!id)return '';
  return query(async db=>(await validSession(db,id))?.user_id||'');
}
export async function authorizeSso01581(req,{clientId,redirectUri,codeChallenge}={}){
 allowed(clientId,redirectUri);
 if(clientId==='crm')return {error:'login_required'};
 if(!validChallenge01581(codeChallenge))throw failure('SSO_CHALLENGE_INVALID_01581');
 const signed=readSsoCookie01581(ssoCookieFromRequest01581(req),process.env.SSO_COOKIE_SECRET);
 if(!signed)return {error:'login_required'};
 return withClient(async db=>{
   const sess=await validSession(db,signed);if(!sess)return {error:'login_required'};
   const code=await createCode(db,{kind:'authorization',sessionId:sess.id,userId:sess.user_id,clientId,redirectUri,challenge:codeChallenge});
   return {code};
 });
}
export async function exchangeSso01581({code,codeVerifier,clientId,redirectUri}={}){
 allowed(clientId,redirectUri);
 if(clientId==='crm')throw failure('CRM_UPGRADE_REQUIRED_01682',403);
 if(!validVerifier01581(codeVerifier))throw failure('SSO_VERIFIER_INVALID_01581',400);
 const {row,session}=await consumeCode(code,'authorization',{clientId,redirectUri});
 if(ssoChallenge01581(codeVerifier)!==row.code_challenge)throw failure('SSO_PKCE_MISMATCH_01581',401);
 // Never mint a Builder bearer for a customer without a valid platform Store membership.
 const scope=await resolveAuthorizedStore(session.user_id,'');
 const fresh=await createSessionForUser01581(session.user_id);
 if(clientId==='crm')await noteServiceUseSafely01592(session.user_id,'crm','crm_sso_exchange');
 return {token:fresh.token,user:{id:fresh.userId,email:fresh.email,name:fresh.name},scope,expiresAt:fresh.expiresAt};
}

// Direct CRM login uses the same verified password and explicit activated store. No shared SSO cookie.
export async function loginCrmDirect01682(input={}){
 let out;try{out=await loginUser01084(input);}catch(e){if(e.statusCode===401)throw failure('CRM_CREDENTIALS_INVALID_01683',401);throw e;}
 let keep=false;
 try{
  const scope=await connectedCrmScope01683(out.user.id,clean(input.redirectUri));
  await assertCrmEntry01682(scope,out.user.id);
  const active=await withClient(db=>db.query('SELECT 1 FROM platform_crm_activated_01682 WHERE user_id=$1 AND store_id=$2',[out.user.id,scope.storeId]));
  if(!active.rowCount)throw failure('CRM_ACTIVATION_OR_ACCESS_REQUIRED_01682',403);
  await bindCrmSession01685(out.sessionId,scope.storeId,clean(input.redirectUri));
  keep=true;return {token:out.token,user:out.user,scope,expiresAt:out.expiresAt};
 }finally{if(!keep)await revokeSession01084(out.sessionId);}
}

export async function restoreCrmSession01682(session,storeId,redirectUri){
 if(!clean(storeId))throw failure('CRM_SCOPE_REQUIRED_01682',403);
 const scope=await connectedCrmScope01683(session.userId,redirectUri);
 if(scope.storeId!==storeId)throw failure('CRM_SCOPE_CHANGED_01683',403);
 await assertCrmEntry01682(scope,session.userId);
 const active=await withClient(db=>db.query('SELECT 1 FROM platform_crm_activated_01682 WHERE user_id=$1 AND store_id=$2',[session.userId,scope.storeId]));
 if(!active.rowCount)throw failure('CRM_ACTIVATION_OR_ACCESS_REQUIRED_01682',403);
 return {user:{id:session.userId,email:session.email,name:session.name},scope,expiresAt:session.expiresAt};
}
