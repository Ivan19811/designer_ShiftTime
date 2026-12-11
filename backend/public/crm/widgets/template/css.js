// frontend/widgets/template/css.js
window.mountTemplateCss = function () {
  if (document.getElementById('tpl-css')) return;

  const s = document.createElement('style');
  s.id = 'tpl-css';
  s.textContent = `
    /* 01693A: original template toolbar, scoped to this module only. */
    #template-settings { background:#f3f4f6; padding:20px 24px; color:#212529; }
    #template-settings .tpl-page-heading {
      display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;
      margin-bottom:16px;
    }
    #template-settings .tpl-page-heading h2 { font-size:22px; font-weight:700; line-height:1.3; margin:0; }
    #template-settings .tpl-import-label { display:flex; align-items:center; gap:6px; font-size:12px; }
    #template-settings #tpl-import { font-size:12px; max-width:230px; }
    #template-settings .tpl-main-toolbar {
      display:flex; align-items:center; flex-wrap:wrap; gap:8px; margin-top:0;
      font-size:13px; line-height:1.25;
    }
    #tpl-toolbar > button, #tpl-toolbar #logic-btn, #tpl-toolbar #tpl-emoji {
      box-sizing:border-box; flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center;
      white-space:nowrap; font:inherit; font-weight:400; height:30px; padding:4px 10px;
      border:1px solid #dfe3e8; border-radius:5px; background:#f3f4f6; color:#212529; cursor:pointer;
    }
    #tpl-toolbar > button:hover:not(:disabled), #tpl-toolbar #logic-btn:hover:not(:disabled),
    #tpl-toolbar #tpl-emoji:hover:not(:disabled) { background:#e5e7eb; }
    #tpl-toolbar > button.tpl-primary { background:#2563eb; color:#fff; border-color:#2563eb; padding-inline:14px; }
    #tpl-toolbar > button.tpl-save { background:#059669; color:#fff; border-color:#059669; padding-inline:14px; }
    #tpl-toolbar > button.tpl-delete { background:#e11d48; color:#fff; border-color:#e11d48; padding-inline:14px; }
    #tpl-toolbar > button.tpl-primary:hover:not(:disabled) { background:#1d4ed8; }
    #tpl-toolbar > button.tpl-save:hover:not(:disabled) { background:#047857; }
    #tpl-toolbar > button.tpl-delete:hover:not(:disabled) { background:#be123c; }
    #tpl-toolbar button:disabled { opacity:.5; cursor:not-allowed; }
    #tpl-toolbar button:focus-visible, #tpl-insert-key:focus-visible { outline:2px solid #2563eb; outline-offset:2px; }
    #tpl-toolbar .tpl-field-picker { display:flex; flex:1 1 220px; min-width:180px; max-width:365px; align-items:center; gap:8px; margin-left:6px; }
    #tpl-toolbar .tpl-field-picker label { flex:none; }
    #tpl-toolbar #tpl-insert-key { width:0; flex:1 1 auto; min-width:0; height:26px; border:1px solid #d1d5db; border-radius:5px; padding:2px 6px; background:#fff; font:inherit; color:inherit; }
    #tpl-toolbar #logic-tools-slot, #tpl-toolbar .tpl-emoji-wrap { flex:none; position:relative; }
    #tpl-toolbar #logic-tools-slot .logic-menu-wrap { margin:0; display:block; }
    #tpl-toolbar #tpl-emoji-pop { top:100%; right:0; width:max-content; }
    #template-settings .tpl-server-notice { font-size:12px; color:#475569; margin-top:8px; }
    #template-settings .tpl-server-notice:empty { margin:0; }

    /* базове: щоб поля не вилазили */
    #tpl-center textarea,
    #tpl-center #tpl-preview { max-width: 100%; }

    /* === Фікс розтягування колонок у 3-спліті === */
    #tpl-left, #tpl-center, #tpl-right {
      box-sizing: border-box;
      min-width: 220px;
      flex: 0 0 auto; /* не даємо флексу самовільно змінювати ширину */
    }

    /* Контейнер спліта */
    #tpl-3split {
      display: flex;
      align-items: stretch;
      gap: 12px;
      position: relative;
      overflow: hidden; /* нічого не “вивалюється” за межі */
    }

    /* Ресайзери у флекс-лайауті */
    .tpl-resizer {
      flex: 0 0 10px;
      width: 10px;
    }

    /* Центр: шапка і дві половини по центру */
    #tpl-center .tplc-topbar{
      display: grid;
      grid-template-columns: 1fr minmax(360px, 720px) 1fr;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
    }
    #tpl-center .tplc-outer{ display:flex; justify-content:center; width:100%; }
    #tpl-center .tplc-grid{
      display: grid;
      grid-template-columns: 1fr 1fr; /* 50% | 50% */
      gap: 24px;
      width: min(1200px, 100%);      /* “рамка” двоколонки */
      margin: 0 auto;                /* центруємо сам грід */
      justify-items: center;
      align-items: start;
    }
    #tpl-center .tplc-col{ display:flex; justify-content:center; width:100%; }
    #tpl-center .tplc-inner{ width:85%; max-width:540px; margin:0 auto; }
    #tpl-center .tplc-inner label{ display:block; text-align:center; margin-bottom:6px; }
    #tpl-center #tpl-editor, #tpl-center #tpl-preview{
      width: 100%;
      min-height: 42vh;
      resize: vertical;
      box-sizing: border-box;
    }


    /* Telegram sends plain text: preserve explicit newlines, empty lines and spaces.
       Do not depend on a Tailwind utility being present in the local build. */
    #tpl-center #tpl-preview {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      word-break: normal;
      line-height: 1.45;
      overflow: auto;
    }

    /* full-screen для JSON-модалки */
#tpl-json-dialog.is-fullscreen{
  width: 96vw !important;
  height: 92vh !important;
  max-height: 92vh !important;
}
#tpl-json-dialog.is-fullscreen #tpl-test-json{
  height: calc(92vh - 90px) !important; /* підгонка під шапку/кнопки */
  min-height: 0 !important;
}

  `;
  document.head.appendChild(s);
};
