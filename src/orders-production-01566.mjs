// 01566 · REAL order (not draft), transactional, manager-authorized and replay safe.
// Buyer accepted a STORE quote based on NP indicative delivery cost; not a carrier final invoice.
// Never initiates payment, reservation, TTN, customer notification or CRM dispatch.
import {randomUUID} from 'node:crypto';
import {buyerSelect01564,buyerBasis01564,assertOfferMatches01564} from './orders-buyer-offer-01564.mjs';
import {isReviewManager01560} from './orders-review-workflow-01560.mjs';
const withTransaction=async (...args)=>(await import('./db.mjs')).withTransaction(...args);
const withClient=async (...args)=>(await import('./db.mjs')).withClient(...args);
const fail=(code,statusCode=409)=>Object.assign(new Error(code),{code,statusCode});
const DRAFT=/^orderdraft_[a-f0-9]{32}$/i;
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const validCents=n=>Number.isSafeInteger(Number(n))&&Number(n)>0&&Number(n)<1000000000;
function assertManager(scope){if(!scope?.storeId||!scope?.workspaceId||!scope?.accountId||!scope?.userId||!isReviewManager01560(scope))throw fail('ORDERS_PRODUCTION_FORBIDDEN_01566',403);}
function assertRead01607D(scope,authorization){if(!scope?.storeId||!scope?.workspaceId||!scope?.accountId||!scope?.userId||!(isReviewManager01560(scope)||(authorization?.allowed===true&&authorization?.permission==='shop.orders.view')))throw fail('ORDERS_PRODUCTION_FORBIDDEN_01566',403);}
function assertDraft(draftId){if(!DRAFT.test(String(draftId||'')))throw fail('ORDERS_PRODUCTION_DRAFT_INVALID_01566',400);}
export function validateCreateOrder01566(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!['requestId','confirmCreation','acceptEstimatedShipping'].includes(k))||!UUID.test(String(input.requestId||''))||input.confirmCreation!==true||input.acceptEstimatedShipping!==true)throw fail('ORDERS_PRODUCTION_EXPLICIT_CONFIRMATION_REQUIRED_01566',400);
 return {requestId:input.requestId};
}
export function validateProductionSnapshot01566(row,now=Date.now()){
 if(!row?.accepted_at||row.revoked_at||!Number.isFinite(new Date(row.accepted_at).getTime())||new Date(row.accepted_at).getTime()>now+60_000||new Date(row.expires_at).getTime()<=now)throw fail('ORDERS_PRODUCTION_OFFER_NOT_CURRENT_01566');
 if(row.draft_currency!=='UAH'||row.draft_account_id==null||row.draft_workspace_id==null)throw fail('ORDERS_PRODUCTION_SCOPE_MISMATCH_01566');
 const basis=assertOfferMatches01564(row,buyerBasis01564(row),now);
 const items=Array.isArray(row.draft_items)?row.draft_items:[],packages=Array.isArray(row.packages)?row.packages:[];
 if(!items.length||items.length>200||!items.every(i=>Number.isSafeInteger(Number(i.quantity))&&Number(i.quantity)>0&&Number.isSafeInteger(Number(i.lineTotalCents))&&Number(i.lineTotalCents)>=0)||items.reduce((s,i)=>s+Number(i.lineTotalCents),0)!==Number(row.subtotal_cents))throw fail('ORDERS_PRODUCTION_ITEMS_INVALID_01566');
 if(!packages.length||packages.length!==basis.seats||!packages.every(p=>Number.isSafeInteger(Number(p.weightGrams))&&Number(p.weightGrams)>0&&Array.isArray(p.dimensionsCm)&&p.dimensionsCm.length===3&&p.dimensionsCm.every(x=>Number.isFinite(Number(x))&&Number(x)>0)))throw fail('ORDERS_PRODUCTION_PACKAGES_INVALID_01566');
 if(!validCents(row.subtotal_cents)||!validCents(row.delivery_cents)||!validCents(row.total_cents)||Number(row.subtotal_cents)+Number(row.delivery_cents)!==Number(row.total_cents)||Number(row.total_cents)!==basis.totalCents)throw fail('ORDERS_PRODUCTION_SUM_INVALID_01566');
 if(!row.contacts_current||!row.contacts_iv_b64||!row.contacts_ciphertext_b64||!row.contacts_tag_b64||!row.contacts_digest||new Date(row.contact_expires_at).getTime()<=now)throw fail('ORDERS_PRODUCTION_CONTACTS_INVALID_01566');
 return basis;
}
function safeOrder(row,{replayed=false}={}){
 return {stage:'01566',orderCreated:true,previewOnly:false,orderId:String(row.id),orderNumber:String(row.order_number),siteId:String(row.site_id),sourceDraftId:String(row.source_draft_id),createdAt:row.created_at,orderStatus:String(row.order_status),shippingStatus:String(row.shipping_status),paymentStatus:String(row.payment_status),inventoryStatus:String(row.inventory_status),crmStatus:String(row.crm_status),waybillStatus:String(row.waybill_status),estimatedCarrierPrice:row.delivery_price_kind!=='carrier_tariff_pending',buyerAcceptedStoreOffer:row.delivery_price_kind!=='carrier_tariff_pending',emailVerified:Boolean(row.email_possession_verified),subtotal:Number(row.subtotal_cents)/100,delivery:row.delivery_price_kind==='carrier_tariff_pending'?null:Number(row.delivery_cents)/100,deliveryMode:row.delivery_price_kind==='carrier_tariff_pending'?'carrier_tariff':'estimate',total:Number(row.total_cents)/100,currency:'UAH',numberOfPackages:Number(row.number_of_packages),items:Array.isArray(row.items)?row.items.map(i=>({title:String(i.title||''),sku:String(i.sku||''),quantity:Number(i.quantity)||0,lineTotal:Number(i.lineTotalCents||0)/100})):[],packages:Array.isArray(row.packages)?row.packages.map(p=>({number:Number(p.number)||0,weightKg:Number(p.weightGrams||0)/1000,dimensionsCm:p.dimensionsCm||[]})):[],replayed,canPay:false,canCreateWaybill:false,canSyncCrm:false};
}
const fromScope='WHERE o.store_id=$1 AND o.account_id=$2 AND o.workspace_id=$3';
const showColumns='o.id,o.order_number,o.site_id,o.source_draft_id,o.created_at,o.order_status,o.shipping_status,o.payment_status,o.inventory_status,o.crm_status,o.waybill_status,o.email_possession_verified,o.subtotal_cents,o.delivery_cents,o.delivery_price_kind,o.total_cents,o.currency,o.number_of_packages,o.items,o.packages';
const selectExisting=`SELECT ${showColumns} FROM shifttime_production_orders_01566 o ${fromScope} AND o.source_draft_id=$4 LIMIT 1`;
// Buyer-offer validator includes CURRENT quote, snapshots, store status and acceptance. Contacts copied encrypted only.
const snapshotQuery=buyerSelect01564.replace('SELECT o.*,',`SELECT d.account_id AS draft_account_id,d.workspace_id AS draft_workspace_id,d.created_by_user_id AS buyer_user_id,d.cart_id AS source_cart_id,d.currency AS draft_currency,c.iv_b64 AS contacts_iv_b64,c.ciphertext_b64 AS contacts_ciphertext_b64,c.tag_b64 AS contacts_tag_b64,c.contacts_digest,c.expires_at AS contact_expires_at,o.*,`)+` JOIN shifttime_checkout_contacts_01555 c ON c.draft_id=d.id AND c.store_id=d.store_id AND c.site_id=d.site_id AND c.created_by_user_id=d.created_by_user_id`;
export async function createProductionOrder01566(scope,draftId,input,{transaction=withTransaction,clock=()=>Date.now(),newId=randomUUID,validate=validateProductionSnapshot01566}={}){
 assertManager(scope);assertDraft(draftId);const args=validateCreateOrder01566(input);
 return transaction(async db=>{
  // Serialize order creation on draft, even across different manager idempotency keys.
  const locked=await db.query(`SELECT d.id FROM shifttime_checkout_drafts_01554 d WHERE d.id=$1 AND d.store_id=$2 AND d.account_id=$3 AND d.workspace_id=$4 FOR UPDATE OF d`,[draftId,scope.storeId,scope.accountId,scope.workspaceId]);
  if(!locked.rowCount)throw fail('ORDERS_PRODUCTION_DRAFT_NOT_FOUND_01566',404);
  const before=await db.query(selectExisting,[scope.storeId,scope.accountId,scope.workspaceId,draftId]);
  if(before.rowCount)return safeOrder(before.rows[0],{replayed:true});
  const selected=await db.query(snapshotQuery+` WHERE d.id=$1 AND d.store_id=$2 AND d.account_id=$3 AND d.workspace_id=$4 ORDER BY o.created_at DESC LIMIT 1 FOR UPDATE OF o,r,q,c`,[draftId,scope.storeId,scope.accountId,scope.workspaceId]);
  if(!selected.rowCount)throw fail('ORDERS_PRODUCTION_OFFER_NOT_FOUND_01566',404);
  const row=selected.rows[0];if(row.draft_account_id!==scope.accountId||row.draft_workspace_id!==scope.workspaceId||row.store_id!==scope.storeId)throw fail('ORDERS_PRODUCTION_SCOPE_MISMATCH_01566',403);
  const basis=validate(row,clock());
  // Buyer email proof is optional; never silently pretend to have verified it.
  const proof=await db.query('SELECT verified_at FROM shifttime_order_buyer_email_challenges_01565 WHERE offer_id=$1 AND draft_id=$2 AND store_id=$3',[row.id,draftId,scope.storeId]);
  const emailVerified=Boolean(proof.rows[0]?.verified_at);
  const id=newId();if(!UUID.test(id))throw fail('ORDERS_PRODUCTION_ID_INVALID_01566',500);
  const numberResult=await db.query("SELECT nextval('shifttime_production_order_number_seq_01566')::bigint AS seq");
  const seq=Number(numberResult.rows[0]?.seq);if(!Number.isSafeInteger(seq)||seq<1)throw fail('ORDERS_PRODUCTION_NUMBER_UNAVAILABLE_01566',503);
  const orderNumber='ST-'+String(seq).padStart(9,'0');
  const created=await db.query(`INSERT INTO shifttime_production_orders_01566 (id,order_number,account_id,workspace_id,store_id,site_id,source_draft_id,source_offer_id,source_cart_id,created_by_manager_id,request_id,buyer_acknowledged_at,email_possession_verified,cart_fingerprint,packing_fingerprint,items,packages,number_of_packages,total_weight_grams,recipient_city_ref,recipient_warehouse_ref,subtotal_cents,delivery_cents,total_cents)
   VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16::jsonb,$17::jsonb,$18,$19,$20,$21,$22,$23,$24) RETURNING *`,[id,orderNumber,scope.accountId,scope.workspaceId,scope.storeId,basis.siteId,draftId,row.id,row.source_cart_id,scope.userId,args.requestId,row.accepted_at,emailVerified,basis.cartFingerprint,basis.packingFingerprint,JSON.stringify(row.draft_items),JSON.stringify(row.packages),basis.seats,Number(row.total_weight_grams),row.recipient_city_ref,row.recipient_warehouse_ref,basis.subtotalCents,basis.deliveryCents,basis.totalCents]);
  await db.query(`INSERT INTO shifttime_production_order_contacts_01566 (order_id,store_id,source_draft_id,iv_b64,ciphertext_b64,tag_b64,contacts_digest) VALUES($1,$2,$3,$4,$5,$6,$7)`,[id,scope.storeId,draftId,row.contacts_iv_b64,row.contacts_ciphertext_b64,row.contacts_tag_b64,row.contacts_digest]);
  await db.query(`INSERT INTO shifttime_production_order_events_01566 (order_id,store_id,actor_user_id,event_type,details) VALUES($1,$2,$3,'order_created',$4::jsonb)`,[id,scope.storeId,scope.userId,JSON.stringify({buyerAcknowledged:true,emailPossessionVerified:emailVerified,shippingCost:'store_offer_based_on_carrier_estimate',paymentInitiated:false,crmSent:false,waybillCreated:false})]);
  return safeOrder(created.rows[0]);
 });
}
export async function getProductionOrderForDraft01566(scope,draftId,{lookup=withClient,authorization=null}={}){
 assertRead01607D(scope,authorization);assertDraft(draftId);
 return lookup(async db=>{const r=await db.query(selectExisting,[scope.storeId,scope.accountId,scope.workspaceId,draftId]);return {stage:'01566',draftId,found:Boolean(r.rowCount),order:r.rowCount?safeOrder(r.rows[0]):null};});
}
// 01694A3: CRM reads the existing immutable order/packing snapshot, never repacks it.
// Missing measurements are display zeros, not carrier-ready values. No contacts or payment data here.
export function crmPackingSnapshot01694A3(row){
 const items=Array.isArray(row.items)?row.items:[],byId=new Map(items.map(i=>[String(i.itemId),i]));
 const title=i=>[String(i?.title||'').trim(),String(i?.variantName||'').trim()].filter((x,n,a)=>x&&(!n||!a[0].includes(x))).join(' · ');
 const name=id=>title(byId.get(String(id)))||'Невідома позиція';
 const positive=v=>typeof v==='number'&&Number.isFinite(v)&&v>0?v:0;
 const packages=(Array.isArray(row.packages)?row.packages:[]).map((p,i)=>({number:i+1,packageId:String(p.packageId||('legacy-place:'+String(i+1))),contents:[p.mainItemId,...(Array.isArray(p.accessoryItemIds)?p.accessoryItemIds:[])].filter(Boolean).map(name),weightKg:positive(p.weightGrams)/1000,dimensionsCm:[0,1,2].map(j=>positive(p.dimensionsCm?.[j]))}));
 const autoDescription=items.map(i=>title(i)+(Number(i.quantity)>1?' × '+Number(i.quantity):'')).filter(Boolean).join(', ');
 const overrides=row.crm_shipment_overrides||{},byPackage=new Map((Array.isArray(overrides.packages)?overrides.packages:[]).map(p=>[p.packageId,p]));
 const adjusted=packages.map(p=>{const v=byPackage.get(p.packageId);return v?{...p,weightKg:v.weightKg,dimensionsCm:v.dimensionsCm,edited:true}:p;});
 return {sheetSync:row.crm_sheet_group_01695a2?{group:String(row.crm_sheet_group_01695a2),status:'synced'}:{status:row.crm_sheet_error_01695a2?'retry':'pending',error:row.crm_sheet_error_01695a2||''},deliveryMode:row.delivery_price_kind==='carrier_tariff_pending'?'carrier_tariff':'estimate',orderId:String(row.id),orderNumber:String(row.order_number),siteId:String(row.site_id),createdAt:row.created_at,description:typeof overrides.description==='string'?overrides.description:autoDescription,autoDescription,packages:adjusted,numberOfPackages:packages.length,recipientCityRef:String(row.recipient_city_ref||''),recipientWarehouseRef:String(row.recipient_warehouse_ref||''),revision:Number.isInteger(overrides.revision)?overrides.revision:0,edited:Boolean(overrides.description!==undefined||byPackage.size),measurementsComplete:adjusted.length>0&&adjusted.every(p=>p.weightKg>0&&p.dimensionsCm.every(d=>d>0))};
}
export async function listProductionOrders01566(scope,{limit=20,offset=0,orderGroup,orderNumber}={}, {lookup=withClient,authorization=null,crmSiteIds=null}={}){
 assertRead01607D(scope,authorization);if(!Number.isInteger(limit)||limit<1||limit>50||!Number.isInteger(offset)||offset<0||offset>1000000)throw fail('ORDERS_PRODUCTION_LIST_INVALID_01566',400);
 const crm=crmSiteIds!==null;
 if(crm&&(!Array.isArray(crmSiteIds)||!crmSiteIds.length||crmSiteIds.length>50||crmSiteIds.some(id=>typeof id!=='string'||!/^[-\w:]{1,160}$/.test(id))||scope.role!=='owner'))throw fail('CRM_WEBSITE_ORDERS_DENIED_01694A3',403);
 const exact=orderGroup!==undefined||orderNumber!==undefined;
 if(exact&&(!crm||typeof orderGroup!=='string'||!/^\d{1,20}$/.test(orderGroup)||typeof orderNumber!=='string'||!/^ST-\d{1,30}$/.test(orderNumber)))throw fail('CRM_WEBSITE_ORDER_KEY_INVALID_01695A2A',400);
 const filter=fromScope+(crm?' AND o.site_id=ANY($4::text[])':'')+(exact?' AND o.crm_sheet_group_01695a2::text=$5 AND o.order_number=$6':'');
 const params=[scope.storeId,scope.accountId,scope.workspaceId,...(crm?[crmSiteIds]:[]),...(exact?[orderGroup,orderNumber]:[])];
 const columns=showColumns+(crm?',o.recipient_city_ref,o.recipient_warehouse_ref,o.crm_shipment_overrides,o.crm_sheet_group_01695a2,o.crm_sheet_error_01695a2':'');
 return lookup(async db=>{const rows=await db.query(`SELECT ${columns} FROM shifttime_production_orders_01566 o ${filter} ORDER BY o.created_at DESC,o.order_number DESC LIMIT $${params.length+1} OFFSET $${params.length+2}`,[...params,limit,offset]);const cnt=await db.query(`SELECT count(*)::int AS n FROM shifttime_production_orders_01566 o ${filter}`,params);return {stage:'01566',total:Number(cnt.rows[0]?.n||0),limit,offset,items:rows.rows.map(crm?crmPackingSnapshot01694A3:r=>safeOrder(r))};});
}

