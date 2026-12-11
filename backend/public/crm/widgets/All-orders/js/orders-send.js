// 01692E: original message modal and template fields, authenticated TEST-only transport.
// No legacy Apps Script, browser chat ID, global event interceptor or local template data.
let modalGeneration=0;
export function closeSendModal01692E(){modalGeneration++;document.getElementById('send-modal-root')?.remove();}
    function injectSendModalCss() {
      if (document.getElementById('send-modal-css')) return;
      const s = document.createElement('style');
      s.id = 'send-modal-css';
      s.textContent = `
        #send-tpl-modal { position:fixed; inset:0; z-index:100000; }
        #send-tpl-modal.hidden { display:none; }
        #send-tpl-modal .send-box > .flex, #send-tpl-modal .send-box > .flex > .flex { display:flex; align-items:center; gap:8px; }
        #send-tpl-modal .ml-auto { margin-left:auto; }
        #send-tpl-modal .justify-between { justify-content:space-between; }
        #send-tpl-modal .text-xs { font-size:12px; color:#a1a1aa; }
        #send-tpl-modal h3 { font-size:16px; font-weight:600; margin:0; }
        #send-tpl-modal select, #send-tpl-modal textarea, #send-tpl-modal button { background:#18181b; color:#e5e7eb; border:1px solid #3f3f46; border-radius:8px; padding:8px; }
        #send-tpl-modal button:disabled { opacity:.5; cursor:not-allowed; }
        #send-tpl-modal #send-tpl-send:not(:disabled) { background:#059669; color:white; }
        #send-tpl-modal textarea { width:100%; box-sizing:border-box; font:14px monospace; }
        #send-tpl-modal .backdrop { position:absolute; inset:0; background:rgba(0,0,0,.5); }
        #send-tpl-modal .send-box{
          position:absolute; left:50%; top:50%; transform: translate(-50%,-50%);
          width: min(900px, 95vw); max-height: 90vh;
          background: #0b0b0f; color: #e5e7eb;
          border:1px solid #27272a; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,.35);
          padding: 16px; display:flex; flex-direction:column; gap:12px;
          resize: both; overflow: auto; min-width: 560px; min-height: 360px;
        }
        #send-tpl-modal .send-box.is-full{
          position:fixed; inset:0; transform:none; left:0; top:0;
          width:100vw; height:100vh; max-width:100vw; max-height:100vh; border-radius:0;
        }
        #send-tpl-modal .send-box textarea{ flex:1 1 auto; min-height: 280px; resize: vertical; }
        #send-tpl-modal .icon-btn{
          height:36px; padding:0 10px; border:1px solid #27272a; border-radius:10px; background:rgba(24,24,27,.6);
        }
        #send-tpl-modal .foot-extra{ display:flex; gap:8px; align-items:center; margin-top:8px; }
      `;
      document.head.appendChild(s);
    }

    // ========= Рендер модалки =========
    function ensureModal() {
      injectSendModalCss();
      let root = document.getElementById('send-modal-root');
      if (!root) {
        root = document.createElement('div');
        root.id = 'send-modal-root';
        document.body.appendChild(root);
      }
      let modal = root.querySelector('#send-tpl-modal');
      if (modal) return modal;

      root.insertAdjacentHTML('beforeend', `
        <div id="send-tpl-modal" class="fixed inset-0 hidden z-[1000]">
          <div class="backdrop"></div>
          <div class="send-box">
            <div class="flex items-center gap-2">
              <h3 class="text-base font-semibold">Надіслати повідомлення</h3>
              <div class="ml-auto flex items-center gap-2">
                <select id="send-tpl-select" class="h-9 rounded-lg border border-zinc-800 bg-zinc-900/60 px-2 text-sm"></select>
                <button id="send-tpl-max"   class="icon-btn" title="На весь екран">⤢</button>
                <button id="send-tpl-close" class="icon-btn" title="Закрити">✕</button>
              </div>
            </div>

            <div class="text-xs text-zinc-400 -mt-1">
              Одержувач: <span id="send-dest" class="font-medium text-zinc-200"></span>
            </div>

            <textarea id="send-tpl-preview"
              class="w-full border border-zinc-800 rounded-lg bg-zinc-900/60 p-2 font-mono text-sm whitespace-pre"></textarea>

            <div class="flex items-center justify-between gap-2">
              <div class="text-xs text-zinc-400">TEST: повідомлення лише в окремий тестовий чат. Статус замовлення не змінюється.</div>
              <div class="flex items-center gap-2">
                <button id="send-tpl-share" disabled title="Вимкнено в TEST"
                        class="h-9 px-3 rounded-lg border border-zinc-800 bg-zinc-900/60">Відкрити в Telegram</button>
                <button id="send-tpl-send"
                        class="h-9 px-3 rounded-lg bg-emerald-600 text-white">Надіслати ботом</button>
              </div>
            </div>

            <div class="foot-extra"></div>
          </div>
        </div>
      `);

      modal = root.querySelector('#send-tpl-modal');

      const box   = modal.querySelector('.send-box');
      const btnFS = modal.querySelector('#send-tpl-max');
      const btnX  = modal.querySelector('#send-tpl-close');

      btnFS.addEventListener('click', () => {
        box.classList.toggle('is-full');
        btnFS.textContent = box.classList.contains('is-full') ? '❐' : '⤢';
      });

      // backdrop click
      modal.addEventListener('click', (e) => {
        if (e.target === modal.querySelector('.backdrop')) closeSendModal01692E();
      });
      btnX.addEventListener('click', () => closeSendModal01692E());

      return modal;
    }

    function normalizeForTemplate(ds) {
      const val = (...keys) => {
        for (const k of keys) {
          const v = ds?.[k];
          if (v != null && String(v).trim() !== '') return String(v).trim();
        }
        return '';
      };
      const last   = val('clientSurname','recipient_last','surname','lastName','client_last','lastname');
      const first  = val('clientFirstname','recipient_first','name','firstName','client_first','firstname');
      const middle = val('recipient_middle','patronymic','middleName');

      const clientNameGuess =
        val('clientName','recipientFull','recipient','recipientName') ||
        [last, first, middle].filter(Boolean).join(' ').trim();

      const createdRaw = val('createdAt','created_at','date');
      let createdAt = createdRaw;
      try {
        const d = new Date(createdRaw);
        if (!Number.isNaN(+d)) {
          createdAt = d.toLocaleString('uk-UA', {
            year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit'
          });
        }
      } catch {}

      const idManager = val('idManager','id_manager','ID_ZM','id_zm');

      return {
        ...ds,
        idManager,
        clientName: clientNameGuess,
        clientSurname: last,
        clientFirstname: first,
        phone: val('phone','tel','number'),
        email: val('email'),
        region: val('region'),
        district: val('district'),
        city: val('city'),
        street: val('street'),
        npWarehouse: val('npWarehouse','warehouse','warehouseNumber'),
        warehouseType: val('warehouseType'),
        ttn: val('ttn'),
        status: val('status','shipStatus'),
        payment: val('payment','post'),
        marketplace: val('marketplace'),
        priceClient:  val('priceClient'),
        forClient:    val('forClient'),
        itemsList:    val('itemsList','items','items_list'),
        note:         val('note','comment'),
        createdAt
      };
    }


    function buildDataset(tplData = {}, rowEl, orderData = {}) {
      const row = (rowEl && rowEl.dataset) || {};
      const pick = (...names) => {
        for (const n of names) {
          const key = String(n || '');
          const v =
            tplData[key] ?? tplData[key.toLowerCase?.()] ??
            orderData[key] ?? orderData[key.toLowerCase?.()] ??
            row[key] ?? row[key.toLowerCase?.()];
          if (v != null && String(v).trim() !== '') return String(v).trim();
        }
        return '';
      };

      // ПІБ
      let clientSurname     = pick('clientSurname','recipient_last','surname','lastName','lastname');
      let clientFirstname   = pick('clientFirstname','recipient_first','name','firstName','firstname');
      let clientPatronymic  = pick('clientPatronymic','recipient_middle','patronymic','middleName','middlename');
      let clientFullName    = pick('clientFullName','clientName','recipient_full');

      if ((!clientSurname || !clientFirstname || !clientPatronymic) && clientFullName) {
        const parts = clientFullName.replace(/\s+/g,' ').trim().split(' ');
        if (!clientSurname   && parts.length >= 1) clientSurname    = parts[0];
        if (!clientFirstname && parts.length >= 2) clientFirstname  = parts[1];
        if (!clientPatronymic && parts.length >= 3) clientPatronymic = parts.slice(2).join(' ');
      }
      if (!clientFullName) {
        clientFullName = [clientSurname, clientFirstname, clientPatronymic].filter(Boolean).join(' ').trim();
      }

      const valDiscount  = pick('discount','znizhka','znyzhka','saleDiscount');                // AE
      const valSalePrice = pick('salePrice','sale_price','priceSale','sellPrice','sale','prodazhu'); // AJ
      const valForClient = pick('forClient','forclient','priceClient','clientPrice');          // AK

      const ds = {
        // ідентифікатори
        orderId:        pick('orderId','order_group','og','id'),
        order_group:    pick('order_group','orderGroup','og'),
        idManager:      pick('idManager','id_manager','ID_ZM','id_zm'),

        // клієнт
        clientSurname,
        clientFirstname,
        clientPatronymic,
        clientFullName,
        clientName:     clientFullName || pick('clientName','recipient','recipientName','recipient_full'),
        phone:          pick('phone','tel','number'),
        email:          pick('email'),

        // адреса / НП
        country:        pick('country'),
        region:         pick('region'),
        district:       pick('district'),
        city:           pick('city'),
        street:         pick('street'),
        npWarehouse:    pick('npWarehouse','npwarehouse','warehouse'),
        warehouseNumber:pick('warehouseNumber','warehousenumber'),
        warehouseType:  pick('warehouseType','warehousetype'),
        deliveryType:   pick('deliveryType','post'),

        // логістика
        ttn:            pick('ttn'),
        status:         pick('status','shipStatus'),
        payment:        pick('payment','post'),

        // фінанси / контент
        discount:       valDiscount,
        salePrice:      valSalePrice,
        forClient:      valForClient,
        priceClient:    valForClient, // alias

        totalPurchaseSum: pick('totalPurchaseSum','drop'), // AH; shared engine supplies drop alias
        marketplace:    pick('marketplace'),
        itemsList:      pick('itemsList','itemslist','items','items_list'),
        description:    pick('description'),

        // нотатки
        note:           pick('note','comment'),
        comment:        pick('comment','note'),
        manager:        pick('manager'),
        createdAt:      pick('createdAt','date','created_at')
      };

      // alias'и під старі шаблони
      ds.sale             = ds.discount;
      ds.npwarehouse     = ds.npWarehouse;
      ds.priceclient     = ds.priceClient;
      ds.forclient       = ds.forClient;
      ds.saleprice       = ds.salePrice;
      ds.warehousenumber = ds.warehouseNumber;
      ds.warehousetype   = ds.warehouseType;
      ds.clientlastname   = ds.clientSurname;
      ds.clientfirstname  = ds.clientFirstname;
      ds.clientpatronymic = ds.clientPatronymic;


      return ds;
    }



