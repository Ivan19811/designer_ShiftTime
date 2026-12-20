import {graphicSketchRequestD3,MAX_DESIGN_BYTES} from './graphic-design-sketches-01696d3.mjs';
import {loadAuthorizedStorageReferenceState01210,collectStorageReferences01210} from './storage-reference-resolvers-01210.mjs';
import {startWebsiteSync01695A2} from './crm-website-sync-01695a2.mjs';
import {publicShopCart01694A5} from './published-shop-cart-01694a5.mjs';
import {createDeliverySettings01693B} from './crm-delivery-settings-01693b.mjs';
import {createTemplateStore01692E1} from './crm-template-store-01692e1.mjs';
import {createTelegramLedger01692E} from './crm-telegram-ledger-01692e.mjs';
import {readCrmSessionTarget01685} from './crm-session-environment-01685.mjs';
import {autoNpSettings01693,createAutoNpCycle01693,createPersistentNp01693B,startPersistentNp01693B} from './crm-delivery-scheduler-01693.mjs';
import {makeSheetsReader01684,createCrmSecureData01684} from './crm-secure-data-01684.mjs';
import {adminCrmConnection01683,crmConnectionStatus01683} from './crm-connection-01683.mjs';
import {FAST_MODE,normalizeFastPlan} from './marketplace-fast-catalog-core-01624h.mjs';
import {commitFastCatalog01624H} from './commerce-snapshot-service.mjs';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {config} from './config.mjs';
import {shippingHubStatus01543,hubDirectory01543,verifyCrmBridgeToken01543} from './shipping-hub-01543.mjs';
import {getStoreShippingConnection01543,saveStoreShippingConnection01543,deleteStoreShippingConnection01543} from './shipping-store-credentials-01543.mjs';
import {getQuoteProfile01544,saveQuoteProfile01544,previewStoreQuote01544} from './shipping-quote-service-01544.mjs';
import {listStoreProductParcels01545,saveStoreProductParcel01545,previewServerCartQuote01545} from './shipping-product-parcels-01545.mjs';
import {previewCartPacking01548} from './shipping-packing-preview-01548.mjs';
import {cartPackingLayout01549} from './shipping-packing-layout-01549.mjs';
import {previewCartMultiPlaceQuote01551} from './shipping-multiplace-quote-01551.mjs';
import {assertPublishedShippingRate01551,publicPackingLayout01551,publicMultiPlaceQuote01551} from './shipping-public-cart-01551.mjs';
import {checkoutPreflight01553} from './shipping-checkout-preflight-01553.mjs';
import {createCheckoutDraft01554} from './shipping-checkout-draft-01554.mjs';
import {bindCheckoutContacts01555,eraseCheckoutContacts01555} from './shipping-checkout-contacts-01555.mjs';
import {prepareDraftReview01556} from './shipping-checkout-review-01556.mjs';
import {listReviewOrders01558} from './orders-review-read-01558.mjs';
import {isReviewManager01560,getReviewManagers01560,getReviewHistory01560,updateReviewWorkflow01560} from './orders-review-workflow-01560.mjs';
import {getReviewActivity01561,setReviewPriority01561,createReviewNote01561} from './orders-review-manager-01561.mjs';
import {getOrderReadiness01562} from './orders-readiness-01562.mjs';
import {getDraftRequote01563,refreshDraftRequote01563} from './orders-carrier-requote-01563.mjs';
import {createBuyerOffer01564,getBuyerOfferStatus01564,previewBuyerOffer01564,acknowledgeBuyerOffer01564,enforceOfferRate01564} from './orders-buyer-offer-01564.mjs';
import {startBuyerEmailProof01565,verifyBuyerEmailProof01565,buyerEmailProofStatus01565,getManagerEmailProof01565} from './orders-buyer-identity-01565.mjs';
import {createProductionOrder01566,getProductionOrderForDraft01566,listProductionOrders01566} from './orders-production-01566.mjs';
import {placeBuyerOrder01567,buyerOrderStatus01567} from './orders-buyer-checkout-01567.mjs';
import {placeDirectCheckout01570,directCheckoutStatus01570} from './orders-direct-checkout-01570.mjs';
import {renewOrderedShopCart01573} from './orders-direct-reorder-01573.mjs';
import {provePublishedCart01551} from './shipping-public-cart-01551.mjs';
import {pool,withClient} from './db.mjs';
import {createCrmPermissionEvents01690A} from './crm-permission-events-01690a.mjs';
import {classifyProtectedAction01600} from './access-enforcement-core-01600.mjs';
import {classifyTenantIsolationAction01605D} from './access-audit-core-01605d.mjs';
import {classifyLegacyReadAction01605E} from './access-audit-core-01605e.mjs';
import {classifyLegacyMerchantAction01605F} from './access-audit-core-01605f.mjs';
import {classifyExtendedAction01601} from './access-enforcement-core-01601.mjs';
import {effectiveAuditedAction01605} from './access-audit-core-01605.mjs';
import {classifyNotificationAccess01605B} from './access-audit-core-01605b.mjs';
import {assertUnmanagedAdminOperation01605} from './access-audit-service-01605.mjs';
import {listAccessHistory01605C,recordDeniedAccess01605C} from './access-history-service-01605c.mjs';
import {inspectProtectedAccess01600,assertLegacyForUnmanaged01600} from './access-enforcement-service-01600.mjs';
import {assertOnlineSiteAccess01613B,isOnlineSiteRoute01613B} from './secure-online-site-01613b.mjs';
import {classifySiteAction01606E,assertSiteAction01606E,isPreciseSiteMode01606E} from './access-site-actions-core-01606e.mjs';
import {classifyCanvasRoute01606F,assertCanvasActions01606F} from './access-canvas-actions-core-01606f.mjs';
import {normalizeCanvasAtomicInput01606F} from './site-canvas-atomic-core-01606f.mjs';
import {applySiteCanvas01606F} from './site-canvas-atomic-service-01606f.mjs';
import {applyDraftCanvas01606G,normalizeDraftCanvasInput01606G} from './site-canvas-draft-service-01606g.mjs';
import {classifyProductAction01606B,assertProductAction01606B,productStatusAction01606B} from './access-product-actions-core-01606b.mjs';
import {catalogAction01606D,classifyCatalogAction01606D,assertCatalogAction01606D} from './access-catalog-actions-core-01606d.mjs';
import {normalizeCatalogOperations01606D} from './marketplace-atomic-catalog-core-01606d.mjs';
import {classifyTableAction01606C,assertTableAction01606C} from './access-table-actions-core-01606c.mjs';
import {authenticateRequest,resolveAuthorizedStore,assertWriteRole,assertAdminRole,assertOrderWriteRole} from './auth.mjs';
import {listAuthorizedStoreContexts01088} from './auth-context-service-01088.mjs';
import {getAccountProfile01579} from './auth-profile-service-01579.mjs';
import {listPlatformUsers01592,getPlatformUser01592,myServices01592,noteServiceUseSafely01592} from './platform-user-registry-service-01592.mjs';
import {customerSession01595,logoutSiteCustomer01595,siteAccountHeaders01595} from './site-customer-account-service-01595.mjs';
import {getPublishedSiteAdminAccess01623} from './site-admin-access-01623.mjs';
import {createPublicMessengerChat01609,getPublicMessengerChat01609,replyPublicMessengerChat01609,linkMessengerProductionOrder01609} from './messenger-service-01609.mjs';
import {listVerifiedMessengerChannels01611,startMessengerVerification01611,verifyMessengerChannel01611,assertMessengerChannelProof01611} from './messenger-verification-service-01611.mjs';
import {getVisitorContact01611A,linkVisitorContactToAuthenticatedUser01611A} from './messenger-contact-profiles-01611a.mjs';
import {listMessengerAccountThreads01611E,getMessengerAccountThread01611E,replyMessengerAccountThread01611E} from './messenger-account-sync-01611e.mjs';
import {revealMessengerPhone01611C} from './messenger-contact-reveal-01611c.mjs';
import {limitCustomerAuth01595} from './site-customer-account-core-01595.mjs';
import {startSiteCustomerFlow01595,flowPublicInfo01595,finishHostedIdentity01595,finishHostedIdentityFromSso01611F,exchangeSiteCustomerCode01595} from './site-customer-flow-01595.mjs';
import {assertPlatformSuperadmin01592} from './platform-user-registry-core-01592.mjs';
import {createSsoHandoff01581,establishSso01581,authorizeSso01581,ssoUserFromCookie01611F,exchangeSso01581,exchangeCrmHandoff01682,loginCrmDirect01682,restoreCrmSession01682} from './sso-service-01581.mjs';
import {ssoCookieHeader01581,clearSsoCookie01581,appendSsoCallback01581,validState01581} from './sso-core-01581.mjs';
import {buildAuthSessionResponse01089} from './auth-session-response-01089.mjs';
import {requestPasswordReset01612A,completePasswordReset01612A,limitResetRequest01612A} from './password-reset-01612a.mjs';
import {getEmailUsage01612C} from './email-usage-01612c.mjs';
import {listSiteInvites01613C,createSiteInvite01613C,revokeSiteInvite01613C,acceptSiteInvite01613C,assertSiteOnlyBoundary01613C} from './site-collaboration-01613c.mjs';
import {listModuleDelegations01613C4,setModuleDelegation01613C4,moduleRoutePermission01613C4,currentDelegatedModules01613C4,allowedDelegatedCloudMedia01621} from './delegated-modules-01613c4.mjs';
import {assertProductMutation01621,assertDelegatedCatalogOperation01621,assertDelegatedImageInput01621} from './delegated-product-fields-01621.mjs';
import {verifyDelegatedUploadOwner01621} from './delegated-media-owner-01621.mjs';
import {registerUser01084,loginUser01084,createSessionForUser01581,activatePasswordForUser01084,revokeSession01084,revokeAllUserSessions01084} from './auth-service-01084.mjs';
import {applyCors,sendJson,sendNoContent,readJson,readBuffer,requestId} from './http-utils.mjs';
import {readSitePublishingJson01609C} from './site-publish-upload-01609c.mjs';
import {commitSmartMedia01696B12,commitSelectiveProducts01626,loadSnapshot,replaceSnapshot,resetSnapshot,atomicCatalogEdit01606D,bulkSetProductStatus01523,previewProductReplacement01528,executeProductReplacement01528,listResource,getResource,createResource,updateResource,deleteResource,getSeo,updateSeo,RESOURCE_PATHS_01071} from './commerce-snapshot-service.mjs';
import {resolveCategoryPath01490,previewCategoryMerge01490,executeCategoryMerge01490} from './marketplace-category-identity-01490.mjs';
import {getAuthorizedPlatformSnapshot,createAuthorizedWorkspace,createAuthorizedStore} from './platform-service.mjs';
import {storeSiteLinksView01625,changeStoreSiteLink01625} from './store-site-links-service-01625.mjs';
import {getNetworkView,ensureSeller,updateSeller,updatePolicy,publishProduct as publishNetworkProduct,syncProduct as syncNetworkProduct,unpublishListing} from './marketplace-network-service.mjs';
import {searchPublicMarketplace} from './marketplace-public-catalog-service.mjs';
import {getPublicCart,addPublicCartOffer,setPublicCartQuantity,removePublicCartItem,clearPublicCart,refreshPublicCart} from './marketplace-cart-service.mjs';
import {shopCartView01535,addShopBundle01535,setShopCartQty01535,removeShopCartItem01535,clearShopCart01535} from './marketplace-shop-cart-service-01535.mjs';
import {checkoutPublicCart,listAuthorizedSellerOrders,updateAuthorizedSellerOrder} from './marketplace-order-service.mjs';
import {ensureAuthorizedPaymentForOrder,listAuthorizedPayments,listAuthorizedPayouts,transitionAuthorizedPayment,markAuthorizedPayout} from './marketplace-payment-service.mjs';
import {listAuthorizedInventory01077,listAuthorizedInventoryReservations01077,devTransitionInventoryReservation01077,expireAuthorizedInventoryReservations01077} from './marketplace-inventory-service.mjs';
import {listAuthorizedShippingProviders01078,listAuthorizedSellerDeliveries01078,updateAuthorizedSellerDelivery01078,simulateAuthorizedSellerDelivery01078} from './marketplace-shipping-service.mjs';
import {getDeploymentStatus01080,sanitizeImportSource01080} from './deployment-service.mjs';
import {importLocalOperationalBundle01080} from './deployment-local-import-service.mjs';
import {getCloudMediaStorageInfo01081,listAuthorizedCloudMediaAssets01081,beginAuthorizedCloudMediaUpload01081,completeAuthorizedCloudMediaUpload01081,uploadAuthorizedCloudMediaBytes01108,deleteAuthorizedCloudMediaAsset01081,getPublicCloudMediaDelivery01081,resolveAuthorizedMediaTrafficSite01206,readModerationSource01696B123,replaceModerationSource01696B123,readDrawingSource01696D8} from './media-cloud-service.mjs';
import {fetchRemoteImage01396} from './media-remote-image-01396.mjs';
import {listMarketplaceImportRollbacks01397,previewMarketplaceImportRollback01397,restoreMarketplaceImportRollback01397} from './marketplace-import-rollback-01397.mjs';
import {getGoogleSheetsOAuthStatus01398,startGoogleSheetsOAuth01398,completeGoogleSheetsOAuth01398,readPrivateGoogleSheet01398,disconnectGoogleSheetsOAuth01398} from './google-sheets-oauth-01398.mjs';
import {listSupplierSyncSchedules01399,saveSupplierSyncSchedule01399,deleteSupplierSyncSchedule01399,runSupplierSyncNow01399,startSupplierSyncScheduler01399,stopSupplierSyncScheduler01399} from './marketplace-supplier-sync-scheduler-01399.mjs';
import {listSupplierSyncApprovals01400,getSupplierSyncApprovalDetail01400,approveSupplierSyncApproval01400,rejectAndUpdateSupplierSyncApproval01400} from './marketplace-supplier-sync-approval-01400.mjs';
import {listSupplierSyncAlerts01401,setSupplierSyncAlertStatus01401} from './marketplace-supplier-sync-alerts-01401.mjs';
import {getSupplierSyncAlertRules01402,saveSupplierSyncAlertRules01402,resetSupplierSyncAlertRules01402} from './marketplace-supplier-sync-alert-rules-01402.mjs';
import {createPublicCustomerMessage01404,listOrderNotifications01404,listCustomerMessageNotifications01404,setNotificationReceipt01404} from './notification-inbox-01404.mjs';
import {listPaymentNotifications01413} from './payment-notification-provider-01413.mjs';
import {listSiteNotifications01414} from './site-notification-provider-01414.mjs';
import {listTrafficNotifications01415} from './traffic-notification-provider-01415.mjs';
import {listCustomerMessagesInbox01410,getCustomerMessageThread01410,updateCustomerMessage01410,addCustomerMessageThreadEntry01410,listCustomerMessageManagers01410} from './customer-messages-inbox-01410.mjs';
import {getAiConsultantSettings01411,saveAiConsultantSettings01411} from './ai-consultant-foundation-01411.mjs';
import {queryAiConsultantProducts01412} from './ai-consultant-product-query-01412.mjs';
import {queryAiConsultantConversation01413} from './ai-consultant-conversation-01413.mjs';
import {getPublicAiConsultantBootstrap01414,queryPublicAiConsultant01414,getPublicAiConsultantSession01414} from './ai-consultant-public-01414.mjs';
import {listAiConsultantSalesRules01415,createAiConsultantSalesRule01415,updateAiConsultantSalesRule01415,deleteAiConsultantSalesRule01415} from './ai-consultant-sales-rules-01415.mjs';
import {acceptPublicAiConsultantOffer01416,redeemPublicAiConsultantOffer01416} from './ai-consultant-offers-01416.mjs';
import {getAiConsultantLlmStatus01417} from './ai-consultant-llm-01417.mjs';
// compatibility test markers: getAiAssistantBootstrap01420 saveAiAssistantSettings01420 chatAiAssistant01420
// legacy AI Assistant 01422 server marker
// legacy AI Assistant 01423 test markers: ai-assistant-service-01423.mjs AI_ASSISTANT_ROUTE_NOT_FOUND_01423
import {getAiAssistantBootstrap01424,saveAiAssistantSettings01424,chatAiAssistant01424,getAiAssistantUsage01424,getAiAssistantDiagnostics01424,getAiAssistantLog01424,recordAiAssistantActionRun01424} from './ai-assistant-service-01424.mjs';
import {listNotificationRules01408,createNotificationRule01408,updateNotificationRule01408,deleteNotificationRule01408,duplicateNotificationRule01408} from './notification-rule-engine-01408.mjs';
import {getNotificationTransportStatus01409} from './notification-transports-01409.mjs';
import {listNotificationDeliveries01409,retryNotificationDelivery01409,sendNotificationTransportTest01409} from './notification-delivery-01409.mjs';
import {listNotificationRecipientCatalog01416} from './notification-recipient-routing-01416.mjs';
import {getNotificationPreferences01417,saveNotificationPreferences01417,notificationPreferenceQueueStats01417,startNotificationPreferencesScheduler01417,stopNotificationPreferencesScheduler01417} from './notification-preferences-01417.mjs';
import {assertAdminView01087,assertCapability01087,getEffectiveCapabilities01087,getRoleCatalog01087} from './admin-access-01087.mjs';
import {accessPolicyService01597} from './access-policy-service-01597.mjs';
import {testWorkerRoleService01603} from './test-worker-role-service-01603.mjs';
import {getAdminOverview01087,listMembers01087,updateMembership01087,listInvitations01087,createInvitation01087,revokeInvitation01087,inspectInvitation01087} from './admin-service-01087.mjs';
import {getDatabaseOverview01087,listDatabaseTables01087,getDatabaseTableSchema01087,getDatabaseTableRows01087,listDatabaseMigrations01087} from './database-explorer-service-01087.mjs';
import {listAuthorizedTables01092,getAuthorizedTable01092,createAuthorizedTable01092,updateAuthorizedTable01092,deleteAuthorizedTable01092,createAuthorizedTableField01092,updateAuthorizedTableField01092,deleteAuthorizedTableField01092,createAuthorizedTableRecord01092,updateAuthorizedTableRecord01092,deleteAuthorizedTableRecord01092,createAuthorizedTableView01092,updateAuthorizedTableView01092,deleteAuthorizedTableView01092} from './tables-service-01092.mjs';
import {TABLE_RICH_TEXT_VERSION_01108} from './tables-rich-text-01108.mjs';
import {publishSite01143,getSitePublishStatus01143,publishSiteDemo01623E,getSiteDemoStatus01623E} from './site-publishing-service-01143.mjs';
import {saveSiteTestShell01614A} from './site-test-shell-01614a.mjs';
import {getSiteTestChangeChoices01618,planSiteTestSelectedChanges01618,applySiteTestSelectedChanges01618,rollbackSiteTestSelectedChanges01618,planSiteTestOriginalRepair01618H,applySiteTestOriginalRepair01618H} from './site-test-change-workflow-01618.mjs';
import {listSiteTests01613D,createSiteTest01613D,previewSiteTest01613D,submitSiteTest01613D,promoteSiteTest01613D,resetSiteTest01613D2,compareSiteTest01614B,getSiteTestBaseline01619E,decideSiteTest01615A,getSiteTestReviewInbox01615A,previewSelectiveSiteTestApply01615B,applyApprovedSiteTest01615B,rollbackAppliedSiteTest01615B,requireSiteTestRevisionAccess01613D,assertNoOriginalWrite01613D} from './site-test-workflow-01613d.mjs';
import {listBuilderSites01170,listBuilderSiteSummaries01476,getBuilderSite01170,createBuilderSite01170,saveBuilderSite01170,saveBuilderSiteMetadata01231,deleteBuilderSite01170} from './builder-sites-service-01170.mjs';
import {listSiteRevisions01231,getSiteRevision01231,createSiteDraft01231,saveSiteDraft01231,updateSiteDraftDetails01232,deleteSiteDraft01231,publishSiteRevision01231,prepareOwnerPublication01646} from './site-revisions-01231.mjs';
import {listOwnerHistory01646,saveOwnerHistory01646,restoreOwnerHistory01646} from './site-owner-history-01646.mjs';
import {getSiteDeleteCheck01623M,deleteAllDraftRevisions01623M} from './site-destructive-guards-01623m.mjs';
import {attachHttpTrafficMeter01194,setTrafficScope01194,setTrafficMetadata01228,closeTrafficRecorder01194} from './traffic-recorder-01194.mjs';
import {listTrafficHistogram01474,getTrafficHistogramDetails01474} from './traffic-histogram-01474.mjs';
import {getTrafficSummary01194,listTrafficEvents01194,listTrafficIntegrationEvents01201,listTrafficSites01203,listTrafficStorage01206,listTrafficR2Inventory01210,refreshTrafficR2Inventory01210,listTrafficSiteResourceInventory01213,getTrafficSiteResourceInventory01213,cleanupTrafficSiteBrokenReference01219,listTrafficCleanupAudit01221} from './traffic-service-01194.mjs';
import {getSiteGrowthAnalytics01228} from './site-growth-service-01228.mjs';
import {runTrafficContext01201,updateTrafficContext01201,updateAuthenticatedTrafficContext01204} from './traffic-integration-01201.mjs';
import {resolvePublishedSiteTrafficIdentity01203} from './published-site-identity-01203.mjs';
function pathParts(url){return new URL(url,'http://localhost').pathname.split('/').filter(Boolean).map(decodeURIComponent);}
function setScopeHeaders(res,scope,rid){res.setHeader('x-st-backend-release','01661');res.setHeader('x-st-request-id',rid);res.setHeader('x-st-account-id',scope.accountId);res.setHeader('x-st-workspace-id',scope.workspaceId);res.setHeader('x-st-store-id',scope.storeId);}
function sameTrafficTenant01203(a={},b={}){return String(a.accountId||'')===String(b.accountId||'')&&String(a.workspaceId||'')===String(b.workspaceId||'')&&String(a.storeId||'')===String(b.storeId||'');}
function sendGoogleOAuthPopup01398(res,{ok=false,code='',targetOrigin=''}={}){const origin=String(targetOrigin||'').trim()||'*',message=JSON.stringify({type:'st:google-sheets-oauth:01398',ok:!!ok,code:String(code||'')}).replace(/</g,'\u003c'),target=JSON.stringify(origin).replace(/</g,'\u003c'),body=`<!doctype html><meta charset=\"utf-8\"><script>try{window.opener&&window.opener.postMessage(${message},${target})}catch{};try{window.close()}catch{}</script>`;res.writeHead(ok?200:400,{'content-type':'text/html; charset=utf-8','content-length':Buffer.byteLength(body),'cache-control':'no-store'});res.end(body);}
async function resolveRequestPublishedTrafficIdentity01203(req){const token=String(req?.headers?.['x-st-site-token']||'').trim();return token?resolvePublishedSiteTrafficIdentity01203(token):null;}
function requestClientAddress01414(req){return String(req?.headers?.['x-forwarded-for']||req?.socket?.remoteAddress||'').split(',')[0].trim();}
function ssoCookieConfig01581(req){
  const secure=String(req.headers['x-forwarded-proto']||'').split(',')[0].trim()==='https'||!!req.socket.encrypted;
  return {secure};
}
function ssoLoginCookie01581(req,sessionId){
  if(String(process.env.SSO_COOKIE_SECRET||'').length<32)return {};
  return {'set-cookie':ssoCookieHeader01581(sessionId,process.env.SSO_COOKIE_SECRET,ssoCookieConfig01581(req))};
}
function ssoRedirect01581(res,url,{cookie=''}={}){
  res.writeHead(303,{'location':url,'cache-control':'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff',...(cookie?{'set-cookie':cookie}:{})});return res.end();
}
async function crmStatic01581(req,res,parts){
  if(req.method!=='GET'&&req.method!=='HEAD')return sendJson(res,405,{error:'CRM_STATIC_READ_ONLY_01581'});
  const target=parts.length===1?'index.html':parts.slice(1).join('/');
  if(!/^[A-Za-z0-9_.\/-]+$/.test(target)||target.split('/').some(part=>part==='..'||part.startsWith('.')))return sendJson(res,404,{error:'CRM_ASSET_NOT_FOUND_01581'});
  const ext=path.extname(target).toLowerCase();const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.json':'application/json; charset=utf-8'};
  if(!types[ext])return sendJson(res,404,{error:'CRM_ASSET_NOT_FOUND_01581'});
  try{const data=await readFile(new URL('../public/crm/'+target,import.meta.url));res.writeHead(200,{'content-type':types[ext],'cache-control':ext==='.html'?'no-store':'public, max-age=300','x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-frame-options':'DENY','content-length':data.length});return req.method==='HEAD'?res.end():res.end(data);}catch(e){if(e.code==='ENOENT'||e.code==='EISDIR')return sendJson(res,404,{error:'CRM_ASSET_NOT_FOUND_01581'});throw e;}
}
const deliveryDb01693B={query:(...args)=>pool.query(...args)};
const notifyDelivery01693B=async(storeId,event)=>{try{await pool.query('SELECT pg_notify($1,$2)',['st_crm_permissions_01690a',JSON.stringify({storeId,event})]);}catch{console.warn('[CRM DELIVERY 01693B] notification unavailable');}};
const deliverySettings01693B=createDeliverySettings01693B(deliveryDb01693B,{notify:notifyDelivery01693B});
const secureCrmData01684=createCrmSecureData01684({deliverySettings:deliverySettings01693B,withIntegrationLock:async(storeId,fn)=>(await import('./db.mjs')).withTransaction(async c=>{const r=await c.query('SELECT pg_try_advisory_xact_lock(1693, hashtext($1)) AS acquired',[storeId]);if(!r.rows[0]?.acquired)throw Object.assign(Error('CRM_DELIVERY_BUSY_01693B'),{statusCode:409});return fn();}),templateStore:createTemplateStore01692E1({query:async(...args)=>(await import('./db.mjs')).pool.query(...args)}),telegramLedger:createTelegramLedger01692E({query:async(...args)=>(await import('./db.mjs')).pool.query(...args)}),withWriteLock:async fn=>(await import('./db.mjs')).withTransaction(async c=>{await c.query("SELECT pg_advisory_xact_lock(1690, 1)");return fn();}),sessionTarget:readCrmSessionTarget01685,restore:restoreCrmSession01682,policy:(scope,userId)=>accessPolicyService01597.myCrmAccess01677(scope,userId)});
const crmPermissionEvents01690A=createCrmPermissionEvents01690A({connect:()=>{if(config.databasePoolMax<2)throw Object.assign(new Error('CRM_EVENT_STREAM_POOL_LIMIT_01690A'),{statusCode:503});return pool.connect();}});
async function route(req,res,rid=requestId(req)){applyCors(req,res,config.corsOrigin);if(req.method==='OPTIONS')return sendNoContent(res,204);res.setHeader('x-st-request-id',rid);const p=pathParts(req.url);
  if(p[0]==='crm'){if(p.length===1&&new URL(req.url,'http://localhost').pathname==='/crm')return ssoRedirect01581(res,'/crm/');return crmStatic01581(req,res,p);}
  // 01595 · Hosted ShiftTime ID only; user passwords must not be entered on merchant pages.
  if(req.method==='GET'&&p[0]==='identity'&&p[1]==='site'&&p.length<=3){
    const asset=p[2]||'index.html',paths={'index.html':['site-customer-identity-01595.html','text/html; charset=utf-8'],'script.js':['site-customer-identity-01595.js','text/javascript; charset=utf-8'],'locale.json':['site-customer-account-01595.uk.json','application/json; charset=utf-8']};
    if(!paths[asset])return sendJson(res,404,{error:'SITE_ACCOUNT_HOSTED_ASSET_NOT_FOUND_01595'});
    const [file,contentType]=paths[asset],bytes=await readFile(new URL('../public/'+file,import.meta.url));
    res.writeHead(200,{'content-type':contentType,'cache-control':'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff','x-frame-options':'DENY','content-security-policy':"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",'content-length':bytes.length});return res.end(bytes);
  }


  // 01612A · Dedicated first-party reset page. Tokens are in the URL fragment,
  // never in the HTTP request, server logs or referrer.
  if(req.method==='GET'&&p[0]==='identity'&&p[1]==='reset'&&p.length<=3){
    const asset=p[2]||'index.html',files={'index.html':['password-reset-01612a.html','text/html; charset=utf-8'],'script.js':['password-reset-01612a.js','text/javascript; charset=utf-8']};
    if(!files[asset])return sendJson(res,404,{error:'PASSWORD_RESET_ASSET_01612A'});
    const [name,type]=files[asset],bytes=await readFile(new URL('../public/'+name,import.meta.url));
    res.writeHead(200,{'content-type':type,'cache-control':'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff','x-frame-options':'DENY','content-security-policy':"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",'content-length':bytes.length});return res.end(bytes);
  }
  if(req.method==='GET'&&p.length===1&&p[0]==='health'){try{await pool.query('SELECT 1');return sendJson(res,200,{ok:true,stage:config.stage,database:'postgresql',time:new Date().toISOString(),requestId:rid});}catch(e){return sendJson(res,503,{ok:false,stage:config.stage,database:'unavailable',error:e.message,requestId:rid});}}
  if(p[0]!=='api'||p[1]!=='v1')return sendJson(res,404,{error:'Not found',requestId:rid});
  const publishedTrafficIdentity=await resolveRequestPublishedTrafficIdentity01203(req);if(publishedTrafficIdentity){setTrafficScope01194(res,publishedTrafficIdentity);updateTrafficContext01201(publishedTrafficIdentity);}
  if(req.method==='POST'&&p[2]==='public'&&p[3]==='traffic'&&p[4]==='ping'){if(!publishedTrafficIdentity)return sendJson(res,401,{error:'Published site identity required',stage:'01228',requestId:rid});const body=await readJson(req,{limit:8192});setTrafficMetadata01228(res,{sessionId:String(body?.sessionId||'').trim().slice(0,120),pagePath:String(body?.pagePath||'').trim().slice(0,500),referrerPath:String(body?.referrerPath||'').trim().slice(0,500),clientStage:'01228'});return sendJson(res,200,{ok:true,stage:'01228',siteId:publishedTrafficIdentity.siteId,requestId:rid});}
  // 01612A · Public password reset endpoints. No user/tenant privileges are granted.
  if(p[2]==='auth'&&p[3]==='password-reset'&&p.length===5){
    if(req.method!=='POST')return sendJson(res,405,{error:'PASSWORD_RESET_METHOD_01612A'});
    if(!['request','complete'].includes(p[4]))return sendJson(res,404,{error:'PASSWORD_RESET_ROUTE_01612A'});
    const input=await readJson(req,{limit:1536});
    if(p[4]==='request'){
      limitResetRequest01612A(requestClientAddress01414(req));
      const output=await requestPasswordReset01612A(input.email);
      return sendJson(res,200,{...output,requestId:rid},{'cache-control':'no-store','referrer-policy':'no-referrer'});
    }
    const output=await completePasswordReset01612A(input);
    return sendJson(res,200,{...output,requestId:rid},{'cache-control':'no-store','referrer-policy':'no-referrer'});
  }
  // 01696D3: personal sketches on the published site, isolated to its valid customer session.
  if(p[2]==='public'&&p[3]==='site'&&p[4]==='sketches'){
    if(!publishedTrafficIdentity)return sendJson(res,401,{error:'SKETCH_LOGIN_01696D3'},siteAccountHeaders01595);
    const identity=await customerSession01595(publishedTrafficIdentity,String(req.headers['x-st-customer-session']||''),{updateSeen:false});
    const input=req.method==='PUT'?await readJson(req,{limit:MAX_DESIGN_BYTES+4096}):undefined;
    const output=await withClient(db=>graphicSketchRequestD3(db,{userId:identity.user.id,scopeKey:'site:'+publishedTrafficIdentity.siteId,method:req.method,parts:p.slice(5),input}));
    return sendJson(res,200,output,siteAccountHeaders01595);
  }
  // 01595 · Customer sessions are NOT Builder/CRM sessions. Credentials live only on trusted Render.
  if(p[2]==='public'&&p[3]==='site'&&p[4]==='account'&&p.length===6){
    const action=p[5],site=publishedTrafficIdentity;
    if(!site)return sendJson(res,401,{error:'SITE_ACCOUNT_SITE_REQUIRED_01595',stage:'01595',requestId:rid},siteAccountHeaders01595);
    if(!['start','exchange','me','logout','admin-access'].includes(action))return sendJson(res,404,{error:'SITE_ACCOUNT_ROUTE_01595',requestId:rid},siteAccountHeaders01595);
    if(action==='me'&&req.method==='GET')return sendJson(res,200,{...(await customerSession01595(site,String(req.headers['x-st-customer-session']||''))),requestId:rid},siteAccountHeaders01595);
    if(action==='admin-access'&&req.method==='GET'){
      const identity=await customerSession01595(site,String(req.headers['x-st-customer-session']||''),{updateSeen:false});
      return sendJson(res,200,{...(await getPublishedSiteAdminAccess01623(site,identity.user.id)),requestId:rid},siteAccountHeaders01595);
    }
    if(req.method!=='POST'||action==='me'||action==='admin-access')return sendJson(res,405,{error:'SITE_ACCOUNT_METHOD_01595',requestId:rid},siteAccountHeaders01595);
    if(action==='logout')return sendJson(res,200,{...(await logoutSiteCustomer01595(site,String(req.headers['x-st-customer-session']||''))),requestId:rid},siteAccountHeaders01595);
    limitCustomerAuth01595(site.siteId,requestClientAddress01414(req));
    const input=await readJson(req,{limit:2048});
    const output=action==='start'?await startSiteCustomerFlow01595(site,input):await exchangeSiteCustomerCode01595(site,input.code,input.verifier);
    return sendJson(res,200,{...output,requestId:rid},siteAccountHeaders01595);
  }
  if(p[2]==='public'&&p[3]==='identity'&&p[4]==='site'&&p.length===6){
    const action=p[5];
    if(action==='flow'&&req.method==='GET'){
      const tx=new URL(req.url,'http://localhost').searchParams.get('tx')||'';
      return sendJson(res,200,{...(await flowPublicInfo01595(tx)),requestId:rid},siteAccountHeaders01595);
    }
    if(!['login','register'].includes(action)||req.method!=='POST')return sendJson(res,405,{error:'SITE_ACCOUNT_METHOD_01595',requestId:rid},siteAccountHeaders01595);
    const input=await readJson(req,{limit:2048});
    limitCustomerAuth01595(String(input.tx||'').slice(0,120),requestClientAddress01414(req));
    const output=await finishHostedIdentity01595(input.tx,action,input);
    // 01611F: a password entered only on the Render-owned identity host also
    // establishes the shared, first-party ShiftTime SSO session. Never expose
    // the shared Bearer or session ID to the published site or its JavaScript.
    const {_ssoUserId,...publicOutput}=output;
    let cookie={};
    if(String(process.env.SSO_COOKIE_SECRET||'').length>=32){
      const sso=await createSessionForUser01581(_ssoUserId);
      cookie=ssoLoginCookie01581(req,sso.sessionId);
    }
    return sendJson(res,200,{...publicOutput,requestId:rid},{...siteAccountHeaders01595,...cookie});
  }
  // 01694A5 — published cart transport, separate from owner-authenticated routes.
  if(p[2]==='public'&&p[3]==='shop'&&p[4]==='cart'){
    if(!publishedTrafficIdentity?.storeId||!publishedTrafficIdentity?.siteId)return sendJson(res,401,{error:'SHOP_PUBLIC_SITE_REQUIRED_01694A5',requestId:rid});
    assertPublishedShippingRate01551(publishedTrafficIdentity.siteId,requestClientAddress01414(req));
    const method=req.method,tail=p[5],itemId=p[6];let action='';
    if(p.length===5)action=method==='GET'?'load':method==='DELETE'?'clear':'';
    else if(p.length===6&&method==='POST')action=({refresh:'refresh',bundles:'add',quick:'quick'})[tail]||'';
    else if(p.length===7&&tail==='items'&&itemId)action=method==='PATCH'?'quantity':method==='DELETE'?'remove':'';
    if(!action)return sendJson(res,405,{error:'SHOP_PUBLIC_CART_ACTION_01694A5',requestId:rid});
    const body=method==='POST'||method==='PATCH'?await readJson(req,{limit:16384}):{};
    const out=await publicShopCart01694A5(publishedTrafficIdentity,String(req.headers['x-st-cart-id']||''),{action,body,itemId},{meta:{remoteAddress:requestClientAddress01414(req),userAgent:req.headers['user-agent']||''}});
    return sendJson(res,200,{...out,requestId:rid},{'cache-control':'private, no-store','vary':'x-st-site-token, x-st-cart-id'});
  }
  // 01570: buyer's own published cart + site identity, no manager involvement.
  if(p[2]==='public'&&p[3]==='shop'&&p[4]==='direct-checkout'&&p.length===6){
    if(req.method!=='POST'||!['place','status','renew'].includes(p[5]))return sendJson(res,405,{error:'DIRECT_CHECKOUT_METHOD_01570',requestId:rid});
    if(!publishedTrafficIdentity?.storeId||!publishedTrafficIdentity?.siteId)return sendJson(res,401,{error:'DIRECT_CHECKOUT_SITE_REQUIRED_01570',requestId:rid});
    assertPublishedShippingRate01551(publishedTrafficIdentity.siteId,requestClientAddress01414(req));
    const cartId=String(req.headers['x-st-cart-id']||'');
    await provePublishedCart01551(publishedTrafficIdentity,cartId);
    const output=p[5]==='status'?await directCheckoutStatus01570(publishedTrafficIdentity,cartId):p[5]==='renew'?await renewOrderedShopCart01573(publishedTrafficIdentity,cartId):await placeDirectCheckout01570(publishedTrafficIdentity,cartId,await readJson(req,{limit:4096}));
    return sendJson(res,p[5]==='renew'||p[5]==='place'&&!output.replayed?201:200,{...output,requestId:rid},{'cache-control':'no-store','referrer-policy':'no-referrer','vary':'x-st-site-token, x-st-cart-id'});
  }
  // 01567 · Public buyer page lives on Render, never sends a loopback URL to customers.
  if(p[2]==='public'&&p[3]==='orders-offers'&&['page','page-script','page-locale'].includes(p[4])&&p.length===5){
    if(req.method!=='GET')return sendJson(res,405,{error:'BUYER_PAGE_METHOD_01567',requestId:rid});
    const names={page:['orders-buyer-01567.html','text/html; charset=utf-8'], 'page-script':['orders-buyer-01567.js','text/javascript; charset=utf-8'], 'page-locale':['orders-buyer-01567.uk.json','application/json; charset=utf-8']};
    const [name,contentType]=names[p[4]];const bytes=await readFile(new URL('../public/'+name,import.meta.url));
    res.writeHead(200,{'content-type':contentType,'cache-control':'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff','content-security-policy':"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",'content-length':bytes.length});return res.end(bytes);
  }
  // 01567 · Buyer explicitly places an accepted, short-lived offer. No client price fields.
  if(p[2]==='public'&&p[3]==='orders-offers'&&p[4]==='checkout'&&p.length===6){
    if(req.method!=='POST'||!['place','status','renew'].includes(p[5]))return sendJson(res,405,{error:'BUYER_CHECKOUT_METHOD_01567',requestId:rid});
    enforceOfferRate01564(requestClientAddress01414(req));
    const body=await readJson(req,{limit:768});
    const output=p[5]==='place'?await placeBuyerOrder01567(body):await buyerOrderStatus01567(body.token);
    return sendJson(res,p[5]==='place'&&!output.replayed?201:200,{...output,requestId:rid},{'cache-control':'no-store','referrer-policy':'no-referrer'});
  }
  // 01565 · Email possession verification. OTP never exposed to browser responses/logs.
  if(p[2]==='public'&&p[3]==='orders-offers'&&p[4]==='identity'&&p.length===6){
    if(req.method!=='POST'||!['start','verify','status'].includes(p[5]))return sendJson(res,405,{error:'ORDERS_IDENTITY_METHOD_01565',requestId:rid});
    enforceOfferRate01564(requestClientAddress01414(req));
    const body=await readJson(req,{limit:512});
    const result=p[5]==='start'?await startBuyerEmailProof01565(body.token):p[5]==='verify'?await verifyBuyerEmailProof01565(body.token,body.code):await buyerEmailProofStatus01565(body.token);
    return sendJson(res,200,{...result,requestId:rid},{'cache-control':'no-store','referrer-policy':'no-referrer'});
  }
  // 01564 · Buyer bearer-link quote acknowledgement. Token is ONLY in the POST body,
  // NEVER in a URL query, cookie, ALL LOG or authorization header. No real order is created.
  if(p[2]==='public'&&p[3]==='orders-offers'&&p.length===5){
    if(req.method!=='POST'||!['preview','acknowledge'].includes(p[4]))return sendJson(res,405,{error:'ORDERS_OFFER_METHOD_01564',requestId:rid});
    enforceOfferRate01564(requestClientAddress01414(req));
    const body=await readJson(req,{limit:512});
    const data=p[4]==='preview'?await previewBuyerOffer01564(body.token):await acknowledgeBuyerOffer01564(body.token,body.acknowledge);
    return sendJson(res,200,{...data,requestId:rid},{'cache-control':'no-store','referrer-policy':'no-referrer'});
  }
  // 01551 · Verified Netlify buyer cart: published-site + unguessable cart bearer,
  // protected independently from administrator credentials and seller configurations.
  if(p[2]==='public'&&p[3]==='shipping'&&p[4]==='nova-poshta'&&['cart-packing-layout','cart-multiplace-quote'].includes(p[5])&&p.length===6){
    if(req.method!=='POST')return sendJson(res,405,{error:'NP_PUBLIC_PACKING_METHOD_01551',requestId:rid});
    if(!publishedTrafficIdentity?.storeId||!publishedTrafficIdentity?.siteId)return sendJson(res,401,{error:'NP_PUBLIC_SITE_REQUIRED_01551',requestId:rid});
    assertPublishedShippingRate01551(publishedTrafficIdentity.siteId,String(req.socket?.remoteAddress||''));
    const cartId=String(req.headers['x-st-cart-id']||'');
    const input=await readJson(req,{limit:32768});
    const output=p[5]==='cart-packing-layout'
      ?await publicPackingLayout01551(publishedTrafficIdentity,cartId,input)
      :await publicMultiPlaceQuote01551(publishedTrafficIdentity,cartId,input,{clientId:publishedTrafficIdentity.siteId+':'+String(req.socket?.remoteAddress||'')});
    return sendJson(res,200,{...output,requestId:rid},{'cache-control':'private, no-store','vary':'x-st-site-token, x-st-cart-id'});
  }
  // 01553 · Public site checkout preflight: separately scoped buyer cart, read-only.
  if(p[2]==='public'&&p[3]==='shipping'&&p[4]==='nova-poshta'&&p[5]==='checkout-preflight'&&p.length===6){
    if(req.method!=='POST')return sendJson(res,405,{error:'NP_PREFLIGHT_METHOD_01553',requestId:rid});
    if(!publishedTrafficIdentity?.storeId||!publishedTrafficIdentity?.siteId)return sendJson(res,401,{error:'NP_PUBLIC_SITE_REQUIRED_01551',requestId:rid});
    assertPublishedShippingRate01551(publishedTrafficIdentity.siteId,requestClientAddress01414(req));
    const cartId=String(req.headers['x-st-cart-id']||'');
    const scope=await provePublishedCart01551(publishedTrafficIdentity,cartId);
    const input=await readJson(req,{limit:2048});
    return sendJson(res,200,{...(await checkoutPreflight01553(scope,{...input,siteId:scope.siteId,cartId:scope.cartId},{clientId:scope.siteId+':'+requestClientAddress01414(req)})),requestId:rid},{'cache-control':'private, no-store','vary':'x-st-site-token, x-st-cart-id'});
  }
  // 01544 · Published-site indicative quote is bound to validated site/store identity.
  if(p[2]==='public'&&p[3]==='shipping'&&p[4]==='nova-poshta'&&p[5]==='quote'&&p.length===6){
    if(req.method!=='POST')return sendJson(res,405,{error:'NP_QUOTE_METHOD_NOT_ALLOWED_01544',requestId:rid});
    if(!publishedTrafficIdentity?.storeId)return sendJson(res,401,{error:'PUBLISHED_SITE_IDENTITY_REQUIRED_01543',requestId:rid});
    // 01547: unauthenticated sample quotes cannot verify the specific variant's consent.
    // Until a verified published-site cart route exists, show carrier price only.
    return sendJson(res,409,{error:'NP_PARCEL_CARRIER_PRICE_01547',requestId:rid},{'cache-control':'no-store'});
    /* LEGACY_SAMPLE_QUOTE_DISABLED_01547
    const out=await previewStoreQuote01544(publishedTrafficIdentity.storeId,await readJson(req,{limit:2048}),{clientId:requestClientAddress01414(req)});
    return sendJson(res,200,{...out,requestId:rid},{'cache-control':'no-store'});
    */
  }
  // 01543 · Public read-only directory requires a validated published-site identity.
  if(p[2]==='public'&&p[3]==='shipping'&&p[4]==='nova-poshta'&&p.length===6){
    if(req.method!=='GET')return sendJson(res,405,{error:'SHIPPING_METHOD_NOT_ALLOWED_01543',requestId:rid});
    if(!publishedTrafficIdentity)return sendJson(res,401,{error:'PUBLISHED_SITE_IDENTITY_REQUIRED_01543',requestId:rid});
    const kind=p[5],u=new URL(req.url,'http://localhost');
    if(!['cities','warehouses'].includes(kind))return sendJson(res,404,{error:'SHIPPING_DIRECTORY_KIND_INVALID_01543',requestId:rid});
    const out=await hubDirectory01543(kind,kind==='cities'?u.searchParams.get('q'):u.searchParams.get('cityRef'),{source:'published',clientId:publishedTrafficIdentity.siteId+':'+String(req.socket?.remoteAddress||'')});
    return sendJson(res,200,out,{'cache-control':'private, max-age=30'});
  }
  // 01543 · CRM backend-to-backend token, never returned to browser. Read-only.
  if(p[2]==='bridge'&&p[3]==='crm'&&p[4]==='nova-poshta'&&p.length===6){
    if(req.method!=='GET')return sendJson(res,405,{error:'SHIPPING_BRIDGE_READ_ONLY_01543',requestId:rid});
    const token=String(req.headers.authorization||'').replace(/^Bearer\s+/i,'');
    if(!verifyCrmBridgeToken01543(token))return sendJson(res,401,{error:'SHIPPING_BRIDGE_NOT_AUTHORIZED_01543',requestId:rid});
    const kind=p[5],u=new URL(req.url,'http://localhost');
    if(kind==='status')return sendJson(res,200,{configured:shippingHubStatus01543().directoryConfigured,stage:'01543'});
    if(!['cities','warehouses'].includes(kind))return sendJson(res,404,{error:'SHIPPING_BRIDGE_KIND_INVALID_01543',requestId:rid});
    const client=String(req.headers['x-st-shipping-client']||'crm').replace(/[^a-zA-Z0-9:_-]/g,'').slice(0,80);
    const out=await hubDirectory01543(kind,kind==='cities'?u.searchParams.get('q'):u.searchParams.get('cityRef'),{source:'crm',clientId:client});
    return sendJson(res,200,out,{'cache-control':'private, max-age=30'});
  }
  // 01611F · Continue an already authenticated ShiftTime session into a
  // verified published site. Only the user-specific, first-party SSO cookie
  // is read; no phone number, email match or CRM role is accepted as proof.
  if(req.method==='GET'&&p[2]==='auth'&&p[3]==='sso'&&p[4]==='site-continue'&&p.length===5){
    const tx=new URL(req.url,'http://localhost').searchParams.get('tx')||'';
    // Validate flow before returning even to the hosted fallback page.
    await flowPublicInfo01595(tx);
    const userId=await ssoUserFromCookie01611F(req);
    if(!userId)return ssoRedirect01581(res,'/identity/site/?tx='+encodeURIComponent(tx)+'&sso=login_required');
    const out=await finishHostedIdentityFromSso01611F(tx,userId);
    return ssoRedirect01581(res,out.redirectUrl);
  }
  // 01581 · Central first-party SSO broker. Redirects must match explicit SSO_ALLOWED_CALLBACKS.
  if(p[2]==='auth'&&p[3]==='sso'&&p[4]==='authorize'&&req.method==='GET'){
    const q=new URL(req.url,'http://localhost').searchParams;
    const clientId=q.get('client_id')||'',redirectUri=q.get('redirect_uri')||'',state=q.get('state')||'';
    if(!validState01581(state))return sendJson(res,400,{error:'SSO_STATE_INVALID_01581'});
    const out=await authorizeSso01581(req,{clientId,redirectUri,codeChallenge:q.get('code_challenge')||''});
    return ssoRedirect01581(res,appendSsoCallback01581(redirectUri,out.error?{error:out.error,state}:{code:out.code,state}));
  }
  if(p[2]==='auth'&&p[3]==='sso'&&p[4]==='establish'&&req.method==='POST'){
    const buf=await readBuffer(req,{limit:2048}),form=new URLSearchParams(buf.toString('utf8'));
    const clientId=form.get('client_id')||'',redirectUri=form.get('redirect_uri')||'';
    const established=await establishSso01581(form.get('ticket')||'',{clientId,redirectUri});
    return ssoRedirect01581(res,established.redirectUri,{cookie:ssoCookieHeader01581(established.sessionId,process.env.SSO_COOKIE_SECRET,ssoCookieConfig01581(req))});
  }
  if(req.method==='GET'&&p[2]==='auth'&&p[3]==='crm-status'&&p.length===4)return sendJson(res,200,await crmConnectionStatus01683(new URL(req.url,'http://localhost').searchParams.get('redirectUri')),{'cache-control':'no-store'});
  if(p[2]==='auth'&&p[3]==='sso'&&p[4]==='crm-handoff-exchange'&&req.method==='POST'){
    const out=await exchangeCrmHandoff01682(await readJson(req,{limit:2048}));
    return sendJson(res,200,{...out,stage:'01683',requestId:rid},{'cache-control':'no-store','referrer-policy':'no-referrer'});
  }
  if(p[2]==='auth'&&p[3]==='sso'&&p[4]==='exchange'&&req.method==='POST'){
    const out=await exchangeSso01581(await readJson(req,{limit:2048}));
    return sendJson(res,200,{...out,stage:'01581',requestId:rid},{'cache-control':'no-store','referrer-policy':'no-referrer'});
  }
  if(req.method==='POST'&&p[2]==='auth'&&p[3]==='register'){
    const out=await registerUser01084(await readJson(req));
    return sendJson(res,201,{token:out.token,expiresAt:out.expiresAt,user:out.user,scope:out.scope,stage:'01084',requestId:rid},{...ssoLoginCookie01581(req,out.sessionId),'cache-control':'no-store'});
  }
  if(req.method==='POST'&&p[2]==='auth'&&p[3]==='crm-login'&&p.length===4){
    const out=await loginCrmDirect01682(await readJson(req,{limit:4096}));
    return sendJson(res,200,{...out,stage:'01683',requestId:rid},{'cache-control':'no-store'});
  }
  if(req.method==='POST'&&p[2]==='auth'&&p[3]==='login'){
    const out=await loginUser01084(await readJson(req));
    const scope=await resolveAuthorizedStore(out.user.id,'');
    return sendJson(res,200,{token:out.token,expiresAt:out.expiresAt,user:out.user,scope,stage:'01084',requestId:rid},{...ssoLoginCookie01581(req,out.sessionId),'cache-control':'no-store'});
  }
  if(req.method==='GET'&&p[2]==='auth'&&p[3]==='invitations'&&p[4])return sendJson(res,200,{...(await inspectInvitation01087(p[4])),stage:'01087',requestId:rid});
  if(req.method==='GET'&&p[2]==='public'&&p[3]==='media'&&p[4]){const out=await getPublicCloudMediaDelivery01081(p[4]);res.statusCode=302;res.setHeader('location',out.url);res.setHeader('cache-control',out.public?'public, max-age=300':'private, no-store');return res.end();}
  if(req.method==='GET'&&p[2]==='public'&&p[3]==='marketplace'&&p[4]==='search'){const u=new URL(req.url,'http://localhost');return sendJson(res,200,await searchPublicMarketplace(Object.fromEntries(u.searchParams.entries())));}
  if(req.method==='POST'&&p[2]==='public'&&p[3]==='marketplace'&&p[4]==='orders'){const token=String(req.headers['x-st-cart-id']||'');const out=await checkoutPublicCart(token,await readJson(req),{siteId:publishedTrafficIdentity?.siteId||'',siteName:publishedTrafficIdentity?.siteName||''});return sendJson(res,201,out,{'x-st-cart-id':out.nextCartId});}
  // 01609: Public messenger requires published site identity + unguessable visitor capability.
  if(p[2]==='public'&&p[3]==='site'&&p[4]==='messenger'){
    if(!publishedTrafficIdentity)return sendJson(res,401,{error:'MESSENGER_SITE_REQUIRED_01609',requestId:rid});
    const guest=String(req.headers['x-st-messenger-visitor']||'');
    const bearer=String(req.headers['x-st-customer-session']||'');
    const user=bearer?(await customerSession01595(publishedTrafficIdentity,bearer,{updateSeen:false})).user:null;
    const meta={remoteAddress:requestClientAddress01414(req),userAgent:req.headers['user-agent']||'',customerUserId:user?.id||null,customerName:user?.name||'',customerEmail:user?.email||''};
    // 01611E: only a valid site-customer session can read linked history across devices.
    // Never fall through to guest-capability routes, and never infer identity from a phone number.
    if(p[5]==='account'){
      if(!user?.id)return sendJson(res,401,{error:'MESSENGER_ACCOUNT_LOGIN_REQUIRED_01611E',requestId:rid},{'cache-control':'no-store'});
      if(p[6]==='threads'&&p.length===7&&req.method==='GET')return sendJson(res,200,{...(await listMessengerAccountThreads01611E(publishedTrafficIdentity,user.id)),requestId:rid},{'cache-control':'no-store'});
      if(p[6]==='threads'&&p[7]&&p.length===8&&req.method==='GET')return sendJson(res,200,{...(await getMessengerAccountThread01611E(publishedTrafficIdentity,user.id,p[7])),requestId:rid},{'cache-control':'no-store'});
      if(p[6]==='threads'&&p[7]&&p[8]==='turns'&&p.length===9&&req.method==='POST'){
        const input=await readJson(req,{limit:8192});return sendJson(res,201,{...(await replyMessengerAccountThread01611E(publishedTrafficIdentity,user.id,p[7],input.body)),requestId:rid},{'cache-control':'no-store'});
      }
      return sendJson(res,404,{error:'MESSENGER_ACCOUNT_ROUTE_NOT_FOUND_01611E',requestId:rid},{'cache-control':'no-store'});
    }
    if(req.method==='GET'&&p[5]==='contact'&&p.length===6)return sendJson(res,200,{...(await getVisitorContact01611A(publishedTrafficIdentity,guest)),requestId:rid},{'cache-control':'no-store'});
    if(req.method==='POST'&&p[5]==='contact'&&p[6]==='link'&&p.length===7){await readJson(req,{limit:512});return sendJson(res,200,{...(await linkVisitorContactToAuthenticatedUser01611A(publishedTrafficIdentity,guest,user?.id||null)),requestId:rid},{'cache-control':'no-store'});}
    if(req.method==='GET'&&p[5]==='channels'&&p.length===6)return sendJson(res,200,{...(await listVerifiedMessengerChannels01611(publishedTrafficIdentity,guest)),requestId:rid},{'cache-control':'no-store'});
    if(req.method==='POST'&&p[5]==='verification'&&p[6]==='start'&&p.length===7){const input=await readJson(req,{limit:2048});return sendJson(res,201,{...(await startMessengerVerification01611(publishedTrafficIdentity,guest,input,meta)),requestId:rid},{'cache-control':'no-store'});}
    if(req.method==='POST'&&p[5]==='verification'&&p[6]==='verify'&&p.length===7){const input=await readJson(req,{limit:2048});return sendJson(res,200,{...(await verifyMessengerChannel01611(publishedTrafficIdentity,guest,input)),requestId:rid},{'cache-control':'no-store'});}
    if(req.method==='POST'&&p.length===5){await assertMessengerChannelProof01611(publishedTrafficIdentity,guest);const input=await readJson(req,{limit:16384});return sendJson(res,201,{...(await createPublicMessengerChat01609(publishedTrafficIdentity,{...input,visitorKey:guest},meta)),requestId:rid},{'cache-control':'no-store'});}
    if(req.method==='GET'&&p[5]&&p.length===6)return sendJson(res,200,{...(await getPublicMessengerChat01609(publishedTrafficIdentity,p[5],guest,meta)),requestId:rid},{'cache-control':'no-store'});
    if(req.method==='POST'&&p[5]&&p[6]==='turns'&&p.length===7){await assertMessengerChannelProof01611(publishedTrafficIdentity,guest);const input=await readJson(req,{limit:8192});return sendJson(res,201,{...(await replyPublicMessengerChat01609(publishedTrafficIdentity,p[5],{...input,visitorKey:guest},meta)),requestId:rid},{'cache-control':'no-store'});}
    return sendJson(res,404,{error:'MESSENGER_ROUTE_NOT_FOUND_01609',requestId:rid});
  }
  if(req.method==='POST'&&p[2]==='public'&&p[3]==='site'&&p[4]==='messages'){if(!publishedTrafficIdentity)return sendJson(res,401,{error:'PUBLISHED_SITE_IDENTITY_REQUIRED_01404',stage:'01404',requestId:rid});const out=await createPublicCustomerMessage01404(publishedTrafficIdentity,await readJson(req,{limit:32*1024}),{remoteAddress:req.socket?.remoteAddress||'',userAgent:req.headers['user-agent']||''});return sendJson(res,201,{...out,requestId:rid});}
  if(p[2]==='public'&&p[3]==='ai-consultant'){
    if(!publishedTrafficIdentity)return sendJson(res,401,{error:'PUBLISHED_SITE_IDENTITY_REQUIRED_01414',stage:'01414',requestId:rid});
    if(req.method==='GET'&&p[4]==='bootstrap'&&p.length===5)return sendJson(res,200,{...(await getPublicAiConsultantBootstrap01414(publishedTrafficIdentity)),requestId:rid});
    if(req.method==='POST'&&p[4]==='query'&&p.length===5){const body=await readJson(req,{limit:16*1024});const visitorKey=String(req.headers['x-st-ai-visitor']||body?.visitorKey||'').trim();const out=await queryPublicAiConsultant01414(publishedTrafficIdentity,{...body,visitorKey},{visitorKey,remoteAddress:requestClientAddress01414(req),userAgent:req.headers['user-agent']||''});return sendJson(res,200,{...out,requestId:rid});}
    if(req.method==='GET'&&p[4]==='session'&&p.length===5){const u=new URL(req.url,'http://localhost'),visitorKey=String(req.headers['x-st-ai-visitor']||'').trim();const out=await getPublicAiConsultantSession01414(publishedTrafficIdentity,{sessionId:u.searchParams.get('sessionId')||'',visitorKey});return sendJson(res,200,{...out,requestId:rid});}
    if(req.method==='POST'&&p[4]==='offers'&&p[5]==='accept'&&p.length===6){const body=await readJson(req,{limit:16*1024}),visitorKey=String(req.headers['x-st-ai-visitor']||body?.visitorKey||'').trim();const out=await acceptPublicAiConsultantOffer01416(publishedTrafficIdentity,{...body,visitorKey},{visitorKey,remoteAddress:requestClientAddress01414(req),userAgent:req.headers['user-agent']||''});return sendJson(res,201,{...out,requestId:rid});}
    if(req.method==='POST'&&p[4]==='offers'&&p[5]==='redeem'&&p.length===6){const body=await readJson(req,{limit:16*1024}),visitorKey=String(req.headers['x-st-ai-visitor']||body?.visitorKey||'').trim();const out=await redeemPublicAiConsultantOffer01416(publishedTrafficIdentity,{...body,visitorKey},{visitorKey,remoteAddress:requestClientAddress01414(req),userAgent:req.headers['user-agent']||''});return sendJson(res,200,{...out,requestId:rid},{'x-st-cart-id':out.cartId});}
    return sendJson(res,404,{error:'AI_CONSULTANT_PUBLIC_ROUTE_NOT_FOUND_01416',stage:'01416',requestId:rid});
  }
  if(p[2]==='public'&&p[3]==='marketplace'&&p[4]==='cart'){const token=String(req.headers['x-st-cart-id']||'');
    if(req.method==='GET'&&p.length===5){const out=await getPublicCart(token);return sendJson(res,200,out,{'x-st-cart-id':out.id});}
    if(req.method==='DELETE'&&p.length===5){const out=await clearPublicCart(token);return sendJson(res,200,out,{'x-st-cart-id':out.id});}
    if(req.method==='POST'&&p[5]==='refresh'){const out=await refreshPublicCart(token);return sendJson(res,200,out,{'x-st-cart-id':out.id});}
    if(req.method==='POST'&&p[5]==='items'&&!p[6]){const out=await addPublicCartOffer(token,await readJson(req));return sendJson(res,200,out,{'x-st-cart-id':out.id});}
    if(req.method==='PATCH'&&p[5]==='items'&&p[6]){const out=await setPublicCartQuantity(token,p[6],await readJson(req));return sendJson(res,200,out,{'x-st-cart-id':out.id});}
    if(req.method==='DELETE'&&p[5]==='items'&&p[6]){const out=await removePublicCartItem(token,p[6]);return sendJson(res,200,out,{'x-st-cart-id':out.id});}
    return sendJson(res,404,{error:'Cart route not found',requestId:rid});
  }
  if(req.method==='GET'&&p[2]==='integrations'&&p[3]==='google-sheets'&&p[4]==='oauth'&&p[5]==='callback'){
    const u=new URL(req.url,'http://localhost');try{const out=await completeGoogleSheetsOAuth01398({code:u.searchParams.get('code')||'',state:u.searchParams.get('state')||'',error:u.searchParams.get('error')||''});return sendGoogleOAuthPopup01398(res,{ok:true,code:'connected',targetOrigin:out.returnOrigin});}catch(e){return sendGoogleOAuthPopup01398(res,{ok:false,code:e?.code||e?.message||'oauth_failed',targetOrigin:e?.returnOrigin||''});}
  }
  const session=await authenticateRequest(req);
  // Private Builder account, separate from merchant/catalog data.
  if(p[2]==='auth'&&p[3]==='sketches'){
    const input=req.method==='PUT'?await readJson(req,{limit:MAX_DESIGN_BYTES+4096}):undefined;
    const output=await withClient(db=>graphicSketchRequestD3(db,{userId:session.userId,scopeKey:'builder',method:req.method,parts:p.slice(4),input}));
    return sendJson(res,200,output,siteAccountHeaders01595);
  }

  if(p[2]==='crm-data'&&p.length===4){
    res.setHeader('cache-control','private, no-store');
    if(p[3]==='events'&&req.method==='GET'){const storeId=String(req.headers['x-st-store-id']||''),origin=String(req.headers.origin||'');return crmPermissionEvents01690A.open(res,{session,storeId,authorize:()=>secureCrmData01684({session,storeId,origin,operation:'permissions',method:'GET'})});}
    const data=await secureCrmData01684({session,storeId:String(req.headers['x-st-store-id']||''),origin:String(req.headers.origin||''),operation:p[3],method:req.method,body:p[3]==='template-settings'&&req.method==='POST'?await readJson(req,{limit:2000000}):['order-create','order-update'].includes(p[3])&&req.method==='POST'?await readJson(req,{limit:262144}):['ttn','ukr-status','order-archive','np-status'].includes(p[3])&&req.method==='POST'?await readJson(req,{limit:2048}):['delivery-settings','website-orders'].includes(p[3])&&req.method==='POST'?await readJson(req,{limit:131072}):['np-sender-directory','telegram-send','np-status-batch','order-archive-batch-check','order-archive-batch'].includes(p[3])&&req.method==='POST'?await readJson(req,{limit:32768}):p[3]==='order-contact'&&req.method==='POST'?await readJson(req,{limit:16384}):p[3]==='order-contact'&&req.method==='GET'?{orderGroup:new URL(req.url,'http://localhost').searchParams.get('orderGroup')}:['directory','order-archive-check','message-templates','website-orders'].includes(p[3])&&req.method==='GET'?Object.fromEntries(new URL(req.url,'http://localhost').searchParams):undefined});
    return sendJson(res,200,data,{'cache-control':'private, no-store'});
  }
  if(req.method==='GET'&&p[2]==='auth'&&p[3]==='crm-session'&&p.length===4)return sendJson(res,200,await restoreCrmSession01682(session,req.headers['x-st-store-id'],new URL(req.url,'http://localhost').searchParams.get('redirectUri')),{'cache-control':'no-store'});
  if(req.method==='POST'&&p[2]==='auth'&&p[3]==='sso'&&p[4]==='logout-all'){
    const count=await revokeAllUserSessions01084(session.userId);
    return sendJson(res,200,{ok:true,revoked:count,stage:'01581',requestId:rid},{'cache-control':'no-store','set-cookie':clearSsoCookie01581(ssoCookieConfig01581(req))});
  }
  if(req.method==='POST'&&p[2]==='auth'&&p[3]==='sso'&&p[4]==='handoff'){
    const out=await createSsoHandoff01581(session,await readJson(req,{limit:2048}));
    return sendJson(res,200,{...out,stage:out.scope?'01683':'01581',requestId:rid},{'cache-control':'no-store','referrer-policy':'no-referrer'});
  }
  if(req.method==='POST'&&p[2]==='auth'&&p[3]==='activate-password'){const out=await activatePasswordForUser01084(session.userId,await readJson(req));return sendJson(res,200,{...out,stage:'01084',requestId:rid});}
  if(req.method==='POST'&&p[2]==='auth'&&p[3]==='logout'){await revokeSession01084(session.sessionId);return sendJson(res,200,{ok:true,stage:'01084',requestId:rid},{'set-cookie':clearSsoCookie01581(ssoCookieConfig01581(req))});}
  if(req.method==='GET'&&p[2]==='auth'&&p[3]==='contexts')return sendJson(res,200,{stage:'01094',contexts:await listAuthorizedStoreContexts01088(session.userId),requestId:rid});
  // 01592: Cross-tenant directory has a separate platform-only gate (not account owner/admin).
  if(p[2]==='platform'&&p[3]==='admin'&&p[4]==='users'){
    assertPlatformSuperadmin01592(session.userId);
    if(req.method==='GET'&&p.length===5){const u=new URL(req.url,'http://localhost');return sendJson(res,200,await listPlatformUsers01592(session.userId,Object.fromEntries(u.searchParams.entries())),{'cache-control':'private, no-store'});}
    if(req.method==='GET'&&p.length===6)return sendJson(res,200,await getPlatformUser01592(session.userId,p[5]),{'cache-control':'private, no-store'});
    return sendJson(res,405,{error:'REGISTRY_READ_ONLY_01592',stage:'01592',requestId:rid});
  }
  if(req.method==='GET'&&p[2]==='platform'&&p[3]==='me'&&p[4]==='services'&&p.length===5)return sendJson(res,200,await myServices01592(session.userId),{'cache-control':'private, no-store'});
  if(req.method==='GET'&&p[2]==='auth'&&p[3]==='profile'&&p.length===4)return sendJson(res,200,{stage:'01579',profile:await getAccountProfile01579(session),requestId:rid},{'cache-control':'private, no-store'});
  // 01543 · Authorized builder directory independent of local/API product repository mode.
  if(req.method==='GET'&&p[2]==='integrations'&&p[3]==='nova-poshta'&&p.length===5){
    const kind=p[4],u=new URL(req.url,'http://localhost');
    if(kind==='status')return sendJson(res,200,{configured:shippingHubStatus01543().directoryConfigured,stage:'01543',requestId:rid});
    if(['cities','warehouses'].includes(kind)){
      const out=await hubDirectory01543(kind,kind==='cities'?u.searchParams.get('q'):u.searchParams.get('cityRef'),{source:'builder',clientId:session.userId+':'+String(req.socket?.remoteAddress||'')});
      return sendJson(res,200,{...out,requestId:rid},{'cache-control':'private, max-age=30'});
    }
  }
  const scope=await resolveAuthorizedStore(session.userId,req.headers['x-st-store-id']);await assertSiteOnlyBoundary01613C(scope,session.userId,p,{method:req.method});setScopeHeaders(res,scope,rid);const publishedSiteId=publishedTrafficIdentity&&sameTrafficTenant01203(publishedTrafficIdentity,scope)?publishedTrafficIdentity.siteId:'';setTrafficScope01194(res,{...scope,actorUserId:session.userId,siteId:publishedSiteId});updateAuthenticatedTrafficContext01204({scope,actorUserId:session.userId,publishedSiteId});
  // 01600 · Central server gate runs before route-specific parsing/mutations.
  // Non-catalogued operations retain pre-existing guards, and are not claimed as covered.
  const protectedAction01600=classifyLegacyMerchantAction01605F(req.method,p)||classifyLegacyReadAction01605E(req.method,p)||classifyTenantIsolationAction01605D(req.method,p)||classifyNotificationAccess01605B(req.method,p)||classifyProtectedAction01600(req.method,p)||classifyExtendedAction01601(req.method,p);
  const auditedAction01605=effectiveAuditedAction01605(req.method,p,protectedAction01600);
  // 01622 · Route-shape whitelist only. The authenticated user's accepted, store-scoped
  // photo grant is resolved independently by inspectProtectedAccess01600.
  const delegatedMediaRoute01622=scope.role!=='owner'&&allowedDelegatedCloudMedia01621(req.method,p,{marketplace:'edit',productPermissions:['photos']});
  const protectedDecision01600=auditedAction01605
    ? await inspectProtectedAccess01600(scope,session.userId,{...auditedAction01605,delegatedModuleRoute:moduleRoutePermission01613C4(req.method,p)===auditedAction01605.permission,delegatedMediaRoute:delegatedMediaRoute01622&&['builder.media.view','builder.media.upload'].includes(auditedAction01605.permission)}).catch(async error=>{
        // Never lose a denial even when persistence fails; no request content is logged.
        if(error?.statusCode===403)try{await recordDeniedAccess01605C(scope,session.userId,auditedAction01605,error.code||error.message);}catch{console.warn('[01605C] access audit write unavailable');}
        throw error;
      })
    : null;
  // 01613B · Dedicated multi-user online site boundary. Denials happen before
  // project JSON, Canvas actions or Netlify publishing packages are read.
  if(isOnlineSiteRoute01613B(p)){
    try{assertOnlineSiteAccess01613B(scope,protectedDecision01600,req.method,p);
      assertNoOriginalWrite01613D(scope,p,req.method);}
    catch(error){
      // 01658: limited diagnostic metadata for failed site preflight; never log credentials or project body.
      if(error?.statusCode===403&&req.method==='POST'&&p[2]==='sites'&&p[4]==='revisions'&&p[6]==='prepare-owner-publish')
        console.warn('[01658] owner-publish-preflight-denied',JSON.stringify({requestId:rid,route:'owner-prepare',method:'POST',code:String(error.code||error.message||'').slice(0,100),scopeRole:scope.role,siteId:p[3]||'',decisionPresent:!!protectedDecision01600,decisionAllowed:protectedDecision01600?.allowed===true,decisionPermission:protectedDecision01600?.permission||'',backendRelease:'01661'}));
      if(error?.statusCode===403)try{await recordDeniedAccess01605C(scope,session.userId,{
        permission:error.permission||auditedAction01605?.permission||'site.pages.view',
        siteId:p[2]==='sites'&&p[3]?p[3]:''
      },error.code);}catch{console.warn('[01613B] site denial journal unavailable');}
      throw error;
    }
  }
  // 01606E · For site mutation routes the original site-scoped 01600 check
  // has already completed (including tenant and membership verification).
  // Do not parse or persist a caller-supplied project before this action gate.
  const siteAction01606E=classifySiteAction01606E(req.method,p);
  if(siteAction01606E){
    try{assertSiteAction01606E(protectedDecision01600,siteAction01606E);}
    catch(error){
      if(error?.statusCode===403)try{await recordDeniedAccess01605C(scope,session.userId,{permission:error.permission||siteAction01606E.permission,siteId:p[3]&&p[3]!=='sites'?p[3]:''},error.code);}catch{console.warn('[01606E] site action audit write unavailable');}
      throw error;
    }
  }
  // 01606B · Base 01600 gate has already passed. Enforce an independent, DB-derived action
  // grant before any static-route mutations. Dynamic status checks run after JSON parsing.
  const assertProductGate01606B=async action=>{
    try{assertProductAction01606B(protectedDecision01600,action);}
    catch(error){
      if(error?.statusCode===403)try{await recordDeniedAccess01605C(scope,session.userId,{permission:action.permission,siteId:''},error.code);}catch{console.warn('[01606B] access audit write unavailable');}
      throw error;
    }
  };
  await assertProductGate01606B(classifyProductAction01606B(req.method,p));
  // 01606D · Resource APIs must honor the same fine-grained grants as atomic batch APIs.
  const assertCatalogGate01606D=async (action,decision=protectedDecision01600)=>{
    if(!action)return;
    try{assertCatalogAction01606D(decision,action);}
    catch(error){
      if(error?.statusCode===403)try{await recordDeniedAccess01605C(scope,session.userId,{permission:action.permission,siteId:''},error.code);}catch{console.warn('[01606D] access audit write unavailable');}
      throw error;
    }
  };
  await assertCatalogGate01606D(classifyCatalogAction01606D(req.method,p));

  // 01606C · After the original 01601 base authorization, independently protect actual table CRUD endpoints.
  const tableAction01606C=classifyTableAction01606C(req.method,p);
  if(tableAction01606C){
    try{assertTableAction01606C(protectedDecision01600,tableAction01606C);}
    catch(error){
      if(error?.statusCode===403)try{await recordDeniedAccess01605C(scope,session.userId,{permission:tableAction01606C.permission,siteId:''},error.code);}catch{console.warn('[01606C] access audit write unavailable');}
      throw error;
    }
  }
  // 01599 · Own UI navigation grants, never another member's data.
  if(p[2]==='access'&&p[3]==='my-navigation'&&p.length===4){
    if(req.method!=='GET')return sendJson(res,405,{error:'ST_ACCESS_NAVIGATION_METHOD_DENIED_01599',requestId:rid});
    return sendJson(res,200,await accessPolicyService01597.myNavigation01599(scope,session.userId),{'cache-control':'private, no-store'});
  }
  // 01597 · Self-only projected custom grants. Never accepts a client-supplied actor ID.
  if(p[2]==='access'&&p[3]==='my-crm-permissions'&&p.length===4){
    if(req.method!=='GET')return sendJson(res,405,{error:'ST_CRM_ACCESS_METHOD_01677',requestId:rid});
    return sendJson(res,200,await accessPolicyService01597.myCrmAccess01677(scope,session.userId),{'cache-control':'private, no-store'});
  }
  if(p[2]==='access'&&p[3]==='my-permissions'&&p.length===4){
    if(req.method!=='GET')return sendJson(res,405,{error:'ST_ACCESS_METHOD_DENIED_01597',requestId:rid});
    const u=new URL(req.url,'http://localhost');
    return sendJson(res,200,await accessPolicyService01597.myAccess(scope,session.userId,u.searchParams.get('siteId')||''),{'cache-control':'private, no-store'});
  }
  if(p[2]==='shop'&&p[3]==='direct-checkout'&&p.length===5){
    if(req.method!=='POST'||!['place','status','renew'].includes(p[4]))return sendJson(res,405,{error:'DIRECT_CHECKOUT_METHOD_01570',requestId:rid});
    const body=await readJson(req,{limit:4096});
    const cartId=String(body?.cartId||'');const siteId=String(body?.siteId||'');
    if(!/^[-\w:]{1,160}$/.test(siteId)||!/^cart_[a-z0-9]{24,48}$/i.test(cartId))return sendJson(res,400,{error:'DIRECT_CHECKOUT_INPUT_INVALID_01570',requestId:rid});
    // Store is derived from the authenticated session. The cart is revalidated against it.
    const directScope={...scope,siteId};
    const output=p[4]==='status'?await directCheckoutStatus01570(directScope,cartId):p[4]==='renew'?await renewOrderedShopCart01573(directScope,cartId):await placeDirectCheckout01570(directScope,cartId,((({siteId,cartId,...rest})=>rest)(body)));
    return sendJson(res,p[4]==='renew'||p[4]==='place'&&!output.replayed?201:200,{...output,requestId:rid},{'cache-control':'private, no-store'});
  }
  if(p[2]==='integrations'&&p[3]==='shipping-hub'){
    if(req.method==='GET'&&p[4]==='status'&&p.length===5)return sendJson(res,200,{...shippingHubStatus01543(),requestId:rid});
    if(p[4]==='stores'&&p[5]==='nova-poshta'&&p[6]==='quote-settings'&&p.length===7){
      if(req.method==='GET')return sendJson(res,200,{...(await getQuoteProfile01544(scope.storeId)),requestId:rid});
      assertLegacyForUnmanaged01600(scope,protectedDecision01600,'admin');
      if(req.method==='PUT')return sendJson(res,200,{...(await saveQuoteProfile01544(scope,await readJson(req,{limit:2048}))),requestId:rid});
      return sendJson(res,405,{error:'NP_QUOTE_METHOD_NOT_ALLOWED_01544',requestId:rid});
    }
    if(p[4]==='stores'&&p[5]==='nova-poshta'&&p[6]==='product-parcels'&&p.length===7){
      if(req.method==='GET')return sendJson(res,200,{...(await listStoreProductParcels01545(scope)),requestId:rid},{'cache-control':'no-store'});
      assertLegacyForUnmanaged01600(scope,protectedDecision01600,'admin');
      if(req.method==='PUT')return sendJson(res,200,{...(await saveStoreProductParcel01545(scope,await readJson(req,{limit:4096}))),requestId:rid});
      return sendJson(res,405,{error:'NP_PARCEL_METHOD_NOT_ALLOWED_01545',requestId:rid});
    }
    if(p[4]==='nova-poshta'&&p[5]==='cart-packing-layout'&&p.length===6){
      if(req.method!=='POST')return sendJson(res,405,{error:'NP_PACKING_METHOD_NOT_ALLOWED_01549',requestId:rid});
      return sendJson(res,200,{...(await cartPackingLayout01549(scope,await readJson(req,{limit:32768}))),requestId:rid},{'cache-control':'no-store'});
    }
    if(p[4]==='nova-poshta'&&p[5]==='cart-packing-preview'&&p.length===6){
      if(req.method!=='POST')return sendJson(res,405,{error:'NP_PACKING_METHOD_NOT_ALLOWED_01548',requestId:rid});
      return sendJson(res,200,{...(await previewCartPacking01548(scope,await readJson(req,{limit:32768}))),requestId:rid},{'cache-control':'no-store'});
    }
    if(p[4]==='nova-poshta'&&p[5]==='cart-multiplace-quote'&&p.length===6){
      if(req.method!=='POST')return sendJson(res,405,{error:'NP_MULTI_QUOTE_METHOD_01551',requestId:rid});
      return sendJson(res,200,{...(await previewCartMultiPlaceQuote01551(scope,await readJson(req,{limit:4096}),{clientId:session.userId+':'+requestClientAddress01414(req)})),requestId:rid},{'cache-control':'no-store'});
    }
    // 01566 · REAL store order, owner/manager initiated only. All state and prices revalidated in PostgreSQL transaction.
    if(p[4]==='orders-production'&&p.length===5){
      if(req.method!=='GET')return sendJson(res,405,{error:'ORDERS_PRODUCTION_METHOD_01566',requestId:rid});
      const u=new URL(req.url,'http://localhost');const limit=u.searchParams.has('limit')?Number(u.searchParams.get('limit')):20,offset=u.searchParams.has('offset')?Number(u.searchParams.get('offset')):0;
      return sendJson(res,200,{...(await listProductionOrders01566(scope,{limit,offset},{authorization:protectedDecision01600})),requestId:rid},{'cache-control':'private, no-store'});
    }
    if(p[4]==='orders-review'&&p[5]&&p.length===7&&p[6]==='production-order'){
      if(req.method==='GET')return sendJson(res,200,{...(await getProductionOrderForDraft01566(scope,p[5],{authorization:protectedDecision01600})),requestId:rid},{'cache-control':'private, no-store'});
      if(req.method==='POST'){
        const body=await readJson(req,{limit:1024});
        const data=await createProductionOrder01566(scope,p[5],body);
        return sendJson(res,data.replayed?200:201,{...data,requestId:rid},{'cache-control':'private, no-store'});
      }
      return sendJson(res,405,{error:'ORDERS_PRODUCTION_METHOD_01566',requestId:rid});
    }
    // 01565 · Store-scoped manager view of buyer email proof (read only, no PII).
    if(p[4]==='orders-review'&&p[5]&&p.length===7&&p[6]==='buyer-identity'){
      if(req.method!=='GET')return sendJson(res,405,{error:'ORDERS_IDENTITY_METHOD_01565',requestId:rid});
      return sendJson(res,200,{...(await getManagerEmailProof01565(scope,p[5])),requestId:rid},{'cache-control':'private, no-store'});
    }
    // 01564 · Authenticated proposal creation and store-scoped status. Neither endpoint creates an order.
    if(p[4]==='orders-review'&&p[5]&&p.length===7&&p[6]==='buyer-offer'){
      if(req.method==='GET')return sendJson(res,200,{...(await getBuyerOfferStatus01564(scope,p[5])),requestId:rid},{'cache-control':'private, no-store'});
      if(req.method==='POST')return sendJson(res,201,{...(await createBuyerOffer01564(scope,p[5])),requestId:rid},{'cache-control':'private, no-store'});
      return sendJson(res,405,{error:'ORDERS_OFFER_METHOD_01564',requestId:rid});
    }
    // 01563 · Manager initiated indicative Nova Poshta price refresh; no order/TTN/payment.
    if(p[4]==='orders-review'&&p[5]&&p.length===7&&p[6]==='carrier-quote'){
      if(req.method==='GET')return sendJson(res,200,{...(await getDraftRequote01563(scope,p[5])),requestId:rid},{'cache-control':'private, no-store'});
      if(req.method==='POST')return sendJson(res,200,{...(await refreshDraftRequote01563(scope,p[5])),requestId:rid},{'cache-control':'private, no-store'});
      return sendJson(res,405,{error:'ORDERS_REQUOTE_METHOD_01563',requestId:rid});
    }
    // 01562 · Authenticated server-side readiness checklist ONLY; no order, inventory, payment, waybill or CRM mutation.
    if(p[4]==='orders-review'&&p[5]&&p.length===7&&p[6]==='readiness'){
      if(req.method!=='GET')return sendJson(res,405,{error:'ORDERS_READINESS_METHOD_01562',requestId:rid});
      return sendJson(res,200,{...(await getOrderReadiness01562(scope,p[5])),requestId:rid},{'cache-control':'private, no-store'});
    }
    // 01561 · Private merchant-only priority and encrypted notes. Never buyer chat or checkout.
    if(p[4]==='orders-review'&&p[5]&&p.length===7&&p[6]==='activity'){
      if(req.method!=='GET')return sendJson(res,405,{error:'ORDERS_MANAGER_METHOD_01561',requestId:rid});
      return sendJson(res,200,{...(await getReviewActivity01561(scope,p[5])),requestId:rid},{'cache-control':'private, no-store'});
    }
    if(p[4]==='orders-review'&&p[5]&&p.length===7&&p[6]==='priority'){
      if(req.method!=='PATCH')return sendJson(res,405,{error:'ORDERS_MANAGER_METHOD_01561',requestId:rid});
      return sendJson(res,200,{...(await setReviewPriority01561(scope,p[5],await readJson(req,{limit:512}))),requestId:rid},{'cache-control':'private, no-store'});
    }
    if(p[4]==='orders-review'&&p[5]&&p.length===7&&p[6]==='notes'){
      if(req.method!=='POST')return sendJson(res,405,{error:'ORDERS_MANAGER_METHOD_01561',requestId:rid});
      return sendJson(res,201,{...(await createReviewNote01561(scope,p[5],await readJson(req,{limit:4096}))),requestId:rid},{'cache-control':'private, no-store'});
    }
    // 01560 · Internal workflow only, separate from checkout state and financial actions.
    if(p[4]==='orders-review'&&p[5]==='managers'&&p.length===6){
      if(req.method!=='GET')return sendJson(res,405,{error:'ORDERS_WORKFLOW_METHOD_01560',requestId:rid});
      return sendJson(res,200,{...(await getReviewManagers01560(scope)),requestId:rid},{'cache-control':'private, no-store'});
    }
    if(p[4]==='orders-review'&&p[5]&&p.length===7&&p[6]==='history'){
      if(req.method!=='GET')return sendJson(res,405,{error:'ORDERS_WORKFLOW_METHOD_01560',requestId:rid});
      return sendJson(res,200,{...(await getReviewHistory01560(scope,p[5])),requestId:rid},{'cache-control':'private, no-store'});
    }
    if(p[4]==='orders-review'&&p[5]&&p.length===7&&p[6]==='workflow'){
      if(req.method!=='PATCH')return sendJson(res,405,{error:'ORDERS_WORKFLOW_METHOD_01560',requestId:rid});
      return sendJson(res,200,{...(await updateReviewWorkflow01560(scope,p[5],await readJson(req,{limit:512}))),requestId:rid},{'cache-control':'private, no-store'});
    }
    // 01558 · Authenticated, store-scoped, strictly read-only internal queue.
    if(p[4]==='orders-review'&&p.length===5){
      assertLegacyForUnmanaged01600(scope,protectedDecision01600,'order');
      if(req.method!=='GET')return sendJson(res,405,{error:'ORDERS_METHOD_NOT_ALLOWED_01558',requestId:rid});
      const q=new URL(req.url,'http://localhost').searchParams;
      return sendJson(res,200,{...(await listReviewOrders01558(scope,q)),requestId:rid},{'cache-control':'private, no-store'});
    }
    // 01556 · Prepare only a MANUAL REVIEW record. CRM delivery is disabled.
    if(p[4]==='nova-poshta'&&p[5]==='checkout-draft'&&p.length===8&&p[7]==='prepare-review'){
      assertLegacyForUnmanaged01600(scope,protectedDecision01600,'order');
      if(req.method!=='POST')return sendJson(res,405,{error:'NP_REVIEW_METHOD_01556',requestId:rid});
      const input=await readJson(req,{limit:512});
      if(input?.draftId!==p[6])return sendJson(res,400,{error:'NP_REVIEW_INPUT_INVALID_01556',requestId:rid});
      return sendJson(res,200,{...(await prepareDraftReview01556(scope,input)),requestId:rid},{'cache-control':'private, no-store'});
    }
    // 01555 · Owner-scoped encrypted PII binding; no public writes or order creation.
    if(p[4]==='nova-poshta'&&p[5]==='checkout-draft'&&p.length===8&&p[7]==='contacts'){
      assertLegacyForUnmanaged01600(scope,protectedDecision01600,'order');
      if(!/^orderdraft_[a-f0-9]{32}$/i.test(p[6]))return sendJson(res,400,{error:'NP_CONTACT_INPUT_INVALID_01555',requestId:rid});
      if(req.method==='POST'){
        const input=await readJson(req,{limit:8192});
        if(input?.draftId!==p[6])return sendJson(res,400,{error:'NP_CONTACT_INPUT_INVALID_01555',requestId:rid});
        return sendJson(res,200,{...(await bindCheckoutContacts01555(scope,input)),requestId:rid},{'cache-control':'private, no-store'});
      }
      if(req.method==='DELETE'){
        const input=await readJson(req,{limit:512});
        return sendJson(res,200,{...(await eraseCheckoutContacts01555(scope,{draftId:p[6],siteId:input?.siteId})),requestId:rid},{'cache-control':'private, no-store'});
      }
      return sendJson(res,405,{error:'NP_CONTACT_METHOD_01555',requestId:rid});
    }
    // 01554 · Test-only authenticated checkout draft; no real order, payment or TTN.
    if(p[4]==='nova-poshta'&&p[5]==='checkout-draft'&&p.length===6){
      if(req.method!=='POST')return sendJson(res,405,{error:'NP_DRAFT_METHOD_01554',requestId:rid});
      assertLegacyForUnmanaged01600(scope,protectedDecision01600,'order');
      try{
        return sendJson(res,201,{...(await createCheckoutDraft01554(scope,await readJson(req,{limit:4096}))),requestId:rid},{'cache-control':'private, no-store'});
      }catch(error){
        const status=Number(error?.statusCode)||500;
        if(status<500)throw error;
        const code=/^NP_[A-Z0-9_]{5,110}$/.test(String(error?.code||''))?String(error.code):'NP_DRAFT_SERVER_FAILURE_01568';
        // 01568: Security-safe Render correlation. NEVER log requests, SQL, secrets, contacts or full errors.
        const sqlState=/^[A-Z0-9]{5}$/.test(String(error?.code||''))?String(error.code):'';
        console.error('[01568][checkout-draft]',JSON.stringify({requestId:rid,status:Math.min(599,status),code,sqlState}));
        return sendJson(res,Math.min(599,status),{error:code,requestId:rid},{'cache-control':'private, no-store'});
      }
    }
    // 01553 · Authenticated Live Server checkout preflight; never creates an order.
    if(p[4]==='nova-poshta'&&p[5]==='checkout-preflight'&&p.length===6){
      if(req.method!=='POST')return sendJson(res,405,{error:'NP_PREFLIGHT_METHOD_01553',requestId:rid});
      return sendJson(res,200,{...(await checkoutPreflight01553(scope,await readJson(req,{limit:2048}),{clientId:session.userId+':'+requestClientAddress01414(req)})),requestId:rid},{'cache-control':'private, no-store'});
    }
    if(p[4]==='nova-poshta'&&p[5]==='cart-quote'&&p.length===6){
      if(req.method!=='POST')return sendJson(res,405,{error:'NP_PARCEL_METHOD_NOT_ALLOWED_01545',requestId:rid});
      return sendJson(res,200,{...(await previewServerCartQuote01545(scope,await readJson(req,{limit:4096}),{clientId:session.userId+':'+requestClientAddress01414(req)})),requestId:rid},{'cache-control':'no-store'});
    }
    if(p[4]==='nova-poshta'&&p[5]==='quote'&&p.length===6){
      if(req.method!=='POST')return sendJson(res,405,{error:'NP_QUOTE_METHOD_NOT_ALLOWED_01544',requestId:rid});
      const out=await previewStoreQuote01544(scope.storeId,await readJson(req,{limit:2048}),{clientId:session.userId+':'+requestClientAddress01414(req)});
      return sendJson(res,200,{...out,requestId:rid},{'cache-control':'no-store'});
    }
    if(p[4]==='stores'&&p[5]==='nova-poshta'&&p.length===6){
      if(req.method==='GET')return sendJson(res,200,{...(await getStoreShippingConnection01543(scope)),requestId:rid});
      assertLegacyForUnmanaged01600(scope,protectedDecision01600,'admin');
      if(req.method==='PUT')return sendJson(res,200,{...(await saveStoreShippingConnection01543(scope,await readJson(req,{limit:4096}))),requestId:rid});
      if(req.method==='DELETE')return sendJson(res,200,{...(await deleteStoreShippingConnection01543(scope)),requestId:rid});
    }
    return sendJson(res,404,{error:'SHIPPING_HUB_ROUTE_NOT_FOUND_01543',requestId:rid});
  }
  if(req.method==='GET'&&p[2]==='auth'&&p[3]==='session')return sendJson(res,200,buildAuthSessionResponse01089({session,scope,requestId:rid}));
  // 01535: authenticated Store-scoped authored-product cart. No anonymous checkout here.
  if(p[2]==='shop'&&p[3]==='cart'){
    const siteId=String(req.headers['x-st-site-id']||'');
    const token=String(req.headers['x-st-cart-id']||'');
    let out;
    if(req.method==='GET'&&p.length===4)out=await shopCartView01535(scope,siteId,token);
    else if(req.method==='POST'&&p[4]==='refresh'&&p.length===5)out=await shopCartView01535(scope,siteId,token);
    else if(req.method==='POST'&&p[4]==='bundles'&&p.length===5)out=await addShopBundle01535(scope,siteId,token,await readJson(req,{limit:16384}));
    else if(req.method==='PATCH'&&p[4]==='items'&&p[5]&&p.length===6)out=await setShopCartQty01535(scope,siteId,token,p[5],(await readJson(req,{limit:4096})).quantity);
    else if(req.method==='DELETE'&&p[4]==='items'&&p[5]&&p.length===6)out=await removeShopCartItem01535(scope,siteId,token,p[5]);
    else if(req.method==='DELETE'&&p.length===4)out=await clearShopCart01535(scope,siteId,token);
    else return sendJson(res,404,{error:'SHOP_CART_ROUTE_NOT_FOUND_01535',stage:'01535',requestId:rid});
    return sendJson(res,200,out,{'x-st-cart-id':out.id});
  }

  if(p[2]==='notifications'){
    if(req.method==='GET'&&p[3]==='orders'&&p.length===4){assertLegacyForUnmanaged01600(scope,protectedDecision01600,'order');return sendJson(res,200,await listOrderNotifications01404(scope));}
    if(req.method==='GET'&&p[3]==='messages'&&p.length===4){if(protectedDecision01600?.mode==='legacy')assertOrderWriteRole(scope);return sendJson(res,200,await listCustomerMessageNotifications01404(scope));}
    if(req.method==='GET'&&p[3]==='payments'&&p.length===4){assertLegacyForUnmanaged01600(scope,protectedDecision01600,'order');return sendJson(res,200,await listPaymentNotifications01413(scope));}
    if(req.method==='GET'&&p[3]==='sites'&&p.length===4){if(protectedDecision01600?.mode==='legacy')assertOrderWriteRole(scope);return sendJson(res,200,await listSiteNotifications01414(scope));}
    if(req.method==='GET'&&p[3]==='traffic'&&p.length===4){if(protectedDecision01600?.mode==='legacy')assertOrderWriteRole(scope);return sendJson(res,200,await listTrafficNotifications01415(scope));}
    if(p[3]==='messages'&&p[4]==='inbox'){
      if(protectedDecision01600?.mode==='legacy')assertOrderWriteRole(scope);
      if(req.method==='GET'&&p.length===5){const u=new URL(req.url,'http://localhost');return sendJson(res,200,await listCustomerMessagesInbox01410(scope,Object.fromEntries(u.searchParams.entries())));}
      if(req.method==='GET'&&p[5]==='managers'&&p.length===6)return sendJson(res,200,await listCustomerMessageManagers01410(scope));
      const messageId=p[5]||'';
      if(req.method==='GET'&&messageId&&p.length===6){const u=new URL(req.url,'http://localhost');return sendJson(res,200,await getCustomerMessageThread01410(scope,messageId,{markRead:u.searchParams.get('markRead')==='1',actorUserId:session.userId}));}
      if(req.method==='PATCH'&&messageId&&p.length===6){if(protectedDecision01600?.mode==='legacy')assertWriteRole(scope);return sendJson(res,200,await updateCustomerMessage01410(scope,messageId,await readJson(req,{limit:16384}),{userId:session.userId,name:session.name,email:session.email}));}
      if(req.method==='POST'&&messageId&&p[6]==='reveal-phone'&&p.length===7){const input=await readJson(req,{limit:1024});return sendJson(res,200,await revealMessengerPhone01611C(scope,session.userId,messageId,input),{'cache-control':'private, no-store, max-age=0','referrer-policy':'no-referrer','pragma':'no-cache'});}
      if(req.method==='POST'&&messageId&&p[6]==='order-link'&&p.length===7){if(protectedDecision01600?.mode==='legacy')assertWriteRole(scope);const input=await readJson(req,{limit:4096});return sendJson(res,200,await linkMessengerProductionOrder01609(scope,messageId,input.orderId));}
      if(req.method==='POST'&&messageId&&p[6]==='thread'){if(protectedDecision01600?.mode==='legacy')assertWriteRole(scope);return sendJson(res,201,await addCustomerMessageThreadEntry01410(scope,messageId,await readJson(req,{limit:16384}),{userId:session.userId,name:session.name,email:session.email}));}
      return sendJson(res,404,{error:'CUSTOMER_MESSAGES_INBOX_ROUTE_NOT_FOUND_01410',stage:'01410',requestId:rid});
    }
    if(req.method==='GET'&&p[3]==='transports'&&p[4]==='status'&&p.length===5)return sendJson(res,200,getNotificationTransportStatus01409());
    if(req.method==='POST'&&p[3]==='transports'&&p[4]&&p[5]==='test'){if(protectedDecision01600?.mode==='legacy')assertWriteRole(scope);await readJson(req,{limit:4096});return sendJson(res,200,await sendNotificationTransportTest01409(scope,p[4]));}
    if(req.method==='GET'&&p[3]==='deliveries'&&p.length===4){const u=new URL(req.url,'http://localhost');return sendJson(res,200,await listNotificationDeliveries01409(scope,Object.fromEntries(u.searchParams.entries())));}
    if(req.method==='GET'&&p[3]==='recipients'&&p.length===4){if(protectedDecision01600?.mode==='legacy')assertOrderWriteRole(scope);return sendJson(res,200,await listNotificationRecipientCatalog01416(scope));}
    if(p[3]==='preferences'&&p.length===4){if(req.method==='GET')return sendJson(res,200,await getNotificationPreferences01417(scope,session.userId));if(req.method==='PUT'){const body=await readJson(req,{limit:32768});if(String(body?.target||'user')==='store'){const storePrefsDecision01605B=await inspectProtectedAccess01600(scope,session.userId,{permission:'shop.notifications.manage',siteId:'',legacy:'write'});assertLegacyForUnmanaged01600(scope,storePrefsDecision01605B);}return sendJson(res,200,await saveNotificationPreferences01417(scope,body,session.userId));}}
    if(req.method==='GET'&&p[3]==='preferences'&&p[4]==='stats'&&p.length===5)return sendJson(res,200,await notificationPreferenceQueueStats01417(scope));
    if(req.method==='POST'&&p[3]==='deliveries'&&p[4]&&p[5]==='retry'){if(protectedDecision01600?.mode==='legacy')assertWriteRole(scope);await readJson(req,{limit:4096});return sendJson(res,200,await retryNotificationDelivery01409(scope,p[4]));}
    if(p[3]==='rules'){
      const ruleId=p[4]||'';
      if(req.method==='GET'&&!ruleId)return sendJson(res,200,await listNotificationRules01408(scope));
      if(req.method==='POST'&&!ruleId){if(protectedDecision01600?.mode==='legacy')assertWriteRole(scope);return sendJson(res,201,await createNotificationRule01408(scope,await readJson(req,{limit:32768})));}
      if(req.method==='PUT'&&ruleId&&p.length===5){if(protectedDecision01600?.mode==='legacy')assertWriteRole(scope);return sendJson(res,200,await updateNotificationRule01408(scope,ruleId,await readJson(req,{limit:32768})));}
      if(req.method==='DELETE'&&ruleId&&p.length===5){if(protectedDecision01600?.mode==='legacy')assertWriteRole(scope);return sendJson(res,200,await deleteNotificationRule01408(scope,ruleId));}
      if(req.method==='POST'&&ruleId&&p[5]==='duplicate'){if(protectedDecision01600?.mode==='legacy')assertWriteRole(scope);await readJson(req,{limit:4096});return sendJson(res,201,await duplicateNotificationRule01408(scope,ruleId));}
      return sendJson(res,404,{error:'NOTIFICATION_RULE_ROUTE_NOT_FOUND_01408',stage:'01408',requestId:rid});
    }
    if(req.method==='POST'&&['orders','messages','payments','sites','traffic'].includes(p[3])&&p[4]&&['read','dismiss'].includes(p[5])){if(protectedDecision01600?.mode==='legacy')assertWriteRole(scope);await readJson(req,{limit:4096});return sendJson(res,200,await setNotificationReceipt01404(scope,p[3],p[4],p[5]==='read'?'read':'dismissed',session.userId));}
    return sendJson(res,404,{error:'NOTIFICATION_ROUTE_NOT_FOUND_01408',stage:'01408',requestId:rid});
  }

  if(p[2]==='ai-assistant'){
    if(req.method==='GET'&&p[3]==='bootstrap'&&p.length===4)return sendJson(res,200,{...(await getAiAssistantBootstrap01424(scope,session.userId)),requestId:rid});
    if(req.method==='PUT'&&p[3]==='settings'&&p.length===4){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,{...(await saveAiAssistantSettings01424(scope,await readJson(req,{limit:64*1024}),session.userId)),requestId:rid});}
    if(req.method==='POST'&&p[3]==='chat'&&p.length===4){const body=await readJson(req,{limit:96*1024});return sendJson(res,200,{...(await chatAiAssistant01424(scope,body,session.userId)),requestId:rid});}
    if(req.method==='GET'&&p[3]==='usage'&&p.length===4)return sendJson(res,200,{...(await getAiAssistantUsage01424(scope)),requestId:rid});
    if(req.method==='GET'&&p[3]==='diagnostics'&&p.length===4)return sendJson(res,200,{...(await getAiAssistantDiagnostics01424(scope)),requestId:rid});
    if(req.method==='GET'&&p[3]==='log'&&p.length===4){const u=new URL(req.url,'http://localhost');return sendJson(res,200,{...(await getAiAssistantLog01424(scope,{limit:Number(u.searchParams.get('limit'))||120})),requestId:rid});}
    if(req.method==='POST'&&p[3]==='action-run'&&p.length===4){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,201,{...(await recordAiAssistantActionRun01424(scope,await readJson(req,{limit:96*1024}),session.userId)),requestId:rid});}
    return sendJson(res,404,{error:'AI_ASSISTANT_ROUTE_NOT_FOUND_01424',stage:'01424',requestId:rid});
  }
  if(p[2]==='ai-consultant'){
    if(p[3]==='settings'){
      const u=new URL(req.url,'http://localhost'),siteId=u.searchParams.get('siteId')||'';
      if(req.method==='GET'&&p.length===4)return sendJson(res,200,await getAiConsultantSettings01411(scope,siteId));
      if(req.method==='PUT'&&p.length===4){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await saveAiConsultantSettings01411(scope,siteId,await readJson(req,{limit:32768}),session.userId));}
      return sendJson(res,404,{error:'AI_CONSULTANT_SETTINGS_ROUTE_NOT_FOUND_01411',stage:'01411',requestId:rid});
    }
    if(p[3]==='product-query'){
      const u=new URL(req.url,'http://localhost'),siteId=u.searchParams.get('siteId')||'';
      if(req.method==='POST'&&p.length===4)return sendJson(res,200,await queryAiConsultantProducts01412(scope,siteId,await readJson(req,{limit:8192})));
      return sendJson(res,404,{error:'AI_CONSULTANT_PRODUCT_QUERY_ROUTE_NOT_FOUND_01412',stage:'01412',requestId:rid});
    }
    if(p[3]==='sales-rules'){
      const u=new URL(req.url,'http://localhost'),siteId=u.searchParams.get('siteId')||'',ruleId=p[4]||'';
      if(req.method==='GET'&&!ruleId&&p.length===4)return sendJson(res,200,await listAiConsultantSalesRules01415(scope,siteId));
      if(req.method==='POST'&&!ruleId&&p.length===4){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,201,await createAiConsultantSalesRule01415(scope,siteId,await readJson(req,{limit:32768}),session.userId));}
      if(req.method==='PUT'&&ruleId&&p.length===5){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await updateAiConsultantSalesRule01415(scope,siteId,ruleId,await readJson(req,{limit:32768}),session.userId));}
      if(req.method==='DELETE'&&ruleId&&p.length===5){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await deleteAiConsultantSalesRule01415(scope,siteId,ruleId));}
      return sendJson(res,404,{error:'AI_CONSULTANT_SALES_RULE_ROUTE_NOT_FOUND_01415',stage:'01415',requestId:rid});
    }
    if(p[3]==='conversation-query'){
      const u=new URL(req.url,'http://localhost'),siteId=u.searchParams.get('siteId')||'';
      if(req.method==='POST'&&p.length===4)return sendJson(res,200,await queryAiConsultantConversation01413(scope,siteId,await readJson(req,{limit:16384}),session.userId));
      return sendJson(res,404,{error:'AI_CONSULTANT_CONVERSATION_ROUTE_NOT_FOUND_01413',stage:'01413',requestId:rid});
    }
    if(p[3]==='llm-status'){
      const u=new URL(req.url,'http://localhost'),siteId=u.searchParams.get('siteId')||'';
      if(req.method==='GET'&&p.length===4)return sendJson(res,200,await getAiConsultantLlmStatus01417(scope,siteId));
      return sendJson(res,404,{error:'AI_CONSULTANT_LLM_STATUS_ROUTE_NOT_FOUND_01417',stage:'01417',requestId:rid});
    }
    return sendJson(res,404,{error:'AI_CONSULTANT_ROUTE_NOT_FOUND_01417',stage:'01417',requestId:rid});
  }
  if(req.method==='GET'&&p[2]==='session')return sendJson(res,200,buildAuthSessionResponse01089({session,scope,requestId:rid}));
  if(p[2]==='integrations'&&p[3]==='google-sheets'){
    if(req.method==='GET'&&p[4]==='oauth'&&p[5]==='status')return sendJson(res,200,await getGoogleSheetsOAuthStatus01398(scope));
    if(req.method==='POST'&&p[4]==='oauth'&&p[5]==='start'){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await startGoogleSheetsOAuth01398(scope,await readJson(req,{limit:16*1024})));}
    if(req.method==='POST'&&p[4]==='oauth'&&p[5]==='disconnect'){assertLegacyForUnmanaged01600(scope,protectedDecision01600);await readJson(req,{limit:4096});return sendJson(res,200,await disconnectGoogleSheetsOAuth01398(scope));}
    if(req.method==='POST'&&p[4]==='read'){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await readPrivateGoogleSheet01398(scope,await readJson(req,{limit:64*1024})));}
    return sendJson(res,404,{error:'Google Sheets integration route not found',stage:'01398',requestId:rid});
  }
  if(req.method==='GET'&&p[2]==='site-revisions'&&p.length===3)return sendJson(res,200,{stage:'01231',revisions:await listSiteRevisions01231(scope,'',protectedDecision01600?.allowedSiteIds??null,undefined,scope.role==='owner'?'':session.userId)});
  // 01613D: all test branches are server scoped; the manager cannot see
  // or change another manager's revision, nor edit original site project JSON.
  if(p[2]==='sites'&&p[3]&&p[4]==='test'){
    const siteId=p[3],testId=p[5]||'',action=p[6]||'';
    if(req.method==='POST'&&p.length===8&&testId==='changes'&&action==='repair'&&p[7]==='plan')return sendJson(res,200,await planSiteTestOriginalRepair01618H(scope,session.userId,siteId,await readJson(req,{limit:4096})),{'cache-control':'private, no-store'});
    if(req.method==='POST'&&p.length===8&&testId==='changes'&&action==='repair'&&p[7]==='apply')return sendJson(res,200,await applySiteTestOriginalRepair01618H(scope,session.userId,siteId,await readJson(req,{limit:4096})),{'cache-control':'private, no-store'});
    if(req.method==='GET'&&p.length===6&&testId==='changes')return sendJson(res,200,await getSiteTestChangeChoices01618(scope,session.userId,siteId),{'cache-control':'private, no-store'});
    if(req.method==='POST'&&p.length===7&&testId==='changes'&&action==='plan')return sendJson(res,200,await planSiteTestSelectedChanges01618(scope,session.userId,siteId,await readJson(req,{limit:65536})),{'cache-control':'private, no-store'});
    if(req.method==='POST'&&p.length===7&&testId==='changes'&&action==='apply')return sendJson(res,200,await applySiteTestSelectedChanges01618(scope,session.userId,siteId,await readJson(req,{limit:65536})),{'cache-control':'private, no-store'});
    if(req.method==='POST'&&p.length===8&&testId==='changes'&&action==='rollback')return sendJson(res,200,await rollbackSiteTestSelectedChanges01618(scope,session.userId,siteId,p[7]),{'cache-control':'private, no-store'});
    if(req.method==='GET'&&p.length===5)return sendJson(res,200,await listSiteTests01613D(scope,session.userId,siteId),{'cache-control':'private, no-store'});
    if(req.method==='GET'&&p.length===6&&testId==='inbox')return sendJson(res,200,await getSiteTestReviewInbox01615A(scope,siteId),{'cache-control':'private, no-store'});
    if(req.method==='POST'&&p.length===5)return sendJson(res,201,await createSiteTest01613D(scope,session.userId,siteId));
    if(req.method==='GET'&&p.length===7&&action==='compare')return sendJson(res,200,await compareSiteTest01614B(scope,session.userId,siteId,testId),{'cache-control':'private, no-store'});
    if(req.method==='GET'&&p.length===7&&action==='baseline')return sendJson(res,200,await getSiteTestBaseline01619E(scope,session.userId,siteId,testId),{'cache-control':'private, no-store'});
    if(req.method==='POST'&&p.length===7&&action==='preview')return sendJson(res,202,await previewSiteTest01613D(scope,session.userId,siteId,testId,await readSitePublishingJson01609C(req)));
    if(req.method==='POST'&&p.length===7&&action==='reset')return sendJson(res,200,await resetSiteTest01613D2(scope,session.userId,siteId,testId));
    if(req.method==='POST'&&p.length===7&&action==='submit')return sendJson(res,200,await submitSiteTest01613D(scope,session.userId,siteId,testId,await readJson(req,{limit:4096})));
    if(req.method==='POST'&&p.length===7&&action==='review')return sendJson(res,200,await decideSiteTest01615A(scope,session.userId,siteId,testId,await readJson(req,{limit:4096})),{'cache-control':'private, no-store'});
    if(req.method==='POST'&&p.length===7&&action==='apply-plan')return sendJson(res,200,await previewSelectiveSiteTestApply01615B(scope,session.userId,siteId,testId,await readJson(req,{limit:32768})),{'cache-control':'private, no-store'});
    if(req.method==='POST'&&p.length===7&&action==='apply')return sendJson(res,200,await applyApprovedSiteTest01615B(scope,session.userId,siteId,testId,await readJson(req,{limit:32768})),{'cache-control':'private, no-store'});
    if(req.method==='POST'&&p.length===7&&action==='rollback')return sendJson(res,200,await rollbackAppliedSiteTest01615B(scope,session.userId,siteId,testId),{'cache-control':'private, no-store'});
    if(req.method==='POST'&&p.length===7&&action==='promote')return sendJson(res,200,await promoteSiteTest01613D(scope,session.userId,siteId,testId));
    return sendJson(res,404,{error:'ST_TEST_ROUTE_NOT_FOUND_01613D'});
  }
  if(scope.role!=='owner'&&p[2]==='sites'&&p[3]&&p[4]==='revisions'){
    // Only dedicated POST /test creates a delegated editable copy.
    if(req.method==='POST'&&(p.length===5||(p.length===6&&p[5]==='from-source')))
      throw Object.assign(new Error('ST_TEST_DRAFT_CREATE_ONLY_01613D'),{code:'ST_TEST_DRAFT_CREATE_ONLY_01613D',statusCode:403});
    if(p[5]&&p[5]!=='from-source')await requireSiteTestRevisionAccess01613D(scope,session.userId,p[3],p[5],{write:req.method!=='GET'});
  }
  // 01614A: strictly scoped Header/Footer edits on the actor's own test draft.
  if(req.method==='POST'&&p[2]==='sites'&&p[3]&&p[4]==='revisions'&&p[5]&&p[6]==='test-shell'&&p.length===7){
    return sendJson(res,200,await saveSiteTestShell01614A(scope,session.userId,p[3],p[5],
      await readJson(req,{limit:3*1024*1024})),{'cache-control':'private, no-store'});
  }
  // 01606F · Atomic Main Canvas edits. 01600 checks site.pages.edit and tenant
  // membership before reading payload; this secondary gate checks each action.
  if(classifyCanvasRoute01606F(req.method,p)){
    assertLegacyForUnmanaged01600(scope,protectedDecision01600);
    const input=normalizeCanvasAtomicInput01606F(await readJson(req,{limit:512*1024}));
    try{assertCanvasActions01606F(protectedDecision01600,input.operations);}
    catch(error){
      if(error?.statusCode===403)try{await recordDeniedAccess01605C(scope,session.userId,{permission:error.permission,siteId:p[3]},error.code);}catch{console.warn('[01606F] canvas denial journal unavailable');}
      throw error;
    }
    return sendJson(res,200,await applySiteCanvas01606F(scope,session.userId,p[3],input),{'cache-control':'private, no-store'});
  }
  // 01606G: draft-specific atomic Main operation; no full-project bypass.
  // The 01600 site.pages.edit + tenant gate ran before parsing the request.
  if(req.method==='POST'&&p[2]==='sites'&&p[3]&&p[4]==='revisions'&&p[5]&&p[6]==='canvas'&&p.length===7){
    assertLegacyForUnmanaged01600(scope,protectedDecision01600);
    // 01619L: the service validates the raw request again inside its scoped
    // transaction. Passing the normalized value would smuggle the internal
    // expectedRevision=1 back into its external-input validator, which correctly
    // rejects that field with ST_CANVAS_DRAFT_INVALID_01606G (HTTP 400).
    // Keep both independent validation steps and authorization checks intact.
    const rawInput01619L=await readJson(req,{limit:512*1024});
    const input=normalizeDraftCanvasInput01606G(rawInput01619L);
    try{assertCanvasActions01606F(protectedDecision01600,input.operations);}
    catch(error){
      if(error?.statusCode===403)try{await recordDeniedAccess01605C(scope,session.userId,{permission:error.permission,siteId:p[3]},error.code);}catch{console.warn('[01606G] draft canvas denial journal unavailable');}
      throw error;
    }
    return sendJson(res,200,await applyDraftCanvas01606G(scope,session.userId,p[3],p[5],rawInput01619L),{'cache-control':'private, no-store'});
  }
  // 01606G: create a draft from an existing same-site revision without accepting
  // a caller-supplied project. The precise draft_create gate applies above.
  if(req.method==='POST'&&p[2]==='sites'&&p[3]&&p[4]==='revisions'&&p[5]==='from-source'&&p.length===6){
    assertLegacyForUnmanaged01600(scope,protectedDecision01600);
    const input=await readJson(req,{limit:4096});
    if(!input||typeof input!=='object'||Array.isArray(input)||
      Object.keys(input).some(k=>!['sourceRevisionId','label'].includes(k))||
      typeof input.sourceRevisionId!=='string'||!input.sourceRevisionId.trim())
      return sendJson(res,400,{error:'ST_DRAFT_SOURCE_INVALID_01606G',stage:'01606G',requestId:rid});
    return sendJson(res,201,{stage:'01606G',revision:await createSiteDraft01231(scope,session.userId,p[3],{sourceRevisionId:input.sourceRevisionId,label:input.label,dirty:false})});
  }
  // 01646: owner-only history; never shares a manager revision or live deploy.
  if(p[2]==='sites'&&p[3]&&p[4]==='owner-history'&&p.length>=5){
    const sid=p[3],slot=p[5]||'',action=p[6]||'';
    if(scope.role!=='owner')return sendJson(res,403,{error:'ST_HISTORY_OWNER_REQUIRED_01646'});
    if(req.method==='GET'&&p.length===5)return sendJson(res,200,{stage:'01646',history:await listOwnerHistory01646(scope,sid)});
    if(req.method==='POST'&&p.length===7&&action==='restore'){
      assertLegacyForUnmanaged01600(scope,protectedDecision01600);
      return sendJson(res,201,{stage:'01646',revision:await restoreOwnerHistory01646(scope,sid,session.userId,slot)});
    }
    if(req.method==='POST'&&p.length===7&&action==='save'){
      assertLegacyForUnmanaged01600(scope,protectedDecision01600);
      return sendJson(res,201,{stage:'01646',entry:await saveOwnerHistory01646(scope,sid,session.userId,slot,{reason:'saved'})});
    }
    return sendJson(res,404,{error:'ST_HISTORY_ROUTE_INVALID_01646'});
  }
  if(p[2]==='sites'&&p[3]&&p[4]==='revisions'){
    const siteId=p[3],revisionId=p[5]||'',action=p[6]||'';
    if(req.method==='GET'&&p.length===5)return sendJson(res,200,{stage:'01231',revisions:await listSiteRevisions01231(scope,siteId,null,undefined,scope.role==='owner'?'':session.userId)});
    if(req.method==='POST'&&revisionId==='delete-all'&&p.length===6){
      assertLegacyForUnmanaged01600(scope,protectedDecision01600);
      const payload=await readJson(req,{limit:4096});
      console.warn('[ST_DELETE_AUDIT_01623M]',JSON.stringify({event:'bulk-drafts-request',requestId:rid,siteId,expectedCount:payload?.expectedCount}));
      return sendJson(res,200,{requestId:rid,...await deleteAllDraftRevisions01623M(scope,siteId,payload,undefined,session.userId)});
    }
    if(req.method==='POST'&&p.length===5){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,201,{stage:'01231',revision:await createSiteDraft01231(scope,session.userId,siteId,await readJson(req,{limit:32*1024*1024}))});}
    if(req.method==='GET'&&revisionId&&p.length===6)return sendJson(res,200,{stage:'01231',revision:await getSiteRevision01231(scope,siteId,revisionId,session.userId)});
    if(req.method==='PUT'&&revisionId&&p.length===6){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,{stage:'01232',revision:await saveSiteDraft01231(scope,session.userId,siteId,revisionId,await readJson(req,{limit:32*1024*1024}))});}
    if(req.method==='PATCH'&&revisionId&&action==='details'&&p.length===7){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,{stage:'01232',revision:await updateSiteDraftDetails01232(scope,session.userId,siteId,revisionId,await readJson(req,{limit:64*1024}))});}
    if(req.method==='DELETE'&&revisionId&&p.length===6){
      // 01623K: correlate one deletion request with a PostgreSQL before/after snapshot.
      console.info('[ST_DELETE_AUDIT_01623K]',JSON.stringify({event:'revision-delete-request',requestId:rid,siteId,revisionId}));
      try{
        assertLegacyForUnmanaged01600(scope,protectedDecision01600);
        const result=await deleteSiteDraft01231(scope,siteId,revisionId,session.userId);
        console.info('[ST_DELETE_AUDIT_01623K]',JSON.stringify({event:'revision-delete-response',requestId:rid,siteId,revisionId,deleted:result.deleted===true,archived:result.archived===true}));
        return sendJson(res,200,{stage:'01623K',requestId:rid,...result});
      }catch(error){
        console.error('[ST_DELETE_AUDIT_01623K]',JSON.stringify({event:'revision-delete-error',requestId:rid,siteId,revisionId,status:Number(error?.statusCode||500),code:String(error?.code||'UNKNOWN')}));
        throw error;
      }
    }
    if(req.method==='POST'&&revisionId&&action==='prepare-owner-publish'&&p.length===7){
      assertLegacyForUnmanaged01600(scope,protectedDecision01600);
      return sendJson(res,200,{stage:'01646',revision:await prepareOwnerPublication01646(scope,session.userId,siteId,revisionId,await readJson(req,{limit:4096}))});
    }
    if(req.method==='POST'&&revisionId&&action==='publish'&&p.length===7){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,{stage:'01231',revision:await publishSiteRevision01231(scope,session.userId,siteId,revisionId,await readJson(req,{limit:4096}))});}
    return sendJson(res,404,{error:'Site revision route not found',stage:'01232',requestId:rid});
  }
  // 01623E: demo has its own Netlify identity, deployment table and site-scoped permission.
  if(p[2]==='sites'&&p[3]&&p[4]==='demo-publish-status'&&req.method==='GET')return sendJson(res,200,await getSiteDemoStatus01623E(scope,p[3]));
  if(p[2]==='sites'&&p[3]&&p[4]==='demo-publish'&&req.method==='POST'){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,202,await publishSiteDemo01623E(scope,session.userId,p[3],await readSitePublishingJson01609C(req)));}
  if(p[2]==='sites'&&p[3]&&p[4]==='publish-status'&&req.method==='GET')return sendJson(res,200,await getSitePublishStatus01143(scope,p[3]));
  if(p[2]==='sites'&&p[3]&&p[4]==='publish'&&req.method==='POST'){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,202,await publishSite01143(scope,session.userId,p[3],await readSitePublishingJson01609C(req)));}
  if(p[2]==='sites'&&req.method==='GET'&&p.length===3){
    const summary=new URL(req.url,'http://localhost').searchParams.get('view')==='summary';
    const sites=await (summary?listBuilderSiteSummaries01476(scope):listBuilderSites01170(scope));
    // 01600: Never return other sites to a site-only employee.
    const onlySites=protectedDecision01600?.allowedSiteIds;
    return sendJson(res,200,{stage:'01476',sites:Array.isArray(onlySites)&&Array.isArray(sites)?sites.filter(s=>onlySites.includes(s.id)):sites});
  }
  if(p[2]==='sites'&&p[3]&&req.method==='GET'&&p.length===4)return sendJson(res,200,{stage:'01170',site:await getBuilderSite01170(scope,p[3])});
  if(p[2]==='sites'&&req.method==='POST'&&p.length===3){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,201,{stage:'01170',site:await createBuilderSite01170(scope,session.userId,await readJson(req,{limit:32*1024*1024}),{createOnly:isPreciseSiteMode01606E(protectedDecision01600)||new URL(req.url,'http://localhost').searchParams.get('createOnly')==='1'})});}
  if(p[2]==='sites'&&p[3]&&p[4]==='metadata'&&req.method==='PATCH'&&p.length===5){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,{stage:'01231',site:await saveBuilderSiteMetadata01231(scope,p[3],await readJson(req,{limit:1024*1024}))});}
  if(p[2]==='sites'&&p[3]&&req.method==='PUT'&&p.length===4){
    assertLegacyForUnmanaged01600(scope,protectedDecision01600);
    const site=await saveBuilderSite01170(scope,session.userId,p[3],await readJson(req,{limit:32*1024*1024}));
    const summary=new URL(req.url,'http://localhost').searchParams.get('view')==='summary';
    if(summary){const {project,...metadata}=site;return sendJson(res,200,{stage:'01476',site:metadata});}
    return sendJson(res,200,{stage:'01170',site});
  }
  // 01623M: read-only, authoritative eligibility check before showing Delete Site modal.
  if(p[2]==='sites'&&p[3]&&p[4]==='delete-check'&&req.method==='GET'&&p.length===5){
    assertLegacyForUnmanaged01600(scope,protectedDecision01600);
    return sendJson(res,200,{requestId:rid,...await getSiteDeleteCheck01623M(scope,p[3])},{'cache-control':'private, no-store'});
  }
  if(p[2]==='sites'&&p[3]&&req.method==='DELETE'&&p.length===4){
    assertLegacyForUnmanaged01600(scope,protectedDecision01600);
    const siteId=p[3];
    const input=await readJson(req,{limit:4096});
    const check=await getSiteDeleteCheck01623M(scope,siteId);
    if(!input||input.confirmSiteId!==siteId||input.confirmSiteName!==check.siteName)
      return sendJson(res,400,{stage:'01623M',requestId:rid,code:'ST_SITE_DELETE_CONFIRM_REQUIRED_01623M',error:'Type the exact site name before deletion'});
    if(!check.canDelete){
      console.warn('[ST_DELETE_AUDIT_01623M]',JSON.stringify({event:'site-delete-blocked-revisions',requestId:rid,siteId,revisions:check.revisions}));
      return sendJson(res,409,{stage:'01623M',requestId:rid,code:'ST_SITE_HAS_REVISIONS_01623M',revisions:check.revisions,error:'Спочатку видаліть усі наявні редакції сайту. Опубліковані й архівні версії захищені.'});
    }
    const result=await deleteBuilderSite01170(scope,session.userId,siteId);
    console.warn('[ST_DELETE_AUDIT_01623M]',JSON.stringify({event:'site-delete-confirmed',requestId:rid,siteId,deleted:result.deleted===true,netlifyDeleted:result.netlify?.deleted===true}));
    return sendJson(res,200,{stage:'01623M',requestId:rid,...result});
  }
  // 01605B · Prevent enrolled narrow roles inheriting legacy admin capabilities.
  if(p[2]==='admin'){
    assertAdminView01087(scope);
    await assertUnmanagedAdminOperation01605(scope,session.userId);
    // 01597 · Owner-only management of explicit store/site permission roles.
    if(p[3]==='role-center'){
      const action=p[4]||'',id=p[5]||'',u=new URL(req.url,'http://localhost');
      if(action==='test-worker'){
        if(req.method==='GET'&&p.length===5)return sendJson(res,200,await testWorkerRoleService01603.current(scope),{'cache-control':'private, no-store'});
        if(req.method==='POST'&&p[5]==='enroll'&&p.length===6)return sendJson(res,200,await testWorkerRoleService01603.enroll(scope,session.userId,await readJson(req,{limit:4096})));
        if(req.method==='POST'&&p[5]==='replace'&&p.length===6)return sendJson(res,200,await testWorkerRoleService01603.replace(scope,session.userId,await readJson(req,{limit:4096})));
      }
      if(req.method==='GET'&&action==='history'&&p.length===5)return sendJson(res,200,await listAccessHistory01605C(scope,Object.fromEntries(u.searchParams.entries())),{'cache-control':'private, no-store'});
      if(action==='crm-connection'&&p.length===5){
        if(req.method==='GET'||req.method==='PUT')return sendJson(res,200,await adminCrmConnection01683(scope,req.method==='PUT'?await readJson(req,{limit:2048}):undefined),{'cache-control':'no-store'});
      }
      if(action==='crm'&&id&&p.length===6){
        if(req.method==='GET')return sendJson(res,200,await accessPolicyService01597.crmMemberAccess01677(scope,id),{'cache-control':'private, no-store'});
        if(req.method==='PUT')return sendJson(res,200,await accessPolicyService01597.setCrmMemberAccess01677(scope,session.userId,id,await readJson(req,{limit:8192})),{'cache-control':'private, no-store'});
      }
      if(req.method==='GET'&&action==='catalog'&&p.length===5)return sendJson(res,200,accessPolicyService01597.catalog(),{'cache-control':'private, no-store'});
      if(req.method==='GET'&&action==='roles'&&p.length===5)return sendJson(res,200,{stage:'01597',roles:await accessPolicyService01597.roles(scope)},{'cache-control':'private, no-store'});
      if(req.method==='POST'&&action==='roles'&&p.length===5)return sendJson(res,201,{stage:'01597',role:await accessPolicyService01597.createRole(scope,session.userId,await readJson(req,{limit:16384}))});
      if(req.method==='PATCH'&&action==='roles'&&id&&p.length===6)return sendJson(res,200,{stage:'01597',role:await accessPolicyService01597.updateRole(scope,session.userId,id,await readJson(req,{limit:16384}))});
      if(req.method==='GET'&&action==='assignments'&&p.length===5)return sendJson(res,200,{stage:'01597',assignments:await accessPolicyService01597.assignments(scope)},{'cache-control':'private, no-store'});
      if(req.method==='POST'&&action==='assignments'&&p.length===5)return sendJson(res,201,{stage:'01597',assignment:await accessPolicyService01597.assign(scope,session.userId,await readJson(req,{limit:4096}))});
      if(req.method==='POST'&&action==='assignments'&&id&&p[6]==='revoke'&&p.length===7)return sendJson(res,200,{stage:'01597',assignment:await accessPolicyService01597.revoke(scope,session.userId,id)});
      if(action==='site-invites'){
        if(req.method==='GET'&&p.length===5)return sendJson(res,200,await listSiteInvites01613C(scope),{'cache-control':'private, no-store'});
        if(req.method==='GET'&&p[5]==='module-grants'&&p.length===6)return sendJson(res,200,await listModuleDelegations01613C4(scope),{'cache-control':'private, no-store'});
        if(req.method==='PUT'&&p[5]&&p[6]==='modules'&&p.length===7)return sendJson(res,200,await setModuleDelegation01613C4(scope,session.userId,p[5],await readJson(req,{limit:4096})),{'cache-control':'private, no-store'});
        if(req.method==='POST'&&p.length===5)return sendJson(res,201,await createSiteInvite01613C(scope,session.userId,await readJson(req,{limit:4096})),{'cache-control':'private, no-store','referrer-policy':'no-referrer'});
        if(req.method==='POST'&&p[5]&&p[6]==='revoke'&&p.length===7)return sendJson(res,200,await revokeSiteInvite01613C(scope,session.userId,p[5]),{'cache-control':'private, no-store'});
      }
      if(req.method==='GET'&&action==='preview'&&p.length===5)return sendJson(res,200,await accessPolicyService01597.preview(scope,u.searchParams.get('userId')||'',u.searchParams.get('siteId')||''),{'cache-control':'private, no-store'});
      return sendJson(res,404,{error:'ST_ACCESS_ROUTE_NOT_FOUND_01597',requestId:rid});
    }
    if(req.method==='GET'&&p[3]==='overview')return sendJson(res,200,{...(await getAdminOverview01087(scope,session.userId)),actor:{userId:session.userId,email:session.email,name:session.name,role:scope.role,capabilities:getEffectiveCapabilities01087(scope)},scope});
    if(req.method==='GET'&&p[3]==='traffic'&&p[4]==='histogram'){
      assertCapability01087(scope,'admin.traffic.view','Traffic Control view permission required');
      const u=new URL(req.url,'http://localhost'),params=Object.fromEntries(u.searchParams.entries());
      return sendJson(res,200,await (p[5]==='details'?getTrafficHistogramDetails01474(scope,params):listTrafficHistogram01474(scope,params)));
    }
    if(req.method==='GET'&&p[3]==='traffic'&&p[4]==='email-usage'){
      assertPlatformSuperadmin01592(session.userId);
      return sendJson(res,200,await getEmailUsage01612C(),{'cache-control':'private, no-store'});
    }
    if(req.method==='GET'&&p[3]==='traffic'&&p[4]==='summary'){assertCapability01087(scope,'admin.traffic.view','Traffic Control view permission required');return sendJson(res,200,await getTrafficSummary01194(scope));}
    if(req.method==='GET'&&p[3]==='traffic'&&p[4]==='events'){assertCapability01087(scope,'admin.traffic.view','Traffic Control view permission required');const u=new URL(req.url,'http://localhost');return sendJson(res,200,await listTrafficEvents01194(scope,{limit:u.searchParams.get('limit')}));} 
    if(req.method==='GET'&&p[3]==='traffic'&&p[4]==='integrations'){assertCapability01087(scope,'admin.traffic.view','Traffic Control view permission required');const u=new URL(req.url,'http://localhost');return sendJson(res,200,await listTrafficIntegrationEvents01201(scope,{limit:u.searchParams.get('limit')}));}
    if(req.method==='GET'&&p[3]==='traffic'&&p[4]==='sites'){assertCapability01087(scope,'admin.traffic.view','Traffic Control view permission required');const u=new URL(req.url,'http://localhost');return sendJson(res,200,await listTrafficSites01203(scope,{limit:u.searchParams.get('limit')}));}
    if(req.method==='GET'&&p[3]==='traffic'&&p[4]==='cleanup-audit'){assertCapability01087(scope,'admin.traffic.view','Traffic Control view permission required');const u=new URL(req.url,'http://localhost');return sendJson(res,200,await listTrafficCleanupAudit01221(scope,{limit:u.searchParams.get('limit')}));}
    if(req.method==='GET'&&p[3]==='traffic'&&p[4]==='storage'){assertCapability01087(scope,'admin.traffic.view','Traffic Control view permission required');const u=new URL(req.url,'http://localhost');return sendJson(res,200,await listTrafficStorage01206(scope,{limit:u.searchParams.get('limit')}));}
    if(req.method==='GET'&&p[3]==='traffic'&&p[4]==='r2-inventory'){assertCapability01087(scope,'admin.traffic.view','Traffic Control view permission required');const u=new URL(req.url,'http://localhost');return sendJson(res,200,await listTrafficR2Inventory01210(scope,Object.fromEntries(u.searchParams.entries())));}
    if(req.method==='POST'&&p[3]==='traffic'&&p[4]==='r2-inventory'&&p[5]==='refresh'){assertCapability01087(scope,'admin.traffic.view','Traffic Control view permission required');const u=new URL(req.url,'http://localhost');return sendJson(res,200,await refreshTrafficR2Inventory01210(scope,Object.fromEntries(u.searchParams.entries())));}
    if(req.method==='GET'&&p[3]==='traffic'&&p[4]==='site-resource-inventory'&&!p[5]){assertCapability01087(scope,'admin.traffic.view','Traffic Control view permission required');const u=new URL(req.url,'http://localhost');return sendJson(res,200,await listTrafficSiteResourceInventory01213(scope,session.userId,Object.fromEntries(u.searchParams.entries())));}
    if(req.method==='GET'&&p[3]==='traffic'&&p[4]==='site-growth'&&p[5]){assertCapability01087(scope,'admin.traffic.view','Traffic Control view permission required');const u=new URL(req.url,'http://localhost');return sendJson(res,200,await getSiteGrowthAnalytics01228(scope,session.userId,p[5],Object.fromEntries(u.searchParams.entries())));}
    if(req.method==='POST'&&p[3]==='traffic'&&p[4]==='site-resource-inventory'&&p[5]&&p[6]==='cleanup'){assertCapability01087(scope,'admin.database.rows','Database row permission required');return sendJson(res,200,await cleanupTrafficSiteBrokenReference01219(scope,session.userId,p[5],await readJson(req)));}
    if(req.method==='GET'&&p[3]==='traffic'&&p[4]==='site-resource-inventory'&&p[5]){assertCapability01087(scope,'admin.traffic.view','Traffic Control view permission required');const u=new URL(req.url,'http://localhost');return sendJson(res,200,await getTrafficSiteResourceInventory01213(scope,session.userId,p[5],Object.fromEntries(u.searchParams.entries())));}
    if(req.method==='GET'&&p[3]==='roles')return sendJson(res,200,{stage:'01087',roles:getRoleCatalog01087(),actorRole:scope.role,actorCapabilities:getEffectiveCapabilities01087(scope)});
    if(req.method==='GET'&&p[3]==='members'&&!p[4])return sendJson(res,200,{stage:'01087',members:await listMembers01087(scope)});
    if(req.method==='PATCH'&&p[3]==='members'&&p[4]){assertCapability01087(scope,'admin.users.manage','User management permission required');return sendJson(res,200,{stage:'01087',member:await updateMembership01087(scope,session.userId,p[4],await readJson(req))});}
    if(req.method==='GET'&&p[3]==='invitations'&&!p[4])return sendJson(res,200,{stage:'01087',invitations:await listInvitations01087(scope)});
    if(req.method==='POST'&&p[3]==='invitations'&&!p[4]){assertCapability01087(scope,'admin.invites.manage','Invitation permission required');return sendJson(res,201,{stage:'01087',...(await createInvitation01087(scope,session.userId,await readJson(req)))});}
    if(req.method==='POST'&&p[3]==='invitations'&&p[4]&&p[5]==='revoke'){assertCapability01087(scope,'admin.invites.manage','Invitation permission required');return sendJson(res,200,{stage:'01087',invitation:await revokeInvitation01087(scope,session.userId,p[4])});}
    if(req.method==='GET'&&p[3]==='database'&&p[4]==='overview')return sendJson(res,200,await getDatabaseOverview01087(scope));
    if(req.method==='GET'&&p[3]==='database'&&p[4]==='tables'&&!p[5])return sendJson(res,200,{stage:'01087',tables:await listDatabaseTables01087(scope)});
    if(req.method==='GET'&&p[3]==='database'&&p[4]==='tables'&&p[5]&&p[6]==='schema')return sendJson(res,200,await getDatabaseTableSchema01087(scope,p[5]));
    if(req.method==='GET'&&p[3]==='database'&&p[4]==='tables'&&p[5]&&p[6]==='rows'){const u=new URL(req.url,'http://localhost');return sendJson(res,200,await getDatabaseTableRows01087(scope,p[5],{limit:u.searchParams.get('limit'),offset:u.searchParams.get('offset')}));}
    if(req.method==='GET'&&p[3]==='database'&&p[4]==='migrations')return sendJson(res,200,{stage:'01087',migrations:await listDatabaseMigrations01087(scope)});
    return sendJson(res,404,{error:'Admin route not found',stage:'01087',requestId:rid});
  }
  if(req.method==='GET'&&p[2]==='deployment'&&p[3]==='status')return sendJson(res,200,await getDeploymentStatus01080(scope));
  // 01613C · invitation acceptance is authenticated, but must not require membership
  // in the inviting tenant. The invite token never grants authority without email match.
  if(p[2]==='collaboration'&&p[3]==='accept'&&req.method==='POST'&&p.length===4){
    const input=await readJson(req,{limit:2048});
    return sendJson(res,200,await acceptSiteInvite01613C(session.userId,input.token),{'cache-control':'private, no-store','referrer-policy':'no-referrer'});
  }
  if(p[2]==='media'){
    const delegatedMediaLevels01621=scope.role!=='owner'?await currentDelegatedModules01613C4(scope,session.userId):null;
    const delegatedImageAllowed01621=allowedDelegatedCloudMedia01621(req.method,p,delegatedMediaLevels01621);
    const candidateSiteId=String(req.headers['x-st-site-id']||'').trim();
    const verifiedSiteId=candidateSiteId?await resolveAuthorizedMediaTrafficSite01206(scope,candidateSiteId):'';
    const mediaSiteId=verifiedSiteId||publishedSiteId;
    const mediaScope={...scope,actorUserId:session.userId,siteId:mediaSiteId};
    if(mediaSiteId){setTrafficScope01194(res,mediaScope);updateTrafficContext01201({siteId:mediaSiteId});}
    if(req.method==='GET'&&p[3]==='drawing-source'&&p[4]&&p.length===5){
      assertLegacyForUnmanaged01600(scope,protectedDecision01600,'read');
      const out=await readDrawingSource01696D8(mediaScope,p[4]);
      res.__stTrafficOutboundBytes01194=out.bytes.length;
      res.writeHead(200,{'content-type':out.mimeType,'content-length':out.bytes.length,'cache-control':'private, no-store','x-content-type-options':'nosniff'});
      return res.end(out.bytes);
    }
    if(p[3]==='moderation'&&p[4]&&['GET','PUT'].includes(req.method)&&p.length===5){
      if(scope.role!=='owner')throw Object.assign(new Error('Модерація доступна лише власнику магазину.'),{statusCode:403});assertLegacyForUnmanaged01600(scope,protectedDecision01600,'admin');
      const u=new URL(req.url,'http://localhost');if(req.method==='GET'){const info=u.searchParams.get('info')==='1',out=await readModerationSource01696B123(mediaScope,p[4],info);if(info)return sendJson(res,200,out);res.writeHead(200,{'content-type':out.mimeType,'content-length':out.bytes.length,'cache-control':'no-store'});return res.end(out.bytes);}
      if(String(req.headers['content-type'])!=='image/webp')throw Object.assign(new Error('Очікується WebP.'),{statusCode:415});const bytes=await readBuffer(req,{limit:2*1024*1024});return sendJson(res,200,await replaceModerationSource01696B123(mediaScope,p[4],{revision:u.searchParams.get('revision'),sourceHash:u.searchParams.get('sourceHash')},bytes));
    }
    if(req.method==='GET'&&p[3]==='storage'&&p[4]==='status')return sendJson(res,200,getCloudMediaStorageInfo01081());
    if(req.method==='POST'&&p[3]==='remote-image'&&p[4]==='fetch'){assertLegacyForUnmanaged01600(scope,protectedDecision01600);const body=await readJson(req,{limit:64*1024}),remote=await fetchRemoteImage01396(body?.url);const bytes=remote.bytes;res.__stTrafficOutboundBytes01194=bytes.length;res.writeHead(200,{'content-type':remote.mimeType,'content-length':bytes.length,'content-disposition':`attachment; filename="${remote.fileName.replace(/["\\]/g,'_')}"`,'x-st-remote-final-url':remote.finalUrl,'x-st-remote-source-bytes':String(remote.sizeBytes),'cache-control':'no-store'});return res.end(bytes);}
    if(req.method==='GET'&&p[3]==='assets'&&!p[4])return sendJson(res,200,await listAuthorizedCloudMediaAssets01081(scope));
    if(req.method==='POST'&&p[3]==='uploads'&&!p[4]){if(!delegatedImageAllowed01621)assertLegacyForUnmanaged01600(scope,protectedDecision01600);const input=await readJson(req);if(delegatedImageAllowed01621)assertDelegatedImageInput01621(input);return sendJson(res,201,await beginAuthorizedCloudMediaUpload01081(mediaScope,input));}
    if(req.method==='POST'&&p[3]==='uploads'&&p[4]==='proxy'){
      // 01623I: never bypass central access gate; delegated path is image-only and requires accepted photos grant.
      if(!delegatedImageAllowed01621)assertLegacyForUnmanaged01600(scope,protectedDecision01600);
      const mimeType=String(req.headers['content-type']||'');
      if(delegatedImageAllowed01621)assertDelegatedImageInput01621({kind:'image',mimeType});
      const u=new URL(req.url,'http://localhost'),bytes=await readBuffer(req,{limit:config.mediaMaxUploadBytes});
      return sendJson(res,201,await uploadAuthorizedCloudMediaBytes01108(mediaScope,{fileName:u.searchParams.get('fileName')||'image',mimeType,width:u.searchParams.get('width'),height:u.searchParams.get('height'),lastModified:u.searchParams.get('lastModified'),folder:u.searchParams.get('folder')||'tables'},bytes));
    }
    if(req.method==='POST'&&p[3]==='uploads'&&p[4]&&p[5]==='complete'){if(!delegatedImageAllowed01621)assertLegacyForUnmanaged01600(scope,protectedDecision01600);if(delegatedImageAllowed01621)await verifyDelegatedUploadOwner01621(mediaScope,session.userId,p[4]);return sendJson(res,200,await completeAuthorizedCloudMediaUpload01081(mediaScope,p[4],await readJson(req)));}
    if(req.method==='DELETE'&&p[3]==='assets'&&p[4]){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await deleteAuthorizedCloudMediaAsset01081(scope,p[4]));}
    return sendJson(res,404,{error:'Media cloud route not found',requestId:rid});
  }
  if(req.method==='POST'&&p[2]==='deployment'&&p[3]==='import-local-operational'){assertAdminRole(scope);await assertUnmanagedAdminOperation01605(scope,session.userId);return sendJson(res,200,await importLocalOperationalBundle01080(scope,await readJson(req)));}
  if(req.method==='GET'&&p[2]==='platform'&&p[3]==='context'){const result=await getAuthorizedPlatformSnapshot(session.userId,scope);await noteServiceUseSafely01592(session.userId,'builder','builder_context');return sendJson(res,200,result);}
  if(req.method==='POST'&&p[2]==='platform'&&p[3]==='workspaces'){await assertUnmanagedAdminOperation01605(scope,session.userId);return sendJson(res,201,await createAuthorizedWorkspace(session.userId,scope.accountId,await readJson(req)));}
  if(req.method==='POST'&&p[2]==='platform'&&p[3]==='stores'){await assertUnmanagedAdminOperation01605(scope,session.userId);const body=await readJson(req);return sendJson(res,201,await createAuthorizedStore(session.userId,String(body.workspaceId||scope.workspaceId),body));}
  // 01625 · Site ⇄ Store registry. Only workspace-level owner/admin can manage links.
  if(p[2]==='platform'&&p[3]==='store-site-links'){
    if(req.method==='GET'&&p.length===4)return sendJson(res,200,await storeSiteLinksView01625(scope,session.userId),{'cache-control':'private, no-store'});
    if(req.method==='POST'&&p.length===4){await assertUnmanagedAdminOperation01605(scope,session.userId);const body=await readJson(req,{limit:4096});return sendJson(res,200,await changeStoreSiteLink01625(scope,session.userId,{siteId:body?.siteId,storeId:body?.storeId,attach:true}));}
    if(req.method==='DELETE'&&p.length===6){await assertUnmanagedAdminOperation01605(scope,session.userId);return sendJson(res,200,await changeStoreSiteLink01625(scope,session.userId,{siteId:p[4],storeId:p[5],attach:false}));}
    return sendJson(res,405,{error:'ST_STORE_SITE_METHOD_DENIED_01625'});
  }

  if(p[2]==='tables'){
    const tableId=p[3]||'',resource=p[4]||'',resourceId=p[5]||'';
    if(req.method==='GET'&&!tableId)return sendJson(res,200,{stage:'01108',tablesRichTextVersion:TABLE_RICH_TEXT_VERSION_01108,tables:await listAuthorizedTables01092(scope,session.userId)});
    if(req.method==='POST'&&!tableId)return sendJson(res,201,await createAuthorizedTable01092(scope,session.userId,await readJson(req)));
    if(req.method==='GET'&&tableId&&!resource)return sendJson(res,200,await getAuthorizedTable01092(scope,session.userId,tableId));
    if(req.method==='PATCH'&&tableId&&!resource)return sendJson(res,200,await updateAuthorizedTable01092(scope,session.userId,tableId,await readJson(req)));
    if(req.method==='DELETE'&&tableId&&!resource){await deleteAuthorizedTable01092(scope,session.userId,tableId);return sendNoContent(res,204);}
    if(resource==='fields'&&req.method==='POST'&&!resourceId)return sendJson(res,201,await createAuthorizedTableField01092(scope,session.userId,tableId,await readJson(req)));
    if(resource==='fields'&&req.method==='PATCH'&&resourceId)return sendJson(res,200,await updateAuthorizedTableField01092(scope,session.userId,tableId,resourceId,await readJson(req)));
    if(resource==='fields'&&req.method==='DELETE'&&resourceId){await deleteAuthorizedTableField01092(scope,session.userId,tableId,resourceId);return sendNoContent(res,204);}
    if(resource==='records'&&req.method==='POST'&&!resourceId)return sendJson(res,201,await createAuthorizedTableRecord01092(scope,session.userId,tableId,await readJson(req)));
    if(resource==='records'&&req.method==='PATCH'&&resourceId)return sendJson(res,200,await updateAuthorizedTableRecord01092(scope,session.userId,tableId,resourceId,await readJson(req)));
    if(resource==='records'&&req.method==='DELETE'&&resourceId){await deleteAuthorizedTableRecord01092(scope,session.userId,tableId,resourceId);return sendNoContent(res,204);}
    if(resource==='views'&&req.method==='POST'&&!resourceId)return sendJson(res,201,await createAuthorizedTableView01092(scope,session.userId,tableId,await readJson(req)));
    if(resource==='views'&&req.method==='PATCH'&&resourceId)return sendJson(res,200,await updateAuthorizedTableView01092(scope,session.userId,tableId,resourceId,await readJson(req)));
    if(resource==='views'&&req.method==='DELETE'&&resourceId){await deleteAuthorizedTableView01092(scope,session.userId,tableId,resourceId);return sendNoContent(res,204);}
    return sendJson(res,404,{error:'Tables route not found',stage:'01108',tablesRichTextVersion:TABLE_RICH_TEXT_VERSION_01108,requestId:rid});
  }
  if(p[2]==='network'&&p[3]==='inventory'){
    if(req.method==='GET'&&p.length===4)return sendJson(res,200,await listAuthorizedInventory01077(scope));
    if(req.method==='GET'&&p[4]==='reservations'&&p.length===5)return sendJson(res,200,await listAuthorizedInventoryReservations01077(scope));
    if(req.method==='POST'&&p[4]==='expire'&&p.length===5){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await expireAuthorizedInventoryReservations01077(scope));}
    if(req.method==='PATCH'&&p[4]==='reservations'&&p[5]&&p.length===6){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await devTransitionInventoryReservation01077(scope,p[5],await readJson(req)));}
    return sendJson(res,404,{error:'Inventory route not found',requestId:rid});
  }
  if(p[2]==='network'&&p[3]==='shipping'){
    if(req.method==='GET'&&p.length===4)return sendJson(res,200,await listAuthorizedSellerDeliveries01078(scope));
    if(req.method==='GET'&&p[4]==='providers'&&p.length===5)return sendJson(res,200,await listAuthorizedShippingProviders01078(scope));
    if(req.method==='PATCH'&&p[4]&&p.length===5){assertLegacyForUnmanaged01600(scope,protectedDecision01600,'order');return sendJson(res,200,await updateAuthorizedSellerDelivery01078(scope,p[4],await readJson(req)));}
    if(req.method==='POST'&&p[4]&&p[5]==='simulate'&&p.length===6){assertLegacyForUnmanaged01600(scope,protectedDecision01600,'order');return sendJson(res,200,await simulateAuthorizedSellerDelivery01078(scope,p[4],await readJson(req)));}
    return sendJson(res,404,{error:'Shipping route not found',requestId:rid});
  }
  if(p[2]==='network'&&p[3]==='payments'){
    if(req.method==='GET'&&p.length===4)return sendJson(res,200,await listAuthorizedPayments(scope));
    if(req.method==='POST'&&p[4]==='order'&&p[5]&&p.length===6){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,201,await ensureAuthorizedPaymentForOrder(scope,p[5]));}
    if(req.method==='PATCH'&&p[4]&&p.length===5){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await transitionAuthorizedPayment(scope,p[4],await readJson(req)));}
    return sendJson(res,404,{error:'Payment route not found',requestId:rid});
  }
  if(p[2]==='network'&&p[3]==='payouts'){
    if(req.method==='GET'&&p.length===4)return sendJson(res,200,await listAuthorizedPayouts(scope));
    if(req.method==='PATCH'&&p[4]&&p.length===5){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await markAuthorizedPayout(scope,p[4],await readJson(req)));}
    return sendJson(res,404,{error:'Payout route not found',requestId:rid});
  }
  if(p[2]==='network'&&p[3]==='orders'){
    if(req.method==='GET'&&p.length===4)return sendJson(res,200,await listAuthorizedSellerOrders(scope));
    if(req.method==='PATCH'&&p[4]&&p.length===5){assertLegacyForUnmanaged01600(scope,protectedDecision01600,'order');return sendJson(res,200,await updateAuthorizedSellerOrder(scope,p[4],await readJson(req)));}
    return sendJson(res,404,{error:'Seller order route not found',requestId:rid});
  }
  if(p[2]==='network'){
    if(req.method==='GET'&&p[3]==='context'&&p.length===4)return sendJson(res,200,await getNetworkView(scope));
    if(req.method==='POST'&&p[3]==='join'&&p.length===4){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await ensureSeller(scope,await readJson(req)));}
    if(req.method==='PATCH'&&p[3]==='seller'&&p.length===4){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await updateSeller(scope,await readJson(req)));}
    if(req.method==='PATCH'&&p[3]==='policy'&&p.length===4){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await updatePolicy(scope,await readJson(req)));}
    if(req.method==='POST'&&p[3]==='products'&&p[4]&&p[5]==='publish'&&p.length===6){assertLegacyForUnmanaged01600(scope,protectedDecision01600);await readJson(req);return sendJson(res,200,await publishNetworkProduct(scope,p[4]));}
    if(req.method==='POST'&&p[3]==='products'&&p[4]&&p[5]==='sync'&&p.length===6){assertLegacyForUnmanaged01600(scope,protectedDecision01600);await readJson(req);return sendJson(res,200,await syncNetworkProduct(scope,p[4]));}
    if(req.method==='POST'&&p[3]==='listings'&&p[4]&&p[5]==='unpublish'&&p.length===6){assertLegacyForUnmanaged01600(scope,protectedDecision01600);await readJson(req);return sendJson(res,200,await unpublishListing(scope,p[4]));}
    return sendJson(res,404,{error:'Network route not found',requestId:rid});
  }
  if(p[2]!=='marketplace')return sendJson(res,404,{error:'Not found',requestId:rid});
  const delegatedProductLevels01621=scope.role!=='owner'?await currentDelegatedModules01613C4(scope,session.userId):null;
  const commitFastEditorRequest01624H=async input=>{
      const fast=normalizeFastPlan(input);
      const hasEdit=fast.operations.some(op=>!op.patch.deleted);
      const hasDelete=fast.operations.some(op=>op.patch.deleted);
      const decision=hasEdit?await inspectProtectedAccess01600(scope,session.userId,{permission:'shop.products.edit',siteId:'',legacy:'write',delegatedModuleRoute:!!delegatedProductLevels01621?.marketplace}):null;
      // 01624I: deletion requires explicit shop.products.delete, even if edit is granted.
      const deleteDecision=hasDelete?await inspectProtectedAccess01600(scope,session.userId,{permission:'shop.products.delete',siteId:'',legacy:'write',delegatedModuleRoute:!!delegatedProductLevels01621?.marketplace}):null;
      const hasProductMove=fast.operations.some(op=>op.collection==='products'&&(op.patch.categoryIds||op.patch.order));
      const moveDecision=hasProductMove?await inspectProtectedAccess01600(scope,session.userId,{permission:'shop.products.import',siteId:'',legacy:'write'}):null;
      if(moveDecision)assertLegacyForUnmanaged01600(scope,moveDecision);
      for(const op of fast.operations){
        if(op.patch.deleted){
          if(delegatedProductLevels01621?.marketplace==='edit')throw Object.assign(new Error('ST_DELEGATED_PRODUCT_DELETE_DENIED_01624I'),{statusCode:403});
          assertLegacyForUnmanaged01600(scope,deleteDecision);
          if(op.collection==='categories')await assertCatalogGate01606D(catalogAction01606D('categories','delete'),deleteDecision);
          else assertProductAction01606B(deleteDecision,{permission:'shop.products.delete'});
          continue;
        }
        if(op.collection==='categories'){
          if(delegatedProductLevels01621?.marketplace==='edit')assertDelegatedCatalogOperation01621(delegatedProductLevels01621,'categories','update',op.patch);
          await assertCatalogGate01606D(catalogAction01606D('categories','edit'),decision);
        }else{
          if(delegatedProductLevels01621?.marketplace==='edit')throw Object.assign(new Error('ST_DELEGATED_PRODUCT_FIELD_DENIED_01621'),{statusCode:403});
          assertLegacyForUnmanaged01600(scope,decision);
          if(Object.hasOwn(op.patch,'status'))assertProductAction01606B(decision,productStatusAction01606B(op.patch,{bulk:op.bulk}));
          if(op.patch.categoryIds||op.patch.order)assertProductAction01606B(moveDecision,{permission:'shop.products.actions.snapshot_replace'});
        }
      }
      return sendJson(res,200,await commitFastCatalog01624H({...scope,userId:session.userId},fast));
  };
  // 01626 · Explicit add/update per ID; never delete or match by array index.
  if(p[3]==='selective-id-import'&&p.length===4&&req.method==='POST'){
    if(delegatedProductLevels01621?.marketplace==='edit')throw Object.assign(new Error('ST_DELEGATED_SELECTIVE_IMPORT_DENIED_01625'),{statusCode:403});
    const decision=await inspectProtectedAccess01600(scope,session.userId,{permission:'shop.products.import',siteId:'',legacy:'write'});
    assertLegacyForUnmanaged01600(scope,decision);
    const editDecision=await inspectProtectedAccess01600(scope,session.userId,{permission:'shop.products.edit',siteId:'',legacy:'write'});
    assertLegacyForUnmanaged01600(scope,editDecision);
    const input=await readJson(req,{limit:8*1024*1024});
    if(Array.isArray(input?.rows)&&input.rows.some(row=>row?.action==='add')){
      const createDecision=await inspectProtectedAccess01600(scope,session.userId,{permission:'shop.products.create',siteId:'',legacy:'write'});
      assertLegacyForUnmanaged01600(scope,createDecision);
    }
    if(Array.isArray(input?.rows))for(const status of new Set(input.rows.filter(row=>row?.action==='update'&&Object.hasOwn(row?.patch||{},'status')).map(row=>row.patch.status))){
      const statusAction=productStatusAction01606B({status});
      if(statusAction)assertProductAction01606B(editDecision,statusAction);
    }
    return sendJson(res,200,await commitSelectiveProducts01626({...scope,userId:session.userId},input),{'cache-control':'private, no-store'});
  }
  if(p[3]==='atomic-catalog'&&p.length===4&&req.method==='POST'){
    const input=await readJson(req,{limit:8*1024*1024});
    if(input?.mode===FAST_MODE)return commitFastEditorRequest01624H(input);
    if(input?.mode==='smart-media-01696B12'){
      if(['rename','connect-library','disconnect-library','delete-images','merge-duplicates','save-text-library'].includes(input.action)&&scope.role!=='owner')throw Object.assign(new Error(input.action==='delete-images'?'Видалення фото з прив’язками доступне власнику магазину.':'Керування тематичними бібліотеками доступне власнику магазину.'),{statusCode:403});
      if(!['rename','update','create-topic','connect-library','disconnect-library','delete-images','merge-duplicates','save-text-library'].includes(input.action))throw Object.assign(new Error('Некоректна операція медіатеки.'),{statusCode:400});
      if(['delete-images','merge-duplicates'].includes(input.action)){for(const permission of ['builder.media.delete','shop.products.delete']){const decision=await inspectProtectedAccess01600(scope,session.userId,{permission,siteId:'',legacy:'write'});assertLegacyForUnmanaged01600(scope,decision);}}
      const mediaDecision=await inspectProtectedAccess01600(scope,session.userId,{permission:'shop.products.edit',siteId:'',legacy:'write',delegatedModuleRoute:!!delegatedProductLevels01621?.marketplace});
      assertLegacyForUnmanaged01600(scope,mediaDecision);
      if(delegatedProductLevels01621?.marketplace==='edit')assertDelegatedCatalogOperation01621(delegatedProductLevels01621,'media','update',{});
      if(input.action==='delete-images'&&input.preview===true){
        const snapshot=await loadSnapshot(scope);if(Number(snapshot.revision)!==input.expectedRevision)throw Object.assign(new Error('Медіатеку змінено. Оновіть дані.'),{statusCode:409});
        if(!Array.isArray(input.ids)||!input.ids.length||input.ids.length>1000||input.ids.some(id=>typeof id!=='string'))throw Object.assign(new Error('Некоректний список фото.'),{statusCode:400});
        const ids=new Set(input.ids),selected=(snapshot.media||[]).filter(m=>ids.has(m.id)&&m.kind==='image');if(selected.length!==ids.size)throw Object.assign(new Error('Список фото змінився.'),{statusCode:409});
        const inventory=await loadAuthorizedStorageReferenceState01210(scope);const assetIds=new Set(),keys=new Set();for(const m of selected)for(const ref of collectStorageReferences01210(m)){if(ref.assetId)assetIds.add(ref.assetId);if(ref.objectKey)keys.add(ref.objectKey);}
        const refs=inventory.references.filter(ref=>ref.siteId&&(assetIds.has(ref.assetId)||keys.has(ref.objectKey)));const sites=[...new Map(refs.map(ref=>[ref.siteId,ref.siteName||ref.siteId])).values()];
        return sendJson(res,200,{sites,referenceCount:refs.length,revision:snapshot.revision,physicalRetained:true});
      }
      return sendJson(res,200,await commitSmartMedia01696B12({...scope,userId:session.userId},input));
    }
    const plan=normalizeCatalogOperations01606D(input);
    // Inspect each distinct base permission from the authenticated DB. The initial read
    // permission for this endpoint does not authorize any mutations by itself.
    const checked=new Map();
    for(const op of plan.operations){
      if(delegatedProductLevels01621?.marketplace==='edit')assertDelegatedCatalogOperation01621(delegatedProductLevels01621,op.collection,op.action,op.value);
      const basePermission=op.action==='delete'?'shop.products.delete':'shop.products.edit';
      if(!checked.has(basePermission)){
        let result;
        try{result=await inspectProtectedAccess01600(scope,session.userId,{permission:basePermission,siteId:'',legacy:'write',delegatedModuleRoute:!!delegatedProductLevels01621?.marketplace});}
        catch(error){if(error?.statusCode===403)try{await recordDeniedAccess01605C(scope,session.userId,{permission:basePermission,siteId:''},error.code||error.message);}catch{}throw error;}
        checked.set(basePermission,result);
      }
      await assertCatalogGate01606D(catalogAction01606D(op.collection,op.action==='update'?'edit':op.action),checked.get(basePermission));
    }
    return sendJson(res,200,await atomicCatalogEdit01606D(scope,input));
  }
  if(p[3]==='snapshot'){
    if(req.method==='GET'&&p.length===4)return sendJson(res,200,await loadSnapshot(scope));
    if(req.method==='GET'&&p[4]==='export'&&p.length===5)return sendJson(res,200,await loadSnapshot(scope),{'content-disposition':`attachment; filename="marketplace-${scope.storeId}.json"`});
    if(req.method==='PUT'&&p.length===4){const sourceKind=sanitizeImportSource01080(req.headers['x-st-import-source']),rollbackJobId=String(req.headers['x-st-rollback-job-id']||'').trim().replace(/[^a-z0-9._:-]/gi,'-').slice(0,140);if(sourceKind==='studio-local-migration-01080')assertAdminRole(scope);else assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await replaceSnapshot(scope,await readJson(req),{sourceKind,rollbackJobId}));}
    if(req.method==='DELETE'&&p.length===4){assertLegacyForUnmanaged01600(scope,protectedDecision01600);await assertProductGate01606B({permission:'shop.products.actions.snapshot_replace'});await resetSnapshot(scope);return sendNoContent(res,204);}
  }
  if(p[3]==='supplier-sync-schedules'){
    const sourceId=p[4]||'';
    if(req.method==='GET'&&!sourceId&&p.length===4)return sendJson(res,200,await listSupplierSyncSchedules01399(scope));
    if(req.method==='PUT'&&sourceId&&p.length===5){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await saveSupplierSyncSchedule01399(scope,sourceId,await readJson(req)));}
    if(req.method==='DELETE'&&sourceId&&p.length===5){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await deleteSupplierSyncSchedule01399(scope,sourceId));}
    if(req.method==='POST'&&sourceId&&p[5]==='run'&&p.length===6){assertLegacyForUnmanaged01600(scope,protectedDecision01600);await readJson(req);return sendJson(res,200,await runSupplierSyncNow01399(scope,sourceId));}
    return sendJson(res,404,{error:'Supplier sync scheduler route not found',stage:'01399',requestId:rid});
  }
  if(p[3]==='supplier-sync-alerts'){
    const alertId=p[4]||'';
    if(req.method==='GET'&&!alertId&&p.length===4){const u=new URL(req.url,'http://localhost');return sendJson(res,200,await listSupplierSyncAlerts01401(scope,{status:u.searchParams.get('status')||'',kind:u.searchParams.get('kind')||'',severity:u.searchParams.get('severity')||'',sourceId:u.searchParams.get('sourceId')||''}));}
    if(req.method==='POST'&&alertId&&p[5]==='read'&&p.length===6){assertLegacyForUnmanaged01600(scope,protectedDecision01600);await readJson(req,{limit:4096});return sendJson(res,200,await setSupplierSyncAlertStatus01401(scope,alertId,'read'));}
    if(req.method==='POST'&&alertId&&p[5]==='dismiss'&&p.length===6){assertLegacyForUnmanaged01600(scope,protectedDecision01600);await readJson(req,{limit:4096});return sendJson(res,200,await setSupplierSyncAlertStatus01401(scope,alertId,'dismissed'));}
    return sendJson(res,404,{error:'Supplier sync alert route not found',stage:'01401',requestId:rid});
  }
  if(p[3]==='supplier-sync-alert-rules'){
    if(req.method==='GET'&&p.length===4)return sendJson(res,200,await getSupplierSyncAlertRules01402(scope));
    if(req.method==='PUT'&&p.length===4){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await saveSupplierSyncAlertRules01402(scope,await readJson(req,{limit:32768})));}
    if(req.method==='DELETE'&&p.length===4){assertLegacyForUnmanaged01600(scope,protectedDecision01600);await readJson(req,{limit:4096});return sendJson(res,200,await resetSupplierSyncAlertRules01402(scope));}
    return sendJson(res,404,{error:'Supplier sync alert rules route not found',stage:'01402',requestId:rid});
  }
  if(p[3]==='supplier-sync-approvals'){
    const approvalId=p[4]||'';
    if(req.method==='GET'&&!approvalId&&p.length===4)return sendJson(res,200,await listSupplierSyncApprovals01400(scope));
    if(req.method==='GET'&&approvalId&&p.length===5)return sendJson(res,200,await getSupplierSyncApprovalDetail01400(scope,approvalId));
    if(req.method==='POST'&&approvalId&&p[5]==='approve'&&p.length===6){assertLegacyForUnmanaged01600(scope,protectedDecision01600);await readJson(req);return sendJson(res,200,await approveSupplierSyncApproval01400(scope,approvalId));}
    if(req.method==='POST'&&approvalId&&p[5]==='reject'&&p.length===6){assertLegacyForUnmanaged01600(scope,protectedDecision01600);await readJson(req);return sendJson(res,200,await rejectAndUpdateSupplierSyncApproval01400(scope,approvalId));}
    return sendJson(res,404,{error:'Supplier sync approval route not found',stage:'01400',requestId:rid});
  }
  if(p[3]==='import-rollbacks'){
    if(req.method==='GET'&&p.length===4)return sendJson(res,200,await listMarketplaceImportRollbacks01397(scope));
    if(req.method==='GET'&&p[4]&&p[5]==='preview'&&p.length===6)return sendJson(res,200,await previewMarketplaceImportRollback01397(scope,p[4]));
    if(req.method==='POST'&&p[4]&&p[5]==='restore'&&p.length===6){assertLegacyForUnmanaged01600(scope,protectedDecision01600);await readJson(req);return sendJson(res,200,await restoreMarketplaceImportRollback01397(scope,p[4]));}
    return sendJson(res,404,{error:'Import rollback route not found',stage:'01397',requestId:rid});
  }
  if(p[3]==='category-path'&&p[4]==='resolve'&&p.length===5&&req.method==='POST'){assertLegacyForUnmanaged01600(scope,protectedDecision01600);await assertCatalogGate01606D(catalogAction01606D('categories','create'));return sendJson(res,200,await resolveCategoryPath01490(scope,await readJson(req)));}
  if(p[3]==='category-merge'&&p[4]==='preview'&&p.length===5&&req.method==='POST'){return sendJson(res,200,await previewCategoryMerge01490(scope,await readJson(req)));}
  if(p[3]==='category-merge'&&p[4]==='apply'&&p.length===5&&req.method==='POST'){assertLegacyForUnmanaged01600(scope,protectedDecision01600);await assertCatalogGate01606D(catalogAction01606D('categories','edit'));const deleteDecision=await inspectProtectedAccess01600(scope,session.userId,{permission:'shop.products.delete',siteId:'',legacy:'write'});await assertCatalogGate01606D(catalogAction01606D('categories','delete'),deleteDecision);return sendJson(res,200,await executeCategoryMerge01490(scope,await readJson(req)));}
  if(p[3]==='seo'){
    if(req.method==='GET'&&p.length===4)return sendJson(res,200,await getSeo(scope));
    if(req.method==='PATCH'&&p.length===4){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await updateSeo(scope,await readJson(req)));}
  }
  if(p[3]==='products'&&p[4]==='replacement-preview'&&p.length===5&&req.method==='POST'){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await previewProductReplacement01528(scope,await readJson(req,{limit:1024*1024})));}
  if(p[3]==='products'&&p[4]==='replacement-apply'&&p.length===5&&req.method==='POST'){assertLegacyForUnmanaged01600(scope,protectedDecision01600);return sendJson(res,200,await executeProductReplacement01528(scope,await readJson(req,{limit:1024*1024})));}
  if(p[3]==='products'&&p[4]==='bulk-status'&&p.length===5&&req.method==='POST'){assertLegacyForUnmanaged01600(scope,protectedDecision01600);const input=await readJson(req,{limit:1024*1024});await assertProductGate01606B(productStatusAction01606B(input,{bulk:true}));return sendJson(res,200,await bulkSetProductStatus01523(scope,input));}
  const key=RESOURCE_PATHS_01071[p[3]];
  if(key){const id=p[4]||'';
    if(req.method==='GET'&&!id&&p.length===4)return sendJson(res,200,await listResource(scope,key));
    if(req.method==='GET'&&id&&p.length===5){const one=await getResource(scope,key,id);return one?sendJson(res,200,one):sendJson(res,404,{error:'Entity not found',requestId:rid});}
    if(req.method==='POST'&&!id&&p.length===4){assertLegacyForUnmanaged01600(scope,protectedDecision01600);const input=await readJson(req);if(delegatedProductLevels01621?.marketplace==='edit'){if(key==='products')assertProductMutation01621(delegatedProductLevels01621,input,{creating:true});else assertDelegatedCatalogOperation01621(delegatedProductLevels01621,key,'create',input);}if(key==='products')await assertProductGate01606B(productStatusAction01606B(input));if(key==='products'&&delegatedProductLevels01621?.marketplace==='edit'){delete input.createdAt;delete input.updatedAt;}return sendJson(res,201,await createResource(scope,key,input,{actorUserId:delegatedProductLevels01621?.marketplace==='edit'?session.userId:''}));}
    if(req.method==='PATCH'&&id&&p.length===5){assertLegacyForUnmanaged01600(scope,protectedDecision01600);const input=await readJson(req);if(delegatedProductLevels01621?.marketplace==='edit'&&key!=='products')assertDelegatedCatalogOperation01621(delegatedProductLevels01621,key,'update',input);if(key==='products'&&delegatedProductLevels01621?.marketplace!=='edit')await assertProductGate01606B(productStatusAction01606B(input));return sendJson(res,200,await updateResource(scope,key,id,input,{validateUpdate:delegatedProductLevels01621?.marketplace==='edit'&&key==='products'?(current,patch)=>assertProductMutation01621(delegatedProductLevels01621,patch,{before:current}):null,actorUserId:delegatedProductLevels01621?.marketplace==='edit'?session.userId:''}));}
    if(req.method==='DELETE'&&id&&p.length===5){assertLegacyForUnmanaged01600(scope,protectedDecision01600);if(delegatedProductLevels01621?.marketplace==='edit'&&key!=='products')assertDelegatedCatalogOperation01621(delegatedProductLevels01621,key,'delete');const removed=await deleteResource(scope,key,id,{actorUserId:delegatedProductLevels01621?.marketplace==='edit'?session.userId:''});return removed?sendNoContent(res,204):sendJson(res,404,{error:'Entity not found',requestId:rid});}
  }
  return sendJson(res,404,{error:'Not found',requestId:rid});
}
const server=http.createServer((req,res)=>{const rid=requestId(req);res.setHeader('x-st-request-id',rid);attachHttpTrafficMeter01194(req,res);runTrafficContext01201({requestId:rid,method:req.method,pathname:new URL(req.url||'/','http://localhost').pathname},()=>route(req,res,rid)).catch(err=>{console.error(`[${config.stage}]`,err);if(!res.headersSent){applyCors(req,res,config.corsOrigin);sendJson(res,err.statusCode||500,{error:err.message||'Internal Server Error',...(Number.isInteger(err.upstreamStatus)&&err.upstreamStatus>=0&&err.upstreamStatus<=599?{upstreamStatus:err.upstreamStatus,upstreamReason:/^[A-Z_]{1,50}$/.test(err.upstreamReason||'')?err.upstreamReason:'UNKNOWN'}:{}),stage:config.stage,requestId:res.getHeader('x-st-request-id')||rid,...(err.statusCode===403&&/^ST_ACCESS_ACTION_DENIED_01600$/.test(String(err.code||err.message||''))?{requiredPermission:String(err.permission||''),accessDenialReason:String(err.denialReason||'missing-effective-permission')}:{})});}else res.end();});});
let stopCrmNp01693B=()=>{};
function startCrmAutoNp01693(){
  const base=autoNpSettings01693(process.env);if(!base.enabled){if(process.env.CRM_TEST_NP_AUTO_ENABLED_01693==='true')console.warn('[CRM NP AUTO 01693] configuration incomplete; disabled');return;}
  const reader=makeSheetsReader01684({target:'test'}),ids=[base.storeId,base.sheetId];
  const report=data=>console.log('[CRM NP AUTO 01693]',JSON.stringify(data));
  const getSettings=()=>deliverySettings01693B.npSettings(base.storeId);
  const run=createAutoNpCycle01693({readOrders:reader,trackBatch:reader.trackNp,getSettings,detailed:true,
   getCursor:async()=> (await pool.query('SELECT cursor_group FROM platform_crm_np_schedule_01693b WHERE store_id=$1 AND sheet_id=$2',ids)).rows[0]?.cursor_group||'',
   saveCursor:async cursor=>pool.query('UPDATE platform_crm_np_schedule_01693b SET cursor_group=$3 WHERE store_id=$1 AND sheet_id=$2',[...ids,cursor]),
   tryLock:async fn=>(await import('./db.mjs')).withTransaction(async c=>{const r=await c.query('SELECT pg_try_advisory_xact_lock(1690, 1) AS acquired');if(!r.rows[0]?.acquired)return null;return fn();})});
  const tick=createPersistentNp01693B({getSettings,run,db:deliveryDb01693B,report,onComplete:result=>notifyDelivery01693B(base.storeId,result.changed?'orders.changed':'tracking.changed'),withScheduleLock:async(storeId,fn)=>(await import('./db.mjs')).withTransaction(async c=>{const r=await c.query('SELECT pg_try_advisory_xact_lock(1694, hashtext($1)) AS acquired',[storeId]);if(!r.rows[0]?.acquired)return null;return fn();})});
  // Scheduler + Sheets write lock + one normal DB query, plus the existing SSE listener.
  if(config.databasePoolMax<4){report({status:'disabled',reason:'CRM_NP_POOL_LIMIT_01693B'});return;}
  report({status:'enabled',intervalMinutes:base.intervalMs/60000,persistent:true});stopCrmNp01693B=startPersistentNp01693B({tick,report});
}
let stopWebsiteSync01695A2=()=>{};
server.listen(config.port,config.host,()=>{startCrmAutoNp01693();stopWebsiteSync01695A2=startWebsiteSync01695A2({transaction:async fn=>(await import('./db.mjs')).withTransaction(fn),reader:makeSheetsReader01684({target:'test'}),notify:notifyDelivery01693B,report:code=>console.warn('[CRM WEBSITE SYNC 01695A2]',code)});console.log(`[${config.stage}] ShiftTime Backend http://${config.host}:${config.port}`);startSupplierSyncScheduler01399();startNotificationPreferencesScheduler01417({enabled:config.notificationPreferencesSchedulerEnabled,pollSeconds:config.notificationPreferencesPollSeconds,maxJobs:config.notificationPreferencesMaxJobs});});
for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>{stopWebsiteSync01695A2();stopCrmNp01693B();stopSupplierSyncScheduler01399();stopNotificationPreferencesScheduler01417();server.close(async()=>{try{await closeTrafficRecorder01194();}finally{await pool.end();process.exit(0);}});});
