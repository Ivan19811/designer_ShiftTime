// Read-only sketch source. Never dereference an arbitrary browser-supplied URL or object key.
import {mediaAssetId,moderationError} from './media-moderation-core-01696b123.mjs';
export const MAX_DRAWING_SOURCE_BYTES_D8=30*1024*1024;
export function selectDrawingSourceD8(snapshot,id){
 const media=(snapshot?.media||[]).find(m=>m.id===id);
 if(!media||media.kind!=='image'||media.smartMedia01696B12?.kind!=='sketch')
  throw moderationError('Ескіз не знайдено в медіатеці магазину.',404);
 const canonical=mediaAssetId(media),legacy=String(media.metadata?.assetId||'');
 if(!canonical&&(!/^[\w.-]+$/.test(legacy)||/\/api\/v1\/public\/media\//.test(String(media.url||''))))
  throw moderationError('Ескіз не має підтвердженої хмарної прив’язки.',422);
 return {media,assetId:canonical||legacy,canonical:!!canonical};
}
export async function readDrawingBytesD8(ctx,row,scope,provider,limit=MAX_DRAWING_SOURCE_BYTES_D8){
 if(!row||row.id!==ctx.assetId||row.kind!=='image'||row.status!=='ready'||row.accountId!==scope.accountId||row.workspaceId!==scope.workspaceId||row.storeId!==scope.storeId||!row.objectKey)
  throw moderationError('Хмарний оригінал ескізу недоступний.',404);
 // Legacy direct delivery is accepted only when registered public URL matches the record.
 if(!ctx.canonical&&(!row.publicUrl||row.publicUrl!==ctx.media.url))
  throw moderationError('Адреса ескізу не відповідає хмарному файлу.',422);
 const max=Math.min(MAX_DRAWING_SOURCE_BYTES_D8,limit);
 const h=await provider.headObject({key:row.objectKey});
 const mime=String(h.mimeType||'').split(';')[0].trim().toLowerCase();
 if(!/^image\/(jpeg|png|webp|avif|bmp|gif)$/.test(mime))
  throw moderationError('Формат оригіналу не підтримується для відокремлення рисунка.',415);
 if(h.sizeBytes>max)throw moderationError('Оригінал перевищує допустимий розмір (до 30 МБ).',413);
 const bytes=await provider.readObject01696B123({key:row.objectKey,limit:max});
 if(!bytes.length||bytes.length>max)throw moderationError('Оригінал порожній або перевищує допустимий розмір.',bytes.length?413:422);
 return {bytes,mimeType:mime};
}
