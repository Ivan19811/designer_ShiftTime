// 01692 preview: the original product picker is mounted with a protected catalog.
// No external requests. Draft persistence is owned by the authenticated form.
export function initOrderWidget(root, data, signal, {onClear=()=>{},hasExtraDraft=()=>false,onChange=()=>{},canClear=()=>true,initial=null}={}) {
 const draft = new Map(initial?.entries||[]);
 const draftStorage={getItem:k=>draft.get(k)??null,setItem:(k,v)=>draft.set(k,String(v)),removeItem:k=>draft.delete(k)};
 const P={get:(r,h)=>r[data.colIdx.map[String(h).toLowerCase()]]};
 let order=structuredClone(initial?.order||[]),opisBound=false;
 let initialized=false;
 const changed=()=>{if(initialized)onChange();};
// One size contract for all newly added order lines. Sheets may return
// formatted values such as "40 см" even when the raw size is numeric.
function orderSizeValue(size, unit) {
  const raw = String(size ?? '').trim();
  const u = String(unit ?? '').trim().toLowerCase();
  const numeric = raw.match(/^([+-]?\d+(?:[.,]\d+)?)\s*(.*?)$/u);
  if (numeric) {
    const suffix = numeric[2].trim().toLowerCase();
    const canonicalUnit = x => x.replace(/\.$/, '');
    if (!suffix || /^(?:см|cm)\.?$/iu.test(suffix) || (u && canonicalUnit(suffix) === canonicalUnit(u))) return numeric[1];
  }
  const diameter = raw.match(/^[dø⌀]\s*([+-]?\d+(?:[.,]\d+)?)$/iu);
  if (diameter) return diameter[1];
  // Non-numeric sizes and dimensions (e.g. 40×50 or XL) are not truncated.
  return raw;
}
function appendOrderItem(item, unit) {
  order.push({...item, size: orderSizeValue(item.size, unit)});
}
// Units are presentation only: keep the original size selection labels.
function formatSizeLabel(size, unit) {
  const u = String(unit || '').trim();
  if (!u) return String(size);
  const value = orderSizeValue(size, u);
  if (/^d$/i.test(u)) return `d${value}`;
  return `${value} ${u}`;
}


const ORDER_NOTE_LS_KEY = 'crm.orderNote.v1';

function readOrderNote() {
  try { return String(draftStorage.getItem(ORDER_NOTE_LS_KEY) || ''); }
  catch (_) { return ''; }
}

function writeOrderNote(value) {
  const note = String(value ?? '').trim();
  try {
    if (note) draftStorage.setItem(ORDER_NOTE_LS_KEY, note);
    else draftStorage.removeItem(ORDER_NOTE_LS_KEY);
  } catch (_) {}
  refreshOrderNoteButton(note);
  changed();
  return note;
}

function refreshOrderNoteButton(value = readOrderNote()) {
  const button = document.getElementById('orderNoteBtn');
  const badge = document.getElementById('orderNoteBadge');
  const hasNote = Boolean(String(value || '').trim());
  if (button) {
    button.classList.toggle('has-note', hasNote);
    button.title = hasNote ? 'Примітка збережена — натисніть для редагування' : 'Додати примітку до замовлення';
  }
  if (badge) badge.hidden = !hasNote;
}

function initOrderNoteEditor() {
  const modal = document.getElementById('orderNoteModal');
  const openBtn = document.getElementById('orderNoteBtn');
  const input = document.getElementById('orderNoteInput');
  const saveBtn = document.getElementById('orderNoteSave');
  const cancelBtn = document.getElementById('orderNoteCancel');
  const closeBtn = document.getElementById('orderNoteClose');
  if (!modal || !openBtn || !input || !saveBtn) return;

  refreshOrderNoteButton();
  if (modal.dataset.orderNoteBound === '1') return;
  modal.dataset.orderNoteBound = '1';

  const close = () => {
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('order-note-modal-open');
    openBtn.focus({ preventScroll: true });
  };

  const open = () => {
    input.value = draftStorage.getItem('noteEditorPending')??readOrderNote();
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('order-note-modal-open');
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    });
  };

  openBtn.addEventListener('click', (event) => {
    event.preventDefault();
    open();
  });

  saveBtn.addEventListener('click', () => {
    draftStorage.removeItem('noteEditorPending');writeOrderNote(input.value);
    close();
  });

  const cancel=()=>{draftStorage.removeItem('noteEditorPending');changed();close();};
  cancelBtn?.addEventListener('click', cancel);
  closeBtn?.addEventListener('click', cancel);
  modal.querySelector('[data-order-note-close]')?.addEventListener('click', cancel);
  input.addEventListener('input',()=>{draftStorage.setItem('noteEditorPending',input.value);changed();});

  input.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      saveBtn.click();
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      cancel();
    }
  });
}

    const categoryContainer = document.getElementById("categoryContainer");
    const subcategoryContainer = document.getElementById("subcategoryContainer");
    const subcategoryTitle = document.getElementById("subcategoryTitle");

    const sizeContainer = document.getElementById("sizeContainer");       // ➕ Контейнер для розмірів
    const sizeTitle = document.getElementById("sizeTitle");               // ➕ Заголовок для розмірів

    const categories = data.categories || [];
    const subcategories = data.subcategories || {};
    const accessories = data.accessories || [];
    const sizes = data.sizes || {}; // ➕ Об’єкт розмірів {Підкатегорія: [30, 40, 50]}
    const fullRows = data.full || []; // ⬅️ нове поле — повний масив усіх рядків таблиці
    data.full = fullRows; // зберігаємо для передачі далі



//========================Кнопка вибір КАТЕГОРІЇ==============================================

    const categoryBlock = document.querySelector(".category-block"); // ⬅️ Отримаємо блок категорій
const headerPlaceholder = document.getElementById("active-category-wrapper"); // ⬅️ Шапка (у index.html вона є)
let activeCategoryButton = null; // Збережемо активну кнопку

