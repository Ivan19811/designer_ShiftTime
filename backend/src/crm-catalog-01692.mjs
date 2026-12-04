// Original ПРАЙС contract: header aliases, explicit accessory targets and sale prices.
// Do not expose purchase prices, supplier fields or arbitrary spreadsheet columns.
const aliases=[['категорія'],['підкатегорія','підкатегорія-товар','товар','назва'],['розмір','d','ø','size','діаметр'],['найменування'],['аксесуари категорії','маркер','мітка'],['аксесуари товару','аксесуари товарів'],['додатково','параметри аксесуарів додатково','параметри додатково','параметри аксесуарів'],['вартість','ціна','вартість продажу','price']];
const norm=v=>String(v??'').trim().toLowerCase().replace(/\s+/g,' ');
const text=v=>String(v??'').trim();
const fail=code=>{throw Object.assign(new Error(code),{statusCode:502});};
export function projectCatalog01692(values){
 if(!Array.isArray(values)||!values.length||values.some(r=>!Array.isArray(r)))fail('CRM_CATALOG_EMPTY_01692');
 const indices=aliases.map(names=>values[0].findIndex(h=>names.includes(norm(h))));
 if([0,1,2,7].some(i=>indices[i]<0))fail('CRM_CATALOG_HEADERS_01692');
 const map=Object.fromEntries(aliases.flatMap((names,i)=>names.map(name=>[name,i])));
 const cats=new Set(), subs=new Map(), sizes=new Map(), accessories=new Set(),full=[];let skipped=0;
 for(const raw of values.slice(1)){
  if(!raw.some(v=>text(v)))continue;
  const r=indices.map(i=>i<0?'':text(raw[i]));
  const [cat,sub,size,,marker,,,price]=r;
  const number=Number(price.replace(/грн|uah|₴/gi,'').replace(/\s/g,'').replace(',','.'));
  if(!cat||!sub||!size||!price||!Number.isFinite(number)||number<0){skipped++;continue;}
  // Numeric values here match the original category.js accessory and service price handling.
  r[7]=number;full.push(r);
  if(norm(marker)==='додатково')continue;
  if(norm(marker).includes('аксесуари')){accessories.add(sub);continue;}
  cats.add(cat);if(!subs.has(cat))subs.set(cat,new Set());subs.get(cat).add(sub);
  if(!sizes.has(sub))sizes.set(sub,new Set());sizes.get(sub).add(size);
 }
 if(!full.length)fail('CRM_CATALOG_NO_VALID_ROWS_01692');
 return {stage:'01692',categories:[...cats],subcategories:Object.fromEntries([...subs].map(([k,v])=>[k,[...v]])),sizes:Object.fromEntries([...sizes].map(([k,v])=>[k,[...v]])),accessories:[...accessories],full,colIdx:{...map,map},skipped};
}
