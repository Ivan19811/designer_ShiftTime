// Public transport for the SAME authored Cart service. No owner bearer is accepted.
import {createHash,randomUUID} from 'node:crypto';
import {resolveAuthoredBundle01534,resolveAuthoredBundleAddition01694A6} from './vendor/marketplace-cart/marketplace-product-bundle-01534.mjs';
import {isMarketplaceProductStorefrontVisible01258} from './vendor/marketplace-cart/marketplace-category-visibility-01258.mjs';
const bad=(code,statusCode=400)=>Object.assign(new Error(code),{code,statusCode});
const pattern=/^cart_[a-f0-9]{32}$/;
const empty=siteId=>({id:'',siteId,items:[],groups:[],issues:[],lineItems:0,quantity:0,sellerGroups:0,subtotal:0,currency:'UAH'});
export const publishedCartBinding01694A5=(scope,id)=>'published_'+createHash('sha256').update(JSON.stringify([scope.storeId,scope.siteId,id])).digest('hex');
const withClient=async fn=>(await import('./db.mjs')).withClient(fn);
export function validatePublicBundle01694A5(scope,body,state,rows=null){
 if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(k=>!['siteId','productId','variantId','variantSku','quantity','accessories','services','attachToItemId'].includes(k)))throw bad('SHOP_PUBLIC_BUNDLE_INVALID_01694A5');
 if(body.siteId!==scope.siteId||typeof body.productId!=='string'||!Number.isInteger(body.quantity)||body.quantity<1||body.quantity>99||!Array.isArray(body.accessories)||!Array.isArray(body.services)||[...body.accessories,...body.services].some(v=>typeof v!=='string'||v.length>240)||body.accessories.length+body.services.length>100)throw bad('SHOP_PUBLIC_BUNDLE_INVALID_01694A5');
 const product=state?.products?.find(p=>String(p.id)===body.productId);
 if(!product||product.active===false||['archived','draft','deleted'].includes(String(product.status))||!isMarketplaceProductStorefrontVisible01258(state,product))throw bad('SHOP_PUBLIC_PRODUCT_NOT_AVAILABLE_01694A5',404);
 if(Object.hasOwn(body,'attachToItemId')){if(typeof body.attachToItemId!=='string'||!/^cartitem_[a-z0-9_-]{1,150}$/i.test(body.attachToItemId)||body.quantity!==1||(!body.accessories.length&&!body.services.length))throw bad('SHOP_PUBLIC_BUNDLE_INVALID_01694A5');if(rows===null)return null;}
 const bundle=body.attachToItemId?resolveAuthoredBundleAddition01694A6(state,body,rows):resolveAuthoredBundle01534(state,body);
 if(bundle.lines.some(line=>line.product?.active===false||line.variant?.active===false))throw bad('SHOP_PUBLIC_PRODUCT_NOT_AVAILABLE_01694A5',409);
 return bundle;
}
// A site-scoped marker is stored in the existing anonymous_token column. The
// cart ID remains the unguessable bearer; old authenticated carts are not adopted.
export async function publicShopCart01694A5(scope,token,{action,body={},itemId=''}={},deps={}){
 if(!scope?.siteId||!scope?.storeId)throw bad('SHOP_PUBLIC_SITE_REQUIRED_01694A5',401);
 if(!['load','refresh','add','quantity','remove','clear','quick'].includes(action))throw bad('SHOP_PUBLIC_CART_ACTION_01694A5');
 const db=deps.withClient||withClient;
 const service=deps.service||await import('./marketplace-shop-cart-service-01535.mjs');
 const state=()=>db(async c=>{const q=await c.query('SELECT snapshot FROM commerce_store_snapshots WHERE store_id=$1',[scope.storeId]);if(!q.rowCount)throw bad('SHOP_PUBLIC_CATALOG_MISSING_01694A5',404);return q.rows[0].snapshot||{};});
 if(action==='quick'){
  const {bundle:request,contacts}=body||{};
  const name=String(contacts?.name||'').trim(),phone=String(contacts?.phone||'').trim(),comment=String(contacts?.comment||'').trim();
  if(name.length<2||name.length>120||!/^\+?[\d\s().-]{9,24}$/.test(phone)||phone.replace(/\D/g,'').length<9||phone.replace(/\D/g,'').length>15||comment.length>1000)throw bad('SHOP_PUBLIC_QUICK_CONTACTS_01694A5');
  if(request?.attachToItemId)throw bad('SHOP_PUBLIC_QUICK_BUNDLE_INVALID_01694A6');
  const bundle=validatePublicBundle01694A5(scope,request,await state());
  const notify=deps.notify||(await import('./notification-inbox-01404.mjs')).createPublicCustomerMessage01404;
  const items=bundle.lines.map(x=>`${x.title}${x.sku?' ('+x.sku+')':''} × ${x.quantity}`).join('\n');
  const out=await notify(scope,{channel:'callback',subject:'Швидке замовлення — заявка',body:items+'\n'+(comment?'Коментар: '+comment:''),customer:{name,phone},context:{productId:request.productId,productName:bundle.lines[0].title}},deps.meta||{});
  return {ok:out.ok===true,id:out.id,requestOnly:true};
 }
 if(action==='add')validatePublicBundle01694A5(scope,body,await state());
 let id=String(token||'');
 if(!id){
  if(action==='load'||action==='refresh'||action==='clear')return empty(scope.siteId);
  if(action!=='add'||body.attachToItemId)throw bad('SHOP_PUBLIC_CART_REQUIRED_01694A5',409);
  id='cart_'+randomUUID().replaceAll('-','');
  await db(c=>c.query("INSERT INTO marketplace_carts(id,marketplace_id,anonymous_token,status,currency) VALUES($1,'marketplace_shifttime',$2,'active','UAH')",[id,publishedCartBinding01694A5(scope,id)]));
 }else{
  if(!pattern.test(id))throw bad('SHOP_PUBLIC_CART_INVALID_01694A5',403);
  const found=await db(c=>c.query("SELECT 1 FROM marketplace_carts WHERE id=$1 AND anonymous_token=$2 AND status='active' AND marketplace_id='marketplace_shifttime'",[id,publishedCartBinding01694A5(scope,id)]));
  if(!found.rowCount)throw bad('SHOP_PUBLIC_CART_INVALID_01694A5',403);
 }
 // Do not mutate a cart that has already produced an order. A later purchase
 // uses a new cart; the old ID is retained only for existing order recovery.
 const placed=await db(c=>c.query('SELECT 1 FROM shifttime_production_orders_01566 WHERE store_id=$1 AND site_id=$2 AND source_cart_id=$3 LIMIT 1',[scope.storeId,scope.siteId,id]));
 if(placed.rowCount)throw bad('SHOP_PUBLIC_CART_ORDERED_01694A5',409);
 const args=[{...scope,publicCart01694A5:true},scope.siteId,id];
 if(action==='add')return service.addShopBundle01535(...args,body);
 if(action==='quantity'){if(!Number.isInteger(body.quantity)||body.quantity<1||body.quantity>99)throw bad('SHOP_PUBLIC_QUANTITY_INVALID_01694A5');return service.setShopCartQty01535(...args,itemId,body.quantity);}
 if(action==='remove')return service.removeShopCartItem01535(...args,itemId);
 if(action==='clear')return service.clearShopCart01535(...args);
 return service.shopCartView01535(...args);
}