categories.forEach(category => {
  const button = document.createElement("button");
  button.className = "category-button";
  button.textContent = category;





  button.onclick = () => {
//-------------------------------

// Очистити кнопку активної підкатегорії
document.getElementById("active-subcategory-wrapper").innerHTML = "";

// Очистити підкатегорії
subcategoryContainer.innerHTML = "";

// Показати блок підкатегорій знову (раптом він був прихований)
document.getElementById("subcategoryBlock").style.display = "block";




//-------------------------------
    subcategoryContainer.innerHTML = "";
    document.getElementById("active-size-subcategory-wrapper").replaceChildren();
    document.getElementById("accessoryContainer").replaceChildren();toggleExtraBlock(false);
    sizeContainer.innerHTML = "";
    sizeTitle.textContent = "";
    subcategoryTitle.textContent = `Підкатегорії: ${category}`;

    
    categoryBlock.style.display = "none";                                  // ⬇️ Ховаємо блок категорій

    
    if (activeCategoryButton?.parentNode===headerPlaceholder) {                                            // ⬇️ Якщо кнопка вже є — видаляємо стару
      headerPlaceholder.removeChild(activeCategoryButton);
    }

    
    activeCategoryButton = document.createElement("button");               // ⬇️ Створюємо кнопку з назвою категорії
    activeCategoryButton.className = "active-category-button";
    activeCategoryButton.textContent = category;

    
    activeCategoryButton.onclick = () => {                                 // ⬇️ Додаємо обробник — повернути назад блок
      categoryBlock.style.display = "block";                               // показати блок назад
      headerPlaceholder.removeChild(activeCategoryButton);                 // видалити кнопку
      activeCategoryButton = null;
    };

    headerPlaceholder.appendChild(activeCategoryButton);                   // Додаємо в шапку

//========================Кнопка вибір ПІДКАТЕГОРІЇ==============================================




        const subList = subcategories[category] || [];
        const filtered = subList;
        const accessoryContainer = document.getElementById("accessoryContainer");
        const accessoryTitle = document.getElementById("accessoryTitle");



      
                 filtered.forEach(sub => {
          const subBtn = document.createElement("button");
          subBtn.className = "category-button";
          subBtn.textContent = sub;




           //=============== Вставлення найменування =================================
// повертає одиницю виміру (Найменування) для підкатегорії
function getUnitForSubcategory(subcategory, allData) {
  const rows = (allData && allData.full) || [];
  const norm = s => String(s || '').trim().toLowerCase();

  const row = rows.find(r =>
    norm(P.get(r, 'Підкатегорія')) === norm(subcategory) && norm(P.get(r, 'Категорія'))===norm(category) &&
    !['аксесуари', 'додатково'].includes(norm(P.get(r, 'Аксесуари Категорії')))
  );

  const raw = row ? P.get(row, 'Найменування') : '';
  return String(raw || '').trim(); // приклади: "см", "шампурів", "d"
}

           //=============== Виведення блоку діаметріва =================================

function renderSizesForSub(sub) {
  sizeContainer.innerHTML = "";
  sizeTitle.textContent = `Діаметри: ${sub}`;

  const sizeList = [...new Set(fullRows.filter(r=>P.get(r,'Категорія')===category&&P.get(r,'Підкатегорія')===sub&&!['аксесуари','додатково'].includes(_norm(P.get(r,'Аксесуари Категорії')))).map(r=>P.get(r,'Розмір')))];
  // ⬇️ беремо одиницю виміру з нової колонки "Найменування"
  const unit = getUnitForSubcategory(sub, data);

  sizeList.forEach(size => {
    const sizeBtn = document.createElement("button");
    sizeBtn.className = "category-button";
    sizeBtn.textContent = formatSizeLabel(size, unit);  // <<< тут магія

    sizeBtn.onclick = () => {
      sizeTitle.textContent = `Діаметри: ${sub}`;

      // показати релевантні аксесуари (передаємо unit, щоб у заголовку теж було красиво)
      showAccessoriesBySize(sub, size, data, unit, category);

      // Вибір розміру лише відкриває картки. Запис у чернетку — тільки кнопкою «Додати».

      // сховати блок кнопок розмірів і показати активний чіп
      document.getElementById("sizeSubcategoryBlock").style.display = "none";
      const sizeHeaderWrapper = document.getElementById("active-size-subcategory-wrapper");
      sizeHeaderWrapper.innerHTML = "";

      const activeSizeBtn = document.createElement("button");
      activeSizeBtn.className = "active-category-button";
      activeSizeBtn.textContent = formatSizeLabel(size, unit); // <<< і тут

      activeSizeBtn.onclick = () => {
        document.getElementById("sizeSubcategoryBlock").style.display = "block";
        sizeHeaderWrapper.innerHTML = "";
      };

      sizeHeaderWrapper.appendChild(activeSizeBtn);
    };

    sizeContainer.appendChild(sizeBtn);
  });

  document.getElementById("sizeSubcategoryBlock").style.display = "block";
}


           //=============== Натискаємо кнопку Вибір підкатегорії =======================

          subBtn.onclick = () => {
            sizeContainer.innerHTML = "";
            accessoryContainer.innerHTML = "";
            sizeTitle.textContent = `Діаметри: ${sub}`;
            accessoryTitle.textContent = "";

            



             document.getElementById("subcategoryBlock").style.display = "none";                 // ⬇️ Ховаємо весь блок підкатегорій




             const subHeaderWrapper = document.getElementById("active-subcategory-wrapper");      // Додаємо кнопку підкатегорії в шапку
             subHeaderWrapper.innerHTML = "";                                                     // очищаємо попередню кнопку, якщо була

            const activeSubBtn = document.createElement("button");
            activeSubBtn.className = "active-category-button";                                    // або створи окремий клас, якщо хочеш інший стиль
            activeSubBtn.textContent = sub;

            activeSubBtn.onclick = () => {
              document.getElementById("subcategoryBlock").style.display = "block";               // показати блок підкатегорій назад
              subHeaderWrapper.innerHTML = "";                                                   // приховати кнопку назад
            };

            subHeaderWrapper.appendChild(activeSubBtn);

           renderSizesForSub(sub);
          
          
          
          
          };


          subcategoryContainer.appendChild(subBtn);
        });

//--------------------------------------------------------------------------------------------------
             
       
      };

      categoryContainer.appendChild(button);
    });
let draggedOrderIndex = null;
let orderDragGhost = null;

function clearOrderDropMarkers() {
  document.querySelectorAll('#orderBody tr.order-row-drop-before, #orderBody tr.order-row-drop-after')
    .forEach((row) => {
      row.classList.remove('order-row-drop-before', 'order-row-drop-after');
      delete row.dataset.dropPosition;
    });
}

function removeOrderDragGhost() {
  if (orderDragGhost?.parentNode) orderDragGhost.parentNode.removeChild(orderDragGhost);
  orderDragGhost = null;
}

function cleanupOrderDragState() {
  draggedOrderIndex = null;
  clearOrderDropMarkers();
  document.querySelectorAll('#orderBody tr').forEach((row) => {
    row.draggable = false;
    row.classList.remove('order-row-dragging', 'order-row-drag-ready');
  });
  removeOrderDragGhost();
  document.body.classList.remove('order-row-is-dragging');
}

