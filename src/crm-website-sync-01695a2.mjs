// Server-only bridge: canonical saved website order -> existing TEST Sheets append contract.
import {createHash,createDecipheriv} from 'node:crypto';
import {allocateOrderIds01692D,priceItems01692D} from './crm-order-create-01692d.mjs';
import {contactEncryptionKey01555,validateCheckoutContacts01555} from './shipping-checkout-contacts-01555.mjs';
import {websiteDestination01695A2} from './nova-poshta-directory-01542.mjs';
const s=v=>String(v??'').trim();
const fail=code=>Object.assign(Error(code),{statusCode:409});
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
export const WEBSITE_HEADERS_01695A2=['Магазин','Відправник','Номер замовлення сайту'];
export function websiteSyncSettings01695A2(env=process.env){
 const storeId=s(env.CRM_ALLOWED_STORE_ID_01683),sheetId=s(env.CRM_TEST_SHEET_ID_01685??env.CRM_TEST_SHEET_ID_01684),prod=s(env.CRM_PROD_SHEET_ID_01685),siteIds=[...new Set(s(env.CRM_TEST_WEBSITE_SITE_IDS_01694A3).split(',').map(s).filter(Boolean))];
 const enabled=env.CRM_TEST_WEBSITE_SYNC_ENABLED_01695A2==='true'&&s(env.CRM_TEST_WEBSITE_SYNC_SHEET_ID_01695A2)===sheetId&&s(env.CRM_TEST_ORDER_CREATE_SHEET_ID_01692D)===sheetId&&env.CRM_TEST_ORDER_CREATE_ENABLED_01692D==='true'&&s(env.CRM_TEST_DATA_ENABLED_01685??env.CRM_TEST_DATA_ENABLED_01684)==='true'&&/^[A-Za-z0-9_-]{20,150}$/.test(sheetId)&&sheetId!==prod&&!!storeId&&siteIds.length>0&&siteIds.length<=50&&siteIds.every(x=>/^[-\w:]{1,160}$/.test(x));
 return {enabled:!!enabled,storeId,sheetId,siteIds};
}
export function websiteIdentity01695A2(row){const digest=hash([row.store_id,row.site_id,row.id,row.order_number]);return {id:parseInt(digest.slice(0,7),16)+1,key:'shifttime.crm.website.v1',digest};}
export function assertWebsiteColumns01695A2(header,orders,archived){
 if(WEBSITE_HEADERS_01695A2.some((v,i)=>s(header?.[45+i])!==v))throw fail('CRM_WEBSITE_SHEET_HEADERS_01695A2');
 for(const r of [...orders,...archived])if(r.slice(45,48).some(v=>s(v))&&!/^ST-\d{9,}$/.test(s(r[47])))throw fail('CRM_WEBSITE_RESERVED_COLUMNS_01695A2');
}
export function openWebsiteContacts01695A2(row,key=contactEncryptionKey01555()){
 try{const d=createDecipheriv('aes-256-gcm',key,Buffer.from(row.iv_b64,'base64'));d.setAAD(Buffer.from([row.store_id,row.site_id,row.source_draft_id].join(':')));d.setAuthTag(Buffer.from(row.tag_b64,'base64'));const plain=Buffer.concat([d.update(Buffer.from(row.ciphertext_b64,'base64')),d.final()]);try{return validateCheckoutContacts01555({draftId:row.source_draft_id,siteId:row.site_id,confirmed:true,...JSON.parse(plain.toString('utf8'))}).contacts;}finally{plain.fill(0);}}catch{throw fail('CRM_WEBSITE_CONTACTS_UNAVAILABLE_01695A2');}
}
export function planWebsiteCreate01695A2({row,contacts,address,priceRows,orders,archived=[],now=new Date()}){
 if(!/^ST-\d{9,}$/.test(s(row.order_number))||!s(row.store_name)||!Array.isArray(row.items)||!row.items.length)throw fail('CRM_WEBSITE_ORDER_INVALID_01695A2');
 const items=[];let subtotal=0;
 for(const i of row.items){const q=Number(i.quantity),p=Number(i.unitPriceCents),sum=Number(i.lineTotalCents);if(!s(i.title)||!Number.isSafeInteger(q)||q<1||q>500||!Number.isSafeInteger(p)||p<0||sum!==q*p||items.length+q>1000)throw fail('CRM_WEBSITE_ITEMS_INVALID_01695A2');subtotal+=sum;
  let buy=null;try{const [match]=priceItems01692D([{product:s(i.title),size:s(i.variantName),price:p,description:''}],priceRows);buy=match.buy;}catch{/* No fabricated costs, no changing the accepted website price. */}
  for(let j=0;j<q;j++)items.push({product:s(i.title),size:s(i.variantName),sku:s(i.sku),price:p,buy});
 }
 if(subtotal!==Number(row.subtotal_cents))throw fail('CRM_WEBSITE_TOTAL_INVALID_01695A2');
 const manager='Сайт', {id,group,idMonth,idManager,serial}=allocateOrderIds01692D({orders,archived,manager,now:new Date(row.created_at||now)});
 const known=items.every(i=>i.buy!==null),purchase=known?items.reduce((a,i)=>a+i.buy,0):null;
 // Checkout stores one full name; keep it intact rather than guessing name/surname.
 const phone=s(contacts.phone).replace(/[^\d+]/g,'');
 const rows=items.map((i,k)=>{const r=Array(49).fill('');if(!k){r.splice(0,20,id,idMonth,idManager,'',manager,s(contacts.firstName),'','',phone,s(contacts.email),'','','',serial,s(address.region),s(address.district),s(address.city),s(address.street),s(address.warehouseNumber),s(address.warehouseType));r[35]=subtotal/100;r[36]=subtotal/100;r[40]='Нова Пошта';r[43]=s(contacts.comment);if(known){r[33]=purchase/100;r[34]=(subtotal-purchase)/100;r[37]=(subtotal-purchase)/100;}}
  r[21]=i.product;r[22]=i.size;r[23]=i.sku?'SKU: '+i.sku:'';if(i.buy!==null){r[25]=i.buy/100;r[26]=(i.price-i.buy)/100;}r[27]=i.price/100;r[45]=s(row.store_name);r[46]='';r[47]=row.order_number;r[48]=group;return r;});
 return {group:String(group),rows};
}
export async function runWebsiteSyncOnce01695A2({env=process.env,transaction,reader,notify=async()=>{},destination=websiteDestination01695A2,report=()=>{}}={}){
  const cfg=websiteSyncSettings01695A2(env);if(!cfg.enabled)return false;
  const changed=await transaction(async db=>{
   const lock=await db.query('SELECT pg_try_advisory_xact_lock(1690, 1) AS acquired');if(!lock.rows[0]?.acquired)return false;
   const q=await db.query(`SELECT o.*,s.name AS store_name,c.iv_b64,c.ciphertext_b64,c.tag_b64 FROM shifttime_production_orders_01566 o JOIN platform_stores s ON s.id=o.store_id JOIN platform_crm_connection_01683 cc ON cc.id=1 AND cc.store_id=o.store_id LEFT JOIN shifttime_production_order_contacts_01566 c ON c.order_id=o.id AND c.store_id=o.store_id AND c.source_draft_id=o.source_draft_id WHERE o.store_id=$1 AND o.site_id=ANY($2::text[]) AND o.placement_channel='direct_checkout' AND o.crm_sheet_group_01695a2 IS NULL AND (o.crm_sheet_retry_at_01695a2 IS NULL OR o.crm_sheet_retry_at_01695a2<=now()) ORDER BY o.created_at,o.id LIMIT 1 FOR UPDATE OF o`,[cfg.storeId,cfg.siteIds]);
   const row=q.rows[0];if(!row)return false;
   const recheck=async()=>{const fresh=websiteSyncSettings01695A2(env);if(!fresh.enabled||fresh.sheetId!==cfg.sheetId||fresh.storeId!==cfg.storeId||!fresh.siteIds.includes(row.site_id))throw fail('CRM_WEBSITE_SYNC_DISABLED_01695A2');};
   try{await recheck();const result=await reader.createWebsiteOrder(row,async()=>({contacts:openWebsiteContacts01695A2(row,contactEncryptionKey01555(env)),address:await destination(row.recipient_city_ref,row.recipient_warehouse_ref)}),recheck);
    if(!/^\d+$/.test(result.orderGroup))throw fail('CRM_WEBSITE_SYNC_UNCONFIRMED_01695A2');
    await db.query('UPDATE shifttime_production_orders_01566 SET crm_sheet_group_01695a2=$2,crm_sheet_error_01695a2=NULL,crm_sheet_retry_at_01695a2=NULL WHERE id=$1',[row.id,result.orderGroup]);return true;
   }catch(e){const code=/^CRM_[A-Z0-9_]+$/.test(e?.message||'')?e.message:'CRM_WEBSITE_SYNC_FAILED_01695A2';await db.query("UPDATE shifttime_production_orders_01566 SET crm_sheet_error_01695a2=$2,crm_sheet_retry_at_01695a2=now()+interval '2 minutes' WHERE id=$1",[row.id,code]);report(code);return false;}
  });if(changed)await notify(cfg.storeId,'orders.changed');return changed;

}
export function startWebsiteSync01695A2(options={}){
 const {env=process.env,report=()=>{},intervalMs=30000}=options;
 if(!websiteSyncSettings01695A2(env).enabled)return ()=>{};
 let stopped=false,timer;async function tick(){let changed=false;try{changed=await runWebsiteSyncOnce01695A2(options);
 }catch{report('CRM_WEBSITE_SYNC_CYCLE_FAILED_01695A2');}finally{if(!stopped){timer=setTimeout(tick,changed?1000:intervalMs);timer.unref?.();}}}
 timer=setTimeout(tick,1000);timer.unref?.();return ()=>{stopped=true;clearTimeout(timer);};
}
