import crypto from 'node:crypto';
export const moderationHash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
export const moderationError=(message,statusCode=409)=>Object.assign(new Error(message),{statusCode});
export function mediaAssetId(m){const url=String(m?.url||'');const id=url.match(/\/api\/v1\/public\/media\/([\w.-]+)(?:[?#]|$)/)?.[1];return id&&(!m.metadata?.assetId||m.metadata.assetId===id)?id:'';}
// Inspect RIFF framing and non-animated WebP bitstream dimensions; no trust in client dimensions.
export function webpDimensions(bytes){
 const fail=()=>{throw moderationError('Неприпустимий або анімований WebP.',415);};
 if(!Buffer.isBuffer(bytes)||bytes.length<30||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP'||bytes.readUInt32LE(4)+8!==bytes.length)fail();
 let dims=null,canvas=null,count=0;
 for(let p=12;p+8<=bytes.length;){const kind=bytes.toString('ascii',p,p+4),len=bytes.readUInt32LE(p+4),start=p+8,end=start+len;if(end+(len%2)>bytes.length)fail();
  if(kind==='ANIM'||kind==='ANMF')fail();
  if(kind==='VP8X'){if(len!==10||(bytes[start]&2))fail();canvas={width:1+bytes.readUIntLE(start+4,3),height:1+bytes.readUIntLE(start+7,3)};}
  if(kind==='VP8 '){if(len<10||(bytes[start]&1)||bytes.readUIntLE(start+3,3)!==0x2a019d)fail();dims={width:bytes.readUInt16LE(start+6)&16383,height:bytes.readUInt16LE(start+8)&16383};count++;}
  if(kind==='VP8L'){if(len<5||bytes[start]!==0x2f)fail();const bits=bytes.readUInt32LE(start+1);dims={width:1+(bits&0x3fff),height:1+((bits>>>14)&0x3fff)};count++;}
  p=end+(len%2);if(p===bytes.length)break;if(p+8>bytes.length)fail();
 }
 if(count!==1||!dims?.width||!dims.height||Math.max(dims.width,dims.height)>3200||(canvas&&(canvas.width!==dims.width||canvas.height!==dims.height)))fail();return dims;
}
export function prepareModeration(snapshot,id,{allowSketch=false}={}){const media=(snapshot?.media||[]).find(m=>m.id===id);if(!media||media.kind!=='image')throw moderationError('Фото не знайдено.',404);const assetId=mediaAssetId(media);if(!assetId)throw moderationError('Фото не має стабільної адреси хмарного сховища. Перезапис заблоковано.');const aliases=snapshot.media.filter(m=>mediaAssetId(m)===assetId||m.metadata?.assetId===assetId);if(!allowSketch&&aliases.some(m=>['sketch','drawing'].includes(m.smartMedia01696B12?.kind)))throw moderationError('Виробничий ескіз: оригінал захищено від незворотного стиснення.');if(aliases.some(m=>mediaAssetId(m)!==assetId))throw moderationError('Є прямі посилання на файл. Перезапис заблоковано.');return {media,assetId,aliases};}
export function updateModerationSnapshot(snapshot,assetId,asset,dims,revision){const now=new Date().toISOString();return {...snapshot,revision:revision+1,updatedAt:now,media:snapshot.media.map(m=>mediaAssetId(m)!==assetId?m:{...m,mime:'image/webp',width:dims.width,height:dims.height,updatedAt:now,metadata:{...m.metadata,assetId,objectKey:asset.objectKey,publicUrl:asset.publicUrl||'',assetHash:asset.sha256,etag:asset.etag,size:asset.sizeBytes,optimizedSize:asset.sizeBytes,optimizedSize01396:asset.sizeBytes,optimizationProfile01343:'photo',moderatedAt01696B123:now}})};}