function createOrderDragGhost(row) {
  removeOrderDragGhost();

  const table = document.createElement('table');
  table.className = 'order-drag-ghost';
  table.setAttribute('aria-hidden', 'true');
  table.style.width = `${row.getBoundingClientRect().width}px`;

  const tbody = document.createElement('tbody');
  const clone = row.cloneNode(true);
  clone.classList.remove('order-row-dragging', 'order-row-drop-before', 'order-row-drop-after');
  clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));

  const sourceCells = Array.from(row.children);
  const cloneCells = Array.from(clone.children);
  sourceCells.forEach((cell, index) => {
    const width = cell.getBoundingClientRect().width;
    if (cloneCells[index]) {
      cloneCells[index].style.width = `${width}px`;
      cloneCells[index].style.minWidth = `${width}px`;
      cloneCells[index].style.maxWidth = `${width}px`;
    }
  });

  tbody.appendChild(clone);
  table.appendChild(tbody);
  document.body.appendChild(table);
  orderDragGhost = table;
  return table;
}

function syncDescriptionOrderIndexes() {
  const wrappers = Array.from(document.querySelectorAll('[data-description-id]'));

  order.forEach((item, index) => {
    const extra = String(item?.extra || '');
    const match = extra.match(/\bid=["']([^"']+)["']/i);
    if (!match) return;

    const descriptionId = match[1];
    const wrapper = wrappers.find((el) => el.dataset.descriptionId === descriptionId);
    if (wrapper) wrapper.dataset.index = String(index);
  });
}

function moveOrderItem(fromIndex, targetIndex, position) {
  if (!Number.isInteger(fromIndex) || !Number.isInteger(targetIndex)) return;
  if (fromIndex < 0 || fromIndex >= order.length || targetIndex < 0 || targetIndex >= order.length) return;

  let insertIndex = targetIndex + (position === 'after' ? 1 : 0);
  const [movedItem] = order.splice(fromIndex, 1);
  if (fromIndex < insertIndex) insertIndex -= 1;
  insertIndex = Math.max(0, Math.min(insertIndex, order.length));
  order.splice(insertIndex, 0, movedItem);

  updateOrderView();
  syncDescriptionOrderIndexes();
  if (typeof reattachOpisHandlers === 'function') reattachOpisHandlers();
}

function attachOrderRowDrag(row, index, handle) {
  row.dataset.orderIndex = String(index);
  row.draggable = false;

  handle.addEventListener('mousedown', (event) => {
    if (event.button !== 0) return;
    row.draggable = true;
    row.classList.add('order-row-drag-ready');
  });

  handle.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
  });

  row.addEventListener('dragstart', (event) => {
    if (!row.draggable) {
      event.preventDefault();
      return;
    }

    draggedOrderIndex = index;
    row.classList.remove('order-row-drag-ready');
    row.classList.add('order-row-dragging');
    document.body.classList.add('order-row-is-dragging');

    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(index));

    const ghost = createOrderDragGhost(row);
    if (ghost && event.dataTransfer.setDragImage) {
      const rect = row.getBoundingClientRect();
      event.dataTransfer.setDragImage(ghost, Math.min(36, rect.width / 2), rect.height / 2);
    }
  });

  row.addEventListener('dragover', (event) => {
    if (draggedOrderIndex == null || draggedOrderIndex === index) return;

    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';

    const rect = row.getBoundingClientRect();
    const position = event.clientY < rect.top + rect.height / 2 ? 'before' : 'after';

    clearOrderDropMarkers();
    row.dataset.dropPosition = position;
    row.classList.add(position === 'before' ? 'order-row-drop-before' : 'order-row-drop-after');
  });

  row.addEventListener('drop', (event) => {
    if (draggedOrderIndex == null) return;
    event.preventDefault();
    event.stopPropagation();

    const position = row.dataset.dropPosition || 'before';
    const fromIndex = draggedOrderIndex;
    const targetIndex = Number(row.dataset.orderIndex);

    cleanupOrderDragState();
    moveOrderItem(fromIndex, targetIndex, position);
  });

  row.addEventListener('dragend', cleanupOrderDragState);
}

 function updateOrderView() {
  const tbody = document.getElementById("orderBody");
  const totalEl = document.getElementById("totalPrice");

  tbody.innerHTML = "";

  order.forEach((item, index) => {
    const row = document.createElement("tr");

    const cell1 = document.createElement("td");
    cell1.textContent = index + 1;
    cell1.classList.add("center-column");

    const cell2 = document.createElement("td");
    cell2.textContent = item.name;

    const cell3 = document.createElement("td");
    cell3.textContent = item.size;
    cell3.classList.add("center-column");

    // 🔸 НОВА КОЛОНКА — ДОДАТКОВО (ОПИС)
    const extraCell = document.createElement("td");
    extraCell.classList.add("center-column");
    const descId=String(item.extra||'').match(/id="(Опис \d+)"/)?.[1];
    if(descId){const b=document.createElement('button');b.type='button';b.className='category-button';b.id=descId;b.textContent='ОПИС';extraCell.append(b);} // 🟢 Вставляємо HTML-кнопку
    if(!descId&&item.originalDescription){extraCell.textContent=item.originalDescription;extraCell.title=item.originalDescription;}
    const opisButton = extraCell.querySelector('button[id^="Опис"]');
    if (opisButton) opisButton.dataset.orderIndex = String(index);


    const cell4 = document.createElement("td");
    cell4.textContent = `${item.price} грн`;
    cell4.classList.add("center-column");

    const cell5 = document.createElement("td");
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "❌";
    deleteBtn.classList.add("btn", "btn-danger", "btn-sm");
    deleteBtn.onclick = () => {
      order.splice(index, 1);

      updateOrderView();
      reattachOpisHandlers();  //----------------------------------------------------------77
    };
    cell5.appendChild(deleteBtn);

    const dragCell = document.createElement("td");
    dragCell.classList.add("center-column", "order-drag-cell");

    const dragHandle = document.createElement("span");
    dragHandle.className = "order-drag-handle";
    dragHandle.setAttribute("role", "button");
    dragHandle.setAttribute("tabindex", "0");
    dragHandle.setAttribute("aria-label", `Перетягнути товар ${item.name}`);
    dragHandle.title = "Затисніть і перетягніть рядок вище або нижче";
    dragHandle.innerHTML = `
      <svg viewBox="0 0 20 24" aria-hidden="true" focusable="false">
        <circle cx="6" cy="5" r="1.7"></circle><circle cx="14" cy="5" r="1.7"></circle>
        <circle cx="6" cy="12" r="1.7"></circle><circle cx="14" cy="12" r="1.7"></circle>
        <circle cx="6" cy="19" r="1.7"></circle><circle cx="14" cy="19" r="1.7"></circle>
      </svg>`;
    dragCell.appendChild(dragHandle);

    // ✅ Додаємо клітинки у правильному порядку
    row.appendChild(cell1);
    row.appendChild(cell2);
    row.appendChild(cell3);
    row.appendChild(extraCell); // 🟢 Додатково (ОПИС)
    row.appendChild(cell4);
    row.appendChild(cell5);
    row.appendChild(dragCell);

    attachOrderRowDrag(row, index, dragHandle);
    tbody.appendChild(row);
  });

  // 🔻 Оновлення загальної вартості
  const total = Math.round(order.reduce((sum, item) => sum + item.price, 0)*100)/100;
  totalEl.textContent = `Загальна вартість: ${total} грн`;
  syncDescriptionOrderIndexes();
  changed();

//----------------------------------------------------------------------------------
  // ⬇️ ЦЕ ВСТАВ В КІНЦІ ФУНКЦІЇ updateOrderView() ПЕРЕД ЇЇ ЗАКРИТТЯМ
 // ⏱ Пауза, щоб DOM оновився перед пошуком кнопок




}

