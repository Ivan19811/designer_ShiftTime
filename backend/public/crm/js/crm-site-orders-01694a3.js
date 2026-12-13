// 01695A1 · Website orders in the existing All orders page.
// Dark CRM-aligned styling for better readability.
export function mountWebsiteOrders01694A3(root,{read,save,signal,isCurrent=()=>true}){
 const THEME={
  bg:'#0b1220',
  panel:'#0f172a',
  panel2:'#111827',
  soft:'#182235',
  border:'#28415a',
  accent:'#14b8a6',
  accentSoft:'rgba(20,184,166,.14)',
  text:'#e5eef8',
  muted:'#9fb0c3',
  danger:'#ef4444',
  warning:'#f59e0b',
  success:'#22c55e',
  white:'#ffffff'
 };
 const css=(node,style)=>{node.style.cssText=style;return node;};
 const el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
 const pill=(label,value,tone='normal')=>{const wrap=css(el('div'),'display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:12px;border:1px solid '+(tone==='danger'?THEME.danger:THEME.border)+';background:'+(tone==='danger'?'rgba(239,68,68,.10)':THEME.soft)+';font-size:13px;line-height:1.1;');const name=css(el('span',label),'color:'+THEME.muted+';font-weight:600');const val=css(el('strong',value),'color:'+(tone==='danger'?THEME.danger:THEME.text)+';font-weight:700');wrap.append(name,val);return wrap;};
 const metric=(label,v,unit)=>{const ok=Number.isFinite(v)&&v>0;return pill(label,`${ok?String(v):'0'} ${unit}`,ok?'normal':'danger');};
 const makeButton=(label,action,kind='secondary')=>{
  const b=el('button',label); b.type='button';
  const schemes={
   primary:`background:linear-gradient(135deg, ${THEME.accent}, #0f766e);color:${THEME.white};border:1px solid rgba(255,255,255,.10);box-shadow:0 8px 18px rgba(20,184,166,.18);`,
   secondary:`background:${THEME.soft};color:${THEME.text};border:1px solid ${THEME.border};`,
   danger:`background:rgba(239,68,68,.12);color:#fecaca;border:1px solid rgba(239,68,68,.45);`
  };
  css(b,`min-height:36px;padding:8px 12px;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;transition:all .15s ease;${schemes[kind]||schemes.secondary}`);
  b.onmouseenter=()=>{if(!b.disabled)b.style.filter='brightness(1.08)';};
  b.onmouseleave=()=>{b.style.filter='';};
  b.onclick=action;
  return b;
 };

 const details=el('details');
 details.className='crm-site-orders-01694a3';
 css(details,`border:1px solid ${THEME.border};border-radius:16px;padding:12px 14px 14px;margin-bottom:14px;flex-shrink:0;max-height:72vh;overflow:auto;background:linear-gradient(180deg, rgba(15,23,42,.98), rgba(17,24,39,.96));color:${THEME.text};box-shadow:inset 0 1px 0 rgba(255,255,255,.03),0 10px 30px rgba(0,0,0,.18);`);

 const summary=el('summary','Замовлення із сайту — готові посилки (TEST)');
 css(summary,`cursor:pointer;font-weight:800;font-size:15px;list-style:none;color:${THEME.text};display:flex;align-items:center;gap:10px;padding:6px 2px;`);
 details.append(summary);

 const note=el('p','Дані із замовлень PostgreSQL. Пакування не перераховується. Тут уточнюються лише параметри відправлення; створення ТТН поки заблоковане.');
 css(note,`font-size:12px;line-height:1.55;color:${THEME.muted};margin:8px 0 12px;padding:10px 12px;border-radius:12px;background:${THEME.accentSoft};border:1px solid rgba(20,184,166,.28);`);
 details.append(note);

 const controls=el('div');
 css(controls,'display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px;');
 const status=el('span');
 status.setAttribute('role','status');
 status.setAttribute('aria-live','polite');
 css(status,`margin-left:auto;min-height:36px;display:inline-flex;align-items:center;padding:0 12px;border-radius:10px;background:${THEME.soft};border:1px solid ${THEME.border};color:${THEME.muted};font-size:12px;font-weight:700;`);

 let offset=0,total=0,busy=false,loaded=false,editing=null,canEdit=false;
 const reload=makeButton('Оновити',()=>load(offset),'primary');
 const prev=makeButton('Назад',()=>load(Math.max(0,offset-20)));
 const next=makeButton('Далі',()=>load(offset+20));
 prev.disabled=next.disabled=true;
 controls.append(reload,prev,next,status);
 details.append(controls);
 const list=css(el('div'),'display:grid;gap:10px;');
 details.append(list);
 root.prepend(details);

 const current=()=>!signal?.aborted&&isCurrent()&&details.isConnected;
 function lock(){
  reload.disabled=busy||!!editing;
  prev.disabled=busy||!!editing||offset===0;
  next.disabled=busy||!!editing||offset+20>=total;
  for(const b of list.querySelectorAll('[data-site-edit]')) b.disabled=busy||!!editing;
  for(const b of details.querySelectorAll('button')) b.style.opacity=b.disabled?'.55':'';
 }
 const fmt=v=>Number.isFinite(v)&&v>0?String(v):'0';

 function render(card,order){
  card.replaceChildren();
  const header=css(el('div'),'display:flex;gap:10px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;margin-bottom:8px;');
  const titleWrap=el('div');
  const h3=el('h3',order.orderNumber);
  css(h3,`font-size:18px;font-weight:800;line-height:1.2;color:${THEME.white};margin:0 0 4px 0;`);
  const sub=el('div',new Date(order.createdAt).toLocaleString('uk-UA'));
  css(sub,`font-size:12px;color:${THEME.muted};font-weight:600;`);
  titleWrap.append(h3,sub);
  const badges=css(el('div'),'display:flex;gap:8px;flex-wrap:wrap;align-items:center;');
  badges.append(
   pill('Місць', String(order.numberOfPackages||0)),
   order.deliveryMode==='carrier_tariff'
     ? pill('Доставка','За тарифами перевізника','normal')
     : pill('Доставка','Розраховано','normal')
  );
  header.append(titleWrap,badges);
  card.append(header);
  const sync=order.sheetSync;if(sync){const message=sync.status==='synced'?'Google Sheets · AW '+sync.group:sync.status==='retry'?'Google Sheets · повторна спроба: '+sync.error:'Google Sheets · очікує синхронізації (перевірте налаштування)';const line=css(el('p',message),`color:${sync.status==='synced'?'#86efac':'#fbbf24'};font-size:13px;margin:8px 0;overflow-wrap:anywhere`);card.append(line);}

  const desc=el('div');
  css(desc,`overflow-wrap:anywhere;margin:8px 0 10px;padding:12px;border-radius:12px;background:${THEME.soft};border:1px solid ${THEME.border};color:${THEME.text};font-size:13px;line-height:1.5;`);
  desc.append(css(el('div','Опис вантажу'),`color:${THEME.muted};font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;margin-bottom:4px`),el('div',order.description||'Не вказано'));
  card.append(desc);

  if(order.edited){
   const info=el('div','Параметри вже уточнювалися в CRM. Початкові дані із сайту збережено.');
   css(info,`margin:0 0 10px;padding:10px 12px;border-radius:12px;background:rgba(34,197,94,.10);border:1px solid rgba(34,197,94,.26);color:#bbf7d0;font-size:12px;font-weight:700;`);
   card.append(info);
  }

  for(const p of order.packages||[]){
   const parcel=css(el('div'),`border:1px solid ${THEME.border};border-radius:14px;margin-top:10px;padding:12px;background:rgba(255,255,255,.02);`);
   const parcelHead=css(el('div'),'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;');
   const parcelTitle=el('strong','Посилка №'+p.number);
   css(parcelTitle,`font-size:15px;color:${THEME.white};font-weight:800;`);
   parcelHead.append(parcelTitle,pill('Статус', (Number(p.weightKg)>0 && Array.isArray(p.dimensionsCm) && p.dimensionsCm.length===3 && p.dimensionsCm.every(v=>Number(v)>0)) ? 'Готово' : 'Потрібно уточнити', (Number(p.weightKg)>0 && Array.isArray(p.dimensionsCm) && p.dimensionsCm.length===3 && p.dimensionsCm.every(v=>Number(v)>0)) ? 'normal' : 'danger'));
   parcel.append(parcelHead);

   const contents=css(el('div', (p.contents||[]).join(', ') || 'Склад не вказано'),`color:${THEME.muted};font-size:13px;line-height:1.5;margin-bottom:10px;`);
   parcel.append(contents);

   const measures=css(el('div'),'display:flex;gap:10px;flex-wrap:wrap;');
   measures.append(metric('Вага',p.weightKg,'кг'),metric('Довжина',p.dimensionsCm?.[0],'см'),metric('Ширина',p.dimensionsCm?.[1],'см'),metric('Висота',p.dimensionsCm?.[2],'см'));
   parcel.append(measures);
   card.append(parcel);
  }

  if(!order.measurementsComplete){
   const warn=el('div','Є відсутні параметри (0). Потрібно уточнити перед створенням ТТН.');
   css(warn,`margin-top:10px;padding:10px 12px;border-radius:12px;background:rgba(239,68,68,.12);border:1px solid rgba(239,68,68,.28);color:#fecaca;font-size:13px;font-weight:700;`);
   card.append(warn);
  }
  if(canEdit&&typeof save==='function'){
   const actions=css(el('div'),'display:flex;justify-content:flex-start;gap:8px;flex-wrap:wrap;margin-top:12px;');
   const edit=makeButton('Редагувати посилки',()=>editOrder(card,order),'primary');
   edit.dataset.siteEdit='1';
   actions.append(edit);
   card.append(actions);
  }
 }
 function show(order){
  const card=css(el('article'),`border:1px solid ${THEME.border};border-radius:16px;padding:14px;background:linear-gradient(180deg, rgba(15,23,42,.84), rgba(11,18,32,.88));box-shadow:inset 0 1px 0 rgba(255,255,255,.03);`);
  render(card,order);
  list.append(card);
 }

 function editOrder(card,order){
  if(!current()||editing||busy) return;
  editing=order.orderId;
  card.replaceChildren();
  const title=el('h3',order.orderNumber+' · Уточнення відправлення');
  css(title,`font-size:18px;font-weight:800;color:${THEME.white};margin-bottom:10px;`);
  card.append(title);

  const form=el('form');
  const descLabel=css(el('label'),'display:block;font-size:13px;font-weight:700;color:'+THEME.text+';margin-bottom:10px;');
  descLabel.append(el('div','Опис вантажу'));
  const desc=el('input'); desc.type='text'; desc.maxLength=12000; desc.value=order.description||'';
  css(desc,`display:block;width:100%;border:1px solid ${THEME.border};padding:10px 12px;margin:6px 0 0;border-radius:10px;background:${THEME.panel2};color:${THEME.text};`);
  descLabel.append(desc);
  form.append(descLabel, makeButton('Опис із замовлення',()=>{desc.value=order.autoDescription||'';}));

  const rows=[];
  for(const p of order.packages||[]){
   const box=css(el('fieldset'),`border:1px solid ${THEME.border};border-radius:14px;margin:12px 0;padding:12px;background:${THEME.soft};`);
   const legend=css(el('legend','Посилка №'+p.number),`padding:0 8px;color:${THEME.white};font-weight:800;`);
   box.append(legend, css(el('p',(p.contents||[]).join(', ') || 'Склад не вказано'),`color:${THEME.muted};font-size:13px;line-height:1.45;margin-bottom:10px;`));
   const line=css(el('div'),'display:flex;gap:8px;flex-wrap:wrap;');
   const inputs=[];
   for(const [label,v,max,step] of [['Вага, кг',p.weightKg,1000,'0.001'],['Довжина, см',p.dimensionsCm?.[0],300,'0.1'],['Ширина, см',p.dimensionsCm?.[1],300,'0.1'],['Висота, см',p.dimensionsCm?.[2],300,'0.1']]){
    const l=css(el('label',label),`display:flex;flex-direction:column;gap:6px;font-size:12px;font-weight:700;color:${THEME.text};`);
    const i=el('input'); i.type='number'; i.min='0'; i.max=String(max); i.step=step; i.required=true; i.value=fmt(v);
    css(i,`display:block;width:125px;max-width:100%;padding:8px 10px;border:1px solid ${THEME.border};border-radius:10px;background:${THEME.panel2};color:${THEME.text};`);
    const color=()=>{ const ok=Number(i.value)>0; i.style.color=ok?THEME.text:THEME.danger; i.style.borderColor=ok?THEME.border:THEME.danger; };
    i.addEventListener('input',color); color(); l.append(i); line.append(l); inputs.push(i);
   }
   box.append(line); form.append(box); rows.push({packageId:p.packageId,inputs});
  }
  const msg=css(el('p','Нуль означає, що параметр ще треба уточнити.'),`margin-top:8px;color:${THEME.muted};font-size:12px;`);
  msg.setAttribute('role','status');
  const actions=css(el('div'),'display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;');
  const cancel=makeButton('Скасувати',()=>{ if(busy) return; editing=null; render(card,order); lock(); });
  const reset=makeButton('Повернути дані сайту',()=>{ if(!busy&&confirm('Скинути всі коригування цього відправлення?')) void submit(true); },'danger');
  const submitButton=makeButton('Зберегти параметри',()=>{ if(form.reportValidity()) void submit(false); },'primary');
  actions.append(submitButton,cancel,reset);
  form.append(msg,actions);
  card.append(form);
  lock();

  form.addEventListener('submit',e=>{ e.preventDefault(); if(form.reportValidity()) void submit(false); });
  async function submit(reset){
   if(!current()||busy) return;
   busy=true; lock();
   actions.querySelectorAll('button').forEach(b=>b.disabled=true);
   form.querySelectorAll('input').forEach(i=>i.disabled=true);
   msg.textContent='Зберігаємо…'; msg.style.color=THEME.muted;
   try{
    const body={orderId:order.orderId,revision:order.revision,reset};
    if(!reset){ body.description=desc.value.trim(); body.packages=rows.map(({packageId,inputs})=>({packageId,weightKg:Number(inputs[0].value),dimensionsCm:inputs.slice(1).map(i=>Number(i.value))})); }
    const updated=await save(body);
    if(!current()) return;
    editing=null; render(card,updated); status.textContent='Параметри відправлення збережено';
   }catch(e){
    if(current()){ msg.textContent='Не вдалося зберегти. ['+String(e.message||'ERROR')+']'; msg.style.color=THEME.danger; }
   }finally{
    busy=false;
    if(current()){
     actions.querySelectorAll('button').forEach(b=>b.disabled=false);
     form.querySelectorAll('input').forEach(i=>i.disabled=false);
     lock();
    }
   }
  }
 }

 async function load(at){
  if(!current()||busy||editing) return;
  busy=true; lock();
  status.textContent='Завантаження…';
  list.replaceChildren();
  try{
   const d=await read(at);
   if(!current()) return;
   loaded=true; offset=d.offset; total=d.total; canEdit=d.canEdit===true;
   if(!d.enabled){
    status.textContent='Не підключено: вкажіть ID тестового сайту на Render (CRM_TEST_WEBSITE_SITE_IDS_01694A3).';
    return;
   }
   status.textContent=d.total?`${d.offset+1}–${Math.min(d.offset+d.items.length,d.total)} із ${d.total}`:'Замовлень із тестового сайту немає';
   d.items.forEach(show);
  }catch(e){
   if(current()) status.textContent='Не вдалося завантажити замовлення сайту. ['+String(e.message||'ERROR')+']';
  }finally{ busy=false; if(current()) lock(); }
 }
 details.addEventListener('toggle',()=>{ if(details.open&&!loaded) void load(0); },{signal});
 return details;
}
