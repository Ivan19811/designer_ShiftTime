import test from 'node:test';
import assert from 'node:assert/strict';
import {validateDirectCheckout01570,trustedDirectCheckout01570,placeDirectCheckout01570,directCheckoutStatus01570} from '../src/orders-direct-checkout-01570.mjs';
import {authoredView01535} from '../src/marketplace-shop-cart-core-01535.mjs';
import {buildPackingPlan01548,packingFingerprint01548} from '../src/shipping-packing-preview-01548.mjs';
import {validateMultiPlacePlan01551} from '../src/shipping-multiplace-quote-01551.mjs';
import {crmPackingSnapshot01694A3,productionPublicView01566} from '../src/orders-production-01566.mjs';
const scope={storeId:'store_test',siteId:'site_test',accountId:'account_test',workspaceId:'workspace_test'};
const cartId='cart_'+'a'.repeat(32),city='cafeface-1234-4567-8abc-abcdefabcdef',warehouse='bfeface0-1234-4567-8abc-abcdefabcdef',uuid='b9af8820-2e34-4c55-b9ed-614e1a949a45';
const input={requestId:uuid,cityRecipient:city,warehouseRef:warehouse,deliveryMode:'carrier_tariff',expectedDeliveryCents:null,acceptEstimatedDelivery:false,contacts:{firstName:'Test Customer',phone:'+380671234567',email:'',comment:''}};
function setup(complete=false){
 const state={products:[{id:'pan',name:'Pan',price:1200,stock:100,currency:'UAH',status:'active',shipping01547:{weightKg:complete?5:null,lengthCm:55,widthCm:55,heightCm:complete?10:null,separatePackage:true,calculateDelivery:true}}],variants:[]};
 const lines=[{id:'main',productId:'pan',componentKind:'main',quantity:2,bundleId:'bundle',parentItemId:null,sourceKind:'store-product-01534'}];
 const cart={id:cartId,siteId:scope.siteId,currency:'UAH',issues:[],items:authoredView01535(state,lines,scope.storeId,scope.siteId).items};
 const p=buildPackingPlan01548(cart.items,{products:state.products,variants:[],specs:[]});
 const plan={...p,siteId:scope.siteId,cartId,cartFingerprint:packingFingerprint01548(cart.items,p),savedRevision:0,layoutStale:false,saved:false,moves:[],previewOnly:true};
 return {state,lines,cart,plan,options:{packing:async()=>plan,cartView:async()=>cart,directory:async()=>({items:[{ref:warehouse}]}),quote:async()=>{throw Error('quote should not run');}}};
}
test('01695 client explicitly selects unknown tariff, never a fake zero estimate',()=>{
 assert.equal(validateDirectCheckout01570(scope,cartId,input).carrierTariff,true);
 for(const change of [{expectedDeliveryCents:0},{expectedDeliveryCents:1},{acceptEstimatedDelivery:true},{deliveryMode:'free'},{contacts:{...input.contacts,phone:'abc'}}])assert.throws(()=>validateDirectCheckout01570(scope,cartId,{...input,...change}));
});
test('01695 incomplete canonical pack allows order, no carrier quote and no fictitious price',async()=>{
 const t=setup();assert.equal(t.plan.carrierTariffRequired,true);assert.equal(t.plan.packages.length,2);assert.deepEqual(t.plan.packages[0].dimensions,[55,55,null]);
 assert.throws(()=>validateMultiPlacePlan01551(t.plan,t.cart),{code:'NP_MULTI_PARCEL_DATA_MISSING_01551'});
 const out=await trustedDirectCheckout01570(scope,cartId,validateDirectCheckout01570(scope,cartId,input),t.options);
 assert.equal(out.subtotal,240000);assert.equal(out.total,240000);assert.equal(out.delivery,null);assert.equal(out.trusted.weightKg,0);
});
test('01695 cannot skip valid estimate or bypass malformed cart, stale layout or recipient',async()=>{
 const t=setup(true);assert.equal(t.plan.carrierTariffRequired,false);
 const data=validateDirectCheckout01570(scope,cartId,input);
 await assert.rejects(()=>trustedDirectCheckout01570(scope,cartId,data,t.options),{code:'DIRECT_CHECKOUT_ESTIMATE_REQUIRED_01695'});
 const u=setup();await assert.rejects(()=>trustedDirectCheckout01570(scope,cartId,data,{...u.options,directory:async()=>({items:[]})}),{code:'DIRECT_CHECKOUT_DESTINATION_INVALID_01570'});
 assert.throws(()=>validateMultiPlacePlan01551({...u.plan,layoutStale:true},u.cart,{allowCarrierTariff:true}),{code:'NP_MULTI_PLAN_NOT_READY_01551'});
 assert.throws(()=>validateMultiPlacePlan01551(u.plan,{...u.cart,issues:['bad']},{allowCarrierTariff:true}),{code:'NP_MULTI_CART_INVALID_01551'});
});
test('01695 transaction uses real locked snapshot; persists null tariff, unknown dimensions, encrypted contact, CRM display',async()=>{
 const t=setup();let inserted,contact;
 const db={async query(sql,args){
  if(sql.includes('FROM marketplace_carts'))return {rowCount:1,rows:[{id:cartId,status:'active',currency:'UAH'}]};
  if(sql.includes('SELECT * FROM shifttime_production_orders_01566'))return {rowCount:0,rows:[]};
  if(sql.includes('FROM commerce_store_snapshots'))return {rowCount:1,rows:[{snapshot:t.state}]};
  if(sql.includes('FROM marketplace_cart_items'))return {rowCount:1,rows:t.lines};
  if(sql.includes('FROM shifttime_shipping_cart_packing_01549')||sql.includes('FROM shifttime_shipping_product_parcels'))return {rowCount:0,rows:[]};
  if(sql.includes('nextval'))return {rows:[{seq:7}]};
  if(sql.includes('INSERT INTO shifttime_production_orders_01566')){inserted={id:args[0],order_number:args[1],site_id:args[5],items:JSON.parse(args[12]),packages:JSON.parse(args[13]),number_of_packages:args[14],total_weight_grams:args[15],recipient_city_ref:args[16],recipient_warehouse_ref:args[17],subtotal_cents:args[18],delivery_cents:args[19],total_cents:args[20],delivery_price_kind:args[21],placement_channel:'direct_checkout'};return {rowCount:1,rows:[inserted]};}
  if(sql.includes('INSERT INTO shifttime_production_order_contacts_01566'))contact=args;
  return {rowCount:1,rows:[]};
 }};
 const r=await placeDirectCheckout01570(scope,cartId,input,{transaction:async fn=>fn(db),findExisting:async()=>null,readTrusted:(s,c,i)=>trustedDirectCheckout01570(s,c,i,t.options),keyProvider:()=>Buffer.alloc(32,3)});
 assert.equal(r.orderNumber,'ST-000000007');assert.equal(r.deliveryMode,'carrier_tariff');assert.equal(r.delivery,null);assert.equal(r.total,2400);assert.equal(r.estimatedCarrierPrice,false);assert.equal(inserted.delivery_cents,null);assert.equal(inserted.delivery_price_kind,'carrier_tariff_pending');assert.equal(inserted.total_weight_grams,0);assert.equal(inserted.packages[0].weightGrams,null);assert.equal(inserted.packages[0].dimensionsCm[2],null);assert.ok(contact&&!JSON.stringify(contact).includes('Test Customer'));
 const crm=crmPackingSnapshot01694A3(inserted);assert.equal(crm.deliveryMode,'carrier_tariff');assert.equal(crm.measurementsComplete,false);assert.deepEqual(crm.packages[0].dimensionsCm,[55,55,0]);assert.equal(crm.packages[0].weightKg,0);
 const status=await directCheckoutStatus01570(scope,cartId,{lookup:async fn=>fn({query:async()=>({rowCount:1,rows:[inserted]})})});assert.equal(status.order.deliveryMode,'carrier_tariff');
 assert.equal(productionPublicView01566({...inserted,delivery_price_kind:'store_offer_based_on_carrier_estimate',delivery_cents:10000}).delivery,100);
});
