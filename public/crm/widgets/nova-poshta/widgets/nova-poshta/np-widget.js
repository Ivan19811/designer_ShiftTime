// 01692A: original address fragment, form-local state, one authorized directory transport.
// No direct carrier requests, legacy Netlify functions, localStorage or shipment creation.
export function initNovaPoshtaWidget(root,{directory,signal,onChange=()=>{},initial=null,warehouseFilter=()=>true,notifyOnRestore=true,restoreCityRegion=false}){
 const q=id=>root.querySelector('[data-np-part="'+id+'"]')||root.querySelector('#'+id),city=q('np-city-input'),region=q('np-region-display'),district=q('region'),select=q('np-warehouse-select'),suggestions=q('np-city-suggestions');
 const status=document.createElement('span');status.className='text-sm np-directory-status';status.setAttribute('role','status');select.after(status);
 let timer,request,version=0,selectedCity=null,warehouses=[],legacy=null;
 const set=(id,value)=>{q(id).value=value??'';};
 const placeholder=(text)=>{select.replaceChildren(new Option(text,''));select.disabled=true;};
 const cancel=()=>{clearTimeout(timer);request?.abort();version++;};
 const hide=()=>{suggestions.replaceChildren();suggestions.classList.add('hidden');};
 function clearWarehouse(){warehouses=[];placeholder('Спочатку оберіть місто');for(const id of ['hidden-warehouse','hidden-street','hidden-warehouse-number','hidden-warehouse-type'])set(id,'');}
 function clearCity(){legacy=null;selectedCity=null;region.value='';set('hidden-city','');set('hidden-region','');clearWarehouse();}
 function begin(){cancel();request=new AbortController();return {seq:version,signal:AbortSignal.any([signal,request.signal])};}
 const active=(r)=>!r.signal.aborted&&r.seq===version;
 function selectWarehouse(){const w=warehouses.find(w=>w.ref===select.value);for(const id of ['hidden-warehouse','hidden-street','hidden-warehouse-number','hidden-warehouse-type'])set(id,'');if(!w)return;
  const text=w.name,lower=text.toLowerCase();let number=w.number?'№'+w.number:'';if(lower.includes('мобільне'))number='Мобільне відділення '+number;else if(lower.includes('склад'))number='СКЛАД '+number;else if(lower.includes('пункт'))number='ПУНКТ '+number;
  const type=lower.includes('поштомат')?'ПОШТОМАТ':lower.includes('до 10 кг')?'до 10 кг':lower.includes('до 30 кг')?'до 30 кг':'невідомий тип';
  set('hidden-warehouse',text);set('hidden-street',text.split(':').slice(1).join(':').trim()||w.address);set('hidden-warehouse-number',number);set('hidden-warehouse-type',type);
 }
 async function choose(c){const r=begin();hide();clearCity();selectedCity=c;city.value=c.name;region.value=c.region;set('hidden-city',c.name);set('hidden-region',c.region);placeholder('Завантаження відділень…');status.textContent='';onChange();
  try{const items=(await directory('warehouses',c.ref,r.signal)).filter(warehouseFilter);if(!active(r))return;warehouses=items;select.replaceChildren(new Option(items.length?'Оберіть відділення':'Відділень не знайдено',''),...items.map(w=>new Option(w.name,w.ref)));select.disabled=!items.length;if(!items.length)status.textContent='Відділень для цього населеного пункту не знайдено.';}
  catch(e){if(active(r)){placeholder('Відділення недоступні');status.textContent=message(e);}}
 }
 const message=e=>novaPoshtaDirectoryMessage(e); 
 function searchCity(notify=true){cancel();hide();clearCity();status.textContent='';if(notify)onChange();const value=city.value.trim();if(value.length<3){if(value)status.textContent='Введіть щонайменше 3 символи.';return;}status.textContent='Пошук населеного пункту…';const r=begin();timer=setTimeout(async()=>{
  try{const items=await directory('cities',value,r.signal);if(!active(r))return;for(const c of items){const li=document.createElement('li');li.className='px-2 py-1 hover:bg-blue-100 cursor-pointer';const button=document.createElement('button');button.type='button';button.textContent=[c.name,c.region].filter(Boolean).join(' — ');button.addEventListener('click',()=>void choose(c));li.append(button);suggestions.append(li);}suggestions.classList.toggle('hidden',!items.length);status.textContent=items.length?'Оберіть населений пункт зі списку.':'Населений пункт не знайдено. Перевірте назву або введіть її частину.';}
  catch(e){if(active(r))status.textContent=message(e);}
 },300);}
 city.addEventListener('input',()=>searchCity());
 city.addEventListener('keydown',e=>{if(e.key==='Escape'){cancel();hide();}if(e.key==='Enter'){e.preventDefault();if(!selectedCity)searchCity(false);}});
 district.addEventListener('input',()=>{set('hidden-district',district.value);onChange();});select.addEventListener('change',()=>{selectWarehouse();onChange();});
 const reset=()=>{cancel();hide();clearCity();city.value='';district.value='';set('hidden-district','');status.textContent='';};
 // Restore the saved selection immediately; refresh the directory without losing it.
 if(initial){
  city.value=initial.cityText||'';district.value=initial.district||'';set('hidden-district',district.value);
  if(initial.legacy){legacy=initial.legacy;city.value=legacy.city;region.value=legacy.region;district.value=initial.district??legacy.district;set('hidden-district',district.value);for(const [id,key] of [['hidden-city','city'],['hidden-region','region'],['hidden-street','street'],['hidden-warehouse-number','warehouseNumber'],['hidden-warehouse-type','warehouseType']])set(id,legacy[key]);const label=[legacy.warehouseType,legacy.warehouseNumber,legacy.street].filter(Boolean).join(': ');set('hidden-warehouse',label);placeholder(label||'Оберіть місто та відділення');}

  if(initial.selectedCity?.ref){
   selectedCity=initial.selectedCity;region.value=selectedCity.region||'';set('hidden-city',selectedCity.name);set('hidden-region',selectedCity.region);
   const saved=initial.warehouse;if(saved?.ref){warehouses=[saved];select.replaceChildren(new Option(saved.name,saved.ref));select.value=saved.ref;select.disabled=false;selectWarehouse();}
   const r=begin();if(restoreCityRegion&&!selectedCity.region)void (async()=>{try{const cities=await directory('cities',selectedCity.name,r.signal);if(!active(r))return;const match=cities.find(c=>c.ref===selectedCity.ref);if(match){selectedCity=match;region.value=match.region||'';set('hidden-region',match.region);}}catch{}})();void (async()=>{try{const items=(await directory('warehouses',selectedCity.ref,r.signal)).filter(warehouseFilter);if(!active(r))return;warehouses=items;select.replaceChildren(new Option(items.length?'Оберіть відділення':'Відділень не знайдено',''),...items.map(w=>new Option(w.name,w.ref)));select.disabled=!items.length;select.value=items.some(w=>w.ref===saved?.ref)?saved.ref:'';selectWarehouse();if(notifyOnRestore)onChange();}catch(e){if(active(r))status.textContent=message(e);}})();
  }else if(!initial.legacy&&city.value.trim().length>=3){searchCity(false);}
 }
 signal.addEventListener('abort',()=>{cancel();hide();},{once:true});
 return {reset,draftState:()=>({cityText:city.value,district:district.value,selectedCity,legacy,warehouse:warehouses.find(w=>w.ref===select.value)||null}),snapshot:()=>({cityRef:selectedCity?.ref||'',warehouseRef:select.value,city:q('hidden-city').value,region:q('hidden-region').value,district:district.value,warehouse:q('hidden-warehouse').value,street:q('hidden-street').value,warehouseNumber:q('hidden-warehouse-number').value,warehouseType:q('hidden-warehouse-type').value})};
}

// Shared, safe diagnostic text for both CRM address layouts and sender lookups.
export function novaPoshtaDirectoryMessage(e){
 const code=/^[A-Z0-9_]+$/.test(e?.message||'')?e.message:'';
 const hint=code==='NP_API_NOT_CONFIGURED_01542'?'API Нової пошти не налаштовано на сервері.':code.includes('DENIED')||code==='HTTP_403'?'Сервер не дозволив цей запит. Перевірте доступи TEST.':code.includes('PROVIDER_ERROR')?'Нова пошта відхилила запит. Перевірте API-ключ та його доступ у кабінеті.':code.includes('RATE_LIMIT')?'Забагато запитів. Повторіть через хвилину.':code.includes('UPSTREAM_UNAVAILABLE')?'Нова пошта не відповіла. Повторіть пошук.':'Не вдалося завантажити довідник. Повторіть запит.';
 return hint+(code?' ['+code+']':'');
}
