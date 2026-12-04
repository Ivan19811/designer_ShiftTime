// 01692A: original address fragment, session-local state, one authorized directory transport.
// No direct carrier requests, legacy Netlify functions, localStorage or shipment creation.
export function initNovaPoshtaWidget(root,{directory,signal}){
 const q=id=>root.querySelector('#'+id),city=q('np-city-input'),region=q('np-region-display'),district=q('region'),select=q('np-warehouse-select'),suggestions=q('np-city-suggestions');
 const status=document.createElement('span');status.className='text-sm';status.setAttribute('role','status');select.after(status);
 let timer,request,version=0,selectedCity=null,warehouses=[];
 const set=(id,value)=>{q(id).value=value??'';};
 const placeholder=(text)=>{select.replaceChildren(new Option(text,''));select.disabled=true;};
 const cancel=()=>{clearTimeout(timer);request?.abort();version++;};
 const hide=()=>{suggestions.replaceChildren();suggestions.classList.add('hidden');};
 function clearWarehouse(){warehouses=[];placeholder('Спочатку оберіть місто');for(const id of ['hidden-warehouse','hidden-street','hidden-warehouse-number','hidden-warehouse-type'])set(id,'');}
 function clearCity(){selectedCity=null;region.value='';set('hidden-city','');set('hidden-region','');clearWarehouse();}
 function begin(){cancel();request=new AbortController();return {seq:version,signal:AbortSignal.any([signal,request.signal])};}
 const active=(r)=>!r.signal.aborted&&r.seq===version;
 function selectWarehouse(){const w=warehouses.find(w=>w.ref===select.value);for(const id of ['hidden-warehouse','hidden-street','hidden-warehouse-number','hidden-warehouse-type'])set(id,'');if(!w)return;
  const text=w.name,lower=text.toLowerCase();let number=w.number?'№'+w.number:'';if(lower.includes('мобільне'))number='Мобільне відділення '+number;else if(lower.includes('склад'))number='СКЛАД '+number;else if(lower.includes('пункт'))number='ПУНКТ '+number;
  const type=lower.includes('поштомат')?'ПОШТОМАТ':lower.includes('до 10 кг')?'до 10 кг':lower.includes('до 30 кг')?'до 30 кг':'невідомий тип';
  set('hidden-warehouse',text);set('hidden-street',text.split(':').slice(1).join(':').trim()||w.address);set('hidden-warehouse-number',number);set('hidden-warehouse-type',type);
 }
 async function choose(c){const r=begin();hide();clearCity();selectedCity=c;city.value=c.name;region.value=c.region;set('hidden-city',c.name);set('hidden-region',c.region);placeholder('Завантаження відділень…');status.textContent='';
  try{const items=await directory('warehouses',c.ref,r.signal);if(!active(r))return;warehouses=items;select.replaceChildren(new Option(items.length?'Оберіть відділення':'Відділень не знайдено',''),...items.map(w=>new Option(w.name,w.ref)));select.disabled=!items.length;}
  catch(e){if(active(r)){placeholder('Відділення недоступні');status.textContent=message(e);}}
 }
 const message=e=>e.message==='NP_API_NOT_CONFIGURED_01542'?'Довідник Нової пошти не налаштовано на сервері.':'Не вдалося завантажити довідник. Спробуйте ще раз.';
 city.addEventListener('input',()=>{cancel();hide();clearCity();status.textContent='';const value=city.value.trim();if(value.length<3)return;const r=begin();timer=setTimeout(async()=>{
  try{const items=await directory('cities',value,r.signal);if(!active(r))return;for(const c of items){const li=document.createElement('li');li.className='px-2 py-1 hover:bg-blue-100 cursor-pointer';const button=document.createElement('button');button.type='button';button.textContent=[c.name,c.region].filter(Boolean).join(' — ');button.addEventListener('click',()=>void choose(c));li.append(button);suggestions.append(li);}suggestions.classList.toggle('hidden',!items.length);if(!items.length)status.textContent='Місто не знайдено.';}
  catch(e){if(active(r))status.textContent=message(e);}
 },300);});
 city.addEventListener('keydown',e=>{if(e.key==='Escape'){cancel();hide();}});
 district.addEventListener('input',()=>set('hidden-district',district.value));select.addEventListener('change',selectWarehouse);
 const reset=()=>{cancel();hide();clearCity();city.value='';district.value='';set('hidden-district','');status.textContent='';};
 signal.addEventListener('abort',()=>{cancel();hide();},{once:true});
 return {reset,snapshot:()=>({cityRef:selectedCity?.ref||'',warehouseRef:select.value,city:q('hidden-city').value,region:q('hidden-region').value,district:district.value,warehouse:q('hidden-warehouse').value,street:q('hidden-street').value,warehouseNumber:q('hidden-warehouse-number').value,warehouseType:q('hidden-warehouse-type').value})};
}
