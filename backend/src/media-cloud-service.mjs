// 01081 · Store-scoped cloud media orchestration. PostgreSQL stores metadata only; bytes live in R2/S3.
import crypto from 'node:crypto';
import {mediaObjectKey01622} from './media-object-key-01622.mjs';
import {withClient,withTransaction} from './db.mjs';
import {config} from './config.mjs';
import {assertStorageProvider01081} from './storage-provider-contract.mjs';
import {createS3CompatibleStorageProvider01081} from './storage-providers/s3-compatible-storage-provider.mjs';
import {recordStorageTraffic01206} from './traffic-integration-01201.mjs';
function str(v){return String(v??'').trim();}
function n(v,f=0){const x=Number(v);return Number.isFinite(x)?x:f;}
function safeName(v='file'){return str(v).replace(/[\\/:*?"<>|\u0000-\u001f]+/g,'-').replace(/\s+/g,' ').trim().slice(0,180)||'file';}
function safeSegment(v='x'){return str(v).replace(/[^a-zA-Z0-9._-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,100)||'x';}
function kind(v,mime=''){const k=str(v);if(['image','video','document'].includes(k))return k;const m=str(mime).toLowerCase();return m.startsWith('image/')?'image':m.startsWith('video/')?'video':'document';}
function allowedMime(mime){const m=str(mime).toLowerCase();return m.startsWith('image/')||m.startsWith('video/')||m==='application/pdf';}
function validHash(v){return /^[a-f0-9]{64}$/i.test(str(v))?str(v).toLowerCase():'';}
function uid(prefix='mediaasset'){return `${prefix}_${crypto.randomUUID().replace(/-/g,'').slice(0,22)}`;}
function storageProvider(){const type=config.mediaStorageProvider;if(!['r2','s3','s3-compatible'].includes(type))return null;return assertStorageProvider01081(createS3CompatibleStorageProvider01081({providerType:type,endpoint:config.mediaS3Endpoint,region:config.mediaS3Region,bucket:config.mediaS3Bucket,accessKeyId:config.mediaS3AccessKeyId,secretAccessKey:config.mediaS3SecretAccessKey,publicBaseUrl:config.mediaPublicBaseUrl,uploadExpiresIn:config.mediaUploadUrlTtlSeconds,downloadExpiresIn:config.mediaDownloadUrlTtlSeconds,forcePathStyle:config.mediaS3ForcePathStyle}));}
const provider=storageProvider();
function requireProvider(){if(!provider||!provider.isConfigured())throw Object.assign(new Error('Cloud media storage is not configured. Set MEDIA_STORAGE_PROVIDER + S3/R2 credentials on backend.'),{statusCode:503});return provider;}
function deliveryPath(assetId){return `/api/v1/public/media/${encodeURIComponent(assetId)}`;}
const objectKey=mediaObjectKey01622;
function mapAsset(row){if(!row)return null;return {id:row.id,accountId:row.accountId,workspaceId:row.workspaceId,storeId:row.storeId,provider:row.provider,bucket:row.bucket,objectKey:row.objectKey,kind:row.kind,fileName:row.fileName,mimeType:row.mimeType,sizeBytes:n(row.sizeBytes),width:n(row.width),height:n(row.height),sha256:row.sha256||'',etag:row.etag||'',status:row.status,publicUrl:row.publicUrl||'',url:deliveryPath(row.id),metadata:row.metadata||{},createdAt:row.createdAt,updatedAt:row.updatedAt,completedAt:row.completedAt,deletedAt:row.deletedAt};}
const ASSET_SELECT=`SELECT id,account_id "accountId",workspace_id "workspaceId",store_id "storeId",provider,bucket,object_key "objectKey",kind,file_name "fileName",mime_type "mimeType",size_bytes "sizeBytes",width,height,sha256,etag,status,public_url "publicUrl",metadata,created_at "createdAt",updated_at "updatedAt",completed_at "completedAt",deleted_at "deletedAt" FROM media_cloud_assets`;
async function event(client,assetId,storeId,type,payload={}){await client.query(`INSERT INTO media_asset_events(media_asset_id,store_id,event_type,payload) VALUES($1,$2,$3,$4::jsonb)`,[assetId,storeId,type,JSON.stringify(payload||{})]);}
export async function resolveAuthorizedMediaTrafficSite01206(scope,candidateSiteId=''){const siteId=str(candidateSiteId);if(!siteId)return '';return withClient(async client=>{const q=await client.query(`SELECT id FROM shifttime_builder_sites WHERE id=$1 AND account_id=$2 AND workspace_id=$3 AND store_id=$4 AND status<>'archived' LIMIT 1`,[siteId,scope.accountId,scope.workspaceId,scope.storeId]);return q.rowCount?str(q.rows[0].id):'';});}
function storageTrafficMode01206(row={}){const source=str(row?.metadata?.source);if(source.startsWith('backend-proxy-upload'))return {operation:'media.proxy-upload',trafficClass:'proxy-storage'};return {operation:'media.direct-upload',trafficClass:'direct-storage'};}
function recordStorageForAsset01206(scope,row,{storageBytes=0,statusCode=200,result='success'}={}){if(!row)return false;const mode=storageTrafficMode01206(row),info=provider?.getInfo?.()||{};return recordStorageTraffic01206({accountId:scope.accountId,workspaceId:scope.workspaceId,storeId:scope.storeId,actorUserId:scope.actorUserId||scope.userId||'',siteId:str(row?.metadata?.trafficSiteId)||str(scope.siteId),integration:info.type==='s3'?'s3':'r2',operation:mode.operation,trafficClass:mode.trafficClass,assetId:row.id,objectKey:row.objectKey,contentType:row.mimeType,fileName:row.fileName,storageBytes,statusCode,result});}
export function getCloudMediaStorageInfo01081(){const info=provider?.getInfo?.()||{type:config.mediaStorageProvider||'disabled',name:'disabled',configured:false,bucket:'',region:'',endpointHost:'',publicDelivery:false};return {...info,stage:'01081',maxUploadBytes:config.mediaMaxUploadBytes,binaryDatabaseStorage:false,metadataDatabase:'postgresql'};}
export async function listAuthorizedCloudMediaAssets01081(scope){return withClient(async client=>{const q=await client.query(`${ASSET_SELECT} WHERE store_id=$1 AND status<>'deleted' ORDER BY created_at DESC LIMIT 500`,[scope.storeId]);return {storage:getCloudMediaStorageInfo01081(),assets:q.rows.map(mapAsset)};});}
export async function beginAuthorizedCloudMediaUpload01081(scope,input={}){const p=requireProvider();const fileName=safeName(input.fileName),mimeType=str(input.mimeType||input.mime)||'application/octet-stream',sizeBytes=Math.max(0,Math.trunc(n(input.sizeBytes??input.size))),sha256=validHash(input.sha256),k=kind(input.kind,mimeType);if(!allowedMime(mimeType))throw Object.assign(new Error(`Media MIME is not allowed: ${mimeType}`),{statusCode:415});if(!sizeBytes||sizeBytes>config.mediaMaxUploadBytes)throw Object.assign(new Error(`Media size must be 1..${config.mediaMaxUploadBytes} bytes.`),{statusCode:413});if(!sha256)throw Object.assign(new Error('sha256 is required for cloud media upload.'),{statusCode:400});return withTransaction(async client=>{const existing=await client.query(`${ASSET_SELECT} WHERE store_id=$1 AND sha256=$2 AND size_bytes=$3 AND status='ready' LIMIT 1 FOR SHARE`,[scope.storeId,sha256,sizeBytes]);if(existing.rowCount){const asset=mapAsset(existing.rows[0]);await event(client,asset.id,scope.storeId,'media.asset.reused',{sha256,sizeBytes});return {reused:true,asset,upload:null};}const assetId=uid(),key=objectKey(scope,{assetId,fileName,folder:str(input.folder),productId:str(input.productId)});await client.query(`INSERT INTO media_cloud_assets(id,account_id,workspace_id,store_id,provider,bucket,object_key,kind,file_name,mime_type,size_bytes,sha256,status,metadata) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'uploading',$13::jsonb)`,[assetId,scope.accountId,scope.workspaceId,scope.storeId,p.getInfo().type,p.getInfo().bucket,key,k,fileName,mimeType,sizeBytes,sha256,JSON.stringify({source:'browser-direct-upload-01081',folder:str(input.folder),productId:str(input.productId),trafficSiteId:str(scope.siteId),uploadedByUserId01621:str(scope.actorUserId)})]);await event(client,assetId,scope.storeId,'media.upload.prepared',{sizeBytes,mimeType,sha256});const upload=await p.createUploadUrl({key,mimeType});const asset=mapAsset((await client.query(`${ASSET_SELECT} WHERE id=$1`,[assetId])).rows[0]);return {reused:false,asset,upload};});}
export async function completeAuthorizedCloudMediaUpload01081(scope,assetId,input={}){
  const p=requireProvider(),id=str(assetId);
  const initial=await withClient(async client=>(await client.query(`${ASSET_SELECT} WHERE id=$1 AND store_id=$2 LIMIT 1`,[id,scope.storeId])).rows[0]||null);
  if(!initial)throw Object.assign(new Error('Media asset not found.'),{statusCode:404});
  if(initial.status==='ready')return {asset:mapAsset(initial),verified:true,repeated:true};
  if(initial.status!=='uploading')throw Object.assign(new Error(`Media asset cannot complete from status ${initial.status}.`),{statusCode:409});
  let head;
  try{head=await p.headObject({key:initial.objectKey});}
  catch(e){
    await withTransaction(async client=>{await client.query(`UPDATE media_cloud_assets SET status='failed',metadata=metadata||$2::jsonb,updated_at=now() WHERE id=$1 AND status='uploading'`,[id,JSON.stringify({completeError:e.message||String(e)})]);await event(client,id,scope.storeId,'media.upload.verify_failed',{error:e.message||String(e)});});
    recordStorageForAsset01206(scope,initial,{storageBytes:0,statusCode:409,result:'failed'});
    throw Object.assign(new Error(`Uploaded object verification failed: ${e.message||e}`),{statusCode:409});
  }
  if(Number(head.sizeBytes)!==Number(initial.sizeBytes)){
    await withTransaction(async client=>{await client.query(`UPDATE media_cloud_assets SET status='failed',metadata=metadata||$2::jsonb,updated_at=now() WHERE id=$1 AND status='uploading'`,[id,JSON.stringify({verifyMismatch:'size',expected:Number(initial.sizeBytes),actual:Number(head.sizeBytes)})]);await event(client,id,scope.storeId,'media.upload.verify_failed',{reason:'size-mismatch',expected:Number(initial.sizeBytes),actual:Number(head.sizeBytes)});});
    recordStorageForAsset01206(scope,initial,{storageBytes:head.sizeBytes,statusCode:409,result:'failed'});
    throw Object.assign(new Error(`Uploaded size mismatch: expected ${initial.sizeBytes}, got ${head.sizeBytes}.`),{statusCode:409});
  }
  const mime=str(head.mimeType)||initial.mimeType;
  if(initial.mimeType&&mime&&initial.mimeType!==mime){
    await withTransaction(async client=>{await client.query(`UPDATE media_cloud_assets SET status='failed',metadata=metadata||$2::jsonb,updated_at=now() WHERE id=$1 AND status='uploading'`,[id,JSON.stringify({verifyMismatch:'mime',expected:initial.mimeType,actual:mime})]);await event(client,id,scope.storeId,'media.upload.verify_failed',{reason:'mime-mismatch',expected:initial.mimeType,actual:mime});});
    recordStorageForAsset01206(scope,{...initial,mimeType:mime},{storageBytes:head.sizeBytes,statusCode:409,result:'failed'});
    throw Object.assign(new Error(`Uploaded MIME mismatch: expected ${initial.mimeType}, got ${mime}.`),{statusCode:409});
  }
  const width=Math.max(0,Math.trunc(n(input.width))),height=Math.max(0,Math.trunc(n(input.height)));
  const result=await withTransaction(async client=>{
    await client.query(`SELECT pg_advisory_xact_lock(hashtextextended($1,0))`,[`${scope.storeId}:${initial.sha256}:${initial.sizeBytes}`]);
    const q=await client.query(`${ASSET_SELECT} WHERE id=$1 AND store_id=$2 FOR UPDATE`,[id,scope.storeId]);
    if(!q.rowCount)throw Object.assign(new Error('Media asset not found.'),{statusCode:404});
    const row=q.rows[0];
    if(row.status==='ready')return {asset:mapAsset(row),verified:true,repeated:true};
    if(row.status!=='uploading')throw Object.assign(new Error(`Media asset cannot complete from status ${row.status}.`),{statusCode:409});
    const dupe=await client.query(`${ASSET_SELECT} WHERE store_id=$1 AND sha256=$2 AND size_bytes=$3 AND status='ready' AND id<>$4 LIMIT 1 FOR SHARE`,[scope.storeId,row.sha256,row.sizeBytes,id]);
    if(dupe.rowCount){const existing=mapAsset(dupe.rows[0]);await client.query(`UPDATE media_cloud_assets SET status='failed',metadata=metadata||$2::jsonb,updated_at=now() WHERE id=$1`,[id,JSON.stringify({duplicateOf:existing.id,cleanupPending:true})]);await event(client,id,scope.storeId,'media.upload.duplicate_race',{duplicateOf:existing.id});return {asset:existing,verified:true,reused:true,cleanupKey:row.objectKey,duplicateAssetId:id};}
    const publicUrl=p.publicUrl?.(row.objectKey)||'';
    await client.query(`UPDATE media_cloud_assets SET status='ready',width=$2,height=$3,mime_type=$4,etag=$5,public_url=$6,metadata=metadata||$7::jsonb,completed_at=now(),updated_at=now() WHERE id=$1`,[id,width,height,mime,head.etag||'',publicUrl,JSON.stringify({verifiedBy:'head-object-01081',headLastModified:head.lastModified||'',clientLastModified:n(input.lastModified),originalFileName:str(input.originalFileName)})]);
    if(row.kind==='image')await client.query(`INSERT INTO media_asset_derivatives(id,media_asset_id,derivative_kind,width,height,mime_type,status,metadata) VALUES($1,$2,'thumbnail',640,0,'image/webp','pending',$3::jsonb) ON CONFLICT(media_asset_id,derivative_kind,width,height) DO NOTHING`,[uid('derivative'),id,JSON.stringify({foundation:'01081',generator:'future-worker'})]);
    await event(client,id,scope.storeId,'media.upload.completed',{sizeBytes:head.sizeBytes,mimeType:mime,width,height,etag:head.etag||''});
    const out=(await client.query(`${ASSET_SELECT} WHERE id=$1`,[id])).rows[0];
    return {asset:mapAsset(out),verified:true,repeated:false};
  });
  recordStorageForAsset01206(scope,{...initial,mimeType:mime},{storageBytes:head.sizeBytes,statusCode:200,result:'success'});
  if(result.cleanupKey){
    try{await p.deleteObject({key:result.cleanupKey});await withTransaction(async client=>{await client.query(`UPDATE media_cloud_assets SET status='deleted',deleted_at=now(),metadata=metadata||$2::jsonb,updated_at=now() WHERE id=$1`,[result.duplicateAssetId,JSON.stringify({cleanupPending:false,duplicateCleanup:'deleted'})]);await event(client,result.duplicateAssetId,scope.storeId,'media.upload.duplicate_cleaned',{duplicateOf:result.asset.id});});}
    catch(e){await withTransaction(async client=>{await client.query(`UPDATE media_cloud_assets SET metadata=metadata||$2::jsonb,updated_at=now() WHERE id=$1`,[result.duplicateAssetId,JSON.stringify({cleanupPending:true,cleanupError:e.message||String(e)})]);await event(client,result.duplicateAssetId,scope.storeId,'media.upload.duplicate_cleanup_failed',{error:e.message||String(e)});});}
    delete result.cleanupKey;delete result.duplicateAssetId;
  }
  return result;
}
export function validateProxyMediaUpload01108(input={},bytes=Buffer.alloc(0)){const fileName=safeName(input.fileName),mimeType=str(input.mimeType||input.mime).toLowerCase(),sizeBytes=Buffer.isBuffer(bytes)?bytes.length:Number(bytes?.byteLength)||0;if(!mimeType.startsWith('image/'))return {ok:false,statusCode:415,error:`Tables media proxy accepts images only: ${mimeType||'unknown MIME'}`,fileName,mimeType,sizeBytes};if(!sizeBytes)return {ok:false,statusCode:400,error:'Image body is empty.',fileName,mimeType,sizeBytes};if(sizeBytes>config.mediaMaxUploadBytes)return {ok:false,statusCode:413,error:`Media size must be 1..${config.mediaMaxUploadBytes} bytes.`,fileName,mimeType,sizeBytes};return {ok:true,fileName,mimeType,sizeBytes};}
export async function uploadAuthorizedCloudMediaBytes01108(scope,input={},bytes=Buffer.alloc(0)){
  const p=requireProvider(),checked=validateProxyMediaUpload01108(input,bytes);
  if(!checked.ok)throw Object.assign(new Error(checked.error),{statusCode:checked.statusCode});
  const sha256=crypto.createHash('sha256').update(bytes).digest('hex'),width=Math.max(0,Math.trunc(n(input.width))),height=Math.max(0,Math.trunc(n(input.height))),lastModified=n(input.lastModified),folder=str(input.folder)||'tables',fileName=checked.fileName,mimeType=checked.mimeType,sizeBytes=checked.sizeBytes;
  const prepared=await withTransaction(async client=>{
    const existing=await client.query(`${ASSET_SELECT} WHERE store_id=$1 AND sha256=$2 AND size_bytes=$3 AND status='ready' LIMIT 1 FOR SHARE`,[scope.storeId,sha256,sizeBytes]);
    if(existing.rowCount){const asset=mapAsset(existing.rows[0]);await event(client,asset.id,scope.storeId,'media.asset.reused',{sha256,sizeBytes,transport:'backend-proxy-01108-603'});return {reused:true,asset};}
    const assetId=uid(),key=objectKey(scope,{assetId,fileName,folder});
    await client.query(`INSERT INTO media_cloud_assets(id,account_id,workspace_id,store_id,provider,bucket,object_key,kind,file_name,mime_type,size_bytes,sha256,status,metadata) VALUES($1,$2,$3,$4,$5,$6,$7,'image',$8,$9,$10,$11,'uploading',$12::jsonb)`,[assetId,scope.accountId,scope.workspaceId,scope.storeId,p.getInfo().type,p.getInfo().bucket,key,fileName,mimeType,sizeBytes,sha256,JSON.stringify({source:'backend-proxy-upload-01108-603',folder,trafficSiteId:str(scope.siteId),uploadedByUserId01621:str(scope.actorUserId)})]);
    await event(client,assetId,scope.storeId,'media.upload.proxy_prepared',{sizeBytes,mimeType,sha256,folder});
    const asset=mapAsset((await client.query(`${ASSET_SELECT} WHERE id=$1`,[assetId])).rows[0]);return {reused:false,asset};
  });
  if(prepared.reused)return {reused:true,verified:true,proxy:true,asset:prepared.asset};
  try{await p.putObject({key:prepared.asset.objectKey,body:bytes,mimeType});await withTransaction(async client=>{await event(client,prepared.asset.id,scope.storeId,'media.upload.proxy_put',{sizeBytes,mimeType});});}
  catch(error){
    await withTransaction(async client=>{await client.query(`UPDATE media_cloud_assets SET status='failed',metadata=metadata||$2::jsonb,updated_at=now() WHERE id=$1 AND status='uploading'`,[prepared.asset.id,JSON.stringify({proxyUploadError:error?.message||String(error)})]);await event(client,prepared.asset.id,scope.storeId,'media.upload.proxy_failed',{error:error?.message||String(error)});});
    recordStorageForAsset01206(scope,{...prepared.asset,metadata:{...(prepared.asset.metadata||{}),source:'backend-proxy-upload-01108-603',trafficSiteId:str(scope.siteId)}},{storageBytes:0,statusCode:Number(error?.statusCode)||502,result:'failed'});
    throw Object.assign(new Error(`Backend media proxy upload failed: ${error?.message||error}`),{statusCode:Number(error?.statusCode)||502});
  }
  const completed=await completeAuthorizedCloudMediaUpload01081(scope,prepared.asset.id,{width,height,lastModified,originalFileName:fileName});
  return {...completed,reused:!!completed.reused,verified:true,proxy:true};
}

export async function deleteAuthorizedCloudMediaAsset01081(scope,assetId){const p=requireProvider();const id=str(assetId);return withTransaction(async client=>{const q=await client.query(`${ASSET_SELECT} WHERE id=$1 AND store_id=$2 FOR UPDATE`,[id,scope.storeId]);if(!q.rowCount)return {deleted:false,reason:'not-found'};const row=q.rows[0];if(row.status==='deleted')return {deleted:true,reason:'already-deleted'};const linked=await client.query('SELECT snapshot FROM commerce_store_snapshots WHERE store_id=$1',[scope.storeId]);const media=linked.rows[0]?.snapshot?.media||[];if(Array.isArray(media)&&media.some(m=>m?.metadata?.assetId===id||m?.metadata?.thumbnailAsset01343?.metadata?.assetId===id||m?.metadata?.objectKey===row.objectKey||m?.metadata?.thumbnailAsset01343?.metadata?.objectKey===row.objectKey||String(m?.url||'').split('?')[0].endsWith('/api/v1/public/media/'+id)))throw Object.assign(new Error('Файл використовується в медіатеці. Спочатку від’єднайте його.'),{statusCode:409});await p.deleteObject({key:row.objectKey});await client.query(`UPDATE media_cloud_assets SET status='deleted',deleted_at=now(),updated_at=now() WHERE id=$1`,[id]);await event(client,id,scope.storeId,'media.asset.deleted',{objectKey:row.objectKey});return {deleted:true,reason:'deleted'};});}
export async function getPublicCloudMediaDelivery01081(assetId){const p=requireProvider();return withClient(async client=>{const q=await client.query(`${ASSET_SELECT} WHERE id=$1 AND status='ready' LIMIT 1`,[str(assetId)]);if(!q.rowCount)throw Object.assign(new Error('Media not found.'),{statusCode:404});const row=q.rows[0];const delivery=await p.createReadUrl({key:row.objectKey});return {asset:mapAsset(row),...delivery};});}

// 01696B123: same cloud asset / delivery URL; staged object and atomic snapshot update.
import {moderationHash,moderationError,webpDimensions,prepareModeration,updateModerationSnapshot} from './media-moderation-core-01696b123.mjs';
import {loadAuthorizedStorageReferenceState01210} from './storage-reference-resolvers-01210.mjs';
async function moderationRecord01696B123(client,scope,id,lock=false,allowSketch=false){
 const q=await client.query('SELECT snapshot,revision FROM commerce_store_snapshots WHERE store_id=$1'+(lock?' FOR UPDATE':''),[scope.storeId]);if(!q.rowCount)throw moderationError('Магазин не знайдено.',404);
 const {snapshot,revision}=q.rows[0],ctx=prepareModeration(snapshot,id,{allowSketch});
 const a=await client.query(`${ASSET_SELECT} WHERE id=$1 AND account_id=$2 AND workspace_id=$3 AND store_id=$4 AND status='ready'`+(lock?' FOR UPDATE':''),[ctx.assetId,scope.accountId,scope.workspaceId,scope.storeId]);const row=a.rows[0];if(!row||row.kind!=='image')throw moderationError('Хмарний файл недоступний.',404);return {...ctx,row,snapshot,revision:Number(revision)};
}
// 01696D8: scoped binary read for extraction, separate from destructive moderation.
import {selectDrawingSourceD8,readDrawingBytesD8} from './media-drawing-source-01696d8.mjs';
export async function readDrawingSource01696D8(scope,id){
 const p=requireProvider();
 const {ctx,row}=await withClient(async client=>{
  const q=await client.query('SELECT snapshot FROM commerce_store_snapshots WHERE store_id=$1',[scope.storeId]);
  const ctx=selectDrawingSourceD8(q.rows[0]?.snapshot,id);
  const a=await client.query(`${ASSET_SELECT} WHERE id=$1 AND account_id=$2 AND workspace_id=$3 AND store_id=$4 AND status='ready'`,[ctx.assetId,scope.accountId,scope.workspaceId,scope.storeId]);
  return {ctx,row:a.rows[0]};
 });
 return readDrawingBytesD8(ctx,row,scope,p,config.mediaMaxUploadBytes);
}
export async function readModerationSource01696B123(scope,id,info=false){const p=requireProvider(),ctx=await withClient(c=>moderationRecord01696B123(c,scope,id,false,info));const h=await p.headObject({key:ctx.row.objectKey});if(info)return {sizeBytes:h.sizeBytes,mimeType:h.mimeType,assetId:ctx.assetId};if(!/^image\/(jpeg|png|webp|avif|bmp)$/i.test(h.mimeType))throw moderationError('Формат не підтримує безпечне стиснення.',415);return {bytes:await p.readObject01696B123({key:ctx.row.objectKey,limit:Math.min(config.mediaMaxUploadBytes,32*1024*1024)}),mimeType:h.mimeType};}
export async function replaceModerationSource01696B123(scope,id,input,bytes){
 const p=requireProvider(),dims=webpDimensions(bytes);if(bytes.length>2*1024*1024)throw moderationError('Новий WebP перевищує 2 МБ.',413);
 const before=await withClient(c=>moderationRecord01696B123(c,scope,id));if(before.revision!==Number(input.revision))throw moderationError('Медіатека змінилася. Оновіть сторінку.');
 const oldKey=before.row.objectKey,sourceHead=await p.headObject({key:oldKey});if(!/^image\/(jpeg|png|webp|avif|bmp)$/i.test(sourceHead.mimeType))throw moderationError('Формат не підтримує безпечне стиснення.',415);const old=await p.readObject01696B123({key:oldKey,limit:Math.min(config.mediaMaxUploadBytes,32*1024*1024)});
 if(moderationHash(old)!==input.sourceHash)throw moderationError('Вихідне зображення змінилося.');if(bytes.length>=old.length)throw moderationError('Нове фото не менше за старе. Старе залишено.');
 const newKey=oldKey.replace(/\.[^/.]+$/,'')+'-optimized-'+crypto.randomUUID()+'.webp';const sha256=moderationHash(bytes);
 // Do not remove the staged object on an ambiguous commit result. It is safer to leave an orphan than to break an asset.
 await p.putObject({key:newKey,body:bytes,mimeType:'image/webp'});const head=await p.headObject({key:newKey});if(head.sizeBytes!==bytes.length||head.mimeType!=='image/webp'||moderationHash(await p.readObject01696B123({key:newKey,limit:2*1024*1024}))!==sha256)throw moderationError('Сервер не підтвердив новий файл.',502);
 const result=await withTransaction(async client=>{const cur=await moderationRecord01696B123(client,scope,id,true);if(cur.revision!==before.revision||cur.row.objectKey!==oldKey)throw moderationError('Медіатека змінилася під час обробки.');const currentHead=await p.headObject({key:oldKey});if(currentHead.sizeBytes!==old.length||moderationHash(await p.readObject01696B123({key:oldKey,limit:Math.min(config.mediaMaxUploadBytes,32*1024*1024)}))!==input.sourceHash)throw moderationError('Вихідний файл змінився.');
 const asset={objectKey:newKey,publicUrl:p.publicUrl(newKey),sha256,etag:head.etag,sizeBytes:bytes.length};
 await client.query(`UPDATE media_cloud_assets SET object_key=$2,mime_type='image/webp',size_bytes=$3,width=$4,height=$5,sha256=$6,etag=$7,public_url=$8,updated_at=now() WHERE id=$1`,[cur.assetId,newKey,bytes.length,dims.width,dims.height,sha256,head.etag,asset.publicUrl]);
 const next=updateModerationSnapshot(cur.snapshot,cur.assetId,asset,dims,cur.revision);await client.query('UPDATE commerce_store_snapshots SET snapshot=$2::jsonb,revision=$3,updated_at=now() WHERE store_id=$1',[scope.storeId,JSON.stringify(next),next.revision]);await event(client,cur.assetId,scope.storeId,'media.asset.moderated.01696b123',{oldKey,newKey,beforeBytes:old.length,afterBytes:bytes.length});await client.query(`INSERT INTO commerce_outbox(account_id,workspace_id,store_id,event_type,aggregate_type,aggregate_id,payload) VALUES($1,$2,$3,'commerce.media.moderated.01696b123','commerce-snapshot',$3,$4::jsonb)`,[scope.accountId,scope.workspaceId,scope.storeId,JSON.stringify({mediaId:id,revision:next.revision})]);return {assetId:cur.assetId,revision:next.revision,beforeBytes:old.length,afterBytes:bytes.length};});
 // Public/direct object URLs can exist outside the current project; never delete such objects automatically.
 let oldDeleted=false,retainedReason='Публічна адреса або пряма прив’язка; старий файл залишено.';
 if(!before.row.publicUrl&&!p.getInfo().publicDelivery){try{const refs=await loadAuthorizedStorageReferenceState01210(scope);const other=refs.references.some(x=>x.objectKey===oldKey)||refs.mediaAssets.some(x=>x.objectKey===oldKey)||refs.derivativeAssets.some(x=>x.objectKey===oldKey);if(!other){await p.deleteObject({key:oldKey});oldDeleted=true;retainedReason='';}}catch(e){retainedReason='Не вдалося безпечно перевірити або видалити старий файл.';}}
 return {...result,oldDeleted,retainedReason};
}
