import {withClient} from './db.mjs';
import {crmTarget01685} from './crm-secure-data-01684.mjs';
export async function bindCrmSession01685(sessionId,storeId,uri){
 const target=crmTarget01685(uri);
 if(!target||!sessionId||!storeId)throw Object.assign(new Error('CRM_ENVIRONMENT_DENIED_01685'),{statusCode:403});
 await withClient(db=>db.query('INSERT INTO platform_crm_session_environment_01685(session_id,store_id,target) VALUES($1,$2,$3)',[sessionId,storeId,target]));
}
export async function readCrmSessionTarget01685(session,storeId){
 return withClient(async db=>(await db.query(`SELECT b.target FROM platform_crm_session_environment_01685 b JOIN api_sessions s ON s.id=b.session_id JOIN platform_users u ON u.id=s.user_id WHERE b.session_id=$1 AND b.store_id=$2 AND s.user_id=$3 AND s.status='active' AND u.status='active' AND (s.expires_at IS NULL OR s.expires_at>now())`,[session.sessionId,storeId,session.userId])).rows[0]?.target||'');
}
