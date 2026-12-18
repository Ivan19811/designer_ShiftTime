// Only metadata is stored. Never persist bot token, message body, or recipient chat ID.
export function createTelegramLedger01692E(db){
 return {
  async reserve(k){const p=[k.storeId,k.userId,k.requestId,k.orderGroup,k.digest];const insert=await db.query(`INSERT INTO platform_crm_telegram_test_ledger_01692e(store_id,user_id,request_id,order_group,payload_sha256) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING request_id`,p);if(insert.rowCount===1)return {fresh:true};const q=await db.query(`SELECT payload_sha256,state,message_id FROM platform_crm_telegram_test_ledger_01692e WHERE store_id=$1 AND user_id=$2 AND request_id=$3`,p.slice(0,3));const r=q.rows[0];return {fresh:false,digest:r?.payload_sha256,state:r?.state,messageId:r?.message_id};},
  async confirm(k,messageId){const q=await db.query(`UPDATE platform_crm_telegram_test_ledger_01692e SET state='sent',message_id=$4 WHERE store_id=$1 AND user_id=$2 AND request_id=$3 AND payload_sha256=$5 AND state='pending'`,[k.storeId,k.userId,k.requestId,messageId,k.digest]);if(q.rowCount!==1)throw Error('CRM_TG_LEDGER_CONFLICT_01692E');}
 };
}