// ДОДАЙ ОЦЕ ЗНИЗУ (1 рядок)

//==================================Зявляються аксесуари===========================
//*******************************************************************************
// ====================== 🔧 DEBUG/HELPERS (поклади поруч із функцією) ======================

// глобальний прапорець дебагу
const ACC_DEBUG = false;

// безпечні логери
function dlog(...args){ if (ACC_DEBUG) console.log('[ACC]', ...args); }
function dgroup(label){ if (ACC_DEBUG) console.group(label); }
function dgroupEnd(){ if (ACC_DEBUG) console.groupEnd(); }

// нормалізація рядків для порівняння
function styleMainCard(el){
  el.style.setProperty('border', '1px solid #3399ff', 'important');   // товщина і колір рамки
  el.style.setProperty('background-color', '#e6f7ff', 'important');   // фон
  el.style.setProperty('padding', '12px');                            // внутрішні відступи
  el.style.setProperty('border-radius', '8px');                       // скруглені кути
  el.style.setProperty('margin-bottom', '12px');                      // відстань між картками
  el.style.setProperty('min-width', '200px');                         // мінімальна ширина
  el.style.setProperty('cursor', 'pointer');                          // курсор-рука при наведенні
  el.style.setProperty('transition', 'all 0.2s ease');                // плавний перехід

  // 🟦 Hover
  el.addEventListener('mouseenter', () => {
    el.style.setProperty('background-color', '#d9f0ff', 'important'); // трішки темніший фон
    el.style.setProperty('border-color', '#7daee0ff', 'important');     // більш насичений контур
  });
  el.addEventListener('mouseleave', () => {
    el.style.setProperty('background-color', '#e6f7ff', 'important');
    el.style.setProperty('border-color', '#6999c9ff', 'important');
  });

  // 🟦 Focus
  el.addEventListener('focusin', () => {
    el.style.setProperty('box-shadow', '0 0 6px rgba(0,123,255,0.6)', 'important');
  });
  el.addEventListener('focusout', () => {
    el.style.setProperty('box-shadow', 'none', 'important');
  });

  // 🟦 Active (при кліку)
  el.addEventListener('mousedown', () => {
    el.style.setProperty('transform', 'scale(0.98)');                 // легке стискання
  });
  el.addEventListener('mouseup', () => {
    el.style.setProperty('transform', 'scale(1)');                    // повертається назад
  });
}

// === стилі для аксесуарів =====================================
function styleAccessoryCard(el){
  el.style.setProperty('border', '1px solid #ccc');
  el.style.setProperty('background-color', '#fafafa');
  el.style.setProperty('padding', '10px');
  el.style.setProperty('border-radius', '8px');
  el.style.setProperty('margin-bottom', '10px');
  el.style.setProperty('min-width', '180px');
  el.style.setProperty('cursor', 'pointer');
  el.style.setProperty('transition', 'all 0.2s ease');

  // 🟫 Hover
  el.addEventListener('mouseenter', () => {
    el.style.setProperty('background-color', '#f0f0f0');  // темніше
    el.style.setProperty('border-color', '#999');         // темніший контур
  });
  el.addEventListener('mouseleave', () => {
    el.style.setProperty('background-color', '#fafafa');
    el.style.setProperty('border-color', '#ccc');
  });

  // 🟫 Focus
  el.addEventListener('focusin', () => {
    el.style.setProperty('box-shadow', '0 0 4px rgba(0,0,0,0.3)');
  });
  el.addEventListener('focusout', () => {
    el.style.setProperty('box-shadow', 'none');
  });

  // 🟫 Active (при кліку)
  el.addEventListener('mousedown', () => {
    el.style.setProperty('transform', 'scale(0.98)');
  });
  el.addEventListener('mouseup', () => {
    el.style.setProperty('transform', 'scale(1)');
  });
}