export async function openSendModal01692E(g,{getTemplates,send,scope,isCurrent=()=>true,diagnostic=()=>{}}){
 closeSendModal01692E();const generation=modalGeneration;
 const current=()=>generation===modalGeneration&&isCurrent();
 const modal=ensureModal(),select=modal.querySelector('#send-tpl-select'),editor=modal.querySelector('#send-tpl-preview'),dest=modal.querySelector('#send-dest'),sendBtn=modal.querySelector('#send-tpl-send'),footer=modal.querySelector('.foot-extra');
 dest.textContent='Окремий тестовий чат (налаштування сервера)';
 select.disabled=editor.disabled=sendBtn.disabled=true;footer.textContent='Завантаження шаблонів і сум замовлення…';modal.classList.remove('hidden');
 let context;try{context=await getTemplates();if(context?.messageContext!=='01692E2E'||context.orderGroup!==String(g.head.orderGroup)||!Array.isArray(context.templates)||typeof context.financeAllowed!=='boolean'||!['forClient','totalPurchaseSum','sale'].every(k=>typeof context.totals?.[k]==='string'))throw Error('CRM_TG_CONTEXT_VERSION_01692E2E');}catch(e){if(current()){const code=e?.message==='CRM_TG_CONTEXT_VERSION_01692E2E'?'CRM_TG_CONTEXT_VERSION_01692E2E':'CRM_TG_CONTEXT_INVALID_01692E2E';footer.textContent=code==='CRM_TG_CONTEXT_VERSION_01692E2E'?'Версія Backend не підтримує нові дані повідомлення. Перевірте деплой Render 01692E2E.':'Не вдалося отримати перевірені дані замовлення. ['+code+']';diagnostic('error',code);}return;}
 if(!current())return;
 const {templates,financeAllowed,totals,destination}=context;
 const routeOk=!destination||destination.blocked!==true&&typeof destination.partner==='string'&&/^[a-f0-9]{64}$/.test(destination.proof||'');
 if(destination)dest.textContent=routeOk?(destination.partner?'TEST — партнер: '+destination.partner:'TEST — основна група'):'TEST — чат партнера недоступний';
 const orderData={...g.head,orderId:g.head.id,itemsList:g.rows.filter(r=>r.product).map(r=>[r.product,r.size,r.price&&r.price+' грн'].filter(Boolean).join(' — ')).join('\n')};
 // The selected AW's authorized, freshly read values are authoritative. No fallback to a
 // stale list, line price, today's catalog or guessed zero. Remove every legacy alias first.
 for(const k of ['forClient','priceClient','forclient','priceclient','clientPrice','totalPurchaseSum','drop','salePrice','sale_price','priceSale','sellPrice','sale','prodazhu'])delete orderData[k];
 if(financeAllowed)Object.assign(orderData,totals);
 const ds=buildDataset(normalizeForTemplate(orderData),null,orderData);
 const baseNotice=!routeOk?'Надсилання заблоковано: '+(destination?.reason||'CRM_TG_DESTINATION_UNAVAILABLE_01693'):send?'Перевірте текст і не використовуйте реальні контакти у тестовому чаті.':'TEST: надсилання ботом вимкнено на сервері.';
 const missing=[...(!financeAllowed?['Немає дозволу на фінансові дані.']:[]),...(financeAllowed&&totals.forClient===''?['AK (вартість для клієнта) порожня.']:[]),...(financeAllowed&&totals.totalPurchaseSum===''?['AH (дроп-ціна) порожня.']:[])];
 diagnostic(missing.length?'incomplete':'ready',!financeAllowed?'CRM_TG_FINANCE_DENIED_01692E2E':totals.forClient===''&&totals.totalPurchaseSum===''?'CRM_TG_AH_AK_EMPTY_01692E2E':totals.forClient===''?'CRM_TG_AK_EMPTY_01692E2E':totals.totalPurchaseSum===''?'CRM_TG_AH_EMPTY_01692E2E':'none');
 for(const t of templates){const opt=document.createElement('option');opt.value=t.id;opt.textContent=t.name;select.append(opt);}
 const render=()=>{const t=templates.find(x=>x.id===select.value);editor.value=window.TemplateEngine.render(t?.content||'',ds);footer.textContent=[baseNotice,...missing].join(' ');const src=t?.content||'';const needsClient=/\b(?:priceClient|forClient|priceclient|forclient|clientPrice)\b/.test(src),needsDrop=/\b(?:drop|totalPurchaseSum)\b/.test(src);sendBtn.disabled=!send||!routeOk||!t||(needsClient&&(!financeAllowed||totals.forClient===''))||(needsDrop&&(!financeAllowed||totals.totalPurchaseSum===''));};
 select.disabled=editor.disabled=false;select.onchange=render;render();
 if(send)sendBtn.onclick=async()=>{
  if(!current()||sendBtn.disabled)return;const text=editor.value.trim();if(!text||text.length>4000){footer.textContent='Введіть від 1 до 4000 символів.';return;}
  // Persist a request identifier (not message text) for safe repeat after an uncertain response.
  sendBtn.disabled=true;let hash;try{hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(destination?.proof?JSON.stringify([text,destination.proof]):text)))).map(x=>x.toString(16).padStart(2,'0')).join('');}catch{if(current()){footer.textContent='Не вдалося сформувати ID повідомлення.';sendBtn.disabled=false;}return;}if(!current())return;sendBtn.disabled=false;
  const key='st.crm.tg.pending.v1:'+JSON.stringify([scope.accountId,scope.storeId,scope.userId,String(g.head.orderGroup)]);
  let pending;try{pending=JSON.parse(localStorage.getItem(key)||'null');}catch{footer.textContent='Сховище недоступне. Запис заблоковано.';return;}
  if(pending&&pending.hash!==hash){footer.textContent='Попереднє повідомлення ще не підтверджено. Відновіть попередній текст і перевірте тестовий чат; новий запис заблоковано.';return;}
  if(!confirm(pending?'Перевірити попередню спробу? Якщо сервер уже прийняв цей ID, повторного надсилання не буде.':'Надіслати повідомлення в TEST чат Telegram'+(destination?.partner?' партнера '+destination.partner:'')+'?'))return;
  const requestId=pending?.requestId||crypto.randomUUID();try{localStorage.setItem(key,JSON.stringify({requestId,hash}));}catch{footer.textContent='Не вдалося зберегти ID запиту.';return;}
  sendBtn.disabled=true;editor.disabled=true;select.disabled=true;
  try{const result=await send({orderGroup:String(g.head.orderGroup),requestId,text,...(destination?.proof?{destinationProof:destination.proof}:{})});if(result.ok){try{const p=JSON.parse(localStorage.getItem(key)||'null');if(p?.requestId===requestId)localStorage.removeItem(key);}catch{}if(current()){footer.textContent='Надіслано в TEST чат. ID: '+result.messageId;sendBtn.disabled=true;}}}
  catch(e){if(current()){footer.textContent='Не вдалося підтвердити надсилання. Перевірте чат. Автоматичного повтору немає. ['+e.message+']';sendBtn.disabled=false;}}
  finally{if(current()){editor.disabled=false;select.disabled=false;}}
 };
 modal.classList.remove('hidden');
}
