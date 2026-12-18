// Original 00084 status list and AP head-row write. Validate AW, TTN, current status.
export const UKR_POST_STATUSES=Object.freeze(['Створено ТТН УП','Прийнято у відділенні','Надіслано','В дорозі','Прибуло у відділення','Отримано','Відмова','Повернення']);
const str=v=>String(v??'').trim();
const err=(code,statusCode)=>Object.assign(new Error(code),{statusCode});
export function planUkrStatus01692(values,input){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!['orderGroup','expectedStatus','expectedTtn','status'].includes(k))||!['orderGroup','expectedStatus','expectedTtn','status'].every(k=>typeof input[k]==='string')||!/^\d{1,20}$/.test(input.orderGroup)||!/^\d{12}$/.test(input.expectedTtn)||input.expectedStatus.length>200||!UKR_POST_STATUSES.includes(input.status))throw err('CRM_STATUS_INVALID_01692',400);
 if(!Array.isArray(values)||values.some(r=>!Array.isArray(r)))throw err('CRM_SHEETS_INVALID_RESPONSE_01684',502);
 const matches=values.map((r,i)=>({r,n:i+3})).filter(x=>str(x.r[48])===input.orderGroup);
 if(!matches.length)throw err('CRM_ORDER_NOT_FOUND_01690',404);
 const {r,n}=matches[0];
 if(!str(r[0])||matches.slice(1).some((x,i)=>str(x.r[0])||x.n!==n+i+1))throw err('CRM_ORDER_AMBIGUOUS_01690',409);
 if(str(r[39]).replace(/\s+/g,'')!==input.expectedTtn||str(r[41])!==input.expectedStatus)throw err('CRM_STATUS_CONFLICT_01692',409);
 return {status:input.status,data:input.status===input.expectedStatus?[]:[{range:`'Замовлення'!AP${n}`,values:[[input.status]]}]};
}