// Нова, більш стійка нормалізація (згортання пробілів + уніфікація лапок)
function _norm(s){
  return String(s || '')
    .replace(/[\u00A0\r\n]+/g, ' ')   // NBSP + перенос рядка → пробіл
    .replace(/[“”«»]/g, '"')          // типографські лапки → "
    .replace(/"{2,}/g, '"')           // подвоєні лапки → одинарні "
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

// Нормалізація НАЗВИ ТОВАРУ для порівняння (лапки ігноруємо повністю)
function normalizeProductName(s){
  return _norm(s).replace(/["']/g, ''); // прибрали всі лапки
}

// порівняння розмірів "50" vs "50 см" vs "d50" → беремо лише цифри
function eqSize(a, b) {
  const A = String(a ?? '').toLowerCase().replace(/[^\d]/g, '');
  const B = String(b ?? '').toLowerCase().replace(/[^\d]/g, '');
  return A !== '' && B !== '' ? A === B : _norm(a) === _norm(b);
}

// Парсер колонки "Аксесуари Товару":
// Підтримує: "Сковорода 4 мм (50)", "Сковорода 4 мм (30);(40);(50)", 
// та кілька позицій, розділених "/"

// Оновлений парсер "Аксесуари Товару"
// Оновлений парсер "Аксесуари Товару"
function parseAccessoryTargets(raw) {
  if (!raw) return [];
  const cleaned = String(raw)
    .replace(/[\u00A0\r\n]+/g, ' ')
    .replace(/[“”«»]/g, '"')
    .replace(/"{2,}/g, '"');

  const parts = cleaned.split(/\s*\/\s*/).map(p => p.trim()).filter(Boolean);
  const out = [];

  parts.forEach(p => {
    // назва до першої "(" + чистка пробілів і лапок
    const name = p.split('(')[0].replace(/\s+/g, ' ').trim();

    // витягнути ВСІ розміри (40);(45) ...
    let m; const rgx = /\(([^)]+)\)/g;
    const sizes = [];
    while ((m = rgx.exec(p)) !== null) {
      const sz = String(m[1] || '')
        .replace(/[\u00A0\r\n]+/g,' ')
        .replace(/[^\d]/g,'')   // залишаємо лише цифри
        .trim();
      if (sz) sizes.push(sz);
    }

    if (sizes.length) sizes.forEach(sz => out.push({ name, size: sz }));
    else out.push({ name, size: '' }); // WILDCARD — для всіх розмірів
  });

  dlog('parseAccessoryTargets:', raw, '→', out);
  return out;
}

// Універсальний геттер по мапі заголовків: повертає r[idx] для першого наявного заголовка
function makeHeaderGetter(colMap){
  const norm = s => String(s||'').toLowerCase().trim();
  return function getByHeader(r, ...names){
    for (const n of names) {
      const idx = colMap[norm(n)];
      if (idx != null && idx >= 0) return r[idx];
    }
    return '';
  };
}

// Показати / сховати ТІЛЬКИ блок "Додатково"
function toggleExtraBlock(show){
  const block     = document.getElementById('extraBlock');
  const container = document.getElementById('extraContainer');
  const closeBtn  = document.getElementById('closeExtraBlockBtn');

  if (!block) return;

  if (show) {
    block.style.display = 'block';              // показати лише extraBlock
    if (closeBtn) closeBtn.style.display = 'inline-block';
  } else {
    // при закритті чистимо контент і ховаємо лише extraBlock
    if (container) container.innerHTML = '';
    block.style.display = 'none';
    if (closeBtn) closeBtn.style.display = 'none';
  }
}





// ======================================================================
// 📦 ОСНОВНА ФУНКЦІЯ: показ аксесуарів для підкатегорії + діаметра
//  Коментар до практично кожного кроку + детальні логи
// ======================================================================
function showAccessoriesBySize(subcategory, size, allData, unit, category) {
  dgroup('showAccessoriesBySize START');

  // 1) DOM-елементи
  const accessoryContainer = document.getElementById("accessoryContainer");
  const accessoryTitle = document.getElementById("accessoryTitle");
  accessoryContainer.innerHTML = "";

  // 2) Дані з doGet
  const rows = (allData && allData.full) || [];
  const colMap = (allData && allData.colIdx && allData.colIdx.map) || {};

  // 3) Вхідні параметри
  dlog('INPUT:', { subcategory, size, rows: rows.length });
  dlog('HAS colMap?', Object.keys(colMap).length > 0);

  // 4) Без мапи заголовків далі не йдемо
  if (!Object.keys(colMap).length) {
    accessoryTitle.textContent = `Аксесуари для d${size}`;
    accessoryContainer.textContent = "Не знайдено мапи заголовків (colIdx.map).";
    dgroupEnd();
    return;
  }

  // 5) Геттери по шапці
  const getByHeader = makeHeaderGetter(colMap);
  const getSub   = r => getByHeader(r,'Підкатегорія-товар','Підкатегорія','Товар','Назва');
  const getCat   = r => getByHeader(r,'Категорія');
  const getMark  = r => getByHeader(r,'Аксесуари Категорії','Маркер','Мітка');
  const getSize  = r => getByHeader(r,'Розмір','D','Ø','Size');
  const getPrice = r => getByHeader(r,'Вартість','Ціна','Price');
  const getMapTo = r => getByHeader(r,'Аксесуари Товару','Аксесуари товару');

  // 6) Контрольний зразок
  if (rows.length) {
    dlog('SAMPLE ROW[0]:', rows[0]);
    dlog('HEADERS MAP:', colMap);
  }

  // 7) Знаходимо базовий товар
  let mainRow = rows.find(r =>
    _norm(getSub(r)) === _norm(subcategory) && _norm(getCat(r))===_norm(category) &&
    _norm(getSize(r))===_norm(size) &&
    !['аксесуари','додатково'].includes(_norm(getMark(r)))
  );
  // 8) Категорія
  const selectedCategory = mainRow ? String(getCat(mainRow) || "").trim() : "";
  dlog('mainRow found:', !!mainRow, { selectedCategory });

  // 9) Заголовок
  accessoryTitle.textContent = selectedCategory
    ? `Аксесуари для ${selectedCategory} — ${size}`
    : `Аксесуари для d${size}`;

  // 10) Пошук аксесуарів
  const matches = [];
  rows.forEach((r, idx) => {
    const rowSub   = getSub(r);
    const rowCat   = getCat(r);
    const rowMark  = String(getMark(r) || '');
    const rowSize  = getSize(r);
    const rowPrice = getPrice(r);
    const mapTo    = getMapTo(r);

    if (_norm(rowMark) !== 'аксесуари') return;
    if (selectedCategory && _norm(rowCat) !== _norm(selectedCategory)) return;

    const targets = parseAccessoryTargets(mapTo);
    if (!targets.length) return;

    const ok = targets.some(t => {
      const okName = normalizeProductName(t.name) === normalizeProductName(subcategory);
      const okSize = (String(t.size).trim() === '') ? true : eqSize(t.size, size);
      return okName && okSize;
    });

    if (ok) matches.push(r);
  });

  // 11) Якщо порожньо
  if (!matches.length && !mainRow) {
    accessoryContainer.textContent = "Аксесуари для цього діаметра не знайдено.";
    dgroupEnd();
    return;
  }

  // 🔹 Додаємо блок ОСНОВНОГО товару
  if (mainRow) {
    const mainSub   = getSub(mainRow);
    const mainSize  = getSize(mainRow);
    const mainPrice = parsePrice(getPrice(mainRow));
    const mainLabel = formatSizeLabel(mainSize, getByHeader(mainRow,'Найменування') || unit);

    const mainCard = document.createElement("div");
    styleMainCard(mainCard); // ✅ стилі основного товару

    const title = document.createElement("div");
    title.style.fontWeight = "bold";
    title.textContent = `${mainSub} — ${mainLabel} — ${mainPrice ?? "—"} грн`;

  const btn = document.createElement("button");
btn.textContent = "Додати";
btn.className = "category-button";
btn.style.marginLeft = "16px";

// --- Фікс, щоб кнопка не розтягувалась на всю ширину ---
btn.style.setProperty('width', 'auto', 'important');
btn.style.flex = '0 0 auto';
btn.style.display = 'inline-flex';
btn.style.whiteSpace = 'nowrap';



    btn.disabled = mainPrice === null;
    btn.onclick = () => {
      if (mainPrice === null) return;
      appendOrderItem({ name: mainSub, size: mainSize, price: mainPrice }, getByHeader(mainRow,'Найменування') || unit);
      if (typeof updateOrderView === 'function') updateOrderView();
      if (typeof reattachOpisHandlers === 'function') reattachOpisHandlers();
      if (typeof showExtraOptions === 'function') showExtraOptions(mainSub, mainSize, allData, selectedCategory);
    };

    mainCard.appendChild(title);
    mainCard.appendChild(btn);
    accessoryContainer.appendChild(mainCard);
  }

  // 13) Малюємо картки АКСЕСУАРІВ
  matches.forEach((row, i) => {
    const sub      = getSub(row);
    const diameter = getSize(row);
    const price    = parsePrice(getPrice(row));

    const card = document.createElement("div");
    // після: const card = document.createElement("div");
   card.classList.add('card-row');   // <--- ось тут
   card.style.border = "1px solid #ccc";
    styleAccessoryCard(card); // ✅ стилі аксесуарів

    const title = document.createElement("div");

// після: const title = document.createElement("div");
title.textContent = `${sub} — d${diameter} — ${price} грн`;
title.classList.add('card-title'); // <--- ось тут // <- заголовок тягнеться, але НЕ кнопка

    title.textContent = `${sub} — d${diameter} — ${price} грн`;

    const btn = document.createElement("button");
    btn.textContent = "Додати";
    btn.className = "category-button";
    btn.style.marginTop = "8px";
/* ⬇️ Фіксуємо поведінку лише для карток ДОДАТКОВО */
btn.style.flex = "0 0 auto";
btn.style.width = "auto";
btn.style.display = "inline-block";
btn.style.whiteSpace = "nowrap";
btn.style.minWidth = "90px";
btn.style.alignSelf = "center";





    btn.disabled = price === null;
    btn.onclick = () => {
      if (price === null) return;
      appendOrderItem({ name: sub, size: diameter, price }, getByHeader(row,'Найменування'));

      if (typeof updateOrderView === 'function') updateOrderView();
      if (typeof reattachOpisHandlers === 'function') reattachOpisHandlers();
      if (typeof showExtraOptions === 'function') showExtraOptions(sub, diameter, allData, selectedCategory);
    };

    card.appendChild(title);
    card.appendChild(btn);
    accessoryContainer.appendChild(card);
  });

  dgroupEnd();
}



//******************************************************************************************** */
//=================================================================
// ...твій основний код JS (обробка категорій, підкатегорій і т.д.)

// 🔽 Прокрутка до елемента з певним id
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' });
  }
}


//================== Вивіт товарів ДОДАТКОВО =================================
// Перевіряємо чи є лічильник у памʼяті браузера, якщо нема — ставимо 1
if (!draftStorage.getItem('descriptionCounter')) {
    draftStorage.setItem('descriptionCounter', '1');
}



//================== Вивід товарів ДОДАТКОВО (через колонку "Додатково" у АКСЕСУАРІ) =================
function showExtraOptions(subcategory, size, allData, category) {
  const extraBlock     = document.getElementById("extraBlock");
  const extraContainer = document.getElementById("extraContainer");
  const extraTitle     = document.getElementById("extraTitle");
  const closeBtn       = document.getElementById("closeExtraBlockBtn");

  // 🔄 Показуємо блок додатково:
  if (extraContainer) {
    // 1) Прибрати ТІЛЬКИ попередні картки (щоб не дублювались)
    extraContainer.querySelectorAll(".extra-card").forEach(el => el.remove());
    // 2) Сховати всі існуючі форми-обгортки (але не видаляти)
    extraContainer.querySelectorAll("[data-description-id]").forEach(w => {
      w.style.display = "none";
    });
    extraContainer.style.display = "block";
  }
  if (extraTitle) {
    extraTitle.textContent = "Додатково:";
    extraTitle.style.display = "block";
  }
  if (extraBlock) extraBlock.style.display = "block";
  if (closeBtn)   closeBtn.style.display   = "inline-block";

  // Дані + мапа шапки
  const rows   = (allData && allData.full) || [];
  const colMap = (allData && allData.colIdx && allData.colIdx.map) || {};
  if (!Object.keys(colMap).length) {
    if (extraContainer) extraContainer.textContent = "Не знайдено мапи заголовків (colIdx.map).";
    return;
  }

  // Геттери по назвах колонок
  const getByHeader = makeHeaderGetter(colMap);
  const getSub   = r => getByHeader(r,'Підкатегорія-товар','Підкатегорія','Товар','Назва');
  const getCat   = r => getByHeader(r,'Категорія');
  const getMark  = r => getByHeader(r,'Аксесуари Категорії','Маркер','Мітка');
  const getSizeV = r => getByHeader(r,'Розмір','D','Ø','Size');
  const getPrice = r => getByHeader(r,'Вартість','Ціна','Price');
  const getAdd   = r => getByHeader(r,'Додатково','Параметри аксесуарів додатково','Параметри додатково');

  // 1) Рядок самого аксесуара
  const accRow = rows.find(r =>
    normalizeProductName(getSub(r)) === normalizeProductName(subcategory) && _norm(getCat(r))===_norm(category) &&
    eqSize(getSizeV(r), size) &&
    _norm(getMark(r)) === 'аксесуари'
  );
  if (!accRow) return;

  const accessoryCategory = String(getCat(accRow) || '').trim();
  const addRaw = String(getAdd(accRow) || '').trim();

  // 2) Імена послуг із "Додатково"
  const extraNames = addRaw
    .replace(/[“”«»]/g, '"')
    .replace(/"{2,}/g, '"')
    .split(/[,/;\r\n]+/g)
    .map(s => s.trim())
    .filter(Boolean);

  if (!extraNames.length) {
    if (extraContainer) extraContainer.style.display = "none";
    if (extraTitle)     extraTitle.style.display     = "none";
    if (closeBtn)       closeBtn.style.display       = "none";
    return;
  }

  // 3) Реальні товари "ДОДАТКОВО" із таблиці
  const extras = rows.filter(r => {
    if (_norm(getMark(r)) !== 'додатково') return false;
    if (accessoryCategory && _norm(getCat(r)) !== _norm(accessoryCategory)) return false;
    if (!eqSize(getSizeV(r), size)) return false;
    return extraNames.some(n =>
      normalizeProductName(n) === normalizeProductName(getSub(r))
    );
  });
  if (!extras.length) {
    if (extraContainer) extraContainer.style.display = "none";
    if (extraTitle)     extraTitle.style.display     = "none";
    if (closeBtn)       closeBtn.style.display       = "none";
    return;
  }

  // 4) Рендеримо картки ДОДАТКОВО
  extras.forEach(row => {
    const sub      = getSub(row);
    const diameter = getSizeV(row);
    const price    = parsePrice(getPrice(row));

    const card = document.createElement("div");
    card.classList.add("extra-card");               // ← маркер картки (щоб можна було чистити тільки їх)
    card.style.border = "1px solid #ccc";
    card.style.padding = "10px";
    card.style.borderRadius = "8px";
    card.style.backgroundColor = "#fff9e6";
    card.style.marginBottom = "10px";
    card.style.display = "flex";
    card.style.alignItems = "center";
    card.style.justifyContent = "space-between";
    card.style.flexWrap = "wrap";

    const title = document.createElement("div");
    title.textContent = `${sub} — d${diameter} — ${price} грн`;
    title.style.flex = "1";

    const btn = document.createElement("button");
    btn.textContent = "Додати";
    btn.className = "category-button";
    btn.style.marginLeft = "16px";
    btn.style.flex = "0";
    btn.style.width = "auto";

    // Форма для опису (wrapper)
    const inputWrapper = document.createElement("div");
    inputWrapper.style.display = "none";
    inputWrapper.style.width = "100%";
    inputWrapper.style.boxSizing = "border-box";
    inputWrapper.style.padding = "20px 24px";
    inputWrapper.style.marginTop = "15px";
    inputWrapper.style.border = "1px solid #ccc";
    inputWrapper.style.borderRadius = "12px";
    inputWrapper.style.backgroundColor = "#fefefe";
    inputWrapper.style.boxShadow = "0 0 10px rgba(0,0,0,0.05)";
    inputWrapper.style.marginBottom = "20px";

    const fields = [
      { label: "Напис зверху",   key: "top"    },
      { label: "Напис по центру",key: "center" },
      { label: "Напис знизу",    key: "bottom" },
      { label: "Опис рисунка",   key: "drawing"}
    ];

    const descriptionId = `Опис ${order.length + 1}`;
    inputWrapper.dataset.descriptionId = descriptionId;
    const savedData = draftStorage.getItem(descriptionId);
    const inputData = savedData ? JSON.parse(savedData) : {};

    fields.forEach(field => {
      const label = document.createElement("label");
      label.textContent = field.label;
      label.style.display = "block";
      label.style.marginTop = "5px";

      const input = document.createElement("input");
      input.type = "text";
      input.placeholder = field.label;
      input.style.width = "98%";
      input.style.padding = "6px 10px";
      input.style.marginBottom = "10px";
      input.style.border = "1px solid #ccc";
      input.style.borderRadius = "6px";

      input.id = field.key + "Input"; // залишаю як у тебе
      input.value = inputData[field.key] || "";
      input.oninput = () => { inputData[field.key] = input.value;const id=inputWrapper.dataset.descriptionId;const item=order.find(x=>String(x.extra||'').includes(`id="${id}"`));if(item){item.details={...inputData};draftStorage.setItem(id,JSON.stringify(inputData));changed();} };

      inputWrapper.appendChild(label);
      inputWrapper.appendChild(input);
    });

    btn.disabled = price === null;
    btn.onclick = () => {
      if (price === null) return;
      btn.id = "add_description";

      let currentCounter = parseInt(draftStorage.getItem('descriptionCounter') || '1', 10);
      const newDescId = `Опис ${currentCounter}`;
      draftStorage.setItem('descriptionCounter', (currentCounter + 1).toString());
      inputWrapper.dataset.descriptionId = newDescId;

      const opisBtnHtml = `<button class="category-button" id="${newDescId}" data-order-index="${order.length}">ОПИС</button>`;

      appendOrderItem({
        name: sub,
        size: diameter,
        price,
        extra: opisBtnHtml,
        details: { ...inputData }
      }, getByHeader(row,'Найменування'));


      draftStorage.setItem(newDescId,JSON.stringify(inputData));
      const orderIndex = order.length - 1;
      inputWrapper.dataset.index = orderIndex;

      updateOrderView && updateOrderView();
      reattachOpisHandlers && reattachOpisHandlers();

      // 🔽 показуємо тільки поточну форму
      if (extraContainer) {
        extraContainer.querySelectorAll("[data-description-id]").forEach(w => {
          w.style.display = "none";
        });
      }
      inputWrapper.style.display = "block";

      const saveBtn = document.createElement("button");
      saveBtn.textContent = "Зберегти опис";
      saveBtn.className = "category-button";
      saveBtn.style.marginTop = "10px";

      saveBtn.onclick = () => {
        const index = order.findIndex(item=>String(item.extra||'').includes(`id="${inputWrapper.dataset.descriptionId}"`));
        if(index<0)return;
        order[index].details = { ...inputData };
        const key = inputWrapper.dataset.descriptionId;
        draftStorage.setItem(key, JSON.stringify(inputData));

        const inputs = inputWrapper.querySelectorAll("input");
        inputs.forEach(input => {
          input.readOnly = true;
          input.style.backgroundColor = "#f0f0f0";
        });

        saveBtn.disabled = true;
        saveBtn.textContent = "Збережено ✅";

        updateOrderView && updateOrderView();
        reattachOpisHandlers && reattachOpisHandlers();

        // ✅ Ховаємо ТІЛЬКИ extraContainer, нічого не чистимо
        if (extraContainer) {
          extraContainer.style.display = "none";
        }
      };

      inputWrapper.appendChild(saveBtn);
      btn.style.display = "none";
    };

    card.appendChild(title);
    card.appendChild(btn);
    extraContainer.appendChild(card);
    extraContainer.appendChild(inputWrapper);
  });
}



//======функція для генерації унікального ключа:============
function generateDescriptionKey(name, size, index) {
  return `опис_${name}_d${size}_${index}`;
}

function dataLabel(key) {
  switch (key) {
    case "top": return "зверху";
    case "center": return "по центру";
    case "bottom": return "знизу";
    case "drawing": return "рисунка";
    default: return key;
  }
}
//========================Кнопка закрити вікно ДОДАТКОВО ================================

const closeBtn = document.getElementById("closeExtraBlockBtn");
if (closeBtn) {
  // один єдиний обробник — щоб не треба було клікати 9 разів
  closeBtn.onclick = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const extraContainer = document.getElementById("extraContainer");
    if (extraContainer) extraContainer.style.display = "none";
    // НІЧОГО більше не ховаємо й не чистимо
  };
}
function reattachOpisHandlers() {
  if (opisBound) return;
  opisBound=true;
  root.addEventListener('click', function(e) {
    const btn = e.target.closest('button[id^="Опис"]');
    if (!btn) return;

    const descriptionId = btn.id; // наприклад: "Опис 3"

    const extraBlock     = document.getElementById('extraBlock');
    const extraContainer = document.getElementById('extraContainer');
    const extraTitle     = document.getElementById('extraTitle');
    const closeBtn       = document.getElementById('closeExtraBlockBtn');

    if (!extraContainer) {
      console.warn('❗ Не знайдено #extraContainer');
      return;
    }

    // Показуємо секцію "Додатково"
    if (extraBlock) extraBlock.style.display = 'block';
    if (extraTitle) { extraTitle.textContent = 'Додатково:'; extraTitle.style.display = 'block'; }
    if (closeBtn)   closeBtn.style.display   = 'inline-block';
    extraContainer.style.display = 'block';

    // 🔒 У режимі перегляду опису ховаємо ВСІ кнопки "Додати" в extraContainer
    extraContainer.querySelectorAll('.extra-card .category-button').forEach(b => {
      if (b.textContent.trim().toLowerCase() === 'додати') b.style.display = 'none';
    });

    // Ховаємо всі інші форми-обгортки
    extraContainer.querySelectorAll('[data-description-id]').forEach(w => {
      w.style.display = 'none';
    });

    // Знаходимо/створюємо wrapper саме для цієї кнопки
    let wrapper = extraContainer.querySelector(`[data-description-id="${descriptionId}"]`);

    if (!wrapper) {
      // Відновлюємо дані з draftStorage (якщо є)
      const data = JSON.parse(draftStorage.getItem(descriptionId) || '{}');

      wrapper = document.createElement('div');
      wrapper.dataset.descriptionId = descriptionId;
      wrapper.style.display = 'none';
      wrapper.style.width = '100%';
      wrapper.style.boxSizing = 'border-box';
      wrapper.style.padding = '20px 24px';
      wrapper.style.marginTop = '15px';
      wrapper.style.border = '1px solid #ccc';
      wrapper.style.borderRadius = '12px';
      wrapper.style.backgroundColor = '#fefefe';
      wrapper.style.boxShadow = '0 0 10px rgba(0,0,0,0.05)';
      wrapper.style.marginBottom = '20px';

      const fields = [
        { label: 'Напис зверху',   key: 'top' },
        { label: 'Напис по центру',key: 'center' },
        { label: 'Напис знизу',    key: 'bottom' },
        { label: 'Опис рисунка',   key: 'drawing' }
      ];

      fields.forEach(f => {
        const lab = document.createElement('label');
        lab.textContent = f.label;
        lab.style.display = 'block';
        lab.style.marginTop = '5px';

        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = f.label;
        input.style.width = '98%';
        input.style.padding = '6px 10px';
        input.style.marginBottom = '10px';
        input.style.border = '1px solid #ccc';
        input.style.borderRadius = '6px';

        // лишаємо твої id для сумісності
        input.id = f.key + 'Input';
        input.value = (data && data[f.key]) || '';
        input.oninput = () => {
          // оновлюємо чернетку одразу в LS
          const cur = JSON.parse(draftStorage.getItem(descriptionId) || '{}');
          cur[f.key] = input.value;
          draftStorage.setItem(descriptionId, JSON.stringify(cur));
          const item=order.find(x=>String(x.extra||'').includes(`id="${descriptionId}"`));if(item)item.details={...cur};changed();
        };

        wrapper.appendChild(lab);
        wrapper.appendChild(input);
      });

      // Кнопка "Зберегти опис" у відновленому wrapper (щоб можна було редагувати і зберегти)
      const saveBtn = document.createElement('button');
      saveBtn.textContent = 'Зберегти опис';
      saveBtn.className = 'category-button';
      saveBtn.style.marginTop = '10px';
      saveBtn.dataset.role = 'saveOpis';
      saveBtn.onclick = () => {
        // знімаємо актуальні значення з інпутів
        const payload = {
          top:     wrapper.querySelector('#topInput')?.value || '',
          center:  wrapper.querySelector('#centerInput')?.value || '',
          bottom:  wrapper.querySelector('#bottomInput')?.value || '',
          drawing: wrapper.querySelector('#drawingInput')?.value || ''
        };
        draftStorage.setItem(descriptionId, JSON.stringify(payload));
        const item=order.find(x=>String(x.extra||'').includes(`id="${descriptionId}"`));if(item)item.details={...payload};

        // опційно: оновити таблицю замовлення
        if (typeof updateOrderView === 'function') updateOrderView();
        if (typeof reattachOpisHandlers === 'function') reattachOpisHandlers();

        // підтвердження збереження
        saveBtn.disabled = true;
        saveBtn.textContent = 'Збережено ✅';

        // ❗ Лише ховаємо extraContainer (за потреби — залиш як є)
        const ec = document.getElementById('extraContainer');
        if (ec) ec.style.display = 'none';
      };
      wrapper.appendChild(saveBtn);

      extraContainer.appendChild(wrapper);
    }

    // Показуємо потрібний wrapper
    wrapper.style.display = 'block';
  }, {signal});
}
function toggleInput(inputId) {                                             // Функція для перемикання видимості одного з полів
  const input = document.getElementById(inputId);                           // Отримуємо поле по ID
  const isVisible = input.style.display === 'inline-block';                // Перевіряємо, чи воно зараз видно

  ['olxInput', 'promInput', 'deliveryInput'].forEach(id => {               // 🔁 Ховаємо усі три поля
    document.getElementById(id).style.display = 'none';                    
  });

  if (!isVisible) {                                                        // Якщо поле було приховане
    input.style.display = 'inline-block';                                  // ➕ показуємо його
  }
}

//============================= Прив’язка кнопок до toggleInput (можна видалити, якщо не використовується) ======
document.getElementById('olxBtn').addEventListener('click', () => {        // Прив’язка кнопки ОЛХ до toggleInput
  toggleInput('olxInput');
});
document.getElementById('promBtn').addEventListener('click', () => {       // Прив’язка кнопки ПРОМ до toggleInput
  toggleInput('promInput');
});
document.getElementById('deliveryBtn').addEventListener('click', () => {   // Прив’язка кнопки ДОСТАВКА до toggleInput
  toggleInput('deliveryInput');
});


function parsePrice(v) {
  if (typeof v === 'number') return v;
  if (v == null || String(v).trim() === '') return null;
  let s = String(v)
    .replace(/грн|uah|₴/gi, '')
    .replace(/\s/g, '')
    .replace(/(?<=\d)\.(?=\d{3}\b)/g, '') // прибрати тисячні крапки: 1.200 → 1200
    .replace(',', '.');
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}


 root.querySelector('#clear-all-btn').onclick=()=>{
  if(!canClear())return;
  if((order.length||readOrderNote()||hasExtraDraft())&&!confirm('Очистити чернетку замовлення?'))return;
  order.length=0;draft.clear();draftStorage.setItem('descriptionCounter','1');refreshOrderNoteButton('');
  for(const id of ['active-category-wrapper','active-subcategory-wrapper','active-size-subcategory-wrapper','subcategoryContainer','sizeContainer','accessoryContainer','extraContainer']) document.getElementById(id).replaceChildren();
  for(const id of ['subcategoryTitle','sizeTitle','accessoryTitle','extraTitle']) document.getElementById(id).textContent='';
  activeCategoryButton=null;categoryBlock.style.display='block';toggleExtraBlock(false);
  for(const id of ['discountInput','prepaymentInput','olxInput','promInput','deliveryInput']) document.getElementById(id).value='';
  updateOrderView();onClear();
 };
 if(!draftStorage.getItem('descriptionCounter'))draftStorage.setItem('descriptionCounter','1');initOrderNoteEditor();reattachOpisHandlers();updateOrderView();initialized=true;
 signal.addEventListener('abort',()=>{cleanupOrderDragState();draft.clear();order.length=0;},{once:true});
 return {snapshot:()=>structuredClone(order),note:readOrderNote,draftState:()=>({order:structuredClone(order),entries:[...draft]})};
}
