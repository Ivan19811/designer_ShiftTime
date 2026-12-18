// 01690: original All-orders page; only owner TEST TTN write is optionally enabled.
// No direct Apps Script or carrier requests. Router supplies authorized rows and operation.
const text=v=>String(v??'');
const clean=v=>text(v).trim();
const readLocal=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback;}catch{return fallback;}};
const saveLocal=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
const el=(tag,cls='',value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=text(value);return n;};
const baseFields=[['id','№',72],['id_zm','ID_ZM',90],['imya_m',"ІМ’Я_М",130],['recipient','Отримувач',260],['city','Нас. пункт',180],['date','Час створення',160],['ttn','ТТН',200],['status','Статус',180],['send','Надіслати',100],['note','Примітка',120],['marketplace','Маркетплейс',140],['shop','Магазин',145],['sender','Відправник',145],['websiteOrderNumber','№ сайту',160]];

export function groupOrders(rows){const map=new Map();rows.forEach((r,i)=>{if(!r||typeof r!=='object')return;if(clean(r.id).toUpperCase()==='ID'&&clean(r.product)==='Товар')return;const aw=clean(r.orderGroup);const key=aw?'aw:'+aw:'row:'+i;if(!map.has(key))map.set(key,{key,head:r,rows:[]});const g=map.get(key);g.rows.push(r);if(!clean(g.head.id)&&clean(r.id))g.head=r;});return [...map.values()];}
export function canonStatus(s){const t=clean(s).replace(/\s+/g,' ');if(!t||t==='__EMPTY__')return '__EMPTY__';if(['Створено ТТН УП','Прийнято у відділенні','Надіслано','Прибуло у відділення','Прибув у відділення','Повернення'].includes(t))return t;if(/виготов|вироб/i.test(t))return 'Виготовляється';if(/комплект/i.test(t))return 'Комплектується';if(/посил\S*\s+прийнят|передано.*перевіз/i.test(t))return 'Відправлено';if(/прямує|дороз|транзит|переміщ/i.test(t))return 'В дорозі';if(/прибул|прибув/i.test(t))return 'Прибув у відділення';if(/отриман|видано|вручено/i.test(t))return 'Отримано';if(/відмов/i.test(t))return 'Відмова';return t;}
function dateKey(s){const m=text(s).match(/^(\d{4})-(\d\d)-(\d\d)/);if(m)return m[1]+'-'+m[2]+'-'+m[3];const d=text(s).match(/^(\d\d)\.(\d\d)\.(\d{4})/);return d?d[3]+'-'+d[2]+'-'+d[1]:'';}
function dateLabel(s){const d=dateKey(s);const t=text(s).match(/\d\d:\d\d/);return d?d.split('-').reverse().join('.')+(t?', '+t[0]:''):text(s);}
const ALL_STATUSES=['Виготовляється','Комплектується','Відправлено','В дорозі','Прибув у відділення','Отримано','Відмова','Створено ТТН УП','Прийнято у відділенні','Надіслано','Прибуло у відділення','Повернення','__EMPTY__'];
export function matchesSelection(value,selected,invert=false){return !selected.size||(invert?!selected.has(value):selected.has(value));}
export function matchesDateRange(value,f){const d=dateKey(value);return f.all||!d||((!f.from||d>=f.from)&&(!f.to||d<=f.to));}
function popup(label,title){const root=el('details','ao-settings ao-popup');const summary=el('summary','',label);summary.title=title;root.append(summary);const panel=el('div','ao-settings-panel');root.append(panel);return {root,summary,panel};}
function btn(label,action){const b=el('button','',label);b.type='button';b.onclick=action;return b;}
function check(label,value,change){const l=el('label','ao-check'),c=el('input');c.type='checkbox';c.checked=value;c.onchange=()=>change(c.checked);l.append(c,document.createTextNode(label));return {l,c};}
function multiFilter(label,values,changed,allowInvert=false,initial={}){const {root,summary,panel}=popup(label+': всі',label);const selected=new Set(initial.selected||[]),list=el('div','ao-check-list'),checks=[];let invert=!!initial.invert;const display=v=>v==='__EMPTY__'?'Без '+(allowInvert?'статусу':'менеджера'):v;function update(){summary.textContent=label+': '+(selected.size===0?'всі':selected.size===1?display([...selected][0]):selected.size)+(invert?' (інверсія)':'');changed();}for(const v of values){const {l,c}=check(display(v),selected.has(v),on=>{if(on)selected.add(v);else selected.delete(v);update();});checks.push(c);list.append(l);}panel.append(list);if(allowInvert){const section=el('div','ao-inversion-section');const inversion=check('ІНВЕРСІЯ',invert,on=>{invert=on;update();});inversion.c.id='statusInvert';section.append(inversion.l);panel.append(section);panel.classList.add('ao-status-panel');}const actions=el('div','ao-popup-actions');actions.append(btn('Очистити',()=>{selected.clear();checks.forEach(c=>c.checked=false);update();}),btn('OK',()=>root.open=false));panel.append(actions);summary.textContent=label+': '+(selected.size===0?'всі':selected.size===1?display([...selected][0]):selected.size)+(invert?' (інверсія)':'');return {root,matches:v=>matchesSelection(v,selected,invert),snapshot:()=>({selected:[...selected],invert})};}
function dateFilter(changed){const {root,summary,panel}=popup('Дата: всі','Фільтр за датою');let state=readLocal('allOrders.dateFilter.v1',{all:true,from:'',to:''});const all=check('Показати всі',state.all!==false,on=>{from.disabled=to.disabled=on;});const from=el('input'),to=el('input');from.type=to.type='date';const field=(label,node)=>{const l=el('label','ao-date-field',label);l.append(node);return l;};function reset(){all.c.checked=state.all!==false;from.value=state.from||'';to.value=state.to||'';from.disabled=to.disabled=all.c.checked;summary.textContent=state.all!==false?'Дата: всі':'Дата: '+(state.from||'…')+' — '+(state.to||'∞');}reset();panel.append(all.l,field('З якої дати',from),field('По яку дату',to));const actions=el('div','ao-popup-actions');actions.append(btn('Скасувати',()=>{reset();root.open=false;}),btn('Зберегти',()=>{let a=from.value,b=to.value;if(a&&b&&a>b)[a,b]=[b,a];state=all.c.checked?{all:true,from:'',to:''}:{all:false,from:a,to:b};saveLocal('allOrders.dateFilter.v1',state);reset();root.open=false;changed();}));panel.append(actions);return {root,matches:v=>matchesDateRange(v,state)};}
function disabled(label,title){const b=el('span','ao-disabled',label);b.title=title+' — недоступно в режимі читання';b.setAttribute('aria-disabled','true');return b;}
// Original carrier icon geometry from legacy buildTtnCellHtml / NP_ICON.
function ttnCell(cell,value,onEdit){
 const ttn=clean(value).replace(/\s+/g,'');const kind=!ttn?'empty':/^\d{12}$/.test(ttn)?'ukr':/^\d{14}$/.test(ttn)?'nova':'invalid';
 if(ttn)cell.append(el('span','font-mono ao-ttn-number ao-ttn-'+kind,ttn));
 const b=el('span','ttn-btn '+(ttn?'ttn-edit':'ttn-add')+' ao-ttn-control ao-ttn-'+kind);b.setAttribute('aria-disabled','true');b.title='Редагування ТТН недоступне в режимі читання';
 if(kind==='ukr')b.append(el('span','ao-ttn-up','УП'));else if(kind==='invalid')b.append(el('span','','!'));else{const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','aria-hidden':'true'}))svg.setAttribute(k,v);for(const d of ['M3 7h13l5 4-5 4H3z','M3 7l8 6 5-3.5']){const path=document.createElementNS(ns,'path');path.setAttribute('d',d);svg.append(path);}b.append(svg);if(!ttn)b.append(el('span','','ТТН'));}
 if(onEdit){b.removeAttribute('aria-disabled');b.setAttribute('role','button');b.tabIndex=0;b.title='Редагувати ТТН';b.onclick=e=>{e.preventDefault();e.stopPropagation();void onEdit();};b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();void onEdit();}};}
 cell.append(b);
}
function statusBadge(row){const raw=clean(row.status),ukr=/^\d{12}$/.test(clean(row.ttn).replace(/\s/g,''))||/укр\s*пошт/i.test(text(row.post));const c=canonStatus(raw);const b=el('span','ow-badge '+(ukr?'ao-ukr':['Отримано','Відправлено','В дорозі','Прибув у відділення'].includes(c)?'':'is-muted'));b.append(el('span','ow-dot'),el('span','',raw||'—'));return b;}
function managerBadge(name){const b=el('span','manager-badge',name||'—');const defaults={'Іван':'#ef4444','Богдан':'#22c55e'};const styles=readLocal('allOrders.managerStyles.v1',{});const s=Object.hasOwn(styles,name)?styles[name]:{};const color=v=>/^#[0-9a-f]{3,8}$/i.test(text(v))?v:null;b.style.color=color(s.color)||defaults[name]||'#fdfdfd';const bg=color(s.bg)||'#111111';const hex=bg.length===7?bg:'#111111';const opacity=Math.max(0,Math.min(100,Number(s.fillOpacity??100)))/100;b.style.backgroundColor=s.noFill||s.bg==='transparent'?'transparent':`rgba(${parseInt(hex.slice(1,3),16)},${parseInt(hex.slice(3,5),16)},${parseInt(hex.slice(5,7),16)},${opacity})`;if(s.padEnabled)b.style.padding=Math.max(0,Math.min(24,Number(s.padPx)||0))+'px';if(s.border)b.style.border='1px solid '+(color(s.borderColor)||b.style.color);if(Number.isFinite(+s.radius))b.style.borderRadius=Math.max(0,Math.min(40,+s.radius))+'px';return b;}
function getShipmentProgress(status) {
  const raw = String(status || '').trim();
  const canon = canonStatus(raw);
  const map = {
    'Виготовляється': 10,
    'Комплектується': 30,
    'Створено ТТН УП': 30,
    'Прийнято у відділенні': 45,
    'Надіслано': 55,
    'Відправлено': 55,
    'В дорозі': 75,
    'Прибуло у відділення': 90,
    'Прибув у відділення': 90,
    'Отримано': 100,
    'Відмова': 0,
    'Повернення': 0
  };
  return map[raw] ?? map[canon] ?? 0;
}

function detailIcon(label,svg,action=null){const b=action?el('button','ao-edit-enabled'):disabled('',label);b.classList.add('ao-detail-action');if(action){b.type='button';if(label==='Редагувати')b.dataset.editOrder='';else b.dataset.archiveOrder='';b.dataset.ignoreRowToggle='';b.setAttribute('aria-label',label+' замовлення');b.title=label;b.onclick=e=>{e.stopPropagation();action();};}b.append(document.importNode(new DOMParser().parseFromString(svg,'image/svg+xml').documentElement,true));return b;}
function orderDetails(g,openOrder=null,moveOrder=null,archived=false,appendShipment=null){const r=g.head,box=el('div','ao-detail-card');const top=el('div','ao-detail-top'),title=el('div');title.className='ao-detail-identity';const identity=el('div');identity.append(el('div','','Замовлення'),el('small','','ID-m: '+(r.id_month||'—')+' • Маркетплейс: '+(r.marketplace||'—')));if(clean(r.websiteOrderNumber))identity.append(el('small','','Сайт: '+r.websiteOrderNumber+' • '+(r.shop||'—')+' • Відправник: '+(r.sender||'не призначено')));title.append(el('div','ao-detail-id','#'+(r.id||r.orderGroup||'—')),identity);const actions=el('div');actions.append(detailIcon('Редагувати',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
     fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4">
  <path d="M12 20h9"/>
  <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/>
</svg>`,openOrder&&!clean(r.websiteOrderNumber)?()=>openOrder(g.head.orderGroup):null),detailIcon(archived?'Відновити':'Видалити',archived?`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" class="h-4 w-4"><path d="M3 12a9 9 0 1 1 3 6.7M3 4v8h8"/></svg>`:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
     fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4">
  <path d="M3 6h18"/>
  <path d="M8 6V4h8v2"/>
  <path d="M19 6l-1 14H6L5 6"/>
  <path d="M10 11v5"/>
  <path d="M14 11v5"/>
</svg>`,moveOrder?()=>moveOrder(g):null),statusBadge(r));top.append(title,actions);box.append(top);const items=el('div','ow-items');const finance=g.rows.some(i=>Object.hasOwn(i,'purchase')&&Object.hasOwn(i,'margin_item'));if(finance)items.classList.add('ao-finance');const itemRow=(values,heading=false)=>{const row=el('div','ow-row'+(heading?' ow-head':''));for(const [i,v] of values.entries())row.append(el('div','ow-cell'+(i>=4?' ow-num':''),v??'—'));return row;};box.append(el('div','ao-detail-heading','Товари замовлення'));items.append(itemRow(['Товар','Розмір','Опис','Коментар',...(finance?['Покупка','Маржа']:[]),'Ціна'],true));for(const i of g.rows)items.append(itemRow([i.product,i.size,i.description,i.comment,...(finance?[i.purchase,i.margin_item]:[]),i.price].map(v=>v===''?'—':v)));box.append(items);const cards=el('div','ao-detail-grid');const recipient=el('div','ao-detail-tile');recipient.append(el('h4','','Отримувач'),el('p','',[r.surname,r.name].filter(Boolean).join(' ')||r.recipient||'—'),el('small','',[r.patronymic,r.phone].filter(Boolean).join(' • ')));const addr=el('div','ao-detail-tile');addr.append(el('h4','','Адреса'),el('p','',[r.region,r.district,r.city,r.street,r.warehouseNumber].filter(Boolean).join(', ')||'—'),el('small','','ТТН: '+(r.ttn||'—')));cards.append(recipient,addr);if(finance){const tile=el('div','ao-detail-tile');tile.append(el('h4','','Фінанси'));for(const [label,value] of [['Продаж',r.sale],['Дроп',r.drop],['Знижка',r.discount],['Дохід',r.profit]]){if(value===undefined)continue;const line=el('div','ao-finance-line');line.append(el('span','',label),el('span','',value||'—'));tile.append(line);}cards.append(tile);}box.append(cards);if(clean(r.note)){const note=el('div','ao-note-detail');note.append(el('strong','','ПРИМІТКА'),el('p','',r.note));box.append(note);}const progress=el('div','ao-detail-tile ao-shipment-progress');const labels=el('div','ao-progress-labels');for(const label of ['Виготовляється','Комплектується','Відправлено','В дорозі','Прибув у відділення','Отримано'])labels.append(el('span','',label));const track=el('div','ao-progress-track'),bar=el('div','ao-progress-bar');bar.style.width=getShipmentProgress(r.status)+'%';if(/^\d{12}$/.test(clean(r.ttn)))bar.classList.add('ao-progress-ukr');track.append(bar);progress.append(labels,track);box.append(progress);if(appendShipment)appendShipment(box,g);box.append(el('p','ao-readonly',archived?(r.archiveHistory?'Історична копія замовлення №'+r.archiveOrigin+' · лише перегляд.':r.archiveOrigin?'Архівна версія замовлення №'+r.archiveOrigin+' · відновлення під окремим ID.':'Архів · відновлення дозволених замовлень.'):moveOrder?'TEST: видалення переносить замовлення до архіву.':openOrder?'TEST: редагування замовлення. Видалення вимкнено.':'Редагування та видалення вимкнені.'));return box;}

const UKR_POST_STATUSES = Object.freeze([
  'Створено ТТН УП',
  'Прийнято у відділенні',
  'Надіслано',
  'В дорозі',
  'Прибуло у відділення',
  'Отримано',
  'Відмова',
  'Повернення'
]);

const escapeHtml=value=>text(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function openUkrStatus01692(root,g,save){
 if(root.querySelector('#ukr-post-status-modal'))return;
 const og=clean(g.head.orderGroup),currentStatus=clean(g.head.status);
 const selected=UKR_POST_STATUSES.includes(currentStatus)?currentStatus:'Створено ТТН УП';
 const radioName='ukr-status-'+Date.now(),modal=el('div','fixed inset-0 z-[20000] flex items-center justify-center bg-black/70 p-4');modal.id='ukr-post-status-modal';
  const markup = `
    <div class="w-full max-w-md rounded-2xl border border-sky-500/40 bg-zinc-950 p-5 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="ukr-status-title">
      <div class="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 id="ukr-status-title" class="text-lg font-semibold text-sky-200">Статус Укрпошти</h3>
          <p class="mt-1 text-xs text-zinc-400">Замовлення ${escapeHtml(og)}. Оберіть новий ручний статус.</p>
        </div>
        <button type="button" data-ukr-close class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-700 text-zinc-300 hover:bg-zinc-800" aria-label="Закрити">×</button>
      </div>

      <div class="space-y-2">
        ${UKR_POST_STATUSES.map(status => `
          <label class="flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/70 px-3 py-2.5 hover:border-sky-500/50 hover:bg-sky-950/30">
            <input type="radio" name="${radioName}" value="${escapeHtml(status)}" ${status === selected ? 'checked' : ''} class="h-4 w-4 accent-sky-500">
            <span class="inline-flex items-center gap-2 text-sm text-sky-200">
              <span class="h-2 w-2 rounded-full bg-sky-400"></span>
              ${escapeHtml(status)}
            </span>
          </label>`).join('')}
      </div>

      <div class="mt-5 flex justify-end gap-2">
        <button type="button" data-ukr-cancel class="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800">Скасувати</button>
        <button type="button" data-ukr-save class="rounded-lg border border-sky-500/50 bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-500">Зберегти</button>
      </div>
    </div>`;
  modal.append(...Array.from(new DOMParser().parseFromString(markup,'text/html').body.children).map(n=>document.importNode(n,true)));

  let saving=false;
 const close=()=>{if(!saving)modal.remove();};
 modal.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}});
 modal.addEventListener('click',async e=>{
  if(e.target===modal||e.target.closest('[data-ukr-close],[data-ukr-cancel]')){close();return;}
  const button=e.target.closest('[data-ukr-save]');if(!button||saving)return;
  const status=modal.querySelector('input:checked')?.value;if(!UKR_POST_STATUSES.includes(status))return;
  saving=true;for(const n of modal.querySelectorAll('button,input'))n.disabled=true;button.textContent='Збереження…';
  try{await save({orderGroup:og,expectedStatus:currentStatus,expectedTtn:clean(g.head.ttn).replace(/\s+/g,''),status});}finally{saving=false;modal.remove();}
 });
 root.append(modal);modal.querySelector('input:checked')?.focus();
}

export function initAllOrders(root,rows,{writeTtn=null,writeUkrStatus=null,reload=()=>{},isCurrent=()=>true,state=null,openOrder=null,archived=false,toggleArchive=null,checkArchive=null,moveArchive=null,checkArchiveBatch=null,moveArchiveBatch=null,trackNp=null,trackNpBatch=null,openMessage=null,signal=null,archiveLog=()=>{},mountShipment=null}={}){
 let writing=false,selectMode=false;const selected=new Set();let filteredGroups=[];let selectionMode,selectionArrow,selectionPanel,selectionCount,selectAll,selectionAction,selectionResolve;
 // Existing send-column buttons; a single handler per action, no DOM observer.
 function activeAction(label,title,action){const b=el('span','ao-disabled ao-edit-enabled',label);b.setAttribute('role','button');b.tabIndex=0;b.title=title;b.style.opacity='1';const run=e=>{e.preventDefault();e.stopPropagation();if(!writing&&isCurrent())void action();};b.onclick=run;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')run(e);};return b;}
 async function refreshShipment(g){
  if(writing||!isCurrent())return;writing=true;const r=g.head,input={orderGroup:clean(r.orderGroup),expectedTtn:clean(r.ttn).replace(/\s+/g,''),expectedStatus:clean(r.status)};
  try{const result=await trackNp(input);if(!isCurrent())return;if(result.written){try{await reload();}catch{if(isCurrent())alert('Статус збережено. Оновіть список.');return;}}
   if(isCurrent())alert('Статус НП: '+(result.providerStatus||result.status||'Код '+result.code)+(result.written?' — збережено':result.status===input.expectedStatus?' — без змін':' — без запису в таблицю'));
  }catch(e){if(isCurrent()){try{await reload();}catch{}if(isCurrent())alert('Не вдалося підтвердити перевірку НП. Перевірте список перед повторною спробою. ['+e.message+']');}}finally{writing=false;}
 }

 function archiveError(code){return ({CRM_ARCHIVE_HISTORY_01692D2:'Історична копія: доступна для перегляду, звичайне відновлення заблоковано.',CRM_ARCHIVE_LOCKED_01692D2:'Замовлення захищено: відправлення, розрахунок або нестандартні дані.',CRM_ARCHIVE_DUPLICATE_01692D2:'Цей ID/AW вже є у списку призначення, але записи різні або неоднозначні. Дані не перезаписано.',CRM_ARCHIVE_AMBIGUOUS_01692D2:'Група AW неоднозначна. Перевірте рядки в таблиці.',CRM_ARCHIVE_NOT_FOUND_01692D2:'Замовлення більше не знайдено. Оновіть список.',CRM_ARCHIVE_CONFLICT_01692D2:'Дані змінилися після вибору. Оновіть список.',CRM_SHEETS_QUOTA_01692E2:'Google Sheets тимчасово обмежив кількість запитів. Зачекайте хвилину та оновіть список.'})[code]||'Не вдалося виконати операцію. ['+code+']';}
 // One visible CRM dialog for both single and bulk moves. No native confirm/alert.
 function archiveDialog(){
  const d=el('dialog','ao-archive-dialog'),title=el('h3','ao-archive-title'),message=el('div','ao-archive-message'),actions=el('div','ao-archive-actions');
  d.setAttribute('aria-label','Архівування замовлень');message.setAttribute('role','status');message.setAttribute('aria-live','polite');d.append(title,message,actions);widget.append(d);
  let settle=null,canDismiss=false;const finish=value=>{const resolve=settle;settle=null;resolve?.(value);};
  const dispose=()=>{finish(false);if(d.open)d.close();d.remove();signal?.removeEventListener('abort',dispose);};
  d.addEventListener('cancel',e=>{e.preventDefault();if(canDismiss)finish(false);});
  signal?.addEventListener('abort',dispose,{once:true});
  d.showModal();
  function display(heading,body){title.textContent=heading;message.textContent=body;actions.replaceChildren();actions.classList.remove('ao-conflict-actions');canDismiss=false;}
  function choice(heading,body,positive,negative){if(signal?.aborted||!d.isConnected)return Promise.resolve(false);display(heading,body);canDismiss=true;return new Promise(resolve=>{settle=resolve;const yes=btn(positive,()=>finish(true));yes.className='ao-archive-primary';if(negative){const no=btn(negative,()=>finish(false));actions.append(no,yes);no.focus();}else{actions.append(yes);yes.focus();}});}
  function compare(group,conflict){
   if(signal?.aborted||!d.isConnected)return Promise.resolve(false);
   display('Конфлікт замовлення №'+group,'Обидві версії збережемо в архіві. Виберіть, яка залишиться під початковим номером.');
   const grid=el('div','ao-conflict-grid');
   for(const [label,version] of [['Активне замовлення',conflict.active],['В архіві',conflict.archived]]){
    const section=el('section','ao-conflict-version');section.append(el('strong','',label),el('div','','Рядків: '+version.count),el('div','',version.recipient||'—'),el('div','',version.phone||'—'),el('div','',version.city||'—'),el('div','',version.createdAt||'—'));
    for(const item of version.items)section.append(el('div','ao-conflict-item',[item.product,item.size,item.price?item.price+' грн':'',item.description,item.comment].filter(Boolean).join(' · ')));
    if(typeof version.itemTotal==='number')section.append(el('strong','','Сума цін товарів: '+version.itemTotal.toLocaleString('uk-UA')+' грн'));
    if(version.count>version.items.length)section.append(el('small','','Показано перші '+version.items.length+' рядків. Решту перевірте у таблиці.'));
    grid.append(section);
   }
   message.append(grid,el('div','ao-conflict-columns','Відмінні колонки Google Sheets: '+conflict.columns.join(', ')));
   message.append(el('p','','«Залишити архівну» — активна стане історичною копією. «Замінити» — стара архівна стане історичною копією. «Зберегти обидві» — друга версія отримає окремий ID/AW і буде доступною для відновлення під новим номером.'));
   canDismiss=true;return new Promise(resolve=>{settle=resolve;actions.classList.add('ao-conflict-actions');for(const [label,value] of [['Залишити архівну версію','keep-archive'],['Замінити архівну актуальною','replace-archive'],['Зберегти обидві версії','keep-both'],['Пропустити конфлікт','skip'],['Скасувати всю операцію',false]])actions.append(btn(label,()=>{actions.classList.remove('ao-conflict-actions');finish(value);}));actions.lastElementChild.focus();});
  }
  return {display,choice,compare,dispose};
 }
 async function moveOrder(g){return moveGroups([clean(g.head.orderGroup)],false);}
 async function moveGroups(ids,bulk,conflictsOnly=false){
  if(writing||!isCurrent()||!ids.length||ids.some(id=>!/^\d{1,15}$/.test(id)))return;
  const useBatch=!!(checkArchiveBatch&&moveArchiveBatch);if(bulk&&!useBatch||!useBatch&&(!checkArchive||!moveArchive))return;
  writing=true;syncSelection();const action=archived?'restore':'archive',verb=archived?'Відновити':'Видалити (перенести до архіву)',heading=archived?'Відновлення замовлень':'Видалення замовлень';
  let dialog;const record=(status,reason='none',blockedCount=0)=>archiveLog({status,reason,selectedCount:ids.length,blockedCount,stage:action});
  try{
   dialog=archiveDialog();
   const report=async(status,message,reason='none',blockedCount=0)=>{record(status,reason,blockedCount);if(isCurrent())await dialog.choice(heading,message,'Закрити');};
   if(ids.length>100){await report('blocked','За одну операцію можна вибрати до 100 замовлень.','CRM_ARCHIVE_INPUT_01692D2');return;}
   record('checking');dialog.display(heading,'Перевіряємо вибрані замовлення: '+ids.length+'…');
   const checks=useBatch?await checkArchiveBatch(action,ids):[await checkArchive(action,ids[0])];if(!isCurrent()){record('view-closed');return;}
   if(!Array.isArray(checks)||checks.length!==ids.length||new Set(checks.map(x=>x.orderGroup)).size!==ids.length||checks.some(x=>!ids.includes(x.orderGroup)||(!x.error&&!/^[a-f0-9]{64}$/.test(x.revision||''))))throw Error('CRM_ARCHIVE_RESPONSE_INVALID_01692D2');
   // Resolve each unambiguous archive conflict before the final group confirmation.
   const eligible=[],blocked=[];let skippedNormal=0;
   for(const x of checks){
    if(!x.error){if(conflictsOnly){skippedNormal++;continue;}eligible.push(x);continue;}
    const c=x.conflict;
    if(!archived&&useBatch&&x.error==='CRM_ARCHIVE_DUPLICATE_01692D2'&&c&&c.revision===x.revision&&/^[a-f0-9]{64}$/.test(c.revision)&&[c.active,c.archived].every(v=>v&&Number.isInteger(v.count)&&Array.isArray(v.items))&&Array.isArray(c.columns)){
     record('resolving-conflict',x.error);const resolution=await dialog.compare(x.orderGroup,c);
     if(!resolution||!isCurrent()){record('cancelled');return;}
     if(resolution!=='skip'){eligible.push({...x,error:null,resolution});continue;}
    }
    blocked.push(x);
   }
   const moveIds=eligible.map(x=>x.orderGroup);
   const issues=blocked.map(x=>'№'+x.orderGroup+': '+archiveError(x.error)).join('\n');
   if(!eligible.length){await report('blocked','Групову операцію не виконано. Жодне замовлення не переміщено.\n'+(skippedNormal?'Без конфлікту: '+skippedNormal+'.\n':'')+issues,blocked[0]?.error||'none',blocked.length);return;}
   const existing=eligible.filter(x=>x.alreadyPresent),existingNote=existing.length?'\nВже є повністю однакові записи у списку призначення: '+existing.map(x=>'№'+x.orderGroup).join(', ')+'. Залишимо наявні копії без змін, приберемо лише повторні записи з вихідного списку.':'';
   const resolved=eligible.filter(x=>x.resolution),resolutionNote=resolved.length?'\n\nВирішення конфліктів: '+resolved.map(x=>'№'+x.orderGroup+' — '+({'keep-archive':'залишити архівну','replace-archive':'залишити актуальну','keep-both':'зберегти обидві'})[x.resolution]).join('; ')+'. Друга версія зберігається під окремим ID/AW.':'';
   const copyRestore=archived&&groups.filter(g=>moveIds.includes(clean(g.head.orderGroup))).some(g=>g.head.archiveOrigin)?'\nКопія відновиться під своїм окремим номером, а не початковим ID.':'';
   const promptText=(bulk?verb+' '+moveIds.length+' замовлень?':verb+' замовлення №'+moveIds[0]+' (рядків: '+eligible[0].count+')?')+existingNote+resolutionNote+copyRestore+(skippedNormal?'\nБез конфлікту, залишено без змін: '+skippedNormal+'.':'')+(blocked.length?'\n\nНе будуть переміщені ('+blocked.length+'):\n'+issues:'');
   record('awaiting-confirmation',blocked[0]?.error||'none',blocked.length);const accepted=await dialog.choice(heading,promptText,blocked.length?(archived?'Відновити доступні ('+moveIds.length+')':'Видалити доступні ('+moveIds.length+')'):(archived?'Відновити':'Видалити'),'Скасувати');
   if(!accepted||!isCurrent()){record('cancelled');return;}
   record('confirmed');dialog.display(heading,'Виконуємо операцію. Не закривайте сторінку…');
   let result,error;const requestId=crypto.randomUUID();try{result=useBatch?await moveArchiveBatch({action,items:eligible.map(({orderGroup,revision,resolution})=>({orderGroup,revision,...(resolution?{resolution}:{})})),requestId}):await moveArchive({action,orderGroup:moveIds[0],revision:eligible[0].revision,requestId});}catch(e){error=e;}
   if(!isCurrent()){record('view-closed');return;}
   if(result?.ok){
    const top=body.scrollTop,left=body.scrollLeft;const moved=new Set(moveIds);groups=groups.filter(g=>!moved.has(clean(g.head.orderGroup)));for(const id of moveIds)selected.delete(id);draw();body.scrollTop=top;body.scrollLeft=left;
    await report('completed',(archived?'Відновлено замовлень: ':'Перенесено до архіву замовлень: ')+moveIds.length+'.'+(existing.length?' З них уже були у списку призначення: '+existing.length+'.':'')+(resolved.length?' Вирішено конфліктів: '+resolved.length+'. Обидві версії збережено.':'')+(blocked.length+skippedNormal?' Залишено без змін: '+(blocked.length+skippedNormal)+'.':''),'none',blocked.length);return;
   }
   if(error?.message==='CRM_SHEETS_QUOTA_01692E2'){await report('failed',archiveError(error.message),error.message);return;}
   dialog.display(heading,'Перевіряємо результат запису…');
   let fresh;try{fresh=await reload();}catch{}if(!isCurrent()){record('view-closed');return;}
   const stillPresent=Array.isArray(fresh)?groupOrders(fresh).filter(x=>moveIds.includes(clean(x.head.orderGroup))).length:null;
   const code=error?.message||'CRM_ARCHIVE_RESPONSE_INVALID_01692D2';
   await report('unconfirmed',stillPresent===0?'Вибрані замовлення вже відсутні у вихідному списку. Перевірте список призначення перед повторною дією.':archiveError(code)+' Перевірте обидва списки перед повторною спробою.',code);
  }catch(e){record('failed',e.message);if(isCurrent()&&dialog)await dialog.choice(heading,archiveError(e.message),'Закрити');}finally{dialog?.dispose();writing=false;syncSelection();}
 }

 function ukrStatus(g){const badge=statusBadge(g.head);if(writeUkrStatus&&/^\d{1,20}$/.test(clean(g.head.orderGroup))&&/^\d{12}$/.test(clean(g.head.ttn).replace(/\s+/g,''))){badge.setAttribute('role','button');badge.tabIndex=0;badge.title='Змінити статус Укрпошти';const open=e=>{e.stopPropagation();e.preventDefault();if(!writing)openUkrStatus01692(root,g,saveStatus);};badge.onclick=open;badge.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')open(e);};}return badge;}
 async function saveStatus(input){
  if(writing||!isCurrent())return;writing=true;
  try{let result,error;try{result=await writeUkrStatus(input);}catch(e){error=e;}
   if(!isCurrent())return;let fresh;try{fresh=await reload();}catch{}if(!isCurrent())return;
   const matched=Array.isArray(fresh)&&groupOrders(fresh).find(g=>clean(g.head.orderGroup)===input.orderGroup);
   if(error&&(!matched||clean(matched.head.status)!==input.status||clean(matched.head.ttn).replace(/\s+/g,'')!==input.expectedTtn))alert('Не вдалося підтвердити зміну статусу. Перевірте дані перед повторною спробою. ['+error.message+']');
   else if(result?.ok&&!Array.isArray(fresh))alert('Статус збережено. Оновіть таблицю.');
  }finally{writing=false;}
 }
 async function editTtn(g){
  if(!writeTtn||writing)return;
  const r=g.head,entered=prompt('Введіть номер ТТН:',clean(r.ttn));
  if(entered===null)return;
  const ttn=entered.replace(/\s+/g,'');if(!ttn)return;
  if(!/^(?:\d{12}|\d{14})$/.test(ttn)){alert('Номер ТТН має містити 12 або 14 цифр.');return;}
  writing=true;
  const input={orderGroup:clean(r.orderGroup),expectedTtn:clean(r.ttn),ttn};
  try{
   let result,writeError;try{result=await writeTtn(input);}catch(e){writeError=e;}
   if(!isCurrent())return;
   // Never repeat a write automatically. Read back the authorized group if acknowledgement is lost.
   let fresh;try{fresh=await reload();}catch{}
   if(!isCurrent())return;
   if(writeError){const matched=Array.isArray(fresh)&&groupOrders(fresh).find(g=>clean(g.head.orderGroup)===input.orderGroup);if(!matched||clean(matched.head.ttn)!==ttn)alert('Не вдалося підтвердити збереження ТТН. Оновіть дані перед повторною спробою. ['+writeError.message+']');}
   else if(result?.ok===true&&!Array.isArray(fresh)){// Confirmed server write, but readback unavailable: do not claim write failed.
    alert('ТТН збережено. Не вдалося оновити таблицю — оновіть дані.');
   }
  }finally{writing=false;}
 }

 const widget=root.querySelector('#ordersWidget'),head=widget.querySelector('#ordersHead'),body=widget.querySelector('#ordersBody'),search=widget.querySelector('#searchBox'),status=widget.querySelector('#statusFilter'),toolbar=widget.querySelector('#ao-toolbar'),controls=widget.querySelector('#ordersFiltersControls'),count=widget.querySelector('#visibleOrdersCount');
 const fields=[...baseFields,...(rows.some(r=>Object.hasOwn(r,'sale')&&Object.hasOwn(r,'profit'))?[['sale','Продаж',110],['profit','Дохід',110]]:[])];const fieldKeys=fields.map(f=>f[0]),defaultKeys=[...fieldKeys.slice(0,10),'shop','sender','websiteOrderNumber'];
 let groups=groupOrders(rows);const saved=readLocal('allOrders.columns.v1',{});let order=Array.isArray(saved?.order)?[...new Set(saved.order.filter(k=>fieldKeys.includes(k))),...fieldKeys.filter(k=>!saved.order.includes(k))]:[...fieldKeys];let visible=Object.fromEntries(fieldKeys.map(k=>[k,typeof saved?.visible?.[k]==='boolean'?saved.visible[k]:defaultKeys.includes(k)]));if(!fieldKeys.some(k=>visible[k]))visible.id=true;
 let scroll=readLocal('allOrders.layout.v1',{}).scroll!==false;
 search.type='search';search.value=state?.search||'';search.setAttribute('aria-label','Пошук замовлень');
 if(checkArchiveBatch&&moveArchiveBatch){
  const tool=el('div','ao-bulk-tool');tool.dataset.bulkTool='';const label=el('label','ao-bulk-toggle');label.title='Режим групового редагування';selectionMode=el('input');selectionMode.type='checkbox';selectionMode.setAttribute('aria-label','Режим групового редагування');label.append(selectionMode);tool.append(label);
  selectionArrow=el('button','ao-bulk-arrow','▾');selectionArrow.type='button';selectionArrow.setAttribute('aria-label','Групові дії');selectionArrow.setAttribute('aria-expanded','false');selectionArrow.hidden=true;tool.append(selectionArrow);
  selectionPanel=el('div','ao-bulk-panel');selectionPanel.hidden=true;selectionCount=el('div','ao-bulk-count','Вибрано: 0');selectionAction=el('button','ao-bulk-action',archived?'Відновити вибрані':'Видалити вибрані');selectionAction.type='button';selectionPanel.append(selectionCount,selectionAction);if(!archived){selectionResolve=el('button','ao-bulk-action','Вирішити конфлікти');selectionResolve.type='button';selectionPanel.append(selectionResolve);selectionResolve.onclick=()=>{if(writing)return;selectionPanel.hidden=true;selectionArrow.setAttribute('aria-expanded','false');void moveGroups([...selected],true,true);};}tool.append(selectionPanel);controls.insertBefore(tool,search);
  selectionMode.onchange=()=>{if(writing){selectionMode.checked=selectMode;return;}selectMode=selectionMode.checked;selected.clear();selectionPanel.hidden=true;selectionArrow.setAttribute('aria-expanded','false');const t=body.scrollTop,l=body.scrollLeft;draw();body.scrollTop=t;body.scrollLeft=l;};
  selectionArrow.onclick=()=>{if(writing)return;selectionPanel.hidden=!selectionPanel.hidden;selectionArrow.setAttribute('aria-expanded',String(!selectionPanel.hidden));};
  selectionAction.onclick=()=>{if(writing)return;selectionPanel.hidden=true;selectionArrow.setAttribute('aria-expanded','false');void moveGroups([...selected],true);};
  widget.addEventListener('click',e=>{if(!tool.contains(e.target)){selectionPanel.hidden=true;selectionArrow.setAttribute('aria-expanded','false');}});
  widget.addEventListener('keydown',e=>{if(e.key==='Escape'){selectionPanel.hidden=true;selectionArrow.setAttribute('aria-expanded','false');}});
 }
 function selectable(g){return !clean(g.head.websiteOrderNumber)&&!g.head.archiveHistory&&/^\d{1,15}$/.test(clean(g.head.orderGroup));}
 function syncSelection(){if(!selectionMode)return;selectionMode.disabled=writing;selectionArrow.hidden=!selectMode;selectionArrow.disabled=writing;selectionCount.textContent='Вибрано: '+selected.size;selectionAction.disabled=writing||!selected.size;if(selectionResolve)selectionResolve.disabled=selectionAction.disabled;if(selectAll){const eligible=filteredGroups.filter(selectable);selectAll.checked=eligible.length>0&&eligible.every(g=>selected.has(clean(g.head.orderGroup)));selectAll.indeterminate=selected.size>0&&!selectAll.checked;selectAll.disabled=writing||!eligible.length;}for(const c of body.querySelectorAll('[data-bulk-order]')){c.checked=selected.has(c.dataset.bulkOrder);c.disabled=writing;}}
 const managers=[...new Set(groups.map(g=>clean(g.head.manager)||'__EMPTY__'))].sort();
 const date=dateFilter(draw),manager=multiFilter('Менеджер',managers,draw,false,state?.manager),statuses=multiFilter('Статус',ALL_STATUSES,draw,true,state?.statuses);
 const shopFilter=el('select','ao-filter'),senderFilter=el('select','ao-filter');
 function syncMetaFilters(){for(const [select,key,label] of [[shopFilter,'shop','Магазин'],[senderFilter,'sender','Відправник']]){const value=select.value;select.replaceChildren();const all=el('option','',label+': всі');all.value='';select.append(all);for(const v of [...new Set(groups.flatMap(g=>g.rows.map(r=>clean(r[key])).filter(Boolean)))].sort()){const o=el('option','',v);o.value=v;select.append(o);}if([...select.options].some(o=>o.value===value))select.value=value;}}
 syncMetaFilters();shopFilter.value=state?.shop||'';senderFilter.value=state?.sender||'';for(const select of [shopFilter,senderFilter]){select.className='h-9 rounded-lg border border-zinc-700 bg-zinc-900/80 text-zinc-100 px-2 text-sm';select.onchange=draw;controls.insertBefore(select,status);}
 controls.insertBefore(date.root,status);controls.insertBefore(manager.root,status);status.replaceWith(statuses.root);
 const scrollButton=btn('⚙️',()=>{if(document.querySelector('[data-ao-scroll-settings-modal]'))return;const wrap=el('div','fixed inset-0 z-[100000] flex items-center justify-center bg-black/70 p-4');wrap.setAttribute('data-ao-scroll-settings-modal','');
  const markup = `
    <div class="w-[min(440px,94vw)] rounded-2xl border border-zinc-700 bg-zinc-950 p-5 text-zinc-100 shadow-2xl"
         role="dialog" aria-modal="true" aria-labelledby="ao-scroll-settings-title">
      <div class="mb-4 flex items-center justify-between gap-3">
        <h3 id="ao-scroll-settings-title" class="m-0 text-lg font-semibold">Налаштування</h3>
        <button type="button" data-ao-scroll-close
                class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                aria-label="Закрити">×</button>
      </div>

      <label data-ao-scroll-option
             class="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-zinc-700 bg-zinc-900/70 p-4">
        <span>
          <span class="block font-semibold text-zinc-100">Скрол</span>
          <span class="mt-1 block text-xs leading-relaxed text-zinc-400">
            Увімкнено — таблиця має горизонтальну прокрутку. Вимкнено — колонки вміщаються у ширину екрана.
          </span>
        </span>
        <input type="checkbox" data-ao-scroll-checkbox
               class="h-5 w-5 shrink-0 accent-emerald-500" ${scroll ? 'checked' : ''}>
      </label>

      <div class="mt-5 flex justify-end gap-2">
        <button type="button" data-ao-scroll-close
                class="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800">Скасувати</button>
        <button type="button" data-ao-scroll-save
                class="rounded-lg border border-emerald-500/50 bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500">Зберегти</button>
      </div>
    </div>
  `;

 wrap.append(...Array.from(new DOMParser().parseFromString(markup,'text/html').body.children).map(n=>document.importNode(n,true))); const close=()=>{document.removeEventListener('keydown',key);wrap.remove();scrollButton.focus();};const key=e=>{if(e.key==='Escape')close();};wrap.addEventListener('click',e=>{if(e.target===wrap||e.target.closest('[data-ao-scroll-close]'))close();else if(e.target.closest('[data-ao-scroll-save]')){scroll=wrap.querySelector('[data-ao-scroll-checkbox]').checked;saveLocal('allOrders.layout.v1',{scroll});draw();close();}});document.addEventListener('keydown',key);document.body.append(wrap);wrap.querySelector('[data-ao-scroll-checkbox]').focus();});scrollButton.className='ao-scroll-settings-btn btn btn-sm btn-outline-secondary';scrollButton.title='Налаштування скролу';toolbar.append(scrollButton);
 const styleSettings=popup('⭐','Кольори менеджерів');styleSettings.root.classList.add('ao-toolbar-control');styleSettings.summary.classList.add('ao-star-btn');const stylePanel=styleSettings.panel;const styles=Object.assign(Object.create(null),readLocal('allOrders.managerStyles.v1',{}));const who=el('select','ao-filter');for(const m of managers.filter(m=>m!=='__EMPTY__'))who.append(new Option(m,m));const editor=el('div','ao-style-editor');function styleEditor(){editor.replaceChildren();const name=who.value;if(!name)return;const v=styles[name]||{},defaults={'Іван':'#ef4444','Богдан':'#22c55e'},color=(x,f)=>/^#[0-9a-f]{6}$/i.test(text(x))?x:f;const fg=el('input'),bg=el('input'),border=el('input'),radius=el('input');fg.type=bg.type=border.type='color';radius.type='number';radius.min=0;radius.max=40;fg.value=color(v.color,defaults[name]||'#fdfdfd');bg.value=color(v.bg,'#111111');border.value=color(v.borderColor,fg.value);radius.value=Number.isFinite(+v.radius)?Math.max(0,Math.min(40,+v.radius)):10;const transparent=check('Прозорий фон',v.noFill||v.bg==='transparent',()=>{}),outline=check('Рамка',!!v.border,()=>{});for(const [label,input] of [['Колір тексту',fg],['Фон',bg],['Колір рамки',border],['Радіус',radius]]){const l=el('label','ao-style-field',label);l.append(input);editor.append(l);}const opacity=el('input'),pad=el('input');opacity.type=pad.type='range';opacity.min=pad.min=0;opacity.max=100;pad.max=24;opacity.value=v.fillOpacity??100;pad.value=v.padPx??8;const padEnabled=check('Внутрішні відступи',!!v.padEnabled,on=>pad.disabled=!on);pad.disabled=!padEnabled.c.checked;for(const [label,input] of [['Прозорість заливки',opacity],['Розмір відступів',pad]]){const l=el('label','ao-style-field',label);l.append(input);editor.append(l);}editor.append(padEnabled.l,transparent.l,outline.l,btn('Зберегти',()=>{styles[name]={color:fg.value,bg:transparent.c.checked?'transparent':bg.value,border:outline.c.checked,borderColor:border.value,noFill:transparent.c.checked,fillOpacity:Number(opacity.value),padEnabled:padEnabled.c.checked,padPx:Number(pad.value),radius:Math.max(0,Math.min(40,Number(radius.value)||0))};saveLocal('allOrders.managerStyles.v1',styles);draw();}),btn('Скинути',()=>{delete styles[name];saveLocal('allOrders.managerStyles.v1',styles);styleEditor();draw();}));}who.onchange=styleEditor;stylePanel.append(who,editor,btn('OK',()=>styleSettings.root.open=false));styleEditor();toolbar.append(styleSettings.root);
 const columnSettings=popup('⭐','Налаштування колонок'),settingsPanel=columnSettings.panel;columnSettings.root.classList.add('ao-toolbar-control');columnSettings.summary.classList.add('ao-cols-btn');
 const columnList=el('div','ao-columns');function columns(){columnList.replaceChildren();for(const [index,k] of order.entries()){const line=el('div','ao-column-option'),label=el('label'),cb=el('input');cb.type='checkbox';cb.checked=visible[k];label.append(cb,document.createTextNode(' '+fields.find(f=>f[0]===k)[1]));cb.onchange=()=>{if(!cb.checked&&fieldKeys.filter(x=>visible[x]).length===1){cb.checked=true;return;}visible[k]=cb.checked;saveLocal('allOrders.columns.v1',{order,visible});draw();};line.append(label);for(const [step,symbol] of [[-1,'↑'],[1,'↓']]){const b=el('button','',symbol);b.type='button';b.disabled=index+step<0||index+step>=order.length;b.onclick=()=>{[order[index],order[index+step]]=[order[index+step],order[index]];saveLocal('allOrders.columns.v1',{order,visible});columns();draw();};line.append(b);}columnList.append(line);}}columns();settingsPanel.append(columnList);settingsPanel.append(btn('OK',()=>columnSettings.root.open=false));toolbar.append(columnSettings.root);
 if(toggleArchive){const switcher=btn(archived?'Усі замовлення':'Видалені замовлення',()=>{if(!writing)toggleArchive();});switcher.className='ao-archive-switch btn btn-sm btn-outline-secondary';toolbar.append(switcher);}
 if(trackNpBatch){const batch=btn('Оновити активні ТТН НП',async()=>{
  if(writing||!isCurrent())return;const items=groups.map(g=>g.head).filter(r=>/^\d{1,20}$/.test(clean(r.orderGroup))&&/^\d{14}$/.test(clean(r.ttn).replace(/\s+/g,''))&&!/укр\s*пошт/i.test(clean(r.post))&&!['Отримано','Відмова','Повернення'].includes(canonStatus(r.status))).map(r=>({orderGroup:clean(r.orderGroup),expectedTtn:clean(r.ttn).replace(/\s+/g,''),expectedStatus:clean(r.status)}));
  if(!items.length){alert('Немає активних ТТН Нової пошти.');return;}if(!confirm('Перевірити активні ТТН НП ('+items.length+')?'))return;
  writing=true;batch.disabled=true;let checked=0,written=0,missing=0,error=null;try{for(let i=0;i<items.length&&isCurrent();i+=20){batch.textContent='Перевірка НП: '+checked+'/'+items.length;const out=await trackNpBatch({items:items.slice(i,i+20)});checked+=out.results.length;written+=out.results.filter(x=>x.written).length;missing+=out.results.filter(x=>!x.code).length;}}catch(e){error=e;}finally{if(isCurrent()){try{await reload();}catch(e){error=error||e;}if(isCurrent())alert('НП: перевірено '+checked+'/'+items.length+', записано '+written+', без відповіді '+missing+(error?' — перервано, оновіть список перед повтором ['+error.message+']':''));}writing=false;batch.disabled=false;batch.textContent='Оновити активні ТТН НП';}
 });batch.className='ao-archive-switch btn btn-sm btn-outline-secondary';toolbar.append(batch);}
 const readOnly=el('span','ao-readonly',archived?'TEST · архів':writeTtn?'TEST · запис ТТН':'TEST · лише читання');toolbar.append(readOnly);
 const opened=new Set(state?.opened||[]);
 // Keep the same mounted editor during table redraws so filters and refreshes do not lose a draft.
 const shipmentPanels=new Map();
 const shipmentKey=g=>JSON.stringify([clean(g.head.orderGroup),clean(g.head.websiteOrderNumber)]);
 function appendShipment(host,g){
  const orderGroup=clean(g.head.orderGroup),orderNumber=clean(g.head.websiteOrderNumber);
  if(archived||!mountShipment||!/^\d{1,20}$/.test(orderGroup)||!orderNumber)return;
  const key=shipmentKey(g);let panel=shipmentPanels.get(key);
  if(panel)host.append(panel.element);
  else{panel=mountShipment(host,{orderGroup,orderNumber});shipmentPanels.set(key,panel);}
 }
 function shipmentBusy(){return [...shipmentPanels.values()].some(p=>p.isBusy());}
 function closeShipment(g){const key=shipmentKey(g),p=shipmentPanels.get(key);if(p?.isBusy())return false;p?.dispose();shipmentPanels.delete(key);return true;}

 function draw(){const cols=order.filter(k=>visible[k]).map(k=>fields.find(f=>f[0]===k));widget.classList.toggle('ao-fit-width',!scroll);const template=(selectMode?'32px ':'')+cols.map(f=>scroll?`minmax(${f[2]*.65}px,${f[2]}fr)`:`minmax(0,${f[2]}fr)`).join(' ');const minWidth=scroll?cols.reduce((n,f)=>n+f[2]*.65,0)+12*(cols.length-1)+32+(selectMode?44:0):0;head.style.gridTemplateColumns=template;head.style.minWidth=minWidth+'px';head.replaceChildren(...cols.map(f=>el('div','',f[1])));body.replaceChildren();const q=search.value.trim().toLocaleLowerCase('uk');const filtered=groups.filter(g=>(!shopFilter.value||g.rows.some(r=>clean(r.shop)===shopFilter.value))&&(!senderFilter.value||g.rows.some(r=>clean(r.sender)===senderFilter.value))&&date.matches(g.head.createdAt)&&manager.matches(clean(g.head.manager)||'__EMPTY__')&&statuses.matches(canonStatus(g.head.status))&&(!q||g.rows.some(r=>Object.values(r).some(v=>text(v).toLocaleLowerCase('uk').includes(q)))));count.textContent=(archived?'Видалені замовлення - ':'Усі замовлення - ')+filtered.length;
 filteredGroups=filtered;const allowed=new Set(filtered.filter(selectable).map(g=>clean(g.head.orderGroup)));for(const id of selected)if(!allowed.has(id))selected.delete(id);
 selectAll=null;if(selectMode){const cell=el('div','ao-bulk-cell');selectAll=el('input');selectAll.type='checkbox';selectAll.setAttribute('aria-label','Вибрати всі видимі замовлення');selectAll.onchange=()=>{if(writing)return;selected.clear();if(selectAll.checked)for(const id of allowed)selected.add(id);syncSelection();};cell.append(selectAll);head.prepend(cell);}

 for(const g of filtered){const r=g.head,wrap=el('div'),row=el(selectMode?'div':'button','order-row');if(selectMode){row.setAttribute('role','button');row.tabIndex=0;}else row.type='button';row.dataset.row='';row.style.gridTemplateColumns=template;row.style.minWidth=minWidth+'px';row.setAttribute('aria-expanded',String(opened.has(g.key)));
 if(selectMode){const cell=el('div','ao-bulk-cell');if(selectable(g)){const c=el('input');c.type='checkbox';const id=clean(r.orderGroup);c.dataset.bulkOrder=id;c.setAttribute('aria-label','Вибрати замовлення №'+id);c.checked=selected.has(id);c.onclick=e=>e.stopPropagation();c.onkeydown=e=>e.stopPropagation();c.onchange=()=>{if(writing)return;if(c.checked)selected.add(id);else selected.delete(id);syncSelection();};cell.append(c);}row.append(cell);}
 for(const [k] of cols){const cell=el('div');switch(k){case 'id':cell.textContent=r.id||'—';if(archived&&r.archiveOrigin){const badge=el('small','ao-archive-origin',(r.archiveHistory?'Історія №':'Копія №')+r.archiveOrigin);cell.append(badge);}break;case 'id_zm':cell.textContent=r.id_manager||'—';break;case 'imya_m':cell.append(managerBadge(r.manager));break;case 'recipient':cell.append(el('span','',r.surname||r.recipient||'—'));if(r.surname&&r.name)cell.append(el('span','ao-recipient-first',r.name));break;case 'city':cell.textContent=r.city||'—';break;case 'date':cell.textContent=dateLabel(r.createdAt)||'—';break;case 'ttn':ttnCell(cell,r.ttn,writeTtn&&/^\d{1,20}$/.test(clean(r.orderGroup))?()=>editTtn(g):null);break;case 'status':cell.append(ukrStatus(g));break;case 'send':cell.append(openMessage&&/^\d{1,20}$/.test(clean(r.orderGroup))?activeAction('➤','Надіслати повідомлення',()=>openMessage(g)):disabled('➤','Telegram'),trackNp&&/^\d{1,20}$/.test(clean(r.orderGroup))&&/^\d{14}$/.test(clean(r.ttn).replace(/\s+/g,''))?activeAction('НП','Оновити статус Нової пошти',()=>refreshShipment(g)):(()=>{const b=disabled('НП','Нова пошта');b.title=archived?'Архів — перевірка недоступна':!/^\d{14}$/.test(clean(r.ttn).replace(/\s+/g,''))?'Немає 14-значної ТТН Нової пошти':!trackNp?'Перевірка НП вимкнена на сервері':'Немає коректної групи замовлення';return b;})());break;case 'note':if(r.note)cell.append(el('span','ao-note','ПРИМІТКА'));break;default:cell.textContent=r[k]||'—';}row.append(cell);}
 const details=el('div');details.dataset.details='';details.hidden=!opened.has(g.key);if(!details.hidden)details.append(orderDetails(g,openOrder&&/^\d{1,20}$/.test(clean(g.head.orderGroup))?openOrder:null,checkArchive&&moveArchive&&selectable(g)?moveOrder:null,archived,appendShipment));row.onclick=()=>{if(details.hidden){opened.add(g.key);details.replaceChildren(orderDetails(g,openOrder&&/^\d{1,20}$/.test(clean(g.head.orderGroup))?openOrder:null,checkArchive&&moveArchive&&selectable(g)?moveOrder:null,archived,appendShipment));details.hidden=false;}else{if(!closeShipment(g))return;opened.delete(g.key);details.hidden=true;details.replaceChildren();}row.setAttribute('aria-expanded',String(!details.hidden));};row.onkeydown=e=>{if(selectMode&&e.target===row&&(e.key==='Enter'||e.key===' ')){e.preventDefault();row.click();}};wrap.append(row,details);body.append(wrap);}
 if(!filtered.length)body.append(el('div','ao-empty','Немає записів'));syncSelection();}
 search.addEventListener('input',draw);for(const d of widget.querySelectorAll('.ao-popup')){d.addEventListener('toggle',()=>{if(d.open)for(const other of widget.querySelectorAll('.ao-popup[open]'))if(other!==d)other.open=false;});}widget.addEventListener('click',e=>{for(const d of widget.querySelectorAll('.ao-popup[open]'))if(!d.contains(e.target))d.open=false;});widget.addEventListener('keydown',e=>{if(e.key==='Escape')for(const d of widget.querySelectorAll('.ao-popup[open]'))d.open=false;});draw();
 const box=widget.querySelector('#ordersBox');
 function restoreScroll(s){if(!s)return;body.scrollTop=s.top||0;body.scrollLeft=s.left||0;if(box){box.scrollTop=s.boxTop||0;box.scrollLeft=s.boxLeft||0;}root.scrollTop=s.rootTop||0;}
 function snapshot(){return {search:search.value,shop:shopFilter.value,sender:senderFilter.value,manager:manager.snapshot(),statuses:statuses.snapshot(),opened:[...opened],top:body.scrollTop,left:body.scrollLeft,boxTop:box?.scrollTop,boxLeft:box?.scrollLeft,rootTop:root.scrollTop};}
 restoreScroll(state);
 return {snapshot,isBusy:()=>writing||shipmentBusy()||!!root.querySelector('#ukr-post-status-modal'),updateRows(next){const saved=snapshot();groups=groupOrders(next);syncMetaFilters();draw();restoreScroll(saved);}};
}
