01693D-PREVIEW — ShiftTime CRM V-1.1.37 PREVIEW TEST
Base: 01693C-PREVIEW-SHIFTTIME-FULL-SYSTEM-TEST.zip

Changes: Nova Poshta tracking interval presets 5, 15, 30, 60, 120, 240, 360, 600, 1440 minutes; custom integer 1–4320 minutes. Existing settings are retained, including PostgreSQL schedule state. Same API, same database schema, no new SQL migrations. Both CRM copies updated. Production guards unchanged.

Deployment order:
1. Render: deploy updated backend using the existing repository/deployment workflow (backend archive root corresponds to backend/). Keep all existing environment variables and database. Do not recreate or reset tables. Check startup logs.
2. Netlify TEST: unzip CRM Netlify archive into a clean directory, run PowerShell there: .\deploy.ps1 -Target Test . Do not upload the entire source folder manually: deploy.ps1 stages a public-only whitelist and fail-closed legacy functions. Production deployment remains blocked.
3. Open https://shifttime-crm-test.netlify.app/ ; Ctrl+F5; Settings -> Integrations. Header V-1.1.37 PREVIEW TEST. Confirm previously saved 240 minutes, choose 5 or a custom value, save, refresh, and restore preferred interval. Free Render can sleep; exact intervals are not guaranteed. Very short intervals increase API requests.
4. Full archive is the complete source snapshot: frontend/ (unchanged builder), backend/, crm/.

Local validation: 15/15 targeted backend tests; Chromium integration panel test PASS (all presets, custom bounds, save, refresh, WORK lock); public Netlify staging dependency check PASS (24 entry/module files); npm run check PASS. Full staged browser boot blocked by Chromium environment policy (ERR_BLOCKED_BY_ADMINISTRATOR on loopback). Full backend regression: updated 996 PASS / 52 FAIL vs original 994 PASS / 52 FAIL, exact same failed test names; missing dependencies and existing source/test mismatches among causes. No live Render, Netlify, Sheets, PostgreSQL or Nova Poshta calls performed. TEST only, not production-ready signoff.

Next planned steps: 01694 remaining CRM modules (sender setup, delivery cost, controlled TTN creation/printing, Ukrposhta, status notifications, manager permissions); 01695 audit/security/optimization; 01696 builder integration verification and WORK launch only after successful checks.