// 01694A4 · Operational measurement corrections, not a mutation of order contents, catalog, accepted prices or TTN.
export async function updateCrmPackingOrder01694A4(scope,input,{crmSiteIds,recheck=async()=>{},transaction=withTransaction}={}){
 assertRead01607D(scope,null);
 if(scope.role!=='owner'||!Array.isArray(crmSiteIds)||!crmSiteIds.length||crmSiteIds.length>50||crmSiteIds.some(id=>typeof id!=='string'||!/^[-\w:]{1,160}$/.test(id)))throw fail('CRM_WEBSITE_ORDERS_DENIED_01694A3',403);
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!['orderId','revision','reset','description','packages'].includes(k))||!UUID.test(String(input.orderId||''))||!Number.isSafeInteger(input.revision)||input.revision<0||input.revision>=1000000000||typeof input.reset!=='boolean')throw fail('CRM_SHIPMENT_INPUT_INVALID_01694A4',400);
 const number=(v,max,scale)=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=max&&Math.abs(v*scale-Math.round(v*scale))<0.000001;
 if(input.reset){if(Object.hasOwn(input,'description')||Object.hasOwn(input,'packages'))throw fail('CRM_SHIPMENT_INPUT_INVALID_01694A4',400);}
 else if(typeof input.description!=='string'||input.description.length>12000||/[\u0000-\u001f\u007f]/u.test(input.description)||!Array.isArray(input.packages)||!input.packages.length||input.packages.length>100||input.packages.some(p=>!p||Object.keys(p).some(k=>!['packageId','weightKg','dimensionsCm'].includes(k))||typeof p.packageId!=='string'||!p.packageId||p.packageId.length>180||!number(p.weightKg,1000,1000)||!Array.isArray(p.dimensionsCm)||p.dimensionsCm.length!==3||!p.dimensionsCm.every(d=>number(d,300,10))))throw fail('CRM_SHIPMENT_INPUT_INVALID_01694A4',400);
 return transaction(async db=>{
  const args=[scope.storeId,scope.accountId,scope.workspaceId,crmSiteIds,input.orderId];
  const filter=fromScope+' AND o.site_id=ANY($4::text[]) AND o.id=$5';
  const q=await db.query(`SELECT ${showColumns},o.recipient_city_ref,o.recipient_warehouse_ref,o.crm_shipment_overrides,o.crm_sheet_group_01695a2,o.crm_sheet_error_01695a2 FROM shifttime_production_orders_01566 o ${filter} FOR UPDATE`,args);
  if(!q.rows.length)throw fail('CRM_WEBSITE_ORDER_NOT_FOUND_01694A4',404);
  const row=q.rows[0],current=crmPackingSnapshot01694A3(row),base=crmPackingSnapshot01694A3({...row,crm_shipment_overrides:{}});
  if(row.waybill_status!=='not_created'||current.revision!==input.revision)throw fail('CRM_SHIPMENT_CONFLICT_01694A4');
  const next={revision:current.revision+1,updatedBy:scope.userId,updatedAt:new Date().toISOString()};
  if(!input.reset){
   const ids=new Set(input.packages.map(p=>p.packageId));if(ids.size!==base.packages.length||input.packages.length!==base.packages.length||base.packages.some(p=>!ids.has(p.packageId)))throw fail('CRM_SHIPMENT_CONTENTS_CHANGED_01694A4',409);
   const byId=new Map(base.packages.map(p=>[p.packageId,p]));
   const changed=input.packages.filter(p=>{const old=byId.get(p.packageId);return p.weightKg!==old.weightKg||p.dimensionsCm.some((d,i)=>d!==old.dimensionsCm[i]);});
   if(changed.length)next.packages=changed;
   if(input.description.trim()!==base.description)next.description=input.description.trim();
  }
  await recheck();
  const result=await db.query(`UPDATE shifttime_production_orders_01566 o SET crm_shipment_overrides=$6::jsonb ${filter} RETURNING o.id`,[...args,JSON.stringify(next)]);
  if(result.rowCount!==1)throw fail('CRM_SHIPMENT_CONFLICT_01694A4');
  return crmPackingSnapshot01694A3({...row,crm_shipment_overrides:next});
 });
}

// Shared, read-only snapshot and DTO for 01567 buyer-controlled placement.
export {snapshotQuery as productionSnapshotQuery01566,safeOrder as productionPublicView01566};
