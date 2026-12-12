/* =========================================================
   LaserCalc CO2 — Preventivi, Commesse, Magazzino, CRM & Grafici
   ========================================================= */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    materials: 'lasercalc_co2_materials_v1',
    stockMovements: 'lasercalc_co2_stock_mov_v1',
    history: 'lasercalc_co2_history_v1',
    clients: 'lasercalc_co2_clients_v1',
    contracts: 'lasercalc_co2_contracts_v1',
    recipes: 'lasercalc_co2_recipes_v1',
    settings: 'lasercalc_co2_settings_v1'
  };

  const EXTRA_SHEET_PRESETS = {
    A4: { label: 'A4 (21 × 29,7 cm)', w: 21, h: 29.7 },
    A3: { label: 'A3 (29,7 × 42 cm)', w: 29.7, h: 42 },
    A3P: { label: 'A3+ (33 × 48 cm)', w: 33, h: 48 },
    custom: { label: 'Personalizzato', w: 50, h: 35 }
  };

  const DEFAULT_RECIPES = [
    {
      id: 'recipe-magneti-pvc',
      name: 'Magneti (PVC Stampato A3 + Supporto Laser + Calamita)',
      jobName: 'Magneti personalizzati',
      pieceW: 6,
      pieceH: 6,
      wastePct: 15,
      materialSource: 'stock',
      materialId: 'mat-plex-3',
      customMat: { name: 'Plexiglass Bianco 3 mm', width: 90, height: 60, buyPrice: 12, markupPct: 60 },
      timeScope: 'total',
      cutEnabled: true,
      cutMinInput: 5,
      cutSecInput: 0,
      cutRate: 0.80,
      cutNotes: 'Taglio sagoma magneti dopo applicazione PVC',
      engraveEnabled: false,
      engraveMinInput: 0,
      engraveSecInput: 0,
      engraveRate: 0.60,
      engraveNotes: '',
      setupCost: 3,
      extraComponents: [
        {
          id: 'ec-tpl-1',
          type: 'sheet',
          name: 'Foglio PVC adesivo stampato',
          sheetPreset: 'A3',
          sheetW: 29.7,
          sheetH: 42,
          manualSheets: '',
          unitBuyPrice: 2.00,
          markupPct: 100
        },
        {
          id: 'ec-tpl-2',
          type: 'per-piece',
          name: 'Magnete posteriore (calamita)',
          qtyPerPiece: 1,
          unitBuyPrice: 0.15,
          markupPct: 100
        }
      ],
      workPhases: [
        { id: 'wp-tpl-1', name: 'Stampa fogli PVC adesivo', minutes: 8, scope: 'total', rateHour: 25 },
        { id: 'wp-tpl-2', name: 'Incollaggio PVC su lastra prima del taglio', minutes: 10, scope: 'total', rateHour: 25 },
        { id: 'wp-tpl-3', name: 'Applicazione magnete sul retro e controllo', minutes: 0.5, scope: 'per-piece', rateHour: 25 }
      ]
    }
  ];

  const DEFAULT_SETTINGS = {
    shopName: 'SogniIncisi',
    shopSubtitle: 'Taglio Laser CO2 · Incisioni Personalizzate · Artigianato',
    shopDetails: '',
    powerW: 1200,
    kwhCost: 0.30,
    tubeCost: 450,
    tubeHours: 3000,
    defaultCutRate: 0.80,
    defaultEngraveRate: 0.60,
    defaultAssemblyRate: 25,
    defaultVatRate: 22
  };

  const DEFAULT_MATERIALS = [
    {
      id: 'mat-pioppo-4',
      name: 'Legno Pioppo',
      category: 'Legno',
      color: 'Naturale',
      thickness: 4,
      width: 60,
      height: 40,
      buyPrice: 3.80,
      markupPct: 60,
      stockSheets: 20,
      minStock: 4,
      cutRate: 0.80,
      engraveRate: 0.60,
      notes: 'Taglio: 18 mm/s · 70% | Incisione: 320 mm/s · 20%'
    },
    {
      id: 'mat-pioppo-3',
      name: 'Legno Pioppo',
      category: 'Legno',
      color: 'Naturale',
      thickness: 3,
      width: 60,
      height: 40,
      buyPrice: 2.90,
      markupPct: 60,
      stockSheets: 15,
      minStock: 4,
      cutRate: 0.75,
      engraveRate: 0.60,
      notes: 'Taglio: 24 mm/s · 65% | Incisione: 350 mm/s · 18%'
    },
    {
      id: 'mat-betulla-4',
      name: 'Multistrato Betulla',
      category: 'Legno',
      color: 'Naturale Chiaro',
      thickness: 4,
      width: 60,
      height: 40,
      buyPrice: 6.20,
      markupPct: 55,
      stockSheets: 10,
      minStock: 3,
      cutRate: 0.90,
      engraveRate: 0.65,
      notes: 'Taglio: 14 mm/s · 80% | Incisione: 300 mm/s · 24%'
    },
    {
      id: 'mat-mdf-3',
      name: 'MDF Grezzo',
      category: 'MDF',
      color: 'Marrone Grezzo',
      thickness: 3,
      width: 60,
      height: 40,
      buyPrice: 2.60,
      markupPct: 60,
      stockSheets: 12,
      minStock: 3,
      cutRate: 0.80,
      engraveRate: 0.60,
      notes: 'Taglio: 16 mm/s · 75% | Aspirazione alta'
    },
    {
      id: 'mat-plex-3',
      name: 'Plexiglass Colato (PMMA)',
      category: 'Acrilico',
      color: 'Trasparente',
      thickness: 3,
      width: 60,
      height: 40,
      buyPrice: 9.50,
      markupPct: 50,
      stockSheets: 8,
      minStock: 2,
      cutRate: 1.00,
      engraveRate: 0.75,
      notes: 'Taglio: 15 mm/s · 70% | Incisione: 350 mm/s · 20%'
    },
    {
      id: 'mat-pelle-2',
      name: 'Pelle / Cuoio',
      category: 'Pelle',
      color: 'Cuoio Naturale',
      thickness: 2,
      width: 40,
      height: 30,
      buyPrice: 12.00,
      markupPct: 50,
      stockSheets: 5,
      minStock: 1,
      cutRate: 0.85,
      engraveRate: 0.70,
      notes: 'Taglio: 25 mm/s · 55% | Incisione: 380 mm/s · 16%'
    }
  ];

  const MONTHS_IT = [
    'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
    'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'
  ];
  const MONTHS_SHORT = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];

  let state = {
    materials: [],
    stockMovements: [],
    history: [], // Contains both stage === 'preventivo' and stage === 'commessa'
    clients: [],
    contracts: [],
    recipes: [],
    settings: { ...DEFAULT_SETTINGS },

    materialMode: 'area',
    materialSource: 'stock', // 'stock' | 'custom'
    extraComponents: [],
    workPhases: [],
    timeScope: 'per-piece',
    editingJobId: null,
    quickSelectAfterAdd: false,
    clientModalTarget: 'catalog',
    lastCalculation: null,

    activeContractId: 'new',
    activeContractSourceJobId: null,
    contractItems: [{ description: '', quantity: 1, unit_price: 0 }],
    contractDeposits: []
  };

  // ================= Helpers =================

  const $ = (id) => document.getElementById(id);

  function num(val, fallback = 0) {
    if (typeof val === 'string') {
      const cleaned = val.trim().replace(',', '.');
      const n = parseFloat(cleaned);
      return Number.isFinite(n) ? n : fallback;
    }
    const n = parseFloat(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function round2(n) {
    return Math.round((num(n) + Number.EPSILON) * 100) / 100;
  }

  function round3(n) {
    return Math.round((num(n) + Number.EPSILON) * 1000) / 1000;
  }

  function formatEuro(amount) {
    const safe = Number.isFinite(amount) ? amount : 0;
    return new Intl.NumberFormat('it-IT', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(safe);
  }

  function formatNumber(value, decimals = 2) {
    const safe = Number.isFinite(value) ? value : 0;
    return new Intl.NumberFormat('it-IT', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(safe);
  }

  function formatMinutes(totalMinutes) {
    const safe = Math.max(0, Number.isFinite(totalMinutes) ? totalMinutes : 0);
    const totalSeconds = Math.round(safe * 60);
    const hours = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    if (hours > 0) return `${hours}h ${mins}m${secs > 0 ? ' ' + secs + 's' : ''}`;
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
  }

  function formatDateIT(isoDate) {
    if (!isoDate) return '—';
    const parts = String(isoDate).slice(0, 10).split('-');
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function materialDisplayName(mat) {
    if (!mat) return 'Materiale personalizzato';
    const thick = formatNumber(mat.thickness, mat.thickness % 1 === 0 ? 0 : 1);
    const colorPart = mat.color ? ` (${mat.color})` : '';
    return `${mat.name}${colorPart} ${thick} mm`;
  }

  function getMachineCostPerHour() {
    const powerKw = Math.max(0, num(state.settings.powerW)) / 1000;
    const energyPerHour = powerKw * Math.max(0, num(state.settings.kwhCost));
    const tubeHours = Math.max(1, num(state.settings.tubeHours, 3000));
    const tubePerHour = Math.max(0, num(state.settings.tubeCost)) / tubeHours;
    return energyPerHour + tubePerHour;
  }

  function getClientById(id) {
    if (!id) return null;
    return state.clients.find((c) => c.id === id) || null;
  }

  function getMaterialById(id) {
    if (!id) return null;
    return state.materials.find((m) => m.id === id) || null;
  }

  function normalizeClientKey(clientId, clientName) {
    if (clientId) {
      const c = getClientById(clientId);
      if (c) return { key: c.id, name: c.name, clientObj: c };
    }
    const clean = (clientName || '').trim();
    if (!clean) return { key: '__anon__', name: 'Cliente occasionale', clientObj: null };
    const matched = state.clients.find((c) => c.name.trim().toLowerCase() === clean.toLowerCase());
    if (matched) return { key: matched.id, name: matched.name, clientObj: matched };
    return { key: `name:${clean.toLowerCase()}`, name: clean, clientObj: null };
  }

  function nextDocCode(prefix) {
    const year = String(new Date().getFullYear());
    const fullPrefix = `${prefix}-${year}-`;
    const codes = state.history
      .map((j) => (prefix === 'PREV' ? j.quoteCode : j.orderCode))
      .filter((c) => typeof c === 'string' && c.startsWith(fullPrefix))
      .map((c) => parseInt(c.slice(fullPrefix.length), 10))
      .filter((n) => Number.isFinite(n));
    const maxN = codes.length > 0 ? Math.max(...codes) : 0;
    return `${fullPrefix}${String(maxN + 1).padStart(3, '0')}`;
  }

  function getJobPaidAmount(job) {
    const total = Math.max(0, num(job.grandTotal));
    if (Array.isArray(job.payments) && job.payments.length > 0) {
      const pSum = round2(job.payments.reduce((s, p) => s + Math.max(0, num(p.amount)), 0));
      if (job.paid && pSum < total) return round2(total);
      return round2(Math.min(total, pSum));
    }
    if (job.paid) return round2(total);
    return round2(Math.min(total, Math.max(0, num(job.paidAmount))));
  }

  function getJobBalance(job) {
    const total = Math.max(0, num(job.grandTotal));
    return round2(Math.max(0, total - getJobPaidAmount(job)));
  }

  function syncJobPaymentFields(job) {
    const total = round2(Math.max(0, num(job.grandTotal)));
    const list = Array.isArray(job.payments) ? job.payments : [];
    const sum = round2(list.reduce((s, p) => s + Math.max(0, num(p.amount)), 0));
    job.payments = list;
    job.paidAmount = round2(Math.min(total, sum));
    job.balanceDue = round2(Math.max(0, total - job.paidAmount));
    job.paid = total > 0 ? job.balanceDue <= 0.009 : Boolean(job.paid);
    job.paidAt = job.paid ? (job.paidAt || new Date().toISOString()) : null;
  }

  function ensureJobLegacyPaymentMigrated(job) {
    job.payments = Array.isArray(job.payments) ? job.payments : [];
    if (job.payments.length === 0) {
      const existingPaid = getJobPaidAmount(job);
      if (existingPaid > 0.009) {
        job.payments.push({
          id: `pay-legacy-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          date: String(job.paidAt || job.date || todayISO()).slice(0, 10),
          amount: round2(existingPaid),
          type: existingPaid >= round2(num(job.grandTotal)) - 0.009 ? 'saldo' : 'acconto',
          method: 'Contanti',
          note: 'Pagamento precedente registrato'
        });
      }
    }
  }

  function addPaymentToDoc(kind, docId, { amount, date, method = 'Contanti', note = '', batchId = null }) {
    const payDate = date || todayISO();
    const cleanMethod = method || 'Contanti';
    const cleanNote = String(note || '').trim();
    const reqAmt = round2(Math.max(0, num(amount)));
    if (reqAmt <= 0.009) return { applied: 0, settled: false, code: '' };

    if (kind === 'commessa') {
      const job = state.history.find((j) => j.id === docId);
      if (!job) return { applied: 0, settled: false, code: '' };
      ensureJobLegacyPaymentMigrated(job);
      const balBefore = getJobBalance(job);
      if (balBefore <= 0.009) return { applied: 0, settled: true, code: job.orderCode || 'COM' };
      const applied = round2(Math.min(reqAmt, balBefore));
      const balAfter = round2(Math.max(0, balBefore - applied));
      const payType = balAfter <= 0.009 ? 'saldo' : 'acconto';
      job.payments.push({
        id: `pay-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        date: payDate,
        amount: applied,
        type: payType,
        method: cleanMethod,
        note: cleanNote,
        batchId
      });
      syncJobPaymentFields(job);
      saveHistory();
      return { applied, settled: balAfter <= 0.009, code: job.orderCode || 'COM' };
    }

    if (kind === 'contratto') {
      const ctr = state.contracts.find((c) => c.id === docId);
      if (!ctr) return { applied: 0, settled: false, code: '' };
      const tBefore = computeContractTotals(ctr);
      if (tBefore.balance <= 0.009) return { applied: 0, settled: true, code: ctr.contractNumber || 'CTR' };
      const applied = round2(Math.min(reqAmt, tBefore.balance));
      const balAfter = round2(Math.max(0, tBefore.balance - applied));
      ctr.deposits = Array.isArray(ctr.deposits) ? ctr.deposits : [];
      ctr.deposits.push({
        id: `dep-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        date: payDate,
        amount: applied,
        type: balAfter <= 0.009 ? 'saldo' : 'acconto',
        method: cleanMethod,
        note: cleanNote || (balAfter <= 0.009 ? 'Saldo' : 'Acconto'),
        batchId
      });
      ctr.paid = computeContractTotals(ctr).balance <= 0.009;
      saveContracts();
      return { applied, settled: balAfter <= 0.009, code: ctr.contractNumber || 'CTR' };
    }

    return { applied: 0, settled: false, code: '' };
  }

  function recordClientPayment(clientKey, { amount, date, method = 'Contanti', note = '', target = 'auto' }) {
    const openDocs = getActiveRevenueEntries()
      .filter((e) => e.clientKey === clientKey && e.balance > 0.009)
      .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));

    if (openDocs.length === 0) return { appliedTotal: 0, settledCount: 0, affectedCodes: [] };

    const totalOpen = round2(openDocs.reduce((s, d) => s + d.balance, 0));
    let remaining = round2(Math.min(Math.max(0, num(amount)), totalOpen));
    if (remaining <= 0.009) return { appliedTotal: 0, settledCount: 0, affectedCodes: [] };

    const orderedQueue = [];
    if (target && target !== 'auto') {
      const [tKind, tId] = target.split(':');
      const primary = openDocs.find((d) => d.kind === tKind && d.id === tId);
      if (primary) orderedQueue.push(primary);
      openDocs.forEach((d) => {
        if (!primary || d.id !== primary.id || d.kind !== primary.kind) orderedQueue.push(d);
      });
    } else {
      orderedQueue.push(...openDocs);
    }

    const batchId = orderedQueue.length > 1 && remaining > orderedQueue[0].balance
      ? `batch-${Date.now()}`
      : null;

    let appliedTotal = 0;
    let settledCount = 0;
    const affectedCodes = [];

    for (const doc of orderedQueue) {
      if (remaining <= 0.009) break;
      const res = addPaymentToDoc(doc.kind, doc.id, {
        amount: remaining,
        date,
        method,
        note,
        batchId
      });
      if (res.applied > 0) {
        appliedTotal = round2(appliedTotal + res.applied);
        remaining = round2(Math.max(0, remaining - res.applied));
        if (res.settled) settledCount += 1;
        if (res.code) affectedCodes.push(res.code);
      }
    }

    return { appliedTotal, settledCount, affectedCodes };
  }

  function deletePaymentEntry(kind, docId, paymentId) {
    if (kind === 'commessa') {
      const job = state.history.find((j) => j.id === docId);
      if (!job) return false;
      if (paymentId === '__legacy__') {
        job.payments = [];
        job.paid = false;
        job.paidAmount = 0;
        job.balanceDue = round2(num(job.grandTotal));
        job.paidAt = null;
      } else {
        job.payments = (Array.isArray(job.payments) ? job.payments : []).filter((p) => p.id !== paymentId);
        syncJobPaymentFields(job);
      }
      saveHistory();
      return true;
    }

    if (kind === 'contratto') {
      const ctr = state.contracts.find((c) => c.id === docId);
      if (!ctr) return false;
      ctr.deposits = Array.isArray(ctr.deposits) ? ctr.deposits : [];
      const idx = ctr.deposits.findIndex((d, i) => (d.id || `idx-${i}`) === paymentId);
      if (idx >= 0) {
        ctr.deposits.splice(idx, 1);
      }
      ctr.paid = computeContractTotals(ctr).balance <= 0.009;
      saveContracts();
      return true;
    }

    return false;
  }

  function getClientPaymentHistory(clientKey) {
    const entries = getActiveRevenueEntries().filter((e) => e.clientKey === clientKey);
    const items = [];

    entries.forEach((doc) => {
      if (doc.kind === 'commessa') {
        const job = doc.raw;
        const list = Array.isArray(job.payments) ? job.payments : [];
        if (list.length > 0) {
          list.forEach((p, idx) => {
            items.push({
              kind: 'commessa',
              docId: job.id,
              docCode: doc.code,
              docTitle: doc.refLabel,
              paymentId: p.id || `pay-idx-${idx}`,
              date: p.date || doc.date || todayISO(),
              amount: round2(num(p.amount)),
              type: p.type || 'acconto',
              method: p.method || 'Contanti',
              note: p.note || ''
            });
          });
        } else if (doc.paid > 0.009) {
          items.push({
            kind: 'commessa',
            docId: job.id,
            docCode: doc.code,
            docTitle: doc.refLabel,
            paymentId: '__legacy__',
            date: String(job.paidAt || doc.date || todayISO()).slice(0, 10),
            amount: doc.paid,
            type: doc.balance <= 0.009 ? 'saldo' : 'acconto',
            method: 'Contanti',
            note: 'Pagamento registrato'
          });
        }
      } else if (doc.kind === 'contratto') {
        const ctr = doc.raw;
        const deps = Array.isArray(ctr.deposits) ? ctr.deposits : [];
        deps.forEach((d, idx) => {
          if (num(d.amount) <= 0) return;
          items.push({
            kind: 'contratto',
            docId: ctr.id,
            docCode: doc.code,
            docTitle: doc.refLabel,
            paymentId: d.id || `idx-${idx}`,
            date: d.date || doc.date || todayISO(),
            amount: round2(num(d.amount)),
            type: d.type || (String(d.note || '').toLowerCase().includes('saldo') ? 'saldo' : 'acconto'),
            method: d.method || 'Contanti',
            note: d.note || ''
          });
        });
      }
    });

    return items.sort((a, b) => {
      const cmp = String(b.date || '').localeCompare(String(a.date || ''));
      if (cmp !== 0) return cmp;
      return String(b.paymentId || '').localeCompare(String(a.paymentId || ''));
    });
  }

  function computeContractTotals(ctr) {
    const items = Array.isArray(ctr.items) ? ctr.items : [];
    const itemsTotal = items.reduce((s, it) => s + Math.max(0, num(it.quantity)) * Math.max(0, num(it.unit_price)), 0);
    const discount = Math.max(0, num(ctr.discount));
    const netBeforeVat = Math.max(0, itemsTotal - discount);
    const vatRate = Math.max(0, num(ctr.vatRate, state.settings.defaultVatRate));
    const vatValue = ctr.vatEnabled ? netBeforeVat * (vatRate / 100) : 0;
    const autoTotal = netBeforeVat + vatValue;
    const overrideTotal = num(ctr.overrideTotal, 0);
    const finalTotal = overrideTotal > 0 ? overrideTotal : autoTotal;
    const deposits = Array.isArray(ctr.deposits) ? ctr.deposits : [];
    const depositsSum = deposits.reduce((s, d) => s + Math.max(0, num(d.amount)), 0);
    const paidTotal = ctr.paid ? Math.max(finalTotal, depositsSum) : Math.min(finalTotal, depositsSum);
    const balance = round2(Math.max(0, finalTotal - paidTotal));
    return {
      itemsTotal: round2(itemsTotal),
      discount: round2(discount),
      vatValue: round2(vatValue),
      finalTotal: round2(finalTotal),
      paidTotal: round2(paidTotal),
      balance
    };
  }

  let toastTimer = null;
  function showToast(message) {
    const el = $('toast');
    el.textContent = message;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  // ================= Persistence & Migration =================

  function normalizeLoadedMaterial(m) {
    return {
      ...m,
      color: m.color ?? 'Naturale',
      stockSheets: Number.isFinite(parseFloat(m.stockSheets)) ? round3(parseFloat(m.stockSheets)) : 10,
      minStock: Number.isFinite(parseFloat(m.minStock)) ? round2(parseFloat(m.minStock)) : 2
    };
  }

  function formatSheetsCount(n) {
    const val = round2(num(n, 0));
    const isInt = Math.abs(val - Math.round(val)) < 0.005;
    return isInt ? formatNumber(Math.round(val), 0) : formatNumber(val, 2);
  }

  function normalizeLoadedJob(j, index) {
    const stage = j.stage === 'commessa' || j.stage === 'preventivo'
      ? j.stage
      : (j.completed || j.paid || j.delivered ? 'commessa' : 'preventivo');
    const delivered = Boolean(j.delivered || j.completed);
    const year = String(j.date || todayISO()).slice(0, 4);
    return {
      ...j,
      stage,
      delivered,
      quoteCode: j.quoteCode || `PREV-${year}-${String(index + 1).padStart(3, '0')}`,
      orderCode: stage === 'commessa' ? (j.orderCode || `COM-${year}-${String(index + 1).padStart(3, '0')}`) : (j.orderCode || null),
      payments: Array.isArray(j.payments) ? j.payments : [],
      stockDeducted: Boolean(j.stockDeducted),
      stockDeductedSheets: round3(num(j.stockDeductedSheets, 0))
    };
  }

  function loadStorage() {
    try {
      const savedSettings = JSON.parse(localStorage.getItem(STORAGE_KEYS.settings));
      if (savedSettings && typeof savedSettings === 'object') {
        state.settings = { ...DEFAULT_SETTINGS, ...savedSettings };
        if (state.settings.shopName === 'Laboratorio Laser CO2') {
          state.settings.shopName = 'SogniIncisi';
        }
      }
    } catch (_) {
      state.settings = { ...DEFAULT_SETTINGS };
    }

    try {
      const savedMaterials = JSON.parse(localStorage.getItem(STORAGE_KEYS.materials));
      if (Array.isArray(savedMaterials) && savedMaterials.length > 0) {
        state.materials = savedMaterials.map(normalizeLoadedMaterial);
      } else {
        state.materials = DEFAULT_MATERIALS.map((m) => ({ ...m }));
        saveMaterials();
      }
    } catch (_) {
      state.materials = DEFAULT_MATERIALS.map((m) => ({ ...m }));
    }

    try {
      const savedMovs = JSON.parse(localStorage.getItem(STORAGE_KEYS.stockMovements));
      state.stockMovements = Array.isArray(savedMovs) ? savedMovs : [];
    } catch (_) {
      state.stockMovements = [];
    }

    try {
      const savedClients = JSON.parse(localStorage.getItem(STORAGE_KEYS.clients));
      state.clients = Array.isArray(savedClients) ? savedClients : [];
    } catch (_) {
      state.clients = [];
    }

    try {
      const savedHistory = JSON.parse(localStorage.getItem(STORAGE_KEYS.history));
      state.history = Array.isArray(savedHistory) ? savedHistory.map(normalizeLoadedJob) : [];
    } catch (_) {
      state.history = [];
    }

    try {
      const savedContracts = JSON.parse(localStorage.getItem(STORAGE_KEYS.contracts));
      state.contracts = Array.isArray(savedContracts) ? savedContracts : [];
    } catch (_) {
      state.contracts = [];
    }

    try {
      const savedRecipes = JSON.parse(localStorage.getItem(STORAGE_KEYS.recipes));
      if (Array.isArray(savedRecipes)) {
        state.recipes = savedRecipes;
      } else {
        state.recipes = DEFAULT_RECIPES.map((r) => JSON.parse(JSON.stringify(r)));
        localStorage.setItem(STORAGE_KEYS.recipes, JSON.stringify(state.recipes));
      }
    } catch (_) {
      state.recipes = DEFAULT_RECIPES.map((r) => JSON.parse(JSON.stringify(r)));
    }
  }

  let applyingRemoteSnapshot = false;

  function notifyCloudChange() {
    if (applyingRemoteSnapshot) return;
    if (window.LaserCloud && typeof window.LaserCloud.schedulePush === 'function') {
      window.LaserCloud.schedulePush();
    }
  }

  function saveMaterials() {
    localStorage.setItem(STORAGE_KEYS.materials, JSON.stringify(state.materials));
    updateNavCounts();
    notifyCloudChange();
  }

  function saveStockMovements() {
    localStorage.setItem(STORAGE_KEYS.stockMovements, JSON.stringify(state.stockMovements));
    notifyCloudChange();
  }

  function saveHistory() {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(state.history));
    updateNavCounts();
    notifyCloudChange();
  }

  function saveClients() {
    localStorage.setItem(STORAGE_KEYS.clients, JSON.stringify(state.clients));
    updateNavCounts();
    notifyCloudChange();
  }

  function saveContracts() {
    localStorage.setItem(STORAGE_KEYS.contracts, JSON.stringify(state.contracts));
    updateNavCounts();
    notifyCloudChange();
  }

  function saveRecipes() {
    localStorage.setItem(STORAGE_KEYS.recipes, JSON.stringify(state.recipes));
    notifyCloudChange();
  }

  function saveSettings() {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(state.settings));
    notifyCloudChange();
  }

  // ================= Warehouse Stock Engine =================

  function logStockMovement({ type, material, sheetsDelta, areaM2, detail, cost, ref }) {
    const mov = {
      id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      date: todayISO(),
      createdAt: new Date().toISOString(),
      type, // 'carico' | 'scarico' | 'iniziale'
      materialId: material ? material.id : null,
      materialLabel: materialDisplayName(material),
      sheetsDelta: round3(sheetsDelta),
      areaM2: round3(areaM2),
      detail: detail || '',
      cost: round2(cost || 0),
      ref: ref || ''
    };
    state.stockMovements.unshift(mov);
    if (state.stockMovements.length > 500) {
      state.stockMovements = state.stockMovements.slice(0, 500);
    }
    saveStockMovements();
  }

  function buildOrderMaterialDetail(job) {
    if (job.materialMode === 'area') {
      return `${job.qty} pz × ${job.pieceW}×${job.pieceH} cm (+${job.wastePct}% scarto)`;
    }
    if (job.materialMode === 'sheets') {
      return `${formatNumber(job.sheetsUsedInput, 2)} lastre (+${job.wastePct}% scarto)`;
    }
    return `Consumo stimato da costo diretto`;
  }

  function deductWholeSheetsManual(materialId, count = 1, ref = 'Scarico foglio intero', customDate = null) {
    const mat = getMaterialById(materialId);
    if (!mat) return false;
    const qty = Math.max(1, Math.round(num(count, 1)));
    const prevStock = round3(num(mat.stockSheets, 0));
    mat.stockSheets = round3(Math.max(0, prevStock - qty));
    const sheetM2 = (mat.width * mat.height) / 10000;

    const mov = {
      id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      date: customDate || todayISO(),
      createdAt: new Date().toISOString(),
      type: 'scarico',
      materialId: mat.id,
      materialLabel: materialDisplayName(mat),
      sheetsDelta: -qty,
      areaM2: round3(qty * sheetM2),
      detail: `Scarico ${qty} fogli${qty === 1 ? 'o intero' : ' interi'} (${mat.width}×${mat.height} cm · ${mat.category}${mat.color ? ' · ' + mat.color : ''})`,
      cost: round2(qty * num(mat.buyPrice)),
      ref: ref || 'Scarico manuale'
    };
    state.stockMovements.unshift(mov);
    if (state.stockMovements.length > 500) state.stockMovements = state.stockMovements.slice(0, 500);
    saveStockMovements();
    saveMaterials();
    populateMaterialSelect($('calc-material-select').value);
    renderMaterialsCatalog();
    recalculate();

    const lowMsg = mat.stockSheets <= num(mat.minStock, 0) ? ` · ATTENZIONE: sotto scorta (${formatSheetsCount(mat.stockSheets)} fogli)!` : '';
    showToast(`Scaricat${qty === 1 ? 'o 1 foglio intero' : 'i ' + qty + ' fogli interi'} di ${materialDisplayName(mat)} (rimangono ${formatSheetsCount(mat.stockSheets)})${lowMsg}`);
    return true;
  }

  function deductStockForOrder(job) {
    if (job.isCustomMaterial || !job.materialId) {
      job.stockDeducted = false;
      job.stockDeductedSheets = 0;
      job.stockDeductedLabel = job.isCustomMaterial ? 'Materiale occasionale (fuori magazzino)' : '';
      return { deducted: 0, lowWarning: false, customMaterial: true };
    }
    const mat = getMaterialById(job.materialId);
    if (!mat) {
      job.stockDeducted = true;
      job.stockDeductedSheets = 0;
      return { deducted: 0, lowWarning: false, missingMaterial: true };
    }

    const rawNeeded = round3(Math.max(0, num(job.sheetsEquivalent, 0)));
    const sheetsNeeded = job.deductWholeSheet
      ? Math.max(1, Math.ceil(rawNeeded))
      : rawNeeded;

    if (sheetsNeeded <= 0) {
      job.stockDeducted = true;
      job.stockDeductedSheets = 0;
      return { deducted: 0, lowWarning: false };
    }

    const prevStock = round3(num(mat.stockSheets, 0));
    const alreadyDeducted = job.stockDeducted ? round3(num(job.stockDeductedSheets, 0)) : 0;
    const delta = round3(sheetsNeeded - alreadyDeducted);

    if (Math.abs(delta) < 0.001) {
      job.stockDeducted = true;
      return { deducted: 0, lowWarning: false };
    }

    mat.stockSheets = round3(Math.max(0, prevStock - delta));
    job.stockDeducted = true;
    job.stockDeductedSheets = sheetsNeeded;
    job.stockDeductedLabel = job.deductWholeSheet
      ? `${sheetsNeeded} fogli${sheetsNeeded === 1 ? 'o intero' : ' interi'} (${mat.width}×${mat.height} cm)`
      : '';

    const sheetM2 = (mat.width * mat.height) / 10000;
    logStockMovement({
      type: delta > 0 ? 'scarico' : 'carico',
      material: mat,
      sheetsDelta: -delta,
      areaM2: Math.abs(delta) * sheetM2,
      detail: job.deductWholeSheet
        ? `Scarico foglio intero (${sheetsNeeded} pz · ${mat.width}×${mat.height} cm)`
        : `${delta > 0 ? 'Scarico' : 'Rettifica'} commessa: ${buildOrderMaterialDetail(job)}`,
      cost: Math.abs(delta) * num(mat.buyPrice),
      ref: `${job.orderCode || 'Commessa'} · ${job.jobName}`
    });

    saveMaterials();
    populateMaterialSelect($('calc-material-select').value);

    const lowWarning = mat.stockSheets <= num(mat.minStock, 0);
    return {
      deducted: delta,
      wholeLabel: job.stockDeductedLabel,
      remaining: mat.stockSheets,
      lowWarning,
      materialName: materialDisplayName(mat)
    };
  }

  function restoreStockForOrder(job) {
    if (!job.stockDeducted || num(job.stockDeductedSheets) <= 0) return;
    const mat = getMaterialById(job.materialId);
    if (!mat) return;
    const toRestore = round3(num(job.stockDeductedSheets));
    mat.stockSheets = round3(num(mat.stockSheets, 0) + toRestore);
    const sheetM2 = (mat.width * mat.height) / 10000;
    logStockMovement({
      type: 'carico',
      material: mat,
      sheetsDelta: toRestore,
      areaM2: toRestore * sheetM2,
      detail: `Storno eliminazione commessa`,
      cost: toRestore * num(mat.buyPrice),
      ref: `${job.orderCode || 'Commessa'} · ${job.jobName}`
    });
    saveMaterials();
    populateMaterialSelect($('calc-material-select').value);
  }

  // ================= Unified Search & Financial Ledger =================

  function getAllSearchableDocuments() {
    // Returns Preventivi, Commesse, and Contratti for unified search, charts, and reports.
    // Flags `countsInRevenue` so Preventivi (quotes) and Commesse already converted to a Contract are NOT double-counted in revenue/debts!
    const docs = [];

    state.history.forEach((job) => {
      const isOrder = job.stage === 'commessa';
      const hasLinkedContract = Boolean(
        job.linkedContractId && state.contracts.some((c) => c.id === job.linkedContractId)
      );
      const total = round2(num(job.grandTotal));
      const paid = isOrder ? getJobPaidAmount(job) : 0;
      const balance = isOrder ? round2(Math.max(0, total - paid)) : 0;
      const cli = normalizeClientKey(job.clientId, job.client);

      docs.push({
        kind: isOrder ? 'commessa' : 'preventivo',
        id: job.id,
        code: isOrder ? (job.orderCode || 'COM') : (job.quoteCode || 'PREV'),
        refLabel: job.jobName || 'Lavorazione Laser',
        materialLabel: job.materialLabel || '',
        date: job.date || todayISO(),
        clientKey: cli.key,
        clientName: cli.name,
        clientObj: cli.clientObj,
        total,
        paid,
        balance,
        isPaid: isOrder ? balance <= 0.009 : false,
        delivered: Boolean(job.delivered),
        laserMinutes: num(job.totalLaserMinutes),
        margin: num(job.grossProfit),
        countsInRevenue: isOrder && !hasLinkedContract,
        hasLinkedContract,
        notes: job.notes || '',
        raw: job
      });
    });

    state.contracts.forEach((ctr) => {
      const t = computeContractTotals(ctr);
      const cli = normalizeClientKey(ctr.clientId, ctr.customer?.name);
      const srcJob = ctr.sourceJobId ? state.history.find((j) => j.id === ctr.sourceJobId) : null;

      docs.push({
        kind: 'contratto',
        id: ctr.id,
        code: ctr.contractNumber || 'CTR',
        refLabel: `Contratto ${ctr.contractNumber || 'Senza N°'}`,
        materialLabel: srcJob ? srcJob.materialLabel : (ctr.items?.[0]?.description || ''),
        date: ctr.contractDate || todayISO(),
        clientKey: cli.key,
        clientName: cli.name,
        clientObj: cli.clientObj,
        total: t.finalTotal,
        paid: t.paidTotal,
        balance: t.balance,
        isPaid: t.balance <= 0.009,
        delivered: Boolean(ctr.completed || ctr.status === 'completato'),
        laserMinutes: srcJob ? num(srcJob.totalLaserMinutes) : 0,
        margin: srcJob ? num(srcJob.grossProfit) : 0,
        countsInRevenue: true,
        hasLinkedContract: false,
        notes: ctr.notes || '',
        raw: ctr
      });
    });

    return docs.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }

  function getActiveRevenueEntries() {
    // Only confirmed business: Commesse (not converted to contract) + Contratti
    return getAllSearchableDocuments().filter((d) => d.countsInRevenue);
  }

  function updateNavCounts() {
    const quotesCount = state.history.filter((j) => j.stage === 'preventivo').length;
    const ordersCount = state.history.filter((j) => j.stage === 'commessa').length;
    $('nav-quotes-count').textContent = quotesCount;
    $('nav-orders-count').textContent = ordersCount;
    $('nav-clients-count').textContent = state.clients.length;
    $('nav-contracts-count').textContent = state.contracts.length;
    $('nav-materials-count').textContent = state.materials.length;

    const openDebts = getActiveRevenueEntries().filter((e) => e.balance > 0.009);
    const badge = $('nav-debts-count');
    badge.textContent = openDebts.length;
    badge.classList.toggle('hidden', openDebts.length === 0);

    // Update Home quick-action live metrics
    const hQuotes = $('home-metric-quotes');
    const hOrders = $('home-metric-orders');
    const hStock = $('home-metric-stock');
    const hClients = $('home-metric-clients');
    const hContracts = $('home-metric-contracts');
    const hDebts = $('home-metric-debts');
    if (hQuotes) hQuotes.textContent = `${quotesCount} preventiv${quotesCount === 1 ? 'o' : 'i'}`;
    if (hOrders) {
      const undeliv = state.history.filter((j) => j.stage === 'commessa' && !j.delivered).length;
      hOrders.textContent = `${ordersCount} commess${ordersCount === 1 ? 'a' : 'e'}${undeliv > 0 ? ' · ' + undeliv + ' da consegnare' : ''}`;
    }
    if (hStock) {
      const totSheets = state.materials.reduce((s, m) => s + num(m.stockSheets, 0), 0);
      hStock.textContent = `${formatSheetsCount(totSheets)} fogli disponibili`;
    }
    if (hClients) hClients.textContent = `${state.clients.length} client${state.clients.length === 1 ? 'e' : 'i'}`;
    if (hContracts) hContracts.textContent = `${state.contracts.length} contratt${state.contracts.length === 1 ? 'o' : 'i'}`;
    if (hDebts) {
      const totDebt = round2(openDebts.reduce((s, e) => s + e.balance, 0));
      hDebts.textContent = totDebt > 0.009
        ? `Da riscuotere: ${formatEuro(totDebt)} (${openDebts.length})`
        : 'Tutti i conti saldati ✓';
      hDebts.style.color = totDebt > 0.009 ? 'var(--danger)' : 'var(--success)';
    }
  }

  // ================= Navigation =================

  function switchTab(tabName) {
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `tab-${tabName}`);
    });
    if (tabName === 'calculator') recalculate();
    if (tabName === 'quotes') renderQuotes();
    if (tabName === 'orders') renderOrders();
    if (tabName === 'clients') renderClientsCatalog();
    if (tabName === 'contracts') {
      populateClientSelects();
      renderContractsSelectorAndList();
      recalcContractUI();
    }
    if (tabName === 'materials') renderMaterialsCatalog();
    if (tabName === 'reports') renderReports();
    if (tabName === 'settings') fillSettingsForm();
  }

  // ================= Client & Material Selects =================

  function populateClientSelects() {
    const sorted = [...state.clients].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'it'));
    const fillSelect = (selectId, placeholder) => {
      const sel = $(selectId);
      if (!sel) return;
      const prev = sel.value;
      sel.innerHTML = `<option value="">${placeholder}</option>`;
      sorted.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = `${c.name}${c.city ? ' (' + c.city + ')' : ''}${c.phone ? ' · ' + c.phone : ''}`;
        sel.appendChild(opt);
      });
      if (prev && sorted.some((c) => c.id === prev)) sel.value = prev;
    };
    fillSelect('job-client-select', '— Seleziona cliente da anagrafica —');
    fillSelect('ctr-client-select', '— Seleziona cliente salvato —');
  }

  function populateMaterialSelect(selectedId) {
    const sel = $('calc-material-select');
    const prevId = selectedId || sel.value;
    sel.innerHTML = '';

    const categories = [...new Set(state.materials.map((m) => m.category || 'Altro'))];
    categories.forEach((cat) => {
      const group = document.createElement('optgroup');
      group.label = cat;
      state.materials
        .filter((m) => (m.category || 'Altro') === cat)
        .forEach((m) => {
          const opt = document.createElement('option');
          opt.value = m.id;
          opt.textContent = materialDisplayName(m);
          group.appendChild(opt);
        });
      sel.appendChild(group);
    });

    if (prevId && state.materials.some((m) => m.id === prevId)) {
      sel.value = prevId;
    } else if (state.materials.length > 0) {
      sel.value = state.materials[0].id;
    }
  }

  function populatePurchaseMaterialSelect(selectedId) {
    const sel = $('pur-material');
    if (!sel) return;
    sel.innerHTML = '';
    state.materials.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = `${m.category} · ${materialDisplayName(m)} · ${m.width}×${m.height} cm (Giacenza: ${formatSheetsCount(m.stockSheets)} fogli)`;
      sel.appendChild(opt);
    });
    if (selectedId && state.materials.some((m) => m.id === selectedId)) {
      sel.value = selectedId;
    }
  }

  function populateUnloadMaterialSelect(selectedId) {
    const sel = $('unl-material');
    if (!sel) return;
    sel.innerHTML = '';
    state.materials.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = `${m.category} · ${materialDisplayName(m)} · ${m.width}×${m.height} cm (Disponibili: ${formatSheetsCount(m.stockSheets)} fogli)`;
      sel.appendChild(opt);
    });
    if (selectedId && state.materials.some((m) => m.id === selectedId)) {
      sel.value = selectedId;
    }
  }

  // ================= Calculator Logic =================

  function getSelectedMaterial() {
    const id = $('calc-material-select').value;
    return state.materials.find((m) => m.id === id) || state.materials[0] || null;
  }

  function applySelectedMaterialDefaults() {
    const mat = getSelectedMaterial();
    if (!mat) return;
    $('cut-rate').value = Number.isFinite(mat.cutRate) ? mat.cutRate : state.settings.defaultCutRate;
    $('engrave-rate').value = Number.isFinite(mat.engraveRate) ? mat.engraveRate : state.settings.defaultEngraveRate;
    recalculate();
  }

  function setTimeScope(scope) {
    state.timeScope = scope;
    document.querySelectorAll('#time-scope-switch .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.scope === scope);
    });
    recalculate();
  }

  function updateEditingBannerUI() {
    const banner = $('editing-job-banner');
    const saveQuoteLabel = $('btn-save-quote-label');
    const directOrderBtn = $('btn-direct-to-order');
    const directOrderLabel = $('btn-direct-order-label');
    const saveAsNewBtn = $('btn-save-job-as-new');

    if (state.editingJobId) {
      const existing = state.history.find((j) => j.id === state.editingJobId);
      const isOrder = existing && existing.stage === 'commessa';
      $('editing-job-mode-title').textContent = isOrder ? 'Modalità Modifica Commessa:' : 'Modalità Modifica Preventivo:';
      $('editing-job-label').textContent = existing
        ? `${isOrder ? existing.orderCode : existing.quoteCode} — "${existing.jobName}" (${formatDateIT(existing.date)})`
        : state.editingJobId;
      banner.classList.remove('hidden');
      saveQuoteLabel.textContent = isOrder ? 'Aggiorna Commessa' : 'Aggiorna Preventivo';
      directOrderBtn.classList.toggle('hidden', isOrder);
      directOrderLabel.textContent = 'Passa a Commessa (Scarica Magazzino) →';
      saveAsNewBtn.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
      saveQuoteLabel.textContent = 'Passa a Preventivo';
      directOrderBtn.classList.remove('hidden');
      directOrderLabel.textContent = 'Passa a Commessa (Scarica Magazzino) →';
      saveAsNewBtn.classList.add('hidden');
    }
  }

  function toggleOperationStates() {
    const cutOn = $('op-cut-enabled').checked;
    const engraveOn = $('op-engrave-enabled').checked;

    $('op-cut-body').closest('.op-card').classList.toggle('disabled', !cutOn);
    $('op-engrave-body').closest('.op-card').classList.toggle('disabled', !engraveOn);
  }

  // ================= Supporto Principale (Magazzino vs Occasionale), Componenti Extra, Fasi & Modelli =================

  function setMaterialSource(source) {
    state.materialSource = source === 'custom' ? 'custom' : 'stock';
    document.querySelectorAll('#mat-source-switch .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.matSource === state.materialSource);
    });
    const isCustom = state.materialSource === 'custom';
    if ($('calc-stock-mat-box')) $('calc-stock-mat-box').classList.toggle('hidden', isCustom);
    if ($('calc-custom-mat-panel')) $('calc-custom-mat-panel').classList.toggle('hidden', !isCustom);
    if ($('calc-whole-sheet-bar')) $('calc-whole-sheet-bar').classList.toggle('hidden', isCustom);
    recalculate();
  }

  function calcExtraSheetFit(sheetW, sheetH, pieceW, pieceH, qty) {
    const sW = Math.max(1, num(sheetW, 21));
    const sH = Math.max(1, num(sheetH, 29.7));
    const pW = Math.max(0, num(pieceW, 0));
    const pH = Math.max(0, num(pieceH, 0));
    const totalQty = Math.max(1, Math.round(num(qty, 1)));
    // Margine stampa 1 cm per lato (2 cm tot) sui fogli >= 6 cm, + 2 mm spazio taglio
    const margin = (sW > 6 && sH > 6) ? 1.0 : 0;
    const usableW = Math.max(0.1, sW - margin * 2);
    const usableH = Math.max(0.1, sH - margin * 2);
    const gap = 0.2;

    if (pW <= 0 || pH <= 0) {
      return { perSheet: 0, sheetsNeeded: 1, tooBig: false };
    }
    const fitA = Math.floor((usableW + gap) / (pW + gap)) * Math.floor((usableH + gap) / (pH + gap));
    const fitB = Math.floor((usableW + gap) / (pH + gap)) * Math.floor((usableH + gap) / (pW + gap));
    const perSheet = Math.max(fitA, fitB);
    if (perSheet <= 0) {
      return { perSheet: 0, sheetsNeeded: totalQty, tooBig: true };
    }
    const sheetsNeeded = Math.max(1, Math.ceil(totalQty / perSheet));
    return { perSheet, sheetsNeeded, tooBig: false };
  }

  function evaluateExtraComponent(comp, qty, pieceW, pieceH) {
    const totalQty = Math.max(1, Math.round(num(qty, 1)));
    const unitBuy = Math.max(0, num(comp.unitBuyPrice, 0));
    const markupPct = Math.max(0, num(comp.markupPct, 0));
    const name = String(comp.name || '').trim() || (
      comp.type === 'sheet' ? 'Foglio / Stampa extra' : (comp.type === 'per-piece' ? 'Accessorio a pezzo' : 'Voce extra')
    );

    if (comp.type === 'sheet') {
      const preset = EXTRA_SHEET_PRESETS[comp.sheetPreset] || EXTRA_SHEET_PRESETS.A3;
      const sW = comp.sheetPreset === 'custom' ? Math.max(1, num(comp.sheetW, 50)) : preset.w;
      const sH = comp.sheetPreset === 'custom' ? Math.max(1, num(comp.sheetH, 35)) : preset.h;
      const fit = calcExtraSheetFit(sW, sH, pieceW, pieceH, totalQty);
      const manualStr = String(comp.manualSheets ?? '').trim().replace(',', '.');
      const manualVal = manualStr !== '' ? Number(manualStr) : NaN;
      const isManual = manualStr !== '' && Number.isFinite(manualVal) && manualVal >= 0;
      const units = isManual ? manualVal : fit.sheetsNeeded;
      const buyTotal = round2(units * unitBuy);
      const sellTotal = round2(buyTotal * (1 + markupPct / 100));
      const fmtLabel = comp.sheetPreset === 'custom'
        ? `${formatNumber(sW, sW % 1 === 0 ? 0 : 1)}×${formatNumber(sH, sH % 1 === 0 ? 0 : 1)} cm`
        : comp.sheetPreset;
      const badge = fit.tooBig && !isManual
        ? `Pezzo più grande del foglio ${fmtLabel}!`
        : `${fit.perSheet > 0 ? fit.perSheet + ' pz/foglio → ' : ''}${formatSheetsCount(units)} fogli ${fmtLabel}${isManual ? ' (man.)' : ''}`;
      return {
        ...comp,
        name,
        sheetW: sW,
        sheetH: sH,
        formatLabel: fmtLabel,
        perSheet: fit.perSheet,
        autoSheets: fit.sheetsNeeded,
        units,
        tooBig: fit.tooBig && !isManual,
        badge,
        buyTotal,
        sellTotal,
        clientLabel: `${name} (formato ${fmtLabel})`
      };
    }

    if (comp.type === 'per-piece') {
      const perObj = Math.max(0, num(comp.qtyPerPiece, 1));
      const units = round2(perObj * totalQty);
      const buyTotal = round2(units * unitBuy);
      const sellTotal = round2(buyTotal * (1 + markupPct / 100));
      const badge = `${formatSheetsCount(units)} pz (${formatSheetsCount(perObj)} × ${totalQty} ogg.)`;
      return {
        ...comp,
        name,
        units,
        badge,
        buyTotal,
        sellTotal,
        clientLabel: name
      };
    }

    // fixed
    const units = Math.max(0, num(comp.fixedQty, 1));
    const buyTotal = round2(units * unitBuy);
    const sellTotal = round2(buyTotal * (1 + markupPct / 100));
    const badge = `${formatSheetsCount(units)} unità (forfait)`;
    return {
      ...comp,
      name,
      units,
      badge,
      buyTotal,
      sellTotal,
      clientLabel: name
    };
  }

  function addExtraComponent(type = 'sheet') {
    const id = `ec-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    if (type === 'sheet') {
      state.extraComponents.push({
        id,
        type: 'sheet',
        name: 'Foglio PVC adesivo stampato',
        sheetPreset: 'A3',
        sheetW: 29.7,
        sheetH: 42,
        manualSheets: '',
        unitBuyPrice: 2.00,
        markupPct: 100
      });
    } else if (type === 'per-piece') {
      state.extraComponents.push({
        id,
        type: 'per-piece',
        name: 'Magnete / Accessorio',
        qtyPerPiece: 1,
        unitBuyPrice: 0.15,
        markupPct: 100
      });
    } else {
      state.extraComponents.push({
        id,
        type: 'fixed',
        name: 'Stampa / Materiale extra',
        fixedQty: 1,
        unitBuyPrice: 5.00,
        markupPct: 50
      });
    }
    renderExtraComponents();
    recalculate();
  }

  function renderExtraComponents() {
    const list = $('extra-components-list');
    const emptyEl = $('extra-components-empty');
    const totBar = $('extra-components-totals');
    if (!list) return;

    const qty = Math.max(1, Math.round(num($('job-qty')?.value, 1)));
    const pieceW = Math.max(0, num($('calc-piece-w')?.value, 0));
    const pieceH = Math.max(0, num($('calc-piece-h')?.value, 0));

    list.innerHTML = '';
    const hasItems = state.extraComponents.length > 0;
    if (emptyEl) emptyEl.classList.toggle('hidden', hasItems);
    if (totBar) totBar.classList.toggle('hidden', !hasItems);

    state.extraComponents.forEach((comp, idx) => {
      const ev = evaluateExtraComponent(comp, qty, pieceW, pieceH);
      const card = document.createElement('div');
      card.className = `extra-comp-card ec-type-${comp.type}`;
      card.dataset.ecIdx = String(idx);

      const typeBadge = comp.type === 'sheet'
        ? '<span class="ec-type-pill pill-sheet">Foglio / Stampa</span>'
        : (comp.type === 'per-piece'
          ? '<span class="ec-type-pill pill-piece">A pezzo (× Q.tà)</span>'
          : '<span class="ec-type-pill pill-fixed">Forfait / Fisso</span>');

      let specificFieldsHtml = '';
      if (comp.type === 'sheet') {
        const isCust = comp.sheetPreset === 'custom';
        specificFieldsHtml = `
          <div class="field">
            <label>Formato foglio</label>
            <select data-ec-field="sheetPreset">
              <option value="A4" ${comp.sheetPreset === 'A4' ? 'selected' : ''}>A4 (21 × 29,7 cm)</option>
              <option value="A3" ${comp.sheetPreset === 'A3' ? 'selected' : ''}>A3 (29,7 × 42 cm)</option>
              <option value="A3P" ${comp.sheetPreset === 'A3P' ? 'selected' : ''}>A3+ (33 × 48 cm)</option>
              <option value="custom" ${isCust ? 'selected' : ''}>Personalizzato</option>
            </select>
          </div>
          ${isCust ? `
            <div class="field">
              <label>Largh. foglio (cm)</label>
              <input type="number" min="1" step="0.5" data-ec-field="sheetW" value="${escapeHtml(comp.sheetW ?? 50)}">
            </div>
            <div class="field">
              <label>Altez. foglio (cm)</label>
              <input type="number" min="1" step="0.5" data-ec-field="sheetH" value="${escapeHtml(comp.sheetH ?? 35)}">
            </div>
          ` : ''}
          <div class="field">
            <label>Fogli (vuoto = auto)</label>
            <input type="number" min="0" step="0.5" data-ec-field="manualSheets" value="${escapeHtml(comp.manualSheets ?? '')}" placeholder="Auto: ${ev.autoSheets}">
          </div>
        `;
      } else if (comp.type === 'per-piece') {
        specificFieldsHtml = `
          <div class="field">
            <label>Unità per oggetto</label>
            <input type="number" min="0" step="0.5" data-ec-field="qtyPerPiece" value="${escapeHtml(comp.qtyPerPiece ?? 1)}">
          </div>
        `;
      } else {
        specificFieldsHtml = `
          <div class="field">
            <label>Quantità</label>
            <input type="number" min="0" step="1" data-ec-field="fixedQty" value="${escapeHtml(comp.fixedQty ?? 1)}">
          </div>
        `;
      }

      card.innerHTML = `
        <div class="ec-card-head">
          <div class="ec-head-left">
            ${typeBadge}
            <span class="ec-fit-badge ${ev.tooBig ? 'is-warn' : ''}" data-ec-fit="${idx}">${escapeHtml(ev.badge)}</span>
          </div>
          <div class="ec-head-right">
            <span class="ec-cost-summary">
              Spesa <strong data-ec-buy="${idx}">${formatEuro(ev.buyTotal)}</strong> → Rinc. <strong class="text-accent" data-ec-sell="${idx}">${formatEuro(ev.sellTotal)}</strong>
            </span>
            <button type="button" class="btn-icon-del btn-icon-del-sm" data-ec-del="${idx}" title="Rimuovi componente">×</button>
          </div>
        </div>
        <div class="ec-fields-grid">
          <div class="field ec-field-name">
            <label>Nome materiale / componente</label>
            <input type="text" data-ec-field="name" value="${escapeHtml(comp.name || '')}" placeholder="Es. PVC adesivo stampato, Magnete Ø 20 mm...">
          </div>
          ${specificFieldsHtml}
          <div class="field">
            <label>${comp.type === 'sheet' ? 'Costo acquisto / foglio (€)' : 'Costo iniziale cad. (€)'}</label>
            <div class="input-suffix">
              <input type="number" min="0" step="0.01" data-ec-field="unitBuyPrice" value="${escapeHtml(comp.unitBuyPrice ?? 0)}">
              <span>€</span>
            </div>
          </div>
          <div class="field">
            <label>Rincaro (%)</label>
            <div class="input-suffix">
              <input type="number" min="0" step="1" data-ec-field="markupPct" value="${escapeHtml(comp.markupPct ?? 0)}">
              <span>%</span>
            </div>
          </div>
        </div>
      `;
      list.appendChild(card);
    });
  }

  function updateExtraComponentsLiveValues(evaluatedList) {
    evaluatedList.forEach((ev, idx) => {
      const fitEl = document.querySelector(`[data-ec-fit="${idx}"]`);
      if (fitEl) {
        fitEl.textContent = ev.badge;
        fitEl.classList.toggle('is-warn', Boolean(ev.tooBig));
      }
      const buyEl = document.querySelector(`[data-ec-buy="${idx}"]`);
      if (buyEl) buyEl.textContent = formatEuro(ev.buyTotal);
      const sellEl = document.querySelector(`[data-ec-sell="${idx}"]`);
      if (sellEl) sellEl.textContent = formatEuro(ev.sellTotal);
      if (ev.type === 'sheet') {
        const card = document.querySelector(`.extra-comp-card[data-ec-idx="${idx}"]`);
        const manInput = card ? card.querySelector('input[data-ec-field="manualSheets"]') : null;
        if (manInput) manInput.placeholder = `Auto: ${ev.autoSheets}`;
      }
    });
  }

  function addWorkPhase(preset = null) {
    state.workPhases.push(preset || {
      id: `wp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: '',
      minutes: 10,
      scope: 'total',
      rateHour: state.settings.defaultAssemblyRate || 25
    });
    renderWorkPhases();
    recalculate();
  }

  function evaluateWorkPhases(qty) {
    const totalQty = Math.max(1, Math.round(num(qty, 1)));
    return state.workPhases.map((p, idx) => {
      const mins = Math.max(0, num(p.minutes, 0));
      const scope = p.scope === 'per-piece' ? 'per-piece' : 'total';
      const rateHour = Math.max(0, num(p.rateHour, state.settings.defaultAssemblyRate || 25));
      const totalMinutes = scope === 'per-piece' ? mins * totalQty : mins;
      const cost = round2((totalMinutes / 60) * rateHour);
      return {
        ...p,
        stepNum: idx + 1,
        name: String(p.name || '').trim() || `Fase ${idx + 1}`,
        minutes: mins,
        scope,
        rateHour,
        totalMinutes,
        cost
      };
    });
  }

  function renderWorkPhases() {
    const list = $('work-phases-list');
    const emptyEl = $('work-phases-empty');
    const totBar = $('work-phases-totals');
    if (!list) return;

    const qty = Math.max(1, Math.round(num($('job-qty')?.value, 1)));
    const evaluated = evaluateWorkPhases(qty);

    list.innerHTML = '';
    const hasItems = state.workPhases.length > 0;
    if (emptyEl) emptyEl.classList.toggle('hidden', hasItems);
    if (totBar) totBar.classList.toggle('hidden', !hasItems);

    state.workPhases.forEach((phase, idx) => {
      const ev = evaluated[idx];
      const row = document.createElement('div');
      row.className = 'work-phase-row';
      row.dataset.wpIdx = String(idx);
      row.innerHTML = `
        <span class="wp-step-num">${idx + 1}</span>
        <div class="field">
          <label>Descrizione fase operativa</label>
          <input type="text" data-wp-field="name" value="${escapeHtml(phase.name || '')}" placeholder="Es. Stampa PVC, Incollaggio su lastra, Applicazione magnete...">
        </div>
        <div class="field">
          <label>Minuti</label>
          <input type="number" min="0" step="0.5" data-wp-field="minutes" value="${escapeHtml(phase.minutes ?? 0)}">
        </div>
        <div class="field">
          <label>Ambito</label>
          <select data-wp-field="scope">
            <option value="total" ${phase.scope !== 'per-piece' ? 'selected' : ''}>Totale lotto</option>
            <option value="per-piece" ${phase.scope === 'per-piece' ? 'selected' : ''}>Per singolo pezzo</option>
          </select>
        </div>
        <div class="field">
          <label>€/ora</label>
          <input type="number" min="0" step="1" data-wp-field="rateHour" value="${escapeHtml(phase.rateHour ?? state.settings.defaultAssemblyRate ?? 25)}">
        </div>
        <div class="wp-summary">
          <strong data-wp-cost="${idx}">${formatEuro(ev.cost)}</strong>
          <span class="row-sub" data-wp-time="${idx}">${formatMinutes(ev.totalMinutes)}</span>
        </div>
        <button type="button" class="btn-icon-del btn-icon-del-sm" data-wp-del="${idx}" title="Rimuovi fase">×</button>
      `;
      list.appendChild(row);
    });
  }

  function updateWorkPhasesLiveValues(evaluatedPhases) {
    evaluatedPhases.forEach((ev, idx) => {
      const cEl = document.querySelector(`[data-wp-cost="${idx}"]`);
      if (cEl) cEl.textContent = formatEuro(ev.cost);
      const tEl = document.querySelector(`[data-wp-time="${idx}"]`);
      if (tEl) tEl.textContent = formatMinutes(ev.totalMinutes);
    });
  }

  // ================= Modelli / Ricette Prodotto =================

  function populateRecipeSelect(selectedId = '') {
    const sel = $('calc-recipe-select');
    if (!sel) return;
    const prev = selectedId || sel.value;
    sel.innerHTML = '<option value="">— Seleziona un modello / ricetta —</option>';
    state.recipes.forEach((r) => {
      const opt = document.createElement('option');
      opt.value = r.id;
      opt.textContent = r.name;
      sel.appendChild(opt);
    });
    if (prev && state.recipes.some((r) => r.id === prev)) {
      sel.value = prev;
    }
    if ($('btn-delete-recipe')) {
      $('btn-delete-recipe').classList.toggle('hidden', !sel.value);
    }
  }

  function applyRecipeById(recipeId) {
    const rec = state.recipes.find((r) => r.id === recipeId);
    if (!rec) {
      showToast('Seleziona un modello dalla lista');
      return;
    }

    $('job-name').value = rec.jobName || rec.name || '';
    $('calc-piece-w').value = rec.pieceW ?? 6;
    $('calc-piece-h').value = rec.pieceH ?? 6;
    $('calc-waste-pct').value = rec.wastePct ?? 15;

    if (rec.materialSource === 'custom') {
      state.materialSource = 'custom';
      const cm = rec.customMat || {};
      $('calc-cmat-name').value = cm.name || '';
      $('calc-cmat-w').value = cm.width ?? 90;
      $('calc-cmat-h').value = cm.height ?? 60;
      $('calc-cmat-buy').value = cm.buyPrice ?? 10;
      $('calc-cmat-markup').value = cm.markupPct ?? 60;
    } else {
      state.materialSource = 'stock';
      if (rec.materialId && state.materials.some((m) => m.id === rec.materialId)) {
        $('calc-material-select').value = rec.materialId;
      }
    }

    $('op-cut-enabled').checked = Boolean(rec.cutEnabled);
    $('cut-min').value = rec.cutMinInput ?? 0;
    $('cut-sec').value = rec.cutSecInput ?? 0;
    $('cut-rate').value = rec.cutRate ?? state.settings.defaultCutRate;
    $('cut-notes').value = rec.cutNotes || '';

    $('op-engrave-enabled').checked = Boolean(rec.engraveEnabled);
    $('engrave-min').value = rec.engraveMinInput ?? 0;
    $('engrave-sec').value = rec.engraveSecInput ?? 0;
    $('engrave-rate').value = rec.engraveRate ?? state.settings.defaultEngraveRate;
    $('engrave-notes').value = rec.engraveNotes || '';

    $('setup-cost').value = rec.setupCost ?? 0;
    if ($('calc-custom-final-total')) $('calc-custom-final-total').value = '';

    state.extraComponents = (Array.isArray(rec.extraComponents) ? rec.extraComponents : []).map((c, i) => ({
      ...JSON.parse(JSON.stringify(c)),
      id: `ec-${Date.now()}-${i}`
    }));
    state.workPhases = (Array.isArray(rec.workPhases) ? rec.workPhases : []).map((p, i) => ({
      ...JSON.parse(JSON.stringify(p)),
      id: `wp-${Date.now()}-${i}`
    }));

    setTimeScope(rec.timeScope || 'total');
    setMaterialSource(state.materialSource);
    renderExtraComponents();
    renderWorkPhases();
    recalculate();
    showToast(`Modello "${rec.name}" caricato! Imposta quantità e misure per ricalcolare.`);
  }

  function saveCurrentAsRecipe() {
    const defaultName = ($('job-name').value || '').trim() || 'Nuovo Modello Lavoro';
    const name = prompt('Nome del Modello / Ricetta da salvare (es. "Magneti PVC + Plex"):', defaultName);
    if (!name || !name.trim()) return;

    const c = state.lastCalculation || computeJob();
    const cleanName = name.trim();
    const existingIdx = state.recipes.findIndex((r) => r.name.toLowerCase() === cleanName.toLowerCase());

    const recipeObj = {
      id: existingIdx >= 0 ? state.recipes[existingIdx].id : `recipe-${Date.now()}`,
      name: cleanName,
      jobName: ($('job-name').value || '').trim() || cleanName,
      pieceW: c.pieceW,
      pieceH: c.pieceH,
      wastePct: c.wastePct,
      materialSource: state.materialSource,
      materialId: state.materialSource === 'stock' ? ($('calc-material-select').value || null) : null,
      customMat: {
        name: ($('calc-cmat-name')?.value || '').trim(),
        width: num($('calc-cmat-w')?.value, 90),
        height: num($('calc-cmat-h')?.value, 60),
        buyPrice: num($('calc-cmat-buy')?.value, 0),
        markupPct: num($('calc-cmat-markup')?.value, 60)
      },
      timeScope: state.timeScope,
      cutEnabled: c.cutEnabled,
      cutMinInput: c.cutMinInput,
      cutSecInput: c.cutSecInput,
      cutRate: c.cutRate,
      cutNotes: c.cutNotes,
      engraveEnabled: c.engraveEnabled,
      engraveMinInput: c.engraveMinInput,
      engraveSecInput: c.engraveSecInput,
      engraveRate: c.engraveRate,
      engraveNotes: c.engraveNotes,
      setupCost: c.setupCost,
      extraComponents: state.extraComponents.map((ec) => ({ ...ec })),
      workPhases: state.workPhases.map((wp) => ({ ...wp }))
    };

    if (existingIdx >= 0) {
      state.recipes[existingIdx] = recipeObj;
    } else {
      state.recipes.unshift(recipeObj);
    }
    saveRecipes();
    populateRecipeSelect(recipeObj.id);
    showToast(`Modello "${cleanName}" salvato! Potrai ricaricarlo in 1 clic.`);
  }

  function deleteSelectedRecipe() {
    const sel = $('calc-recipe-select');
    if (!sel || !sel.value) return;
    const rec = state.recipes.find((r) => r.id === sel.value);
    if (!rec) return;
    if (!confirm(`Eliminare il modello "${rec.name}"?`)) return;
    state.recipes = state.recipes.filter((r) => r.id !== rec.id);
    saveRecipes();
    populateRecipeSelect('');
    showToast(`Modello "${rec.name}" eliminato`);
  }

  function getColorSwatchHex(colorName) {
    const c = (colorName || '').toLowerCase();
    if (c.includes('nero')) return '#1e293b';
    if (c.includes('bianc')) return '#f8fafc';
    if (c.includes('trasparent')) return '#bae6fd';
    if (c.includes('ross')) return '#dc2626';
    if (c.includes('blu') || c.includes('azzurr')) return '#2563eb';
    if (c.includes('verd')) return '#16a34a';
    if (c.includes('giall')) return '#eab308';
    if (c.includes('oro') || c.includes('dorat')) return '#d97706';
    if (c.includes('argent') || c.includes('grig')) return '#94a3b8';
    if (c.includes('aranc')) return '#ea580c';
    if (c.includes('ros')) return '#ec4899';
    if (c.includes('viol')) return '#7c3aed';
    if (c.includes('cuoi') || c.includes('noce') || c.includes('marron')) return '#92400e';
    if (c.includes('betull') || c.includes('chiar')) return '#f5e1be';
    return '#deb887'; // Legno naturale default
  }

  function computeTightNesting90x60(pieceW, pieceH, qty) {
    const BED_W = 90;
    const BED_H = 60;
    const pW = Math.max(0, num(pieceW, 0));
    const pH = Math.max(0, num(pieceH, 0));
    const totalQty = Math.max(1, Math.round(num(qty, 1)));

    if (pW <= 0 || pH <= 0) {
      return { bedW: BED_W, bedH: BED_H, tooBig: false, placements: [], maxPerSheet: 0, sheetsNeeded: 1, usedW: 0, usedH: 0, utilPct: 0, strategy: '' };
    }

    const fitsNormal = pW <= BED_W + 0.001 && pH <= BED_H + 0.001;
    const fitsRot = pH <= BED_W + 0.001 && pW <= BED_H + 0.001;
    if (!fitsNormal && !fitsRot) {
      return { bedW: BED_W, bedH: BED_H, tooBig: true, placements: [], maxPerSheet: 0, sheetsNeeded: 0, usedW: 0, usedH: 0, utilPct: 0, strategy: '' };
    }

    // Use 0.2 cm (2mm) kerf gap when it doesn't reduce fit vs flush 0 gap; otherwise tighten cleanly to 0 gap
    const buildGrid = (w, h, rotated, order, gap, maxCount) => {
      if (w > BED_W + 0.001 || h > BED_H + 0.001) return [];
      const cols = Math.floor((BED_W + gap + 0.001) / (w + gap));
      const rows = Math.floor((BED_H + gap + 0.001) / (h + gap));
      if (cols < 1 || rows < 1) return [];
      const out = [];
      if (order === 'row') {
        for (let r = 0; r < rows && out.length < maxCount; r++) {
          for (let c = 0; c < cols && out.length < maxCount; c++) {
            out.push({ x: c * (w + gap), y: r * (h + gap), w, h, rotated });
          }
        }
      } else {
        for (let c = 0; c < cols && out.length < maxCount; c++) {
          for (let r = 0; r < rows && out.length < maxCount; r++) {
            out.push({ x: c * (w + gap), y: r * (h + gap), w, h, rotated });
          }
        }
      }
      return out;
    };

    const buildHybrid = (mainW, mainH, mainRot, gap, maxCount) => {
      if (mainW > BED_W + 0.001 || mainH > BED_H + 0.001) return [];
      const altW = mainH;
      const altH = mainW;
      const altRot = !mainRot;

      let bestFull = [];
      const maxCols = Math.floor((BED_W + gap + 0.001) / (mainW + gap));
      const mainRows = Math.floor((BED_H + gap + 0.001) / (mainH + gap));

      // Try splitting sheet vertically: k columns of main orientation + remaining right strip of rotated
      for (let k = 0; k <= maxCols; k++) {
        const list = [];
        for (let c = 0; c < k; c++) {
          for (let r = 0; r < mainRows; r++) {
            list.push({ x: c * (mainW + gap), y: r * (mainH + gap), w: mainW, h: mainH, rotated: mainRot });
          }
        }
        const usedX = k > 0 ? k * mainW + (k - 1) * gap + gap : 0;
        const remW = BED_W - usedX;
        if (remW >= altW - 0.001 && BED_H >= altH - 0.001) {
          const rCols = Math.floor((remW + gap + 0.001) / (altW + gap));
          const rRows = Math.floor((BED_H + gap + 0.001) / (altH + gap));
          for (let c = 0; c < rCols; c++) {
            for (let r = 0; r < rRows; r++) {
              list.push({ x: usedX + c * (altW + gap), y: r * (altH + gap), w: altW, h: altH, rotated: altRot });
            }
          }
        }
        if (list.length > bestFull.length) bestFull = list;
      }

      // Try splitting sheet horizontally: k rows of main orientation + remaining bottom strip of rotated
      const maxRows = mainRows;
      for (let k = 0; k <= maxRows; k++) {
        const list = [];
        for (let r = 0; r < k; r++) {
          for (let c = 0; c < maxCols; c++) {
            list.push({ x: c * (mainW + gap), y: r * (mainH + gap), w: mainW, h: mainH, rotated: mainRot });
          }
        }
        const usedY = k > 0 ? k * mainH + (k - 1) * gap + gap : 0;
        const remH = BED_H - usedY;
        if (BED_W >= altW - 0.001 && remH >= altH - 0.001) {
          const bCols = Math.floor((BED_W + gap + 0.001) / (altW + gap));
          const bRows = Math.floor((remH + gap + 0.001) / (altH + gap));
          for (let r = 0; r < bRows; r++) {
            for (let c = 0; c < bCols; c++) {
              list.push({ x: c * (altW + gap), y: usedY + r * (altH + gap), w: altW, h: altH, rotated: altRot });
            }
          }
        }
        if (list.length > bestFull.length) bestFull = list;
      }

      return bestFull.slice(0, maxCount);
    };

    const scoreCandidate = (list) => {
      if (!list || list.length === 0) return { count: 0, bboxArea: Infinity, usedW: 0, usedH: 0, list: [] };
      let maxX = 0;
      let maxY = 0;
      list.forEach((p) => {
        if (p.x + p.w > maxX) maxX = p.x + p.w;
        if (p.y + p.h > maxY) maxY = p.y + p.h;
      });
      return { count: list.length, bboxArea: maxX * maxY, usedW: round2(maxX), usedH: round2(maxY), list };
    };

    const GAP = 0.2;
    const capCandidates = [
      buildGrid(pW, pH, false, 'row', GAP, 999),
      buildGrid(pH, pW, true, 'row', GAP, 999),
      buildHybrid(pW, pH, false, GAP, 999),
      buildHybrid(pH, pW, true, GAP, 999)
    ];
    let maxPerSheet = Math.max(...capCandidates.map((c) => c.length));
    let activeGap = GAP;
    if (maxPerSheet === 0) {
      activeGap = 0;
      maxPerSheet = Math.max(
        buildGrid(pW, pH, false, 'row', 0, 999).length,
        buildGrid(pH, pW, true, 'row', 0, 999).length
      );
    }

    const targetOnSheet = Math.min(totalQty, Math.max(1, maxPerSheet));
    const layoutCandidates = [
      { name: 'Orizzontale', list: buildGrid(pW, pH, false, 'row', activeGap, targetOnSheet) },
      { name: 'Colonne', list: buildGrid(pW, pH, false, 'col', activeGap, targetOnSheet) },
      { name: 'Ruotato 90° (righe)', list: buildGrid(pH, pW, true, 'row', activeGap, targetOnSheet) },
      { name: 'Ruotato 90° (colonne)', list: buildGrid(pH, pW, true, 'col', activeGap, targetOnSheet) },
      { name: 'Misto ottimizzato', list: buildHybrid(pW, pH, false, activeGap, targetOnSheet) },
      { name: 'Misto ruotato', list: buildHybrid(pH, pW, true, activeGap, targetOnSheet) }
    ].map((c) => ({ name: c.name, ...scoreCandidate(c.list) }))
      .filter((c) => c.count > 0);

    // Best tightest layout: highest placed count first, then smallest bounding box area (usedW * usedH)
    layoutCandidates.sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.bboxArea - b.bboxArea;
    });

    const best = layoutCandidates[0] || { count: 0, usedW: 0, usedH: 0, list: [], name: '' };
    const sheetsNeeded = maxPerSheet > 0 ? Math.ceil(totalQty / maxPerSheet) : 1;
    const placedArea = best.count * pW * pH;
    const utilPct = Math.min(100, Math.round((placedArea / (BED_W * BED_H)) * 100));

    return {
      bedW: BED_W,
      bedH: BED_H,
      tooBig: false,
      placements: best.list,
      placedOnFirst: best.count,
      totalQty,
      maxPerSheet,
      sheetsNeeded,
      usedW: best.usedW,
      usedH: best.usedH,
      utilPct,
      strategy: best.name
    };
  }

  function renderNesting90x60(c, mat) {
    const svgBox = $('nesting-svg-container');
    const warnEl = $('nesting-warn');
    if (!svgBox) return;

    const nest = computeTightNesting90x60(c.pieceW, c.pieceH, c.qty);
    const cat = mat ? (mat.category || 'Legno') : 'Legno';
    const catFillMap = {
      Legno: { fill: '#fde68a', fillRot: '#fcd34d', stroke: '#b45309' },
      Acrilico: { fill: '#bae6fd', fillRot: '#7dd3fc', stroke: '#0369a1' },
      MDF: { fill: '#e7e5e4', fillRot: '#d6d3d1', stroke: '#57534e' },
      Pelle: { fill: '#fed7aa', fillRot: '#fdba74', stroke: '#9a3412' },
      Carta: { fill: '#99f6e4', fillRot: '#5eead4', stroke: '#0f766e' },
      Altro: { fill: '#c7d2fe', fillRot: '#a5b4fc', stroke: '#4338ca' }
    };
    const pal = catFillMap[cat] || catFillMap.Legno;

    if (nest.tooBig) {
      warnEl.textContent = `Attenzione: il pezzo (${c.pieceW} × ${c.pieceH} cm) supera le dimensioni del piano di lavoro 90 × 60 cm!`;
      warnEl.classList.remove('hidden');
    } else {
      warnEl.classList.add('hidden');
    }

    const badge = $('nesting-sheets-badge');
    if (nest.tooBig) {
      badge.textContent = 'Fuori misura!';
    } else if (nest.sheetsNeeded > 1) {
      const extraPcs = nest.totalQty - nest.placedOnFirst;
      badge.textContent = `${nest.sheetsNeeded} fogli (${nest.placedOnFirst} sul 1° + ${extraPcs} altri)`;
    } else {
      badge.textContent = `1 foglio · ${nest.placedOnFirst} pz`;
    }

    $('nest-bbox').textContent = nest.tooBig ? '—' : `${formatNumber(nest.usedW, 1)} × ${formatNumber(nest.usedH, 1)} cm`;
    $('nest-util').textContent = `${nest.utilPct}%`;
    $('nest-cap').textContent = `${nest.maxPerSheet} pz`;
    $('nest-sheets').textContent = nest.tooBig ? '—' : `${nest.sheetsNeeded}`;
    $('nesting-subtitle').textContent = nest.tooBig
      ? 'Riduci le dimensioni del pezzo per rientrare nel piano 90 × 60 cm'
      : `Disposizione: ${nest.strategy} · Margine taglio 2 mm`;

    // Build crisp 90x60 cm scaled SVG (1 cm = 6 px -> bed 540x360 px)
    const S = 6;
    const padL = 34;
    const padT = 24;
    const padR = 14;
    const padB = 18;
    const bedPxW = nest.bedW * S;
    const bedPxH = nest.bedH * S;
    const W = padL + bedPxW + padR;
    const H = padT + bedPxH + padB;

    // 10 cm grid lines + rulers
    let gridHtml = '';
    for (let x = 0; x <= nest.bedW; x += 10) {
      const px = padL + x * S;
      gridHtml += `<line x1="${px}" y1="${padT}" x2="${px}" y2="${padT + bedPxH}" stroke="${x === 0 || x === nest.bedW ? '#94a3b8' : '#e2e8f0'}" stroke-width="1"/>`;
      gridHtml += `<text x="${px}" y="${padT - 7}" text-anchor="middle" font-size="9.5" fill="#64748b">${x}</text>`;
    }
    for (let y = 0; y <= nest.bedH; y += 10) {
      const py = padT + y * S;
      gridHtml += `<line x1="${padL}" y1="${py}" x2="${padL + bedPxW}" y2="${py}" stroke="${y === 0 || y === nest.bedH ? '#94a3b8' : '#e2e8f0'}" stroke-width="1"/>`;
      gridHtml += `<text x="${padL - 7}" y="${py + 3}" text-anchor="end" font-size="9.5" fill="#64748b">${y}</text>`;
    }

    // Placed pieces
    const piecesHtml = nest.placements.map((p, idx) => {
      const x = padL + p.x * S;
      const y = padT + p.y * S;
      const w = p.w * S;
      const h = p.h * S;
      const showDims = w >= 48 && h >= 28;
      const showNum = w >= 20 && h >= 14;
      return `
        <g>
          <title>Pezzo #${idx + 1}: ${formatNumber(p.w, 1)} × ${formatNumber(p.h, 1)} cm${p.rotated ? ' (ruotato 90°)' : ''}</title>
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="2"
            fill="${p.rotated ? pal.fillRot : pal.fill}" stroke="${pal.stroke}" stroke-width="1.3"/>
          ${showDims
            ? `<text x="${(x + w / 2).toFixed(1)}" y="${(y + h / 2 - 2).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#1e293b">#${idx + 1}</text>
               <text x="${(x + w / 2).toFixed(1)}" y="${(y + h / 2 + 10).toFixed(1)}" text-anchor="middle" font-size="8.5" fill="#334155">${formatNumber(p.w, p.w % 1 === 0 ? 0 : 1)}×${formatNumber(p.h, p.h % 1 === 0 ? 0 : 1)}</text>`
            : (showNum ? `<text x="${(x + w / 2).toFixed(1)}" y="${(y + h / 2 + 3.5).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="#1e293b">${idx + 1}</text>` : '')}
        </g>
      `;
    }).join('');

    // Bounding box of total ingombro
    let bboxHtml = '';
    if (nest.placements.length > 0 && !nest.tooBig) {
      const bw = nest.usedW * S;
      const bh = nest.usedH * S;
      bboxHtml = `
        <rect x="${padL}" y="${padT}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}"
          fill="none" stroke="#d95d24" stroke-width="1.8" stroke-dasharray="5 3"/>
      `;
    }

    svgBox.innerHTML = `
      <svg class="nesting-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Piano di lavoro 90 x 60 cm con ingombro pezzi">
        <rect x="${padL}" y="${padT}" width="${bedPxW}" height="${bedPxH}" fill="#f8fafc" stroke="#475569" stroke-width="1.5"/>
        ${gridHtml}
        ${piecesHtml}
        ${bboxHtml}
        <text x="${padL + bedPxW}" y="${H - 4}" text-anchor="end" font-size="9.5" font-weight="600" fill="#64748b">Foglio di lavoro 90 × 60 cm (scala cm)</text>
      </svg>
    `;
  }

  function computeJob() {
    const isCustomMaterial = state.materialSource === 'custom';
    const mat = isCustomMaterial ? null : getSelectedMaterial();
    const qty = Math.max(1, Math.round(num($('job-qty').value, 1)));

    let sheetBuyPrice = 0;
    let markupPct = 0;
    let sheetW = 90;
    let sheetH = 60;
    let materialLabel = '';
    let materialCategory = '';
    let materialColor = '';

    if (isCustomMaterial) {
      materialLabel = ($('calc-cmat-name')?.value || '').trim() || 'Materiale occasionale';
      sheetW = Math.max(1, num($('calc-cmat-w')?.value, 90));
      sheetH = Math.max(1, num($('calc-cmat-h')?.value, 60));
      sheetBuyPrice = Math.max(0, num($('calc-cmat-buy')?.value, 0));
      markupPct = Math.max(0, num($('calc-cmat-markup')?.value, 0));
      materialCategory = 'Occasionale';
    } else {
      sheetBuyPrice = mat ? Math.max(0, num(mat.buyPrice, 0)) : 0;
      markupPct = mat ? Math.max(0, num(mat.markupPct, 0)) : 0;
      sheetW = mat ? Math.max(0.1, num(mat.width, 90)) : 90;
      sheetH = mat ? Math.max(0.1, num(mat.height, 60)) : 60;
      materialLabel = materialDisplayName(mat);
      materialCategory = mat ? mat.category : '';
      materialColor = mat ? (mat.color || '') : '';
    }

    const sheetAreaCm2 = sheetW * sheetH;
    const pieceW = Math.max(0, num($('calc-piece-w').value, 0));
    const pieceH = Math.max(0, num($('calc-piece-h').value, 0));
    const wastePct = Math.max(0, num($('calc-waste-pct').value, 0));
    const totalAreaCm2 = pieceW * pieceH * qty * (1 + wastePct / 100);
    const sheetsEquivalent = sheetAreaCm2 > 0 ? totalAreaCm2 / sheetAreaCm2 : 0;
    const matBuyTotal = round2(sheetsEquivalent * sheetBuyPrice);
    const matSellTotal = round2(matBuyTotal * (1 + markupPct / 100));

    // Componenti Extra (PVC A4/A3/Custom, Magneti a pezzo, Forfait)
    const extraComponentsEval = state.extraComponents.map((ec) => evaluateExtraComponent(ec, qty, pieceW, pieceH));
    const extrasBuyTotal = round2(extraComponentsEval.reduce((s, e) => s + e.buyTotal, 0));
    const extrasSellTotal = round2(extraComponentsEval.reduce((s, e) => s + e.sellTotal, 0));

    const cutEnabled = $('op-cut-enabled').checked;
    const cutMinInput = Math.max(0, num($('cut-min').value, 0));
    const cutSecInput = Math.max(0, Math.min(59, num($('cut-sec').value, 0)));
    const cutRate = Math.max(0, num($('cut-rate').value, 0));
    const cutMinutesBase = cutMinInput + cutSecInput / 60;
    const totalCutMinutes = cutEnabled
      ? (state.timeScope === 'per-piece' ? cutMinutesBase * qty : cutMinutesBase)
      : 0;
    const cutTotalCost = round2(totalCutMinutes * cutRate);

    const engraveEnabled = $('op-engrave-enabled').checked;
    const engraveMinInput = Math.max(0, num($('engrave-min').value, 0));
    const engraveSecInput = Math.max(0, Math.min(59, num($('engrave-sec').value, 0)));
    const engraveRate = Math.max(0, num($('engrave-rate').value, 0));
    const engraveMinutesBase = engraveMinInput + engraveSecInput / 60;
    const totalEngraveMinutes = engraveEnabled
      ? (state.timeScope === 'per-piece' ? engraveMinutesBase * qty : engraveMinutesBase)
      : 0;
    const engraveTotalCost = round2(totalEngraveMinutes * engraveRate);

    const totalLaserMinutes = totalCutMinutes + totalEngraveMinutes;
    const machineRawCost = round2((totalLaserMinutes / 60) * getMachineCostPerHour());

    const setupCost = round2(Math.max(0, num($('setup-cost').value, 0)));

    // Pianificazione Fasi di Lavoro & Montaggio
    const workPhasesEval = evaluateWorkPhases(qty);
    const totalAssemblyMinutes = workPhasesEval.reduce((s, p) => s + p.totalMinutes, 0);
    const assemblyLaborCost = round2(workPhasesEval.reduce((s, p) => s + p.cost, 0));
    const assemblyExtraCost = 0;
    const assemblyTotalCost = assemblyLaborCost;
    const assemblyEnabled = workPhasesEval.length > 0;
    const assemblyNotes = workPhasesEval.map((p) => p.name).filter(Boolean).join(' · ');

    const subtotal = round2(matSellTotal + extrasSellTotal + cutTotalCost + engraveTotalCost + setupCost + assemblyTotalCost);
    const discountPct = Math.max(0, Math.min(100, num($('calc-discount').value, 0)));
    const discountValue = round2(subtotal * (discountPct / 100));
    const netTotal = round2(subtotal - discountValue);

    const vatEnabled = $('calc-vat-enabled').checked;
    const vatRate = Math.max(0, num($('calc-vat-rate').value, 22));
    const vatValue = vatEnabled ? round2(netTotal * (vatRate / 100)) : 0;
    const calculatedTotal = round2(netTotal + vatValue);

    const customInputEl = $('calc-custom-final-total');
    const rawCustomStr = customInputEl ? String(customInputEl.value || '').trim().replace(',', '.') : '';
    const parsedCustom = rawCustomStr !== '' ? Number(rawCustomStr) : NaN;
    const hasCustomFinalTotal = rawCustomStr !== '' && Number.isFinite(parsedCustom) && parsedCustom >= 0;
    const customFinalTotal = hasCustomFinalTotal ? round2(parsedCustom) : null;

    const grandTotal = hasCustomFinalTotal ? customFinalTotal : calculatedTotal;
    const unitPrice = grandTotal / qty;
    const effectiveNetTotal = hasCustomFinalTotal
      ? (vatEnabled && vatRate > 0 ? round2(grandTotal / (1 + vatRate / 100)) : grandTotal)
      : netTotal;

    const rawDirectCost = round2(matBuyTotal + extrasBuyTotal + machineRawCost);
    const grossProfit = round2(effectiveNetTotal - rawDirectCost);
    const marginPct = effectiveNetTotal > 0 ? (grossProfit / effectiveNetTotal) * 100 : 0;

    const clientId = $('job-client-select').value || '';
    const clientObj = getClientById(clientId);
    const clientName = $('job-client').value.trim() || (clientObj ? clientObj.name : '');

    // Preserva stato consegna/pagamento e storico acconti se si sta modificando una commessa esistente
    const existingEditing = state.editingJobId ? state.history.find((j) => j.id === state.editingJobId) : null;
    const delivered = existingEditing ? Boolean(existingEditing.delivered) : false;
    const payments = existingEditing && Array.isArray(existingEditing.payments) ? existingEditing.payments : [];
    const paidAmount = existingEditing ? getJobPaidAmount({ ...existingEditing, payments, grandTotal }) : 0;
    const balanceDue = round2(Math.max(0, grandTotal - paidAmount));
    const paid = existingEditing ? (balanceDue <= 0.009 && (existingEditing.paid || paidAmount > 0)) : false;

    return {
      jobName: $('job-name').value.trim() || 'Lavorazione Laser CO2',
      clientId,
      client: clientName,
      date: $('job-date').value || todayISO(),
      qty,
      delivered,
      paid,
      paidAmount: round2(paidAmount),
      balanceDue,
      payments,
      isCustomMaterial,
      materialId: isCustomMaterial ? null : (mat ? mat.id : null),
      materialLabel,
      materialCategory,
      materialColor,
      deductWholeSheet: isCustomMaterial ? false : Boolean($('calc-deduct-whole-sheet') && $('calc-deduct-whole-sheet').checked),
      sheetW,
      sheetH,
      sheetBuyPrice,
      markupPct,
      materialMode: 'area',
      pieceW,
      pieceH,
      wastePct,
      totalAreaCm2,
      sheetsEquivalent: round3(sheetsEquivalent),
      matBuyTotal,
      matSellTotal,
      extraComponents: extraComponentsEval,
      extrasBuyTotal,
      extrasSellTotal,
      timeScope: state.timeScope,
      cutEnabled,
      cutMinInput,
      cutSecInput,
      cutRate,
      cutNotes: $('cut-notes').value.trim(),
      totalCutMinutes,
      cutTotalCost,
      engraveEnabled,
      engraveMinInput,
      engraveSecInput,
      engraveRate,
      engraveNotes: $('engrave-notes').value.trim(),
      totalEngraveMinutes,
      engraveTotalCost,
      totalLaserMinutes,
      machineRawCost,
      setupCost,
      workPhases: workPhasesEval,
      assemblyEnabled,
      assemblyMinInput: totalAssemblyMinutes,
      assemblyRateHour: state.settings.defaultAssemblyRate || 25,
      assemblyExtraCost,
      assemblyScope: 'total',
      assemblyNotes,
      totalAssemblyMinutes,
      assemblyLaborCost,
      assemblyTotalCost,
      subtotal,
      discountPct,
      discountValue,
      netTotal,
      effectiveNetTotal,
      vatEnabled,
      vatRate,
      vatValue,
      calculatedTotal,
      customFinalTotal,
      hasCustomFinalTotal,
      grandTotal,
      unitPrice,
      rawDirectCost,
      grossProfit,
      marginPct,
      notes: $('calc-notes').value.trim()
    };
  }

  function recalculate() {
    toggleOperationStates();
    const c = computeJob();
    state.lastCalculation = c;

    // Aggiorna in-place i badge/totali di Componenti Extra e Fasi di Lavoro senza perdere il focus degli input
    updateExtraComponentsLiveValues(c.extraComponents);
    if ($('extra-buy-subtotal')) $('extra-buy-subtotal').textContent = formatEuro(c.extrasBuyTotal);
    if ($('extra-sell-subtotal')) $('extra-sell-subtotal').textContent = formatEuro(c.extrasSellTotal);

    updateWorkPhasesLiveValues(c.workPhases);
    if ($('phases-time-subtotal')) $('phases-time-subtotal').textContent = formatMinutes(c.totalAssemblyMinutes);
    if ($('phases-cost-subtotal')) $('phases-cost-subtotal').textContent = formatEuro(c.assemblyTotalCost);

    const mat = c.isCustomMaterial ? null : getSelectedMaterial();
    const sheetM2 = (c.sheetW * c.sheetH) / 10000;

    // Aggiorna visualizzatore ingombro 90x60 cm ad ogni modifica
    renderNesting90x60(c, mat);

    if (!c.isCustomMaterial) {
      const wholeCount = Math.max(1, Math.ceil(Math.max(0.001, c.sheetsEquivalent)));
      const wholeHint = $('calc-whole-sheet-hint');
      if (wholeHint) {
        wholeHint.textContent = `(${wholeCount} fogli${wholeCount === 1 ? 'o intero' : ' interi'})`;
      }

      const sheetsToDeduct = c.deductWholeSheet ? wholeCount : c.sheetsEquivalent;
      const stockBar = $('calc-stock-status');
      const curStock = mat ? round3(num(mat.stockSheets, 0)) : 0;
      const remaining = round3(curStock - sheetsToDeduct);

      $('calc-mat-stock-val').textContent = `${formatSheetsCount(curStock)} fogli (${formatNumber(curStock * sheetM2, 2)} m²)`;
      $('calc-mat-stock-after').innerHTML = remaining < 0
        ? `Attenzione: mancano <strong>${formatNumber(Math.abs(remaining), 2)} fogli</strong>`
        : `Dopo scarico${c.deductWholeSheet ? ' (intero)' : ''}: <strong>${formatSheetsCount(remaining)} fogli</strong>`;
      stockBar.classList.remove('stock-warn', 'stock-danger');
      if (remaining < 0) stockBar.classList.add('stock-danger');
      else if (mat && remaining <= num(mat.minStock, 0)) stockBar.classList.add('stock-warn');
    }

    $('cut-cost-preview').textContent = formatEuro(c.cutTotalCost);
    $('engrave-cost-preview').textContent = formatEuro(c.engraveTotalCost);
    $('total-laser-time').textContent = formatMinutes(c.totalLaserMinutes);
    $('machine-overhead-preview').textContent = formatEuro(c.machineRawCost);

    $('sum-job-title').textContent = c.jobName;
    $('sum-material-pill').textContent = `${c.materialLabel}${c.client ? ' · ' + c.client : ''}`;
    $('sum-qty-pill').textContent = `${c.qty} pz`;

    if ($('sum-prod-source')) {
      $('sum-prod-source').textContent = c.isCustomMaterial ? 'Occasionale (fuori magazzino)' : 'Magazzino';
    }
    if ($('sum-prod-format')) {
      $('sum-prod-format').textContent = `${formatNumber(c.sheetW, 0)} × ${formatNumber(c.sheetH, 0)} cm (${formatNumber(sheetM2, 2)} m²)`;
    }
    if ($('sum-prod-buy')) {
      $('sum-prod-buy').textContent = `${formatEuro(c.sheetBuyPrice)} / foglio`;
    }
    if ($('sum-prod-markup')) {
      $('sum-prod-markup').textContent = `+${formatNumber(c.markupPct, 0)}%`;
    }
    if ($('sum-prod-usage')) {
      $('sum-prod-usage').textContent = `${formatNumber(c.sheetsEquivalent, 2)} lastre (${formatNumber(c.totalAreaCm2, 0)} cm²)`;
    }

    $('sum-mat-detail').textContent = `(Acq. ${formatEuro(c.matBuyTotal)} + ${c.markupPct}%)`;
    $('sum-mat-price').textContent = formatEuro(c.matSellTotal);

    const hasExtras = c.extraComponents.length > 0;
    if ($('sum-row-extras')) {
      $('sum-row-extras').classList.toggle('hidden', !hasExtras);
      $('sum-extras-detail').textContent = `(Acq. ${formatEuro(c.extrasBuyTotal)} · ${c.extraComponents.length} ${c.extraComponents.length === 1 ? 'voce' : 'voci'})`;
      $('sum-extras-price').textContent = formatEuro(c.extrasSellTotal);
    }
    const miniExtras = $('sum-extras-mini-list');
    if (miniExtras) {
      miniExtras.classList.toggle('hidden', !hasExtras);
      miniExtras.innerHTML = hasExtras ? c.extraComponents.map((ec) => `
        <div class="sum-mini-item">
          <span>• ${escapeHtml(ec.name)} <small>(${escapeHtml(ec.badge)} · Acq. ${formatEuro(ec.buyTotal)} +${ec.markupPct}%)</small></span>
          <strong>${formatEuro(ec.sellTotal)}</strong>
        </div>
      `).join('') : '';
    }

    $('sum-cut-time').textContent = c.cutEnabled ? formatMinutes(c.totalCutMinutes) : 'disattivo';
    $('sum-cut-price').textContent = formatEuro(c.cutTotalCost);

    $('sum-engrave-time').textContent = c.engraveEnabled ? formatMinutes(c.totalEngraveMinutes) : 'disattivo';
    $('sum-engrave-price').textContent = formatEuro(c.engraveTotalCost);

    $('sum-row-setup').classList.toggle('hidden', c.setupCost <= 0);
    $('sum-setup-price').textContent = formatEuro(c.setupCost);

    $('sum-row-assembly').classList.toggle('hidden', c.workPhases.length === 0);
    $('sum-assembly-time').textContent = c.workPhases.length > 0
      ? `(${c.workPhases.length} ${c.workPhases.length === 1 ? 'fase' : 'fasi'} · ${formatMinutes(c.totalAssemblyMinutes)})`
      : '';
    $('sum-assembly-price').textContent = formatEuro(c.assemblyTotalCost);

    $('sum-subtotal').textContent = formatEuro(c.subtotal);

    $('sum-row-discount').classList.toggle('hidden', c.discountPct <= 0);
    $('sum-discount-label').textContent = `Sconto (${c.discountPct}%)`;
    $('sum-discount-val').textContent = `- ${formatEuro(c.discountValue)}`;

    $('sum-row-vat').classList.toggle('hidden', !c.vatEnabled);
    $('sum-vat-label').textContent = `IVA (${c.vatRate}%)`;
    $('sum-vat-val').textContent = formatEuro(c.vatValue);

    $('sum-raw-cost').textContent = formatEuro(c.rawDirectCost);
    if ($('sum-raw-detail')) {
      const parts = [`Supporto ${formatEuro(c.matBuyTotal)}`];
      if (c.extrasBuyTotal > 0) parts.push(`Extra ${formatEuro(c.extrasBuyTotal)}`);
      parts.push(`Macchina ${formatEuro(c.machineRawCost)}`);
      $('sum-raw-detail').textContent = parts.join(' · ');
    }
    if ($('sum-calc-total')) {
      $('sum-calc-total').textContent = formatEuro(c.calculatedTotal);
    }

    const customInput = $('calc-custom-final-total');
    if (customInput) {
      customInput.placeholder = `Calcolato: ${formatEuro(c.calculatedTotal)}`;
    }
    if ($('btn-reset-custom-total')) {
      $('btn-reset-custom-total').classList.toggle('hidden', !c.hasCustomFinalTotal);
    }
    if ($('sum-price-mode-badge')) {
      $('sum-price-mode-badge').classList.toggle('hidden', !c.hasCustomFinalTotal);
    }
    if ($('sum-unit-qty')) {
      $('sum-unit-qty').textContent = c.qty;
    }

    $('sum-grand-total').textContent = formatEuro(c.grandTotal);
    $('sum-unit-price').textContent = `${formatEuro(c.unitPrice)} / pz`;

    const denom = c.subtotal > 0 ? c.subtotal : 1;
    const pMat = ((c.matSellTotal + c.extrasSellTotal) / denom) * 100;
    const pCut = (c.cutTotalCost / denom) * 100;
    const pEng = (c.engraveTotalCost / denom) * 100;
    const pAss = ((c.assemblyTotalCost + c.setupCost) / denom) * 100;

    $('bar-mat').style.width = `${pMat}%`;
    $('bar-cut').style.width = `${pCut}%`;
    $('bar-engrave').style.width = `${pEng}%`;
    $('bar-assembly').style.width = `${pAss}%`;

    $('pct-mat').textContent = `${Math.round(pMat)}%`;
    $('pct-cut').textContent = `${Math.round(pCut)}%`;
    $('pct-engrave').textContent = `${Math.round(pEng)}%`;
    $('pct-assembly').textContent = `${Math.round(pAss)}%`;

    $('sum-profit').textContent = `${formatEuro(c.grossProfit)} (${formatNumber(c.marginPct, 0)}%)`;
    $('sum-profit').classList.toggle('text-danger', c.grossProfit < 0);
  }

  function resetCalculator(silent = false) {
    state.editingJobId = null;
    updateEditingBannerUI();

    $('job-name').value = '';
    $('job-client-select').value = '';
    $('job-client').value = '';
    $('job-qty').value = 1;
    $('job-date').value = todayISO();
    if ($('calc-deduct-whole-sheet')) $('calc-deduct-whole-sheet').checked = false;
    if ($('calc-cmat-name')) $('calc-cmat-name').value = '';
    if ($('calc-cmat-w')) $('calc-cmat-w').value = 90;
    if ($('calc-cmat-h')) $('calc-cmat-h').value = 60;
    if ($('calc-cmat-buy')) $('calc-cmat-buy').value = 10;
    if ($('calc-cmat-markup')) $('calc-cmat-markup').value = 60;

    $('calc-piece-w').value = 20;
    $('calc-piece-h').value = 15;
    $('calc-waste-pct').value = 15;
    $('op-cut-enabled').checked = true;
    $('cut-min').value = 4;
    $('cut-sec').value = 30;
    $('cut-notes').value = '';
    $('op-engrave-enabled').checked = true;
    $('engrave-min').value = 8;
    $('engrave-sec').value = 0;
    $('engrave-notes').value = '';
    $('setup-cost').value = 0;
    $('calc-discount').value = 0;
    $('calc-vat-enabled').checked = false;
    $('calc-vat-rate').value = state.settings.defaultVatRate;
    $('calc-notes').value = '';
    if ($('calc-custom-final-total')) $('calc-custom-final-total').value = '';

    state.extraComponents = [];
    state.workPhases = [];
    renderExtraComponents();
    renderWorkPhases();
    setTimeScope('per-piece');
    setMaterialSource('stock');
    applySelectedMaterialDefaults();
    if (!silent) showToast('Calcolatore pronto per un nuovo calcolo');
  }

  function saveCurrentJob({ targetStage = null, forceNew = false } = {}) {
    const c = state.lastCalculation || computeJob();

    // Update existing job if editing
    if (state.editingJobId && !forceNew) {
      const idx = state.history.findIndex((j) => j.id === state.editingJobId);
      if (idx >= 0) {
        const prev = state.history[idx];
        const nextStage = targetStage || prev.stage || 'preventivo';
        const updated = {
          ...prev,
          ...c,
          id: prev.id,
          stage: nextStage,
          quoteCode: prev.quoteCode || nextDocCode('PREV'),
          orderCode: nextStage === 'commessa' ? (prev.orderCode || nextDocCode('COM')) : prev.orderCode,
          updatedAt: new Date().toISOString()
        };

        let stockNote = '';
        if (nextStage === 'commessa') {
          const res = deductStockForOrder(updated);
          if (res.deducted > 0) {
            stockNote = ` · Scaricate ${formatNumber(res.deducted, 2)} lastre`;
            if (res.lowWarning) stockNote += ' (SCORTA BASSA!)';
          }
        }

        state.history[idx] = updated;
        saveHistory();
        updateEditingBannerUI();
        recalculate();
        showToast(`${nextStage === 'commessa' ? 'Commessa' : 'Preventivo'} aggiornato: ${updated.jobName}${stockNote}`);
        return updated;
      }
    }

    // Create new record
    const stage = targetStage || 'preventivo';
    const record = {
      id: `job-${Date.now()}`,
      stage,
      quoteCode: nextDocCode('PREV'),
      orderCode: stage === 'commessa' ? nextDocCode('COM') : null,
      savedAt: new Date().toISOString(),
      convertedToOrderAt: stage === 'commessa' ? new Date().toISOString() : null,
      linkedContractId: null,
      stockDeducted: false,
      stockDeductedSheets: 0,
      ...c
    };

    let stockNote = '';
    if (stage === 'commessa') {
      const res = deductStockForOrder(record);
      if (res.deducted > 0) {
        stockNote = ` · Scaricate ${formatNumber(res.deducted, 2)} lastre dal magazzino`;
        if (res.lowWarning) stockNote += ' (SCORTA BASSA!)';
      }
    }

    state.history.unshift(record);
    state.editingJobId = record.id;
    saveHistory();
    updateEditingBannerUI();
    recalculate();
    showToast(`${stage === 'commessa' ? `Commessa ${record.orderCode} creata` : `Preventivo ${record.quoteCode} salvato`}${stockNote}`);
    return record;
  }

  function promoteQuoteToOrder(jobId) {
    const job = state.history.find((j) => j.id === jobId);
    if (!job) return;
    if (job.stage === 'commessa') return;

    job.stage = 'commessa';
    job.orderCode = job.orderCode || nextDocCode('COM');
    job.convertedToOrderAt = new Date().toISOString();

    const res = deductStockForOrder(job);
    saveHistory();
    renderQuotes();
    renderOrders();

    let msg = `Passato in Commessa ${job.orderCode}!`;
    if (res.wholeLabel) {
      msg += ` Scaricato: ${res.wholeLabel} di ${res.materialName}.`;
    } else if (res.deducted > 0) {
      msg += ` Scaricati ${formatSheetsCount(res.deducted)} fogli di ${res.materialName}.`;
    }
    if (res.lowWarning) msg += ` Attenzione: rimanenza ${formatSheetsCount(res.remaining)} fogli (sotto scorta).`;
    showToast(msg);
  }

  function loadJobIntoCalculator(job) {
    state.editingJobId = job.id;
    updateEditingBannerUI();

    if (job.isCustomMaterial) {
      state.materialSource = 'custom';
      if ($('calc-cmat-name')) $('calc-cmat-name').value = job.materialLabel || '';
      if ($('calc-cmat-w')) $('calc-cmat-w').value = job.sheetW ?? 90;
      if ($('calc-cmat-h')) $('calc-cmat-h').value = job.sheetH ?? 60;
      if ($('calc-cmat-buy')) $('calc-cmat-buy').value = job.sheetBuyPrice ?? 0;
      if ($('calc-cmat-markup')) $('calc-cmat-markup').value = job.markupPct ?? 60;
    } else {
      state.materialSource = 'stock';
      if (job.materialId && state.materials.some((m) => m.id === job.materialId)) {
        $('calc-material-select').value = job.materialId;
      }
    }
    if ($('calc-deduct-whole-sheet')) $('calc-deduct-whole-sheet').checked = Boolean(job.deductWholeSheet);
    $('job-name').value = job.jobName || '';
    $('job-client-select').value = job.clientId && state.clients.some((c) => c.id === job.clientId) ? job.clientId : '';
    $('job-client').value = job.client || '';
    $('job-qty').value = job.qty || 1;
    $('job-date').value = job.date || todayISO();

    $('calc-piece-w').value = job.pieceW ?? 20;
    $('calc-piece-h').value = job.pieceH ?? 15;
    $('calc-waste-pct').value = job.wastePct ?? 15;

    $('op-cut-enabled').checked = Boolean(job.cutEnabled);
    $('cut-min').value = job.cutMinInput ?? 0;
    $('cut-sec').value = job.cutSecInput ?? 0;
    $('cut-rate').value = job.cutRate ?? state.settings.defaultCutRate;
    $('cut-notes').value = job.cutNotes || '';

    $('op-engrave-enabled').checked = Boolean(job.engraveEnabled);
    $('engrave-min').value = job.engraveMinInput ?? 0;
    $('engrave-sec').value = job.engraveSecInput ?? 0;
    $('engrave-rate').value = job.engraveRate ?? state.settings.defaultEngraveRate;
    $('engrave-notes').value = job.engraveNotes || '';

    $('setup-cost').value = job.setupCost ?? 0;

    // Ripristina Componenti Extra (con retrocompatibilità per vecchi assemblyExtraCost)
    if (Array.isArray(job.extraComponents)) {
      state.extraComponents = job.extraComponents.map((ec, i) => ({
        ...JSON.parse(JSON.stringify(ec)),
        id: ec.id || `ec-${Date.now()}-${i}`
      }));
    } else if (num(job.assemblyExtraCost) > 0) {
      state.extraComponents = [{
        id: `ec-legacy-${Date.now()}`,
        type: 'fixed',
        name: 'Accessori / Extra',
        fixedQty: 1,
        unitBuyPrice: round2(num(job.assemblyExtraCost)),
        markupPct: 0
      }];
    } else {
      state.extraComponents = [];
    }

    // Ripristina Fasi di Lavoro (con retrocompatibilità per vecchio blocco Montaggio)
    if (Array.isArray(job.workPhases)) {
      state.workPhases = job.workPhases.map((wp, i) => ({
        ...JSON.parse(JSON.stringify(wp)),
        id: wp.id || `wp-${Date.now()}-${i}`
      }));
    } else if (job.assemblyEnabled && num(job.totalAssemblyMinutes) > 0) {
      state.workPhases = [{
        id: `wp-legacy-${Date.now()}`,
        name: job.assemblyNotes || 'Montaggio e finitura',
        minutes: job.assemblyMinInput ?? job.totalAssemblyMinutes ?? 0,
        scope: job.assemblyScope || 'total',
        rateHour: job.assemblyRateHour ?? state.settings.defaultAssemblyRate ?? 25
      }];
    } else {
      state.workPhases = [];
    }

    $('calc-discount').value = job.discountPct ?? 0;
    $('calc-vat-enabled').checked = Boolean(job.vatEnabled);
    $('calc-vat-rate').value = job.vatRate ?? state.settings.defaultVatRate;
    $('calc-notes').value = job.notes || '';
    if ($('calc-custom-final-total')) {
      $('calc-custom-final-total').value = job.hasCustomFinalTotal && job.customFinalTotal != null
        ? job.customFinalTotal
        : '';
    }

    setTimeScope(job.timeScope || 'per-piece');
    setMaterialSource(state.materialSource);
    renderExtraComponents();
    renderWorkPhases();
    recalculate();
    switchTab('calculator');
    showToast(`In modifica: ${job.jobName}`);
  }

  // ================= TAB 2: PREVENTIVI =================

  function populateStageMaterialFilter(selectId, list) {
    const sel = $(selectId);
    if (!sel) return;
    const prev = sel.value;
    const labels = [...new Set(list.map((j) => j.materialLabel).filter(Boolean))];
    sel.innerHTML = '<option value="all">Tutti i materiali</option>';
    labels.forEach((lbl) => {
      const opt = document.createElement('option');
      opt.value = lbl;
      opt.textContent = lbl;
      sel.appendChild(opt);
    });
    if (labels.includes(prev)) sel.value = prev;
  }

  function renderQuotes() {
    const allQuotes = state.history.filter((j) => j.stage === 'preventivo');
    populateStageMaterialFilter('quotes-filter-material', allQuotes);

    const matFilter = $('quotes-filter-material').value;
    const query = ($('quotes-search').value || '').trim().toLowerCase();

    const filtered = allQuotes.filter((j) => {
      if (matFilter !== 'all' && j.materialLabel !== matFilter) return false;
      if (query) {
        const hay = `${j.quoteCode} ${j.jobName} ${j.client || ''} ${j.materialLabel || ''} ${j.notes || ''}`.toLowerCase();
        return hay.includes(query);
      }
      return true;
    });

    $('stat-quotes-count').textContent = filtered.length;
    $('stat-quotes-total').textContent = formatEuro(filtered.reduce((s, j) => s + num(j.grandTotal), 0));
    $('stat-quotes-laser').textContent = formatMinutes(filtered.reduce((s, j) => s + num(j.totalLaserMinutes), 0));

    const tbody = $('quotes-tbody');
    tbody.innerHTML = '';
    $('quotes-empty').classList.toggle('hidden', filtered.length > 0);

    filtered.forEach((job) => {
      const extrasList = Array.isArray(job.extraComponents) ? job.extraComponents : [];
      const phasesList = Array.isArray(job.workPhases) ? job.workPhases : [];
      const opsHtml = [
        job.isCustomMaterial ? `<span class="op-pill" style="background:#fef3c7;color:#92400e">Mat. occasionale</span>` : '',
        extrasList.length > 0 ? `<span class="op-pill pill-extra">+${extrasList.length} comp. extra</span>` : '',
        job.cutEnabled ? `<span class="op-pill pill-cut">T ${formatMinutes(job.totalCutMinutes)}</span>` : '',
        job.engraveEnabled ? `<span class="op-pill pill-engrave">I ${formatMinutes(job.totalEngraveMinutes)}</span>` : '',
        (phasesList.length > 0 || job.assemblyEnabled) ? `<span class="op-pill pill-assembly">${phasesList.length > 0 ? phasesList.length + ' fasi · ' : 'M '}${formatMinutes(job.totalAssemblyMinutes)}</span>` : ''
      ].filter(Boolean).join('');

      const calcTotal = job.calculatedTotal != null ? job.calculatedTotal : job.grandTotal;
      const isCustom = Boolean(job.hasCustomFinalTotal && job.customFinalTotal != null);
      const buySheetInfo = job.sheetBuyPrice != null
        ? `Acq. foglio ${formatEuro(job.sheetBuyPrice)} · Rincaro +${formatNumber(job.markupPct || 0, 0)}%`
        : '';
      const extrasNames = extrasList.length > 0
        ? `<br><span class="row-sub">Extra: ${escapeHtml(extrasList.map((e) => e.name).join(' · '))}</span>`
        : '';

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td class="nowrap">
          <span class="code-badge code-prev">${escapeHtml(job.quoteCode || 'PREV')}</span><br>
          <span class="row-sub">${formatDateIT(job.date)}</span>
        </td>
        <td>
          <span class="row-title">${escapeHtml(job.jobName)} <small class="muted">(${job.qty} pz)</small></span>
          <span class="row-sub">${escapeHtml(job.client || 'Cliente occasionale')}</span>
        </td>
        <td>
          <strong>${escapeHtml(job.materialLabel)}</strong><br>
          <span class="row-sub">${formatNumber(job.sheetsEquivalent, 2)} lastre (${formatNumber(job.totalAreaCm2, 0)} cm²)${buySheetInfo ? ' · ' + buySheetInfo : ''}</span>
          ${extrasNames}
          ${opsHtml ? `<div class="ops-inline">${opsHtml}</div>` : ''}
        </td>
        <td class="text-right nowrap">
          <strong>${formatEuro(job.grandTotal)}</strong>${isCustom ? ' <span class="custom-tag">Mod.</span>' : ''}<br>
          <span class="row-sub">${formatEuro(job.unitPrice)}/pz</span><br>
          <span class="row-sub">Spese ${formatEuro(job.rawDirectCost)} · Rinc. ${formatEuro(calcTotal)}</span>
        </td>
        <td class="text-right">
          <div class="table-actions">
            <button type="button" class="btn btn-success btn-sm" data-q-action="promote" data-id="${escapeHtml(job.id)}" title="Conferma in Commessa e scarica il materiale">Passa a Commessa →</button>
            <button type="button" class="btn btn-secondary btn-sm" data-q-action="edit" data-id="${escapeHtml(job.id)}" title="Riapri e modifica nel Calcolatore">Modifica</button>
            <button type="button" class="btn btn-secondary btn-sm" data-q-action="print" data-id="${escapeHtml(job.id)}" title="Stampa preventivo con dati prodotto, spese e rincaro">Stampa</button>
            <button type="button" class="btn btn-danger-ghost btn-sm" data-q-action="delete" data-id="${escapeHtml(job.id)}" title="Elimina preventivo">×</button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  function handleQuotesAction(e) {
    const btn = e.target.closest('button[data-q-action]');
    if (!btn) return;
    const action = btn.dataset.qAction;
    const id = btn.dataset.id;
    const job = state.history.find((j) => j.id === id);
    if (!job) return;

    if (action === 'promote') {
      promoteQuoteToOrder(id);
    } else if (action === 'edit') {
      loadJobIntoCalculator(job);
    } else if (action === 'print') {
      printQuote(job, 'internal');
    } else if (action === 'delete') {
      if (confirm(`Eliminare il preventivo "${job.jobName}"?`)) {
        state.history = state.history.filter((j) => j.id !== id);
        if (state.editingJobId === id) {
          state.editingJobId = null;
          updateEditingBannerUI();
        }
        saveHistory();
        renderQuotes();
        showToast('Preventivo eliminato');
      }
    }
  }

  // ================= TAB 3: COMMESSE =================

  function renderOrders() {
    const allOrders = state.history.filter((j) => j.stage === 'commessa');
    populateStageMaterialFilter('orders-filter-material', allOrders);

    const statusFilter = $('orders-filter-status').value;
    const matFilter = $('orders-filter-material').value;
    const query = ($('orders-search').value || '').trim().toLowerCase();

    const filtered = allOrders.filter((j) => {
      if (matFilter !== 'all' && j.materialLabel !== matFilter) return false;
      const bal = getJobBalance(j);
      if (statusFilter === 'undelivered' && j.delivered) return false;
      if (statusFilter === 'delivered' && !j.delivered) return false;
      if (statusFilter === 'unpaid' && bal <= 0.009) return false;
      if (statusFilter === 'paid' && bal > 0.009) return false;
      if (query) {
        const hay = `${j.orderCode} ${j.quoteCode} ${j.jobName} ${j.client || ''} ${j.materialLabel || ''} ${j.notes || ''}`.toLowerCase();
        return hay.includes(query);
      }
      return true;
    });

    const deliveredCount = filtered.filter((j) => j.delivered).length;
    const totalPaid = filtered.reduce((acc, j) => acc + getJobPaidAmount(j), 0);
    const totalDue = filtered.reduce((acc, j) => acc + getJobBalance(j), 0);

    $('stat-orders-count').textContent = filtered.length;
    $('stat-orders-delivered').textContent = `${deliveredCount} / ${filtered.length}`;
    $('stat-orders-paid').textContent = formatEuro(totalPaid);
    $('stat-orders-due').textContent = formatEuro(totalDue);

    const tbody = $('orders-tbody');
    tbody.innerHTML = '';
    $('orders-empty').classList.toggle('hidden', filtered.length > 0);

    filtered.forEach((job) => {
      const paidAmt = getJobPaidAmount(job);
      const bal = getJobBalance(job);
      const isPaid = bal <= 0.009;
      const linkedCtr = job.linkedContractId
        ? state.contracts.find((c) => c.id === job.linkedContractId)
        : null;

      const extrasList = Array.isArray(job.extraComponents) ? job.extraComponents : [];
      const phasesList = Array.isArray(job.workPhases) ? job.workPhases : [];
      const workTags = [
        ...extrasList.map((e) => `<span class="op-pill pill-extra">${escapeHtml(e.clientLabel || e.name)}</span>`),
        job.cutEnabled ? '<span class="op-pill pill-cut">Taglio Laser</span>' : '',
        job.engraveEnabled ? '<span class="op-pill pill-engrave">Incisione Laser</span>' : '',
        num(job.setupCost) > 0 ? '<span class="op-pill" style="background:#f1f5f9;color:#334155">Preparazione file</span>' : '',
        phasesList.length > 0
          ? phasesList.map((p) => `<span class="op-pill pill-assembly">${escapeHtml(p.name)}</span>`).join('')
          : (job.assemblyEnabled ? '<span class="op-pill pill-assembly">Montaggio / Finitura</span>' : '')
      ].filter(Boolean).join('');
      const unitFinal = job.qty > 0 ? (num(job.grandTotal) / job.qty) : num(job.grandTotal);

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td class="nowrap">
          <span class="code-badge code-com">${escapeHtml(job.orderCode || 'COM')}</span><br>
          <span class="row-sub">${formatDateIT(job.date)}</span>
        </td>
        <td>
          <span class="row-title">${escapeHtml(job.jobName)} <small class="muted">(${job.qty} pz)</small></span>
          <span class="row-sub">${escapeHtml(job.client || 'Cliente occasionale')}</span>
          ${linkedCtr ? `<br><span class="linked-badge">Contratto ${escapeHtml(linkedCtr.contractNumber || 'collegato')}</span>` : ''}
        </td>
        <td>
          <strong>${escapeHtml(job.materialLabel)}</strong>
          ${workTags ? `<div class="ops-inline">${workTags}</div>` : ''}
          <span class="row-sub">${job.stockDeducted
            ? (job.stockDeductedLabel
              ? `Scaricato: ${escapeHtml(job.stockDeductedLabel)}`
              : `Scaricato: ${formatSheetsCount(job.stockDeductedSheets)} fogli`)
            : 'Non scaricato'}</span>
        </td>
        <td class="text-center">
          <div class="order-status-stack">
            <label class="tbl-check ${job.delivered ? 'is-done' : ''}">
              <input type="checkbox" data-o-toggle="delivered" data-id="${escapeHtml(job.id)}" ${job.delivered ? 'checked' : ''}>
              <span>${job.delivered ? 'Consegnato' : 'Da consegnare'}</span>
            </label>
            <label class="tbl-check ${isPaid ? 'is-paid' : 'is-unpaid'}">
              <input type="checkbox" data-o-toggle="paid" data-id="${escapeHtml(job.id)}" ${isPaid ? 'checked' : ''}>
              <span>${isPaid ? 'Pagato' : (paidAmt > 0 ? 'Acconto' : 'Da pagare')}</span>
            </label>
          </div>
        </td>
        <td class="text-right nowrap">
          <strong>${formatEuro(job.grandTotal)}</strong><br>
          <span class="row-sub"><strong>${formatEuro(unitFinal)}/pz</strong> (${job.qty} pz)</span><br>
          ${bal > 0.009
            ? `<span class="row-sub text-danger">Residuo: ${formatEuro(bal)}</span>`
            : `<span class="row-sub text-success">Saldato</span>`}
        </td>
        <td class="text-right">
          <div class="table-actions">
            <button type="button" class="btn btn-outline-accent btn-sm" data-o-action="unload1" data-id="${escapeHtml(job.id)}" title="Scarica 1 foglio intero aggiuntivo dal magazzino">-1 Foglio</button>
            <button type="button" class="btn btn-secondary btn-sm" data-o-action="edit" data-id="${escapeHtml(job.id)}" title="Modifica nel Calcolatore">Modifica</button>
            <button type="button" class="btn btn-secondary btn-sm" data-o-action="print" data-id="${escapeHtml(job.id)}" title="Stampa Commessa senza prezzi singoli (solo voci e totale / pezzi)">Stampa</button>
            <button type="button" class="btn btn-secondary btn-sm" data-o-action="contract" data-id="${escapeHtml(job.id)}">${linkedCtr ? 'Apri Contr.' : 'Contratto'}</button>
            <button type="button" class="btn btn-danger-ghost btn-sm" data-o-action="delete" data-id="${escapeHtml(job.id)}" title="Elimina commessa">×</button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  function handleOrdersChange(e) {
    const chk = e.target.closest('input[data-o-toggle]');
    if (!chk) return;
    const field = chk.dataset.oToggle;
    const id = chk.dataset.id;
    const job = state.history.find((j) => j.id === id);
    if (!job) return;

    if (field === 'delivered') {
      job.delivered = chk.checked;
      job.deliveredAt = chk.checked ? new Date().toISOString() : null;
      showToast(chk.checked ? `Commessa ${job.orderCode} segnata come CONSEGNATA` : `Commessa ${job.orderCode} rimessa da consegnare`);
    } else if (field === 'paid') {
      if (chk.checked) {
        const bal = getJobBalance(job);
        if (bal > 0.009) {
          addPaymentToDoc('commessa', job.id, {
            amount: bal,
            date: todayISO(),
            method: 'Contanti',
            note: 'Saldo rapido da Commesse'
          });
        } else {
          job.paid = true;
          job.paidAt = new Date().toISOString();
          saveHistory();
        }
        showToast(`Commessa ${job.orderCode} segnata come PAGATA`);
      } else {
        const hasPays = Array.isArray(job.payments) && job.payments.length > 0;
        if (hasPays && !confirm(`Azzerare anche gli ${job.payments.length} pagamenti/acconti registrati nello storico per la commessa ${job.orderCode}?`)) {
          chk.checked = true;
          return;
        }
        job.payments = [];
        job.paid = false;
        job.paidAmount = 0;
        job.balanceDue = round2(num(job.grandTotal));
        job.paidAt = null;
        saveHistory();
        showToast(`Commessa ${job.orderCode} segnata da pagare`);
      }
      renderOrders();
      return;
    }
    saveHistory();
    renderOrders();
  }

  function handleOrdersAction(e) {
    const btn = e.target.closest('button[data-o-action]');
    if (!btn) return;
    const action = btn.dataset.oAction;
    const id = btn.dataset.id;
    const job = state.history.find((j) => j.id === id);
    if (!job) return;

    if (action === 'unload1') {
      const mat = getMaterialById(job.materialId);
      if (!mat) {
        showToast('Materiale non trovato in magazzino');
        return;
      }
      if (confirm(`Scaricare 1 foglio intero di "${materialDisplayName(mat)}" (${mat.width}×${mat.height} cm) per la commessa ${job.orderCode}?`)) {
        deductWholeSheetsManual(mat.id, 1, `${job.orderCode} · ${job.jobName}`);
        job.stockDeducted = true;
        job.stockDeductedSheets = round3(num(job.stockDeductedSheets, 0) + 1);
        job.stockDeductedLabel = '';
        saveHistory();
        renderOrders();
      }
    } else if (action === 'edit') {
      loadJobIntoCalculator(job);
    } else if (action === 'print') {
      printQuote(job, 'client');
    } else if (action === 'contract') {
      if (job.linkedContractId && state.contracts.some((c) => c.id === job.linkedContractId)) {
        openContractInEditor(job.linkedContractId);
        switchTab('contracts');
      } else {
        createContractFromJob(job);
      }
    } else if (action === 'delete') {
      if (confirm(`Eliminare la commessa "${job.orderCode} - ${job.jobName}"?`)) {
        if (job.stockDeducted && num(job.stockDeductedSheets) > 0) {
          if (confirm(`Vuoi anche ripristinare in magazzino le ${formatNumber(job.stockDeductedSheets, 2)} lastre scaricate da questa commessa?`)) {
            restoreStockForOrder(job);
          }
        }
        state.history = state.history.filter((j) => j.id !== id);
        if (state.editingJobId === id) {
          state.editingJobId = null;
          updateEditingBannerUI();
        }
        saveHistory();
        renderOrders();
        showToast('Commessa eliminata');
      }
    }
  }

  // ================= TAB 4: ANAGRAFICA CLIENTI =================

  function getClientStats(clientId, clientName) {
    const entries = getActiveRevenueEntries().filter((e) => {
      if (clientId && e.clientKey === clientId) return true;
      return e.clientName.toLowerCase() === (clientName || '').trim().toLowerCase();
    });
    const quotesCount = state.history.filter((j) => {
      if (j.stage !== 'preventivo') return false;
      const cli = normalizeClientKey(j.clientId, j.client);
      return cli.key === clientId || cli.name.toLowerCase() === (clientName || '').trim().toLowerCase();
    }).length;
    return {
      docsCount: entries.length,
      quotesCount,
      total: round2(entries.reduce((s, e) => s + e.total, 0)),
      paid: round2(entries.reduce((s, e) => s + e.paid, 0)),
      debt: round2(entries.reduce((s, e) => s + e.balance, 0))
    };
  }

  function renderClientsCatalog() {
    const query = ($('client-search').value || '').trim().toLowerCase();
    const debtFilter = $('client-filter-debt').value;
    const container = $('clients-list');
    container.innerHTML = '';

    const filtered = state.clients.filter((c) => {
      const st = getClientStats(c.id, c.name);
      if (debtFilter === 'debt' && st.debt <= 0.009) return false;
      if (!query) return true;
      const hay = `${c.name} ${c.city || ''} ${c.phone || ''} ${c.email || ''} ${c.vat || ''} ${c.fiscal || ''}`.toLowerCase();
      return hay.includes(query);
    });

    if (filtered.length === 0) {
      container.innerHTML = `<div class="card" style="grid-column: 1 / -1; text-align:center; padding:32px;">
        <p class="muted">Nessun cliente presente${debtFilter === 'debt' ? ' con debito aperto' : ''}. Clicca <strong>+ Nuovo Cliente</strong> per aggiungerlo in anagrafica.</p>
      </div>`;
      return;
    }

    filtered.forEach((cli) => {
      const st = getClientStats(cli.id, cli.name);
      const hasDebt = st.debt > 0.009;

      const card = document.createElement('article');
      card.className = `client-card ${hasDebt ? 'has-debt' : ''}`;
      card.innerHTML = `
        <div class="client-card-head">
          <div>
            <h3>${escapeHtml(cli.name)}</h3>
            <span class="row-sub">${escapeHtml([cli.address, cli.city].filter(Boolean).join(' · ') || 'Nessun indirizzo')}</span>
          </div>
          <span class="debt-pill ${hasDebt ? 'open' : 'clear'}">
            ${hasDebt ? 'Debito: ' + formatEuro(st.debt) : 'Saldato'}
          </span>
        </div>

        <div class="client-meta">
          <div><span>Tel:</span> <strong>${escapeHtml(cli.phone || '—')}</strong></div>
          <div><span>Email:</span> <strong>${escapeHtml(cli.email || '—')}</strong></div>
          <div><span>P.IVA / CF:</span> <strong>${escapeHtml(cli.vat || cli.fiscal || '—')}</strong></div>
          <div><span>SDI:</span> <strong>${escapeHtml(cli.sdi || '—')}</strong></div>
          <div><span>Commesse / Prev.:</span> <strong>${st.docsCount} / ${st.quotesCount}</strong></div>
          <div><span>Totale lavori:</span> <strong>${formatEuro(st.total)}</strong></div>
        </div>

        ${cli.destination ? `<p class="mat-notes"><strong>Destinazione:</strong> ${escapeHtml(cli.destination)}</p>` : ''}
        ${cli.notes ? `<p class="mat-notes">${escapeHtml(cli.notes)}</p>` : ''}

        <div class="mat-card-actions">
          <button type="button" class="btn btn-primary btn-sm" data-c-action="quote" data-id="${escapeHtml(cli.id)}">Calcola</button>
          <button type="button" class="btn btn-secondary btn-sm" data-c-action="report" data-id="${escapeHtml(cli.id)}">Grafici</button>
          <button type="button" class="btn btn-secondary btn-sm" data-c-action="edit" data-id="${escapeHtml(cli.id)}">Modifica</button>
          <button type="button" class="btn btn-danger-ghost btn-sm" data-c-action="delete" data-id="${escapeHtml(cli.id)}">×</button>
        </div>
      `;
      container.appendChild(card);
    });
  }

  function openClientModal(clientToEdit = null, target = 'catalog') {
    state.clientModalTarget = target;
    $('client-modal-title').textContent = clientToEdit ? 'Modifica Cliente' : 'Nuovo Cliente (Anagrafica)';
    $('cli-id').value = clientToEdit ? (clientToEdit.id || '') : '';
    $('cli-name').value = clientToEdit ? (clientToEdit.name || '') : '';
    $('cli-address').value = clientToEdit ? (clientToEdit.address || '') : '';
    $('cli-city').value = clientToEdit ? (clientToEdit.city || '') : '';
    $('cli-phone').value = clientToEdit ? (clientToEdit.phone || '') : '';
    $('cli-email').value = clientToEdit ? (clientToEdit.email || '') : '';
    $('cli-vat').value = clientToEdit ? (clientToEdit.vat || '') : '';
    $('cli-fiscal').value = clientToEdit ? (clientToEdit.fiscal || '') : '';
    $('cli-sdi').value = clientToEdit ? (clientToEdit.sdi || '') : '';
    $('cli-destination').value = clientToEdit ? (clientToEdit.destination || '') : '';
    $('cli-notes').value = clientToEdit ? (clientToEdit.notes || '') : '';
    $('client-modal').classList.remove('hidden');
    $('cli-name').focus();
  }

  function closeClientModal() {
    $('client-modal').classList.add('hidden');
  }

  function handleClientFormSubmit(e) {
    e.preventDefault();
    const id = $('cli-id').value || `cli-${Date.now()}`;
    const record = {
      id,
      name: $('cli-name').value.trim(),
      address: $('cli-address').value.trim(),
      city: $('cli-city').value.trim(),
      phone: $('cli-phone').value.trim(),
      email: $('cli-email').value.trim(),
      vat: $('cli-vat').value.trim(),
      fiscal: $('cli-fiscal').value.trim(),
      sdi: $('cli-sdi').value.trim(),
      destination: $('cli-destination').value.trim(),
      notes: $('cli-notes').value.trim(),
      updatedAt: new Date().toISOString()
    };
    if (!record.name) return;

    const idx = state.clients.findIndex((c) => c.id === id);
    if (idx >= 0) {
      state.clients[idx] = record;
      showToast(`Cliente "${record.name}" aggiornato`);
    } else {
      state.clients.unshift(record);
      showToast(`Cliente "${record.name}" salvato in anagrafica`);
    }

    saveClients();
    populateClientSelects();
    renderClientsCatalog();

    if (state.clientModalTarget === 'calculator') {
      $('job-client-select').value = record.id;
      $('job-client').value = record.name;
      recalculate();
    } else if (state.clientModalTarget === 'contract') {
      $('ctr-client-select').value = record.id;
      fillContractCustomerFields(record);
      recalcContractUI();
    }
    closeClientModal();
  }

  function handleClientCardAction(e) {
    const btn = e.target.closest('button[data-c-action]');
    if (!btn) return;
    const action = btn.dataset.cAction;
    const id = btn.dataset.id;
    const cli = getClientById(id);
    if (!cli) return;

    if (action === 'quote') {
      resetCalculator(true);
      populateClientSelects();
      $('job-client-select').value = cli.id;
      $('job-client').value = cli.name;
      recalculate();
      switchTab('calculator');
      showToast(`Nuovo calcolo per ${cli.name}`);
    } else if (action === 'report') {
      switchTab('reports');
      $('rep-query').value = '';
      $('rep-doc-type').value = 'all';
      $('rep-debt-filter').value = 'all';
      $('rep-delivery-filter').value = 'all';
      $('rep-month').value = 'all';
      $('rep-client').value = cli.id;
      renderReports();
    } else if (action === 'edit') {
      openClientModal(cli, 'catalog');
    } else if (action === 'delete') {
      if (confirm(`Eliminare "${cli.name}" dall'anagrafica? (Preventivi, commesse e contratti restano salvati)`)) {
        state.clients = state.clients.filter((c) => c.id !== id);
        saveClients();
        populateClientSelects();
        renderClientsCatalog();
        showToast('Cliente eliminato');
      }
    }
  }

  // ================= TAB 5: CONTRATTI =================

  function nextContractNumber() {
    const year = String(new Date().getFullYear());
    const matching = state.contracts
      .map((c) => String(c.contractNumber || ''))
      .filter((n) => n.startsWith(year + '-'))
      .map((n) => parseInt(n.split('-')[1], 10))
      .filter((n) => Number.isFinite(n));
    const maxNum = matching.length > 0 ? Math.max(...matching) : 0;
    return `${year}-${String(maxNum + 1).padStart(3, '0')}`;
  }

  function fillContractCustomerFields(c = {}) {
    $('ctr-cust-name').value = c.name || '';
    $('ctr-cust-address').value = c.address || '';
    $('ctr-cust-city').value = c.city || '';
    $('ctr-cust-phone').value = c.phone || '';
    $('ctr-cust-email').value = c.email || '';
    $('ctr-cust-vat').value = c.vat || '';
    $('ctr-cust-fiscal').value = c.fiscal || '';
    $('ctr-cust-sdi').value = c.sdi || '';
    $('ctr-cust-destination').value = c.destination || '';
  }

  function readContractCustomerFields() {
    return {
      name: $('ctr-cust-name').value.trim(),
      address: $('ctr-cust-address').value.trim(),
      city: $('ctr-cust-city').value.trim(),
      phone: $('ctr-cust-phone').value.trim(),
      email: $('ctr-cust-email').value.trim(),
      vat: $('ctr-cust-vat').value.trim(),
      fiscal: $('ctr-cust-fiscal').value.trim(),
      sdi: $('ctr-cust-sdi').value.trim(),
      destination: $('ctr-cust-destination').value.trim()
    };
  }

  function renderContractItems() {
    const list = $('ctr-items-list');
    list.innerHTML = '';
    state.contractItems.forEach((item, idx) => {
      const rowTotal = Math.max(0, num(item.quantity)) * Math.max(0, num(item.unit_price));
      const row = document.createElement('div');
      row.className = 'dyn-row dyn-row-item';
      row.innerHTML = `
        <input type="text" placeholder="Descrizione lavorazione / materiale..." data-ci-field="description" data-idx="${idx}" value="${escapeHtml(item.description)}">
        <input type="number" min="1" step="1" title="Quantità" data-ci-field="quantity" data-idx="${idx}" value="${item.quantity}">
        <input type="number" min="0" step="0.01" title="Prezzo unitario (€)" data-ci-field="unit_price" data-idx="${idx}" value="${item.unit_price}">
        <div class="dyn-row-total">${formatEuro(rowTotal)}</div>
        <button type="button" class="btn-icon-del" data-ci-del="${idx}" title="Rimuovi riga">&times;</button>
      `;
      list.appendChild(row);
    });
  }

  function renderContractDeposits() {
    const list = $('ctr-deposits-list');
    list.innerHTML = '';
    if (state.contractDeposits.length === 0) {
      list.innerHTML = `<div class="empty-inline">Nessun acconto registrato. Premi <strong>+ Acconto</strong> o <strong>Salda Residuo</strong>.</div>`;
      return;
    }
    state.contractDeposits.forEach((dep, idx) => {
      const row = document.createElement('div');
      row.className = 'dyn-row dyn-row-deposit';
      row.innerHTML = `
        <input type="date" data-cd-field="date" data-idx="${idx}" value="${escapeHtml(dep.date || todayISO())}">
        <input type="number" min="0" step="0.01" placeholder="Importo €" data-cd-field="amount" data-idx="${idx}" value="${dep.amount}">
        <input type="text" placeholder="Nota (es. Bonifico, Contanti, Acconto)" data-cd-field="note" data-idx="${idx}" value="${escapeHtml(dep.note || '')}">
        <button type="button" class="btn-icon-del" data-cd-del="${idx}" title="Rimuovi acconto">&times;</button>
      `;
      list.appendChild(row);
    });
  }

  function readContractDraft() {
    return {
      id: state.activeContractId === 'new' ? `ctr-${Date.now()}` : state.activeContractId,
      contractNumber: $('ctr-number').value.trim() || nextContractNumber(),
      contractDate: $('ctr-date').value || todayISO(),
      deliveryDate: $('ctr-delivery-date').value || '',
      deliveryLocation: $('ctr-delivery-location').value.trim(),
      status: $('ctr-status').value || 'confermato',
      completed: $('ctr-completed').checked,
      paid: $('ctr-paid').checked,
      clientId: $('ctr-client-select').value || '',
      customer: readContractCustomerFields(),
      items: state.contractItems.map((it) => ({
        description: (it.description || '').trim(),
        quantity: Math.max(1, num(it.quantity, 1)),
        unit_price: Math.max(0, num(it.unit_price, 0))
      })),
      discount: Math.max(0, num($('ctr-discount').value, 0)),
      vatEnabled: $('ctr-vat-enabled').checked,
      vatRate: Math.max(0, num($('ctr-vat-rate').value, state.settings.defaultVatRate)),
      overrideTotal: Math.max(0, num($('ctr-override-total').value, 0)),
      deposits: state.contractDeposits.map((d) => ({
        date: d.date || todayISO(),
        amount: Math.max(0, num(d.amount, 0)),
        note: (d.note || '').trim()
      })),
      notes: $('ctr-notes').value.trim(),
      sourceJobId: state.activeContractSourceJobId || null
    };
  }

  function recalcContractUI() {
    const draft = readContractDraft();
    const t = computeContractTotals(draft);

    $('ctr-sum-title').textContent = `Contratto ${draft.contractNumber || 'Nuovo'}`;
    $('ctr-sum-client').textContent = draft.customer.name || 'Nessun cliente selezionato';
    const statusLabels = { bozza: 'Bozza', confermato: 'Confermato', completato: 'Consegnato' };
    $('ctr-sum-status-pill').textContent = draft.completed ? 'Consegnato' : (statusLabels[draft.status] || 'Confermato');

    $('ctr-sum-items').textContent = formatEuro(t.itemsTotal);
    $('ctr-sum-discount-row').classList.toggle('hidden', t.discount <= 0);
    $('ctr-sum-discount').textContent = `- ${formatEuro(t.discount)}`;

    $('ctr-sum-vat-row').classList.toggle('hidden', !draft.vatEnabled);
    $('ctr-sum-vat-label').textContent = `IVA (${draft.vatRate}%)`;
    $('ctr-sum-vat').textContent = formatEuro(t.vatValue);

    $('ctr-sum-paid').textContent = formatEuro(t.paidTotal);
    $('ctr-sum-total').textContent = formatEuro(t.finalTotal);
    $('ctr-sum-balance').textContent = t.balance <= 0.009 ? 'Saldato (€ 0,00)' : formatEuro(t.balance);
    $('ctr-sum-balance').style.color = t.balance <= 0.009 ? '#86efac' : '#fca5a5';

    $('btn-delete-contract').classList.toggle('hidden', state.activeContractId === 'new');
  }

  function openContractInEditor(contractId = 'new') {
    state.activeContractId = contractId;
    if (contractId === 'new') {
      state.activeContractSourceJobId = null;
      $('ctr-number').value = nextContractNumber();
      $('ctr-date').value = todayISO();
      $('ctr-delivery-date').value = '';
      $('ctr-delivery-location').value = '';
      $('ctr-status').value = 'confermato';
      $('ctr-completed').checked = false;
      $('ctr-paid').checked = false;
      $('ctr-client-select').value = '';
      fillContractCustomerFields({});
      state.contractItems = [{ description: '', quantity: 1, unit_price: 0 }];
      state.contractDeposits = [];
      $('ctr-discount').value = 0;
      $('ctr-vat-enabled').checked = false;
      $('ctr-vat-rate').value = state.settings.defaultVatRate;
      $('ctr-override-total').value = '';
      $('ctr-notes').value = '';
    } else {
      const c = state.contracts.find((x) => x.id === contractId);
      if (!c) return openContractInEditor('new');
      state.activeContractSourceJobId = c.sourceJobId || null;
      $('ctr-number').value = c.contractNumber || '';
      $('ctr-date').value = c.contractDate || todayISO();
      $('ctr-delivery-date').value = c.deliveryDate || '';
      $('ctr-delivery-location').value = c.deliveryLocation || '';
      $('ctr-status').value = c.status || 'confermato';
      $('ctr-completed').checked = Boolean(c.completed || c.status === 'completato');
      $('ctr-paid').checked = Boolean(c.paid);
      $('ctr-client-select').value = c.clientId && state.clients.some((cl) => cl.id === c.clientId) ? c.clientId : '';
      fillContractCustomerFields(c.customer || {});
      state.contractItems = Array.isArray(c.items) && c.items.length > 0
        ? c.items.map((x) => ({ ...x }))
        : [{ description: '', quantity: 1, unit_price: 0 }];
      state.contractDeposits = Array.isArray(c.deposits) ? c.deposits.map((d) => ({ ...d })) : [];
      $('ctr-discount').value = c.discount || 0;
      $('ctr-vat-enabled').checked = Boolean(c.vatEnabled);
      $('ctr-vat-rate').value = c.vatRate ?? state.settings.defaultVatRate;
      $('ctr-override-total').value = c.overrideTotal > 0 ? c.overrideTotal : '';
      $('ctr-notes').value = c.notes || '';
    }

    renderContractItems();
    renderContractDeposits();
    renderContractsSelectorAndList();
    recalcContractUI();
  }

  function renderContractsSelectorAndList() {
    const sel = $('contract-selector');
    sel.innerHTML = '<option value="new">+ Nuovo Contratto</option>';
    state.contracts.forEach((c) => {
      const t = computeContractTotals(c);
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = `${c.contractNumber || 'Senza N°'} — ${c.customer?.name || 'Cliente'} (${formatEuro(t.finalTotal)})`;
      sel.appendChild(opt);
    });
    sel.value = state.activeContractId === 'new' || !state.contracts.some((c) => c.id === state.activeContractId)
      ? 'new'
      : state.activeContractId;

    const mini = $('contracts-mini-list');
    mini.innerHTML = '';
    if (state.contracts.length === 0) {
      mini.innerHTML = '<p class="muted" style="margin:0;font-size:12.5px;">Nessun contratto salvato.</p>';
      return;
    }
    state.contracts.forEach((c) => {
      const t = computeContractTotals(c);
      const item = document.createElement('div');
      item.className = `mini-list-item ${c.id === state.activeContractId ? 'active' : ''}`;
      item.dataset.ctrOpen = c.id;
      item.innerHTML = `
        <div>
          <strong>${escapeHtml(c.contractNumber || 'Contratto')}</strong> · ${escapeHtml(c.customer?.name || 'Cliente')}<br>
          <span class="row-sub">${formatDateIT(c.contractDate)} ${c.completed ? '· Consegnato' : ''}</span>
        </div>
        <div class="text-right">
          <strong>${formatEuro(t.finalTotal)}</strong><br>
          ${t.balance > 0.009
            ? `<span class="row-sub text-danger">Res. ${formatEuro(t.balance)}</span>`
            : `<span class="row-sub text-success">Saldato</span>`}
        </div>
      `;
      mini.appendChild(item);
    });
  }

  function saveActiveContract() {
    const draft = readContractDraft();
    if (!draft.customer.name) {
      showToast('Inserisci almeno il Nome / Ragione Sociale del cliente');
      $('ctr-cust-name').focus();
      return null;
    }

    const t = computeContractTotals(draft);
    draft.paid = draft.paid || (t.finalTotal > 0 && t.balance <= 0.009);
    if (draft.completed) draft.status = 'completato';
    draft.updatedAt = new Date().toISOString();

    const idx = state.contracts.findIndex((c) => c.id === state.activeContractId);
    if (idx >= 0) {
      state.contracts[idx] = { ...state.contracts[idx], ...draft, id: state.contracts[idx].id };
      showToast(`Contratto ${draft.contractNumber} aggiornato`);
    } else {
      draft.createdAt = new Date().toISOString();
      state.contracts.unshift(draft);
      state.activeContractId = draft.id;
      showToast(`Contratto ${draft.contractNumber} creato`);
    }

    if (draft.sourceJobId) {
      const src = state.history.find((j) => j.id === draft.sourceJobId);
      if (src) {
        src.linkedContractId = state.activeContractId;
        src.delivered = draft.completed;
        src.paid = draft.paid;
        src.paidAmount = t.paidTotal;
        saveHistory();
      }
    }

    saveContracts();
    renderContractsSelectorAndList();
    recalcContractUI();
    return state.contracts.find((c) => c.id === state.activeContractId);
  }

  function createContractFromJob(job) {
    openContractInEditor('new');
    state.activeContractSourceJobId = job.id;
    $('ctr-number').value = nextContractNumber();
    $('ctr-date').value = job.date || todayISO();
    $('ctr-completed').checked = Boolean(job.delivered);
    $('ctr-paid').checked = Boolean(job.paid);

    const cli = getClientById(job.clientId);
    if (cli) {
      $('ctr-client-select').value = cli.id;
      fillContractCustomerFields(cli);
    } else {
      fillContractCustomerFields({ name: job.client || '' });
    }

    const extrasDesc = Array.isArray(job.extraComponents)
      ? job.extraComponents.map((e) => e.clientLabel || e.name).filter(Boolean)
      : [];
    const phasesDesc = Array.isArray(job.workPhases) && job.workPhases.length > 0
      ? job.workPhases.map((p) => p.name).filter(Boolean)
      : (job.assemblyEnabled ? ['Montaggio/Finitura'] : []);
    const details = [
      job.materialLabel,
      ...extrasDesc,
      job.cutEnabled ? 'Taglio Laser CO2' : '',
      job.engraveEnabled ? 'Incisione Laser CO2' : '',
      num(job.setupCost) > 0 ? 'Preparazione file' : '',
      ...phasesDesc
    ].filter(Boolean).join(' · ');

    const baseNet = job.effectiveNetTotal != null
      ? num(job.effectiveNetTotal)
      : (job.vatEnabled && num(job.vatRate) > 0 ? round2(num(job.grandTotal) / (1 + num(job.vatRate) / 100)) : num(job.grandTotal));
    const netUnit = job.qty > 0 ? round2(baseNet / job.qty) : round2(baseNet);
    state.contractItems = [{
      description: `${job.jobName} (${details})`,
      quantity: job.qty || 1,
      unit_price: netUnit
    }];
    $('ctr-vat-enabled').checked = Boolean(job.vatEnabled);
    $('ctr-vat-rate').value = job.vatRate ?? state.settings.defaultVatRate;
    $('ctr-notes').value = job.notes || '';

    const paidAmt = getJobPaidAmount(job);
    if (Array.isArray(job.payments) && job.payments.length > 0) {
      state.contractDeposits = job.payments.map((p) => ({
        id: p.id || `dep-${Date.now()}`,
        date: p.date || job.date || todayISO(),
        amount: round2(num(p.amount)),
        method: p.method || 'Contanti',
        note: p.note || (p.type === 'saldo' ? 'Saldo' : 'Acconto')
      }));
    } else if (paidAmt > 0) {
      state.contractDeposits = [{ date: job.date || todayISO(), amount: paidAmt, method: 'Contanti', note: 'Versamento iniziale' }];
    }

    renderContractItems();
    renderContractDeposits();
    recalcContractUI();
    switchTab('contracts');
    showToast('Contratto precompilato — controlla e premi Salva Contratto');
  }

  // ================= TAB 6: MAGAZZINO MATERIALI =================

  function renderMaterialsCatalog() {
    const catFilter = $('mat-filter-category').value;
    const stockFilter = $('mat-filter-stock').value;
    const query = ($('material-search').value || '').trim().toLowerCase();

    // KPIs
    const totalSheets = state.materials.reduce((s, m) => s + num(m.stockSheets, 0), 0);
    const totalValue = state.materials.reduce((s, m) => s + num(m.stockSheets, 0) * num(m.buyPrice, 0), 0);
    const lowCount = state.materials.filter((m) => num(m.stockSheets, 0) <= num(m.minStock, 0)).length;

    $('stock-kpi-types').textContent = state.materials.length;
    $('stock-kpi-sheets').textContent = formatSheetsCount(totalSheets);
    $('stock-kpi-value').textContent = formatEuro(totalValue);
    $('stock-kpi-low').textContent = lowCount;

    const container = $('materials-list');
    container.innerHTML = '';

    const filtered = state.materials.filter((m) => {
      if (catFilter !== 'all' && (m.category || 'Altro') !== catFilter) return false;
      const stk = num(m.stockSheets, 0);
      if (stockFilter === 'low' && stk > num(m.minStock, 0)) return false;
      if (stockFilter === 'available' && stk <= 0) return false;
      if (!query) return true;
      const hay = `${m.name} ${m.category} ${m.color || ''} ${m.thickness}mm ${m.notes || ''}`.toLowerCase();
      return hay.includes(query);
    });

    if (filtered.length === 0) {
      container.innerHTML = `<div class="card" style="text-align:center; padding:32px;">
        <p class="muted">Nessun materiale trovato con i filtri attuali.</p>
      </div>`;
    } else {
      const CATEGORY_META = {
        Legno: { label: 'Legno / Compensato', dot: 'dot-cat-legno', cls: 'cat-legno', order: 1 },
        Acrilico: { label: 'Acrilico / Plexiglass', dot: 'dot-cat-acrilico', cls: 'cat-acrilico', order: 2 },
        MDF: { label: 'MDF / HDF', dot: 'dot-cat-mdf', cls: 'cat-mdf', order: 3 },
        Pelle: { label: 'Pelle / Cuoio / Feltro', dot: 'dot-cat-pelle', cls: 'cat-pelle', order: 4 },
        Carta: { label: 'Carta / Cartone', dot: 'dot-cat-carta', cls: 'cat-carta', order: 5 },
        Altro: { label: 'Altro', dot: 'dot-cat-altro', cls: 'cat-altro', order: 6 }
      };

      const groups = new Map();
      filtered.forEach((m) => {
        const cat = m.category || 'Altro';
        if (!groups.has(cat)) groups.set(cat, []);
        groups.get(cat).push(m);
      });

      const sortedCats = [...groups.keys()].sort((a, b) => {
        const oa = CATEGORY_META[a]?.order ?? 99;
        const ob = CATEGORY_META[b]?.order ?? 99;
        if (oa !== ob) return oa - ob;
        return a.localeCompare(b, 'it');
      });

      sortedCats.forEach((cat) => {
        const meta = CATEGORY_META[cat] || { label: cat, dot: 'dot-cat-altro' };
        const items = groups.get(cat).sort((a, b) => {
          const nCmp = (a.name || '').localeCompare(b.name || '', 'it');
          if (nCmp !== 0) return nCmp;
          const cCmp = (a.color || '').localeCompare(b.color || '', 'it');
          if (cCmp !== 0) return cCmp;
          return num(a.thickness) - num(b.thickness);
        });

        const groupSheets = items.reduce((s, m) => s + num(m.stockSheets, 0), 0);
        const groupValue = items.reduce((s, m) => s + num(m.stockSheets, 0) * num(m.buyPrice, 0), 0);
        const groupLow = items.filter((m) => num(m.stockSheets, 0) <= num(m.minStock, 0)).length;

        const rowsHtml = items.map((mat) => {
          const sheetM2 = (mat.width * mat.height) / 10000;
          const stockSheets = num(mat.stockSheets, 0);
          const stockM2 = stockSheets * sheetM2;
          const sellSheet = mat.buyPrice * (1 + mat.markupPct / 100);
          const stockState = stockSheets <= 0 ? 'empty' : (stockSheets <= num(mat.minStock, 0) ? 'low' : 'ok');

          return `
            <tr>
              <td>
                <div class="mat-row-name">
                  <strong>${escapeHtml(mat.name)}</strong>
                  <span class="mat-thickness-badge">${formatNumber(mat.thickness, mat.thickness % 1 === 0 ? 0 : 1)} mm</span>
                  ${mat.color ? `<span class="mat-color-tag"><i class="color-swatch-dot" style="background:${getColorSwatchHex(mat.color)}"></i>${escapeHtml(mat.color)}</span>` : ''}
                </div>
                ${mat.notes ? `<span class="mat-row-notes">${escapeHtml(mat.notes)}</span>` : ''}
              </td>
              <td>
                <strong>${mat.width} × ${mat.height} cm</strong>
                <span class="row-sub"> · Acq. <strong>${formatEuro(mat.buyPrice)}</strong> (+${mat.markupPct}% → ${formatEuro(sellSheet)})</span><br>
                <span class="row-sub">Taglio ${formatEuro(mat.cutRate)}/m · Incis. ${formatEuro(mat.engraveRate)}/m</span>
              </td>
              <td>
                <span class="stock-pill ${stockState}">${formatSheetsCount(stockSheets)} fogli</span><br>
                <span class="row-sub">${formatNumber(stockM2, 2)} m² · Min ${formatSheetsCount(num(mat.minStock, 0))}</span>
              </td>
              <td class="text-right">
                <div class="mat-row-actions">
                  <button type="button" class="btn btn-success-soft btn-sm" data-action="buy" data-id="${escapeHtml(mat.id)}" title="Carica nuovi fogli">+ Carica</button>
                  <button type="button" class="btn btn-outline-accent btn-sm" data-action="unload1" data-id="${escapeHtml(mat.id)}" title="Scarica 1 foglio intero">-1 Foglio</button>
                  <button type="button" class="btn btn-primary btn-sm" data-action="use" data-id="${escapeHtml(mat.id)}">Calcola</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${escapeHtml(mat.id)}">Modifica</button>
                  <button type="button" class="btn btn-danger-ghost btn-sm" data-action="delete" data-id="${escapeHtml(mat.id)}" title="Elimina materiale">×</button>
                </div>
              </td>
            </tr>
          `;
        }).join('');

        const section = document.createElement('section');
        section.className = `mat-group-card ${meta.cls || 'cat-altro'}`;
        section.innerHTML = `
          <div class="mat-group-header">
            <div class="mat-group-title-wrap">
              <span class="mat-group-dot ${meta.dot}"></span>
              <h3>${escapeHtml(meta.label)}</h3>
            </div>
            <div class="mat-group-summary">
              <span><strong>${items.length}</strong> articol${items.length === 1 ? 'o' : 'i'}</span>
              <span>·</span>
              <span><strong>${formatSheetsCount(groupSheets)}</strong> fogli</span>
              <span>·</span>
              <span>Valore: <strong>${formatEuro(groupValue)}</strong></span>
              ${groupLow > 0 ? `<span class="stock-pill low">${groupLow} sotto scorta</span>` : ''}
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table mat-row-table">
              <thead>
                <tr>
                  <th>Articolo / Spessore / Colore</th>
                  <th>Formato, Prezzi &amp; Laser</th>
                  <th>Giacenza</th>
                  <th class="text-right">Azioni</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        `;
        container.appendChild(section);
      });
    }

    renderStockMovements();
  }

  function renderStockMovements() {
    const typeFilter = $('stock-mov-filter').value;
    const list = state.stockMovements.filter((m) => typeFilter === 'all' || m.type === typeFilter).slice(0, 60);
    const tbody = $('stock-movements-tbody');
    tbody.innerHTML = '';
    $('stock-movements-empty').classList.toggle('hidden', list.length > 0);

    list.forEach((m) => {
      const sign = m.sheetsDelta >= 0 ? '+' : '';
      const cls = m.type === 'scarico' ? 'mov-scarico' : (m.type === 'iniziale' ? 'mov-iniziale' : 'mov-carico');
      const label = m.type === 'scarico' ? 'Scarico' : (m.type === 'iniziale' ? 'Iniziale' : 'Acquisto');
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${formatDateIT(m.date)}</td>
        <td><span class="mov-badge ${cls}">${label}</span></td>
        <td><strong>${escapeHtml(m.materialLabel)}</strong></td>
        <td>${escapeHtml(m.detail || '—')}</td>
        <td class="text-right">
          <strong class="${m.sheetsDelta < 0 ? 'text-danger' : 'text-success'}">${sign}${formatSheetsCount(m.sheetsDelta)} fogli</strong><br>
          <span class="row-sub">${formatNumber(m.areaM2, 2)} m²</span>
        </td>
        <td class="text-right">${m.cost > 0 ? formatEuro(m.cost) : '—'}</td>
        <td><span class="row-sub">${escapeHtml(m.ref || '—')}</span></td>
      `;
      tbody.appendChild(tr);
    });
  }

  function openMaterialModal(matToEdit = null, quickSelect = false) {
    state.quickSelectAfterAdd = quickSelect;
    $('material-modal-title').textContent = matToEdit ? 'Modifica Materiale' : 'Nuovo Materiale in Magazzino';

    $('mat-id').value = matToEdit ? matToEdit.id : '';
    $('mat-name').value = matToEdit ? matToEdit.name : '';
    $('mat-color').value = matToEdit ? (matToEdit.color || '') : 'Naturale';
    $('mat-category').value = matToEdit ? (matToEdit.category || 'Legno') : 'Legno';
    $('mat-thickness').value = matToEdit ? matToEdit.thickness : 4;
    $('mat-width').value = matToEdit ? matToEdit.width : 60;
    $('mat-height').value = matToEdit ? matToEdit.height : 40;
    $('mat-price').value = matToEdit ? matToEdit.buyPrice : 4.00;
    $('mat-markup').value = matToEdit ? matToEdit.markupPct : 50;
    $('mat-stock').value = matToEdit ? num(matToEdit.stockSheets, 0) : 10;
    $('mat-min-stock').value = matToEdit ? num(matToEdit.minStock, 2) : 2;
    $('mat-cut-rate').value = matToEdit ? matToEdit.cutRate : state.settings.defaultCutRate;
    $('mat-engrave-rate').value = matToEdit ? matToEdit.engraveRate : state.settings.defaultEngraveRate;
    $('mat-notes').value = matToEdit ? (matToEdit.notes || '') : '';

    $('material-modal').classList.remove('hidden');
    $('mat-name').focus();
  }

  function closeMaterialModal() {
    $('material-modal').classList.add('hidden');
  }

  function handleMaterialFormSubmit(e) {
    e.preventDefault();
    const id = $('mat-id').value || `mat-${Date.now()}`;
    const record = {
      id,
      name: $('mat-name').value.trim(),
      color: $('mat-color').value.trim() || 'Naturale',
      category: $('mat-category').value,
      thickness: Math.max(0.1, num($('mat-thickness').value, 3)),
      width: Math.max(1, num($('mat-width').value, 60)),
      height: Math.max(1, num($('mat-height').value, 40)),
      buyPrice: Math.max(0, num($('mat-price').value, 0)),
      markupPct: Math.max(0, num($('mat-markup').value, 0)),
      stockSheets: Math.max(0, round3(num($('mat-stock').value, 0))),
      minStock: Math.max(0, round2(num($('mat-min-stock').value, 2))),
      cutRate: Math.max(0, num($('mat-cut-rate').value, state.settings.defaultCutRate)),
      engraveRate: Math.max(0, num($('mat-engrave-rate').value, state.settings.defaultEngraveRate)),
      notes: $('mat-notes').value.trim()
    };
    if (!record.name) return;

    const existingIdx = state.materials.findIndex((m) => m.id === id);
    if (existingIdx >= 0) {
      record.offcuts = Array.isArray(state.materials[existingIdx].offcuts) ? state.materials[existingIdx].offcuts : [];
      state.materials[existingIdx] = record;
      showToast(`Materiale "${materialDisplayName(record)}" aggiornato`);
    } else {
      record.offcuts = [];
      state.materials.unshift(record);
      if (record.stockSheets > 0) {
        const sheetM2 = (record.width * record.height) / 10000;
        logStockMovement({
          type: 'iniziale',
          material: record,
          sheetsDelta: record.stockSheets,
          areaM2: record.stockSheets * sheetM2,
          detail: `Giacenza iniziale ${record.width}×${record.height} cm`,
          cost: record.stockSheets * record.buyPrice,
          ref: 'Nuovo materiale'
        });
      }
      showToast(`Materiale "${materialDisplayName(record)}" aggiunto in magazzino`);
    }

    saveMaterials();
    populateMaterialSelect(state.quickSelectAfterAdd ? record.id : undefined);
    if (state.quickSelectAfterAdd || $('calc-material-select').value === record.id) {
      applySelectedMaterialDefaults();
    }
    renderMaterialsCatalog();
    closeMaterialModal();
  }

  function handleMaterialCardAction(e) {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    const mat = getMaterialById(id);
    if (!mat) return;

    if (action === 'use') {
      populateMaterialSelect(mat.id);
      applySelectedMaterialDefaults();
      switchTab('calculator');
      showToast(`Selezionato: ${materialDisplayName(mat)}`);
    } else if (action === 'buy') {
      openPurchaseModal(mat.id);
    } else if (action === 'unload1') {
      deductWholeSheetsManual(mat.id, 1, 'Scarico rapido da magazzino');
    } else if (action === 'edit') {
      openMaterialModal(mat, false);
    } else if (action === 'delete') {
      if (state.materials.length <= 1) {
        showToast('Deve rimanere almeno un materiale nel catalogo');
        return;
      }
      if (confirm(`Eliminare "${materialDisplayName(mat)}" dal magazzino?`)) {
        state.materials = state.materials.filter((m) => m.id !== id);
        saveMaterials();
        populateMaterialSelect();
        applySelectedMaterialDefaults();
        renderMaterialsCatalog();
        showToast('Materiale eliminato');
      }
    }
  }

  // ================= Purchase / Stock Load Modal =================

  function openPurchaseModal(materialId = null) {
    populatePurchaseMaterialSelect(materialId);
    const mat = getMaterialById($('pur-material').value) || state.materials[0];
    $('pur-date').value = todayISO();
    $('pur-supplier').value = '';
    $('pur-qty').value = 10;
    $('pur-price-mode').value = 'unit';
    $('pur-cut-w').value = mat ? mat.width : 60;
    $('pur-cut-h').value = mat ? mat.height : 40;
    $('pur-cost').value = mat ? mat.buyPrice : 0;
    $('pur-update-price').value = 'replace';
    updatePurchasePreview();
    $('purchase-modal').classList.remove('hidden');
  }

  function closePurchaseModal() {
    $('purchase-modal').classList.add('hidden');
  }

  function computePurchaseDraft() {
    const mat = getMaterialById($('pur-material').value);
    if (!mat) return null;
    const qty = Math.max(0.01, num($('pur-qty').value, 1));
    const cutW = Math.max(1, num($('pur-cut-w').value, mat.width));
    const cutH = Math.max(1, num($('pur-cut-h').value, mat.height));
    const priceMode = $('pur-price-mode').value;
    const costInput = Math.max(0, num($('pur-cost').value, 0));
    const updateMode = $('pur-update-price').value;

    const totalAreaCm2 = cutW * cutH * qty;
    const totalAreaM2 = totalAreaCm2 / 10000;
    const stdSheetAreaCm2 = mat.width * mat.height;
    const equivSheets = round3(stdSheetAreaCm2 > 0 ? totalAreaCm2 / stdSheetAreaCm2 : qty);
    const totalSpend = round2(priceMode === 'total' ? costInput : costInput * qty);
    const equivSheetPrice = equivSheets > 0 ? round2(totalSpend / equivSheets) : mat.buyPrice;

    let newBuyPrice = mat.buyPrice;
    if (updateMode === 'replace') {
      newBuyPrice = equivSheetPrice;
    } else if (updateMode === 'average') {
      const oldStock = Math.max(0, num(mat.stockSheets, 0));
      const denom = oldStock + equivSheets;
      newBuyPrice = denom > 0 ? round2((oldStock * mat.buyPrice + totalSpend) / denom) : equivSheetPrice;
    }

    return {
      mat, qty, cutW, cutH, totalAreaM2, equivSheets, totalSpend, equivSheetPrice, newBuyPrice,
      date: $('pur-date').value || todayISO(),
      supplier: $('pur-supplier').value.trim()
    };
  }

  function updatePurchasePreview() {
    const d = computePurchaseDraft();
    if (!d) return;
    $('pur-preview-box').innerHTML = `
      Carico: <strong>+${formatSheetsCount(d.equivSheets)} fogli</strong> (${formatNumber(d.totalAreaM2, 2)} m²) ·
      Spesa totale: <strong>${formatEuro(d.totalSpend)}</strong> ·
      Nuovo costo foglio: <strong>${formatEuro(d.newBuyPrice)}</strong>
    `;
  }

  function handlePurchaseSubmit(e) {
    e.preventDefault();
    const d = computePurchaseDraft();
    if (!d) return;

    d.mat.stockSheets = round3(num(d.mat.stockSheets, 0) + d.equivSheets);
    d.mat.buyPrice = d.newBuyPrice;
    saveMaterials();

    logStockMovement({
      type: 'carico',
      material: d.mat,
      sheetsDelta: d.equivSheets,
      areaM2: d.totalAreaM2,
      detail: `Carico ${formatSheetsCount(d.qty)} fogli ${d.cutW}×${d.cutH} cm (${formatEuro(d.equivSheetPrice)}/foglio)`,
      cost: d.totalSpend,
      ref: d.supplier || 'Carico fogli magazzino'
    });

    populateMaterialSelect($('calc-material-select').value);
    if ($('calc-material-select').value === d.mat.id) {
      applySelectedMaterialDefaults();
    }
    renderMaterialsCatalog();
    closePurchaseModal();
    showToast(`Caricati +${formatSheetsCount(d.equivSheets)} fogli di ${materialDisplayName(d.mat)}`);
  }

  // ================= Unload Whole Sheets Modal =================

  function updateUnloadPreview() {
    const mat = getMaterialById($('unl-material').value);
    if (!mat) return;
    const qty = Math.max(1, Math.round(num($('unl-qty').value, 1)));
    const cur = num(mat.stockSheets, 0);
    const rem = round3(Math.max(0, cur - qty));
    const sheetM2 = (mat.width * mat.height) / 10000;
    $('unl-preview-box').innerHTML = `
      Scarico: <strong>-${qty} fogli${qty === 1 ? 'o intero' : ' interi'}</strong> (${formatNumber(qty * sheetM2, 2)} m²) ·
      Rimanenza: <strong>${formatSheetsCount(rem)} fogli</strong>
    `;
  }

  function openUnloadModal(materialId = null) {
    populateUnloadMaterialSelect(materialId || $('calc-material-select').value);
    $('unl-qty').value = 1;
    $('unl-date').value = todayISO();
    $('unl-ref').value = '';
    updateUnloadPreview();
    $('unload-modal').classList.remove('hidden');
    $('unl-qty').focus();
  }

  function closeUnloadModal() {
    $('unload-modal').classList.add('hidden');
  }

  function handleUnloadSubmit(e) {
    e.preventDefault();
    const matId = $('unl-material').value;
    const qty = Math.max(1, Math.round(num($('unl-qty').value, 1)));
    const date = $('unl-date').value || todayISO();
    const ref = $('unl-ref').value.trim() || 'Scarico foglio intero';
    deductWholeSheetsManual(matId, qty, ref, date);
    closeUnloadModal();
  }

  // ================= Import Initial Stock (CSV / Excel) =================

  function downloadStockCsvTemplate() {
    const lines = [
      'Nome;Tipologia;Colore;Spessore_mm;Largh_cm;Alt_cm;Prezzo_Acquisto;Rincaro_pct;Giacenza_Lastre;Scorta_Min;Taglio_eur_min;Incisione_eur_min;Note',
      'Legno Pioppo;Legno;Naturale;4;60;40;3.80;60;25;5;0.80;0.60;Taglio 18mm/s 70%',
      'Plexiglass Colato;Acrilico;Nero Lucido;3;60;40;11.50;50;12;3;1.00;0.75;Pellicola protettiva',
      'Plexiglass Colato;Acrilico;Bianco Opaco;3;60;40;11.00;50;8;2;1.00;0.75;',
      'MDF Laccato;MDF;Bianco;3;60;40;4.20;55;15;4;0.80;0.60;'
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'modello-giacenza-sogniincisi.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Modello CSV scaricato (apribile con Excel)');
  }

  function handleStockCsvFile(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      $('import-stock-textarea').value = String(reader.result || '').replace(/^\uFEFF/, '');
      showToast(`File "${file.name}" caricato — premi Importa Giacenza in Magazzino`);
      e.target.value = '';
    };
    reader.readAsText(file, 'UTF-8');
  }

  function importInitialStockFromText() {
    const raw = ($('import-stock-textarea').value || '').trim();
    if (!raw) {
      showToast('Inserisci o carica almeno una riga CSV');
      return;
    }
    const replaceStock = $('import-stock-replace').checked;
    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    let importedCount = 0;

    lines.forEach((line, idx) => {
      // Detect separator: tab, semicolon, or comma
      const sep = line.includes('\t') ? '\t' : (line.includes(';') ? ';' : ',');
      const cols = line.split(sep).map((c) => c.trim().replace(/^"|"$/g, ''));
      if (cols.length < 4) return;
      // Skip header line
      if (idx === 0 && cols[0].toLowerCase().includes('nome') && (cols[3] || '').toLowerCase().includes('spess')) {
        return;
      }

      const name = cols[0];
      if (!name) return;
      const category = cols[1] || 'Legno';
      const color = cols[2] || 'Naturale';
      const thickness = Math.max(0.1, num(cols[3], 4));
      const width = Math.max(1, num(cols[4], 60));
      const height = Math.max(1, num(cols[5], 40));
      const buyPrice = Math.max(0, num(cols[6], 4.0));
      const markupPct = Math.max(0, num(cols[7], 50));
      const stockSheets = Math.max(0, round3(num(cols[8], 0)));
      const minStock = Math.max(0, round2(num(cols[9], 2)));
      const cutRate = cols[10] !== undefined && cols[10] !== '' ? Math.max(0, num(cols[10], state.settings.defaultCutRate)) : state.settings.defaultCutRate;
      const engraveRate = cols[11] !== undefined && cols[11] !== '' ? Math.max(0, num(cols[11], state.settings.defaultEngraveRate)) : state.settings.defaultEngraveRate;
      const notes = cols[12] || '';

      const existing = state.materials.find((m) =>
        m.name.trim().toLowerCase() === name.toLowerCase() &&
        (m.color || '').trim().toLowerCase() === color.toLowerCase() &&
        Math.abs(num(m.thickness) - thickness) < 0.05
      );

      const sheetM2 = (width * height) / 10000;
      if (existing) {
        existing.category = category;
        existing.width = width;
        existing.height = height;
        existing.buyPrice = buyPrice;
        existing.markupPct = markupPct;
        existing.minStock = minStock;
        existing.stockSheets = replaceStock ? stockSheets : round3(num(existing.stockSheets, 0) + stockSheets);
        if (notes) existing.notes = notes;
        logStockMovement({
          type: 'iniziale',
          material: existing,
          sheetsDelta: stockSheets,
          areaM2: stockSheets * sheetM2,
          detail: `Importazione CSV (${replaceStock ? 'sostituita' : 'aggiunta'})`,
          cost: stockSheets * buyPrice,
          ref: 'Import Giacenza'
        });
      } else {
        const newMat = {
          id: `mat-${Date.now()}-${idx}`,
          name, category, color, thickness, width, height, buyPrice, markupPct,
          stockSheets, minStock, cutRate, engraveRate, notes
        };
        state.materials.unshift(newMat);
        logStockMovement({
          type: 'iniziale',
          material: newMat,
          sheetsDelta: stockSheets,
          areaM2: stockSheets * sheetM2,
          detail: `Importazione giacenza iniziale ${width}×${height} cm`,
          cost: stockSheets * buyPrice,
          ref: 'Import Giacenza'
        });
      }
      importedCount += 1;
    });

    if (importedCount === 0) {
      showToast('Nessuna riga valida trovata nel CSV');
      return;
    }

    saveMaterials();
    populateMaterialSelect($('calc-material-select').value);
    renderMaterialsCatalog();
    $('import-stock-modal').classList.add('hidden');
    $('import-stock-textarea').value = '';
    showToast(`Importati ${importedCount} materiali in magazzino!`);
  }

  // ================= TAB 7: RESOCONTO, RICERCA AVANZATA & GRAFICI SVG =================

  function populateReportFilters() {
    const docs = getAllSearchableDocuments();
    const currentYear = String(new Date().getFullYear());
    const years = [...new Set([currentYear, ...docs.map((e) => String(e.date || '').slice(0, 4)).filter((y) => /^\d{4}$/.test(y))])].sort().reverse();

    const ySel = $('rep-year');
    const prevY = ySel.value;
    ySel.innerHTML = '<option value="all">Tutti gli anni</option>';
    years.forEach((y) => {
      const opt = document.createElement('option');
      opt.value = y;
      opt.textContent = `Anno ${y}`;
      ySel.appendChild(opt);
    });
    ySel.value = prevY && (prevY === 'all' || years.includes(prevY)) ? prevY : currentYear;

    const cSel = $('rep-client');
    const prevC = cSel.value;
    const clientMap = new Map();
    state.clients.forEach((c) => clientMap.set(c.id, c.name));
    docs.forEach((e) => {
      if (!clientMap.has(e.clientKey)) clientMap.set(e.clientKey, e.clientName);
    });
    const sortedClients = [...clientMap.entries()].sort((a, b) => a[1].localeCompare(b[1], 'it'));
    cSel.innerHTML = '<option value="all">Tutti i clienti</option>';
    sortedClients.forEach(([key, name]) => {
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = name;
      cSel.appendChild(opt);
    });
    if (prevC && (prevC === 'all' || clientMap.has(prevC))) {
      cSel.value = prevC;
    }

    const qSel = $('ledger-client-quick');
    if (qSel) {
      qSel.innerHTML = '<option value="all">— Scegli un cliente —</option>';
      sortedClients.forEach(([key, name]) => {
        const opt = document.createElement('option');
        opt.value = key;
        opt.textContent = name;
        qSel.appendChild(opt);
      });
      qSel.value = cSel.value || 'all';
    }
  }

  function selectClientInReports(clientKey, { scrollToLedger = true, preselectTarget = null } = {}) {
    if ($('rep-client')) $('rep-client').value = clientKey || 'all';
    if ($('ledger-client-quick')) $('ledger-client-quick').value = clientKey || 'all';
    renderReports();
    if (preselectTarget && $('ledger-pay-target')) {
      const optExists = [...$('ledger-pay-target').options].some((o) => o.value === preselectTarget);
      if (optExists) $('ledger-pay-target').value = preselectTarget;
    }
    if (scrollToLedger && $('rep-client-ledger-card')) {
      $('rep-client-ledger-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (preselectTarget && $('ledger-pay-amount')) {
      setTimeout(() => $('ledger-pay-amount').focus(), 250);
    }
  }

  function renderClientLedger(clientKey) {
    const pickerView = $('ledger-picker-view');
    const detailView = $('ledger-detail-view');
    const titleEl = $('ledger-title');
    const subEl = $('ledger-subtitle');
    const pillsEl = $('ledger-client-pills');
    if (!pickerView || !detailView) return;

    const allRevenue = getActiveRevenueEntries();

    if (!clientKey || clientKey === 'all') {
      pickerView.classList.remove('hidden');
      detailView.classList.add('hidden');
      titleEl.textContent = 'Conto Cliente — Commesse, Acconti & Storico Pagamenti';
      subEl.textContent = 'Seleziona un cliente per vedere tutte le sue commesse, inserire acconti, saldare tutto il debito accumulato e consultare lo storico.';

      // Build clickable client summary pills
      const map = new Map();
      state.clients.forEach((c) => {
        map.set(c.id, { key: c.id, name: c.name, count: 0, total: 0, paid: 0, debt: 0 });
      });
      allRevenue.forEach((e) => {
        if (!map.has(e.clientKey)) {
          map.set(e.clientKey, { key: e.clientKey, name: e.clientName, count: 0, total: 0, paid: 0, debt: 0 });
        }
        const row = map.get(e.clientKey);
        row.count += 1;
        row.total = round2(row.total + e.total);
        row.paid = round2(row.paid + e.paid);
        row.debt = round2(row.debt + e.balance);
      });

      const list = [...map.values()]
        .filter((r) => r.count > 0 || state.clients.some((c) => c.id === r.key))
        .sort((a, b) => (b.debt - a.debt) || (b.total - a.total) || a.name.localeCompare(b.name, 'it'));

      if (list.length === 0) {
        pillsEl.innerHTML = '<div class="empty-inline">Nessun cliente con commesse registrate finora.</div>';
      } else {
        pillsEl.innerHTML = list.map((c) => `
          <button type="button" class="ledger-client-pill ${c.debt > 0.009 ? 'has-debt' : ''}" data-open-ledger="${escapeHtml(c.key)}">
            <span class="lcp-name">${escapeHtml(c.name)}</span>
            <span class="lcp-meta">${c.count} comm. · Tot. ${formatEuro(c.total)}</span>
            ${c.debt > 0.009
              ? `<span class="lcp-badge debt">Debito ${formatEuro(c.debt)}</span>`
              : `<span class="lcp-badge ok">${c.count > 0 ? 'Saldato' : '0 commesse'}</span>`}
          </button>
        `).join('');
      }
      return;
    }

    // Specific client selected
    pickerView.classList.add('hidden');
    detailView.classList.remove('hidden');

    const clientDocs = allRevenue.filter((e) => e.clientKey === clientKey);
    const cliObj = getClientById(clientKey) || (clientDocs[0] ? clientDocs[0].clientObj : null);
    const clientName = cliObj
      ? cliObj.name
      : (clientDocs[0] ? clientDocs[0].clientName : ($('rep-client')?.options[$('rep-client').selectedIndex]?.textContent || 'Cliente'));
    const contact = cliObj ? [cliObj.phone, cliObj.email, cliObj.city].filter(Boolean).join(' · ') : '';

    const totAmount = round2(clientDocs.reduce((s, d) => s + d.total, 0));
    const totPaid = round2(clientDocs.reduce((s, d) => s + d.paid, 0));
    const totDebt = round2(clientDocs.reduce((s, d) => s + d.balance, 0));
    const openDocs = clientDocs.filter((d) => d.balance > 0.009);
    const payHistory = getClientPaymentHistory(clientKey);

    titleEl.textContent = `Conto Cliente: ${clientName}`;
    subEl.textContent = contact
      ? `${contact} · Tutte le commesse, acconti e storico pagamenti`
      : 'Tutte le commesse del cliente, gestione acconti, saldo debito accumulato e storico pagamenti';

    $('ledger-kpi-total').textContent = formatEuro(totAmount);
    $('ledger-kpi-count').textContent = `${clientDocs.length} ${clientDocs.length === 1 ? 'commessa/contratto' : 'commesse/contratti'}`;
    $('ledger-kpi-paid').textContent = formatEuro(totPaid);
    $('ledger-kpi-payments-count').textContent = `${payHistory.length} ${payHistory.length === 1 ? 'movimento registrato' : 'movimenti registrati'}`;
    $('ledger-kpi-debt').textContent = formatEuro(totDebt);
    $('ledger-kpi-debt').className = totDebt > 0.009 ? 'text-danger' : 'text-success';
    $('ledger-kpi-open-count').textContent = openDocs.length > 0
      ? `${openDocs.length} ${openDocs.length === 1 ? 'documento aperto' : 'documenti aperti'}`
      : 'Nessun debito aperto';

    const payBox = $('ledger-pay-box');
    if (totDebt <= 0.009) {
      payBox.classList.add('hidden');
    } else {
      payBox.classList.remove('hidden');
      $('ledger-settle-all-amount').textContent = formatEuro(totDebt);
      if ($('ledger-pay-date') && !$('ledger-pay-date').value) {
        $('ledger-pay-date').value = todayISO();
      }
      const targetSel = $('ledger-pay-target');
      const prevTarget = targetSel.value;
      targetSel.innerHTML = `<option value="auto">Automatico — dalla più vecchia (Debito tot. ${formatEuro(totDebt)})</option>`;
      openDocs
        .slice()
        .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')))
        .forEach((d) => {
          const opt = document.createElement('option');
          opt.value = `${d.kind}:${d.id}`;
          opt.textContent = `${d.code} · ${d.refLabel} (Residuo ${formatEuro(d.balance)})`;
          targetSel.appendChild(opt);
        });
      if (prevTarget && [...targetSel.options].some((o) => o.value === prevTarget)) {
        targetSel.value = prevTarget;
      }
    }

    // Table 1: All Commesse & Contratti of this client
    $('ledger-orders-count').textContent = clientDocs.length;
    const oTbody = $('ledger-orders-tbody');
    oTbody.innerHTML = '';

    if (clientDocs.length === 0) {
      oTbody.innerHTML = '<tr><td colspan="7" class="text-center muted" style="padding:18px;">Nessuna commessa o contratto registrato per questo cliente.</td></tr>';
    } else {
      clientDocs.forEach((d) => {
        const badgeCls = d.kind === 'contratto' ? 'code-ctr' : 'code-com';
        const delivPill = d.delivered
          ? '<span class="op-pill pill-engrave">Consegnato</span>'
          : '<span class="op-pill" style="background:#f1f5f9;color:#475569">Da consegnare</span>';
        const payPill = d.balance <= 0.009
          ? '<span class="op-pill" style="background:var(--success-soft);color:var(--success)">Saldato</span>'
          : (d.paid > 0.009
            ? '<span class="op-pill" style="background:#fff7ed;color:#c2410c">Acconto</span>'
            : '<span class="op-pill" style="background:var(--danger-soft);color:var(--danger)">Da pagare</span>');
        const qtyStr = d.kind === 'commessa' && d.raw?.qty ? ` (${d.raw.qty} pz)` : '';

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td class="nowrap">
            <span class="code-badge ${badgeCls}">${escapeHtml(d.code)}</span><br>
            <span class="row-sub">${formatDateIT(d.date)}</span>
          </td>
          <td>
            <span class="row-title">${escapeHtml(d.refLabel)}${qtyStr}</span>
            <span class="row-sub">${escapeHtml(d.materialLabel || '')}</span>
          </td>
          <td><div class="ops-inline" style="margin-top:0;">${delivPill}${payPill}</div></td>
          <td class="text-right nowrap"><strong>${formatEuro(d.total)}</strong></td>
          <td class="text-right nowrap text-success">${formatEuro(d.paid)}</td>
          <td class="text-right nowrap ${d.balance > 0.009 ? 'text-danger' : 'muted'}"><strong>${formatEuro(d.balance)}</strong></td>
          <td class="text-right">
            <div class="table-actions">
              ${d.balance > 0.009 ? `<button type="button" class="btn btn-outline-accent btn-sm" data-ledger-deposit="${escapeHtml(d.kind)}:${escapeHtml(d.id)}" title="Inserisci un acconto su questa commessa">+ Acconto</button>` : ''}
              ${d.balance > 0.009 ? `<button type="button" class="btn btn-success-soft btn-sm" data-debt-pay="${escapeHtml(d.kind)}:${escapeHtml(d.id)}" title="Salda l'intero residuo di questa commessa">Salda</button>` : ''}
              ${d.kind === 'commessa' ? `<button type="button" class="btn btn-secondary btn-sm" data-ledger-print="${escapeHtml(d.id)}" title="Stampa Commessa">Stampa</button>` : ''}
              <button type="button" class="btn btn-secondary btn-sm" data-debt-open="${escapeHtml(d.kind)}:${escapeHtml(d.id)}">Apri</button>
            </div>
          </td>
        `;
        oTbody.appendChild(tr);
      });
    }

    // Table 2: Complete Payment / Deposit History
    $('ledger-history-count').textContent = payHistory.length;
    const pTbody = $('ledger-payments-tbody');
    pTbody.innerHTML = '';

    if (payHistory.length === 0) {
      pTbody.innerHTML = '<tr><td colspan="6" class="text-center muted" style="padding:18px;">Nessun acconto o saldo registrato finora per questo cliente.</td></tr>';
    } else {
      payHistory.forEach((p) => {
        const isSaldo = p.type === 'saldo';
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td class="nowrap">${formatDateIT(p.date)}</td>
          <td class="nowrap">
            <span class="op-pill" style="${isSaldo
              ? 'background:var(--success-soft);color:var(--success)'
              : 'background:#fff7ed;color:#c2410c'}">${isSaldo ? 'Saldo' : 'Acconto'}</span>
          </td>
          <td>
            <span class="code-badge ${p.kind === 'contratto' ? 'code-ctr' : 'code-com'}">${escapeHtml(p.docCode)}</span>
            <span class="row-sub" style="margin-left:5px;">${escapeHtml(p.docTitle)}</span>
          </td>
          <td>
            <strong>${escapeHtml(p.method)}</strong>
            ${p.note ? `<span class="row-sub"> · ${escapeHtml(p.note)}</span>` : ''}
          </td>
          <td class="text-right nowrap text-success"><strong>+ ${formatEuro(p.amount)}</strong></td>
          <td class="text-right">
            <button type="button" class="btn btn-danger-ghost btn-sm"
              data-del-pay="${escapeHtml(p.kind)}|${escapeHtml(p.docId)}|${escapeHtml(p.paymentId)}"
              title="Elimina / storna questo pagamento">×</button>
          </td>
        `;
        pTbody.appendChild(tr);
      });
    }
  }

  function renderMonthlyBarChart(yearScopedRevenue, yearLabel, clientLabel) {
    const container = $('chart-monthly-svg');
    const titleEl = $('chart-monthly-title');
    titleEl.textContent = clientLabel
      ? `Quando lavori con ${clientLabel} (${yearLabel})`
      : `Quando lavori nell'anno — Andamento Mensile (${yearLabel})`;

    const monthly = MONTHS_SHORT.map((lbl, idx) => {
      const code = String(idx + 1).padStart(2, '0');
      const docs = yearScopedRevenue.filter((e) => String(e.date || '').slice(5, 7) === code);
      return {
        label: lbl,
        count: docs.length,
        total: round2(docs.reduce((s, d) => s + d.total, 0)),
        paid: round2(docs.reduce((s, d) => s + d.paid, 0))
      };
    });

    const maxVal = Math.max(10, ...monthly.map((m) => m.total));
    const W = 620;
    const H = 225;
    const padL = 46;
    const padR = 14;
    const padT = 26;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const step = plotW / 12;

    const gridLines = [0, 0.25, 0.5, 0.75, 1].map((f) => {
      const y = padT + plotH * (1 - f);
      const val = Math.round(maxVal * f);
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e4e2da" stroke-dasharray="${f === 0 ? '' : '3 3'}"/>
        <text x="${padL - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="10" fill="#858b94">€${val}</text>
      `;
    }).join('');

    const bars = monthly.map((m, i) => {
      const cx = padL + step * i + step / 2;
      const barW = Math.min(14, step * 0.34);
      const hTot = (m.total / maxVal) * plotH;
      const hPaid = (m.paid / maxVal) * plotH;
      const yTot = padT + plotH - hTot;
      const yPaid = padT + plotH - hPaid;

      return `
        <g>
          <title>${MONTHS_IT[i]}: ${m.count} lavori · Totale ${formatEuro(m.total)} · Incassato ${formatEuro(m.paid)}</title>
          <rect x="${(cx - barW - 1).toFixed(1)}" y="${yTot.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(0, hTot).toFixed(1)}" rx="3" fill="#d95d24" opacity="0.88"/>
          <rect x="${(cx + 1).toFixed(1)}" y="${yPaid.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(0, hPaid).toFixed(1)}" rx="3" fill="#15803d" opacity="0.88"/>
          ${m.count > 0 ? `<text x="${cx.toFixed(1)}" y="${(Math.min(yTot, yPaid) - 5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1a1d21">${m.count} lav.</text>` : ''}
          <text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#5e646e">${m.label}</text>
        </g>
      `;
    }).join('');

    container.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafico mensile lavori">
        ${gridLines}
        ${bars}
      </svg>
    `;
  }

  function renderSecondaryChart(filteredRevenue, selectedClientKey, selectedClientLabel) {
    const container = $('chart-secondary-svg');
    const titleEl = $('chart-secondary-title');
    const subEl = $('chart-secondary-sub');

    if (selectedClientKey !== 'all') {
      // Single client selected: show Materials used + Work frequency for that client!
      titleEl.textContent = `Dettaglio Materiali — ${selectedClientLabel}`;
      subEl.textContent = `Distribuzione economica per materiale lavorato con questo cliente`;

      const byMat = new Map();
      filteredRevenue.forEach((d) => {
        const key = d.materialLabel || 'Lavorazione / Contratto';
        if (!byMat.has(key)) byMat.set(key, { label: key, total: 0, paid: 0, count: 0, laser: 0 });
        const r = byMat.get(key);
        r.total = round2(r.total + d.total);
        r.paid = round2(r.paid + d.paid);
        r.count += 1;
        r.laser += d.laserMinutes;
      });

      const rows = [...byMat.values()].sort((a, b) => b.total - a.total).slice(0, 6);
      if (rows.length === 0) {
        container.innerHTML = '<div class="empty-inline" style="text-align:center;margin-top:20px;">Nessuna commessa o contratto nel periodo per questo cliente.</div>';
        return;
      }
      const maxTot = Math.max(1, rows[0].total);
      container.innerHTML = `<div class="hbar-list">
        ${rows.map((r) => {
          const wTot = (r.total / maxTot) * 100;
          const wPaid = r.total > 0 ? (r.paid / r.total) * 100 : 0;
          return `
            <div class="hbar-item">
              <div class="hbar-top">
                <strong>${escapeHtml(r.label)}</strong>
                <span><strong>${formatEuro(r.total)}</strong> (${r.count} lav.)</span>
              </div>
              <div class="hbar-track">
                <div class="hbar-fill-total" style="width:${wTot.toFixed(1)}%">
                  <div class="hbar-fill-paid" style="width:${wPaid.toFixed(1)}%"></div>
                </div>
              </div>
              <div class="hbar-meta">
                <span>Incassato: ${formatEuro(r.paid)}</span>
                <span>Laser: ${formatMinutes(r.laser)}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>`;
      return;
    }

    // All clients: Top Clients horizontal bar chart
    titleEl.textContent = 'Top Clienti nel Periodo';
    subEl.textContent = 'Confronto fatturato, incassato (barra piena) e numero lavorazioni per cliente';

    const byCli = new Map();
    filteredRevenue.forEach((d) => {
      if (!byCli.has(d.clientKey)) {
        byCli.set(d.clientKey, { key: d.clientKey, label: d.clientName, total: 0, paid: 0, debt: 0, count: 0 });
      }
      const r = byCli.get(d.clientKey);
      r.total = round2(r.total + d.total);
      r.paid = round2(r.paid + d.paid);
      r.debt = round2(r.debt + d.balance);
      r.count += 1;
    });

    const rows = [...byCli.values()].sort((a, b) => b.total - a.total).slice(0, 6);
    if (rows.length === 0) {
      container.innerHTML = '<div class="empty-inline" style="text-align:center;margin-top:20px;">Nessuna commessa o contratto nel periodo selezionato.</div>';
      return;
    }

    const maxTot = Math.max(1, rows[0].total);
    container.innerHTML = `<div class="hbar-list">
      ${rows.map((r) => {
        const wTot = (r.total / maxTot) * 100;
        const wPaid = r.total > 0 ? (r.paid / r.total) * 100 : 0;
        return `
          <div class="hbar-item">
            <div class="hbar-top">
              <strong>${escapeHtml(r.label)}</strong>
              <span><strong>${formatEuro(r.total)}</strong> · ${r.count} lav.</span>
            </div>
            <div class="hbar-track">
              <div class="hbar-fill-total" style="width:${wTot.toFixed(1)}%">
                <div class="hbar-fill-paid" style="width:${wPaid.toFixed(1)}%"></div>
              </div>
            </div>
            <div class="hbar-meta">
              <span>Incassato: ${formatEuro(r.paid)}</span>
              <span class="${r.debt > 0.009 ? 'text-danger' : 'text-success'}">${r.debt > 0.009 ? 'Debito: ' + formatEuro(r.debt) : 'Saldato'}</span>
            </div>
          </div>
        `;
      }).join('')}
    </div>`;
  }

  function renderReports() {
    populateReportFilters();
    const q = ($('rep-query').value || '').trim().toLowerCase();
    const clientFilter = $('rep-client').value;
    const docTypeFilter = $('rep-doc-type').value;
    const debtFilter = $('rep-debt-filter').value;
    const deliveryFilter = $('rep-delivery-filter').value;
    const year = $('rep-year').value;
    const month = $('rep-month').value;

    const allDocs = getAllSearchableDocuments();

    // Advanced Search filter across ALL docs (Commesse, Preventivi, Contratti)
    const searchMatches = allDocs.filter((d) => {
      const y = String(d.date || '').slice(0, 4);
      const m = String(d.date || '').slice(5, 7);
      if (year !== 'all' && y !== year) return false;
      if (month !== 'all' && m !== month) return false;
      if (clientFilter !== 'all' && d.clientKey !== clientFilter) return false;
      if (docTypeFilter !== 'all' && d.kind !== docTypeFilter) return false;
      if (debtFilter === 'debtor' && (!d.countsInRevenue || d.balance <= 0.009)) return false;
      if (debtFilter === 'paid' && (!d.countsInRevenue || d.balance > 0.009)) return false;
      if (deliveryFilter === 'delivered' && !d.delivered) return false;
      if (deliveryFilter === 'undelivered' && d.delivered) return false;
      if (q) {
        const hay = `${d.code} ${d.refLabel} ${d.clientName} ${d.materialLabel} ${d.notes} ${d.kind}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Revenue-bearing entries (Commesse + Contratti, no double-count) matching filters
    const filteredRevenue = searchMatches.filter((d) => d.countsInRevenue);
    const quotesInPeriod = searchMatches.filter((d) => d.kind === 'preventivo').length;
    const ordersInPeriod = filteredRevenue.length;
    const convRate = (quotesInPeriod + ordersInPeriod) > 0
      ? Math.round((ordersInPeriod / (quotesInPeriod + ordersInPeriod)) * 100)
      : 0;

    // KPIs
    const sumTotal = round2(filteredRevenue.reduce((s, e) => s + e.total, 0));
    const sumPaid = round2(filteredRevenue.reduce((s, e) => s + e.paid, 0));
    const sumDebt = round2(filteredRevenue.reduce((s, e) => s + e.balance, 0));
    const openDebtDocs = filteredRevenue.filter((e) => e.balance > 0.009).length;
    const deliveredDocs = filteredRevenue.filter((e) => e.delivered).length;
    const laserMins = filteredRevenue.reduce((s, e) => s + e.laserMinutes, 0);
    const marginSum = round2(filteredRevenue.reduce((s, e) => s + e.margin, 0));
    const paidPct = sumTotal > 0 ? Math.round((sumPaid / sumTotal) * 100) : 0;

    $('rep-kpi-total').textContent = formatEuro(sumTotal);
    $('rep-kpi-docs').textContent = `${ordersInPeriod} comm./contr. · Prev.: ${quotesInPeriod}`;
    $('rep-kpi-paid').textContent = formatEuro(sumPaid);
    $('rep-kpi-paid-pct').textContent = `${paidPct}% incassato`;
    $('rep-kpi-debt').textContent = formatEuro(sumDebt);
    $('rep-kpi-debt-count').textContent = `${openDebtDocs} da saldare`;
    $('rep-kpi-delivered').textContent = `${deliveredDocs} / ${ordersInPeriod}`;
    $('rep-kpi-laser').textContent = `Laser: ${formatMinutes(laserMins)}`;
    $('rep-kpi-margin').textContent = formatEuro(marginSum);
    $('rep-kpi-conv').textContent = `Conversione: ${convRate}%`;

    // Client Ledger (Commesse, Acconti, Saldo Cumulativo & Storico Pagamenti)
    renderClientLedger(clientFilter);

    // Charts
    const clientSel = $('rep-client');
    const selectedClientLabel = clientFilter !== 'all'
      ? (clientSel.options[clientSel.selectedIndex]?.textContent || '')
      : '';
    const yearScopedRevenue = getActiveRevenueEntries().filter((e) => {
      const y = String(e.date || '').slice(0, 4);
      if (year !== 'all' && y !== year) return false;
      if (clientFilter !== 'all' && e.clientKey !== clientFilter) return false;
      return true;
    });
    renderMonthlyBarChart(yearScopedRevenue, year === 'all' ? 'Tutti gli anni' : `Anno ${year}`, selectedClientLabel);
    renderSecondaryChart(filteredRevenue, clientFilter, selectedClientLabel);

    // Search Results Table
    $('rep-results-count').textContent = searchMatches.length;
    const sTbody = $('rep-search-tbody');
    sTbody.innerHTML = '';
    $('rep-search-empty').classList.toggle('hidden', searchMatches.length > 0);

    searchMatches.forEach((d) => {
      const badgeCls = d.kind === 'commessa' ? 'code-com' : (d.kind === 'contratto' ? 'code-ctr' : 'code-prev');
      const kindLbl = d.kind === 'commessa' ? 'Commessa' : (d.kind === 'contratto' ? 'Contratto' : 'Preventivo');
      const statusHtml = d.kind === 'preventivo'
        ? '<span class="op-pill pill-cut">In attesa</span>'
        : `${d.delivered ? '<span class="op-pill pill-engrave">Consegnato</span>' : '<span class="op-pill" style="background:#f1f5f9;color:#475569">Da consegnare</span>'}
           ${d.isPaid ? '<span class="op-pill" style="background:var(--success-soft);color:var(--success)">Pagato</span>' : '<span class="op-pill" style="background:var(--danger-soft);color:var(--danger)">Debito</span>'}`;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <span class="code-badge ${badgeCls}">${escapeHtml(d.code)}</span><br>
          <span class="row-sub">${kindLbl}</span>
        </td>
        <td>${formatDateIT(d.date)}</td>
        <td>
          <span class="row-title">${escapeHtml(d.refLabel)}</span>
          <span class="row-sub">${escapeHtml(d.clientName)}${d.materialLabel ? ' · ' + escapeHtml(d.materialLabel) : ''}</span>
        </td>
        <td>${statusHtml}</td>
        <td class="text-right"><strong>${formatEuro(d.total)}</strong></td>
        <td class="text-right">
          ${d.kind === 'preventivo'
            ? '<span class="muted">Preventivo</span>'
            : (d.balance > 0.009
              ? `<span class="text-success">${formatEuro(d.paid)}</span><br><strong class="text-danger">Deb. ${formatEuro(d.balance)}</strong>`
              : `<strong class="text-success">Saldato</strong>`)}
        </td>
        <td class="text-right">
          <div class="table-actions">
            ${d.kind === 'preventivo'
              ? `<button type="button" class="btn btn-success btn-sm" data-sr-promote="${escapeHtml(d.id)}">Commessa →</button>`
              : (d.balance > 0.009 ? `<button type="button" class="btn btn-success-soft btn-sm" data-debt-pay="${escapeHtml(d.kind)}:${escapeHtml(d.id)}">Salda</button>` : '')}
            <button type="button" class="btn btn-secondary btn-sm" data-debt-open="${escapeHtml(d.kind)}:${escapeHtml(d.id)}">Apri</button>
          </div>
        </td>
      `;
      sTbody.appendChild(tr);
    });

    // Debts Section (All open debts for Commesse & Contratti matching client filter)
    const debtEntries = getActiveRevenueEntries().filter((e) => {
      if (e.balance <= 0.009) return false;
      if (clientFilter !== 'all' && e.clientKey !== clientFilter) return false;
      return true;
    });
    const globalDebtTotal = round2(debtEntries.reduce((s, e) => s + e.balance, 0));
    $('rep-global-debt-pill').textContent = `Totale da riscuotere: ${formatEuro(globalDebtTotal)}`;

    const debtsContainer = $('rep-debts-list');
    debtsContainer.innerHTML = '';

    if (debtEntries.length === 0) {
      debtsContainer.innerHTML = `<div class="empty-inline" style="text-align:center;">
        Ottimo! Nessun cliente ha debiti aperti da saldare.
      </div>`;
    } else {
      const grouped = new Map();
      debtEntries.forEach((e) => {
        if (!grouped.has(e.clientKey)) {
          grouped.set(e.clientKey, {
            clientKey: e.clientKey,
            clientName: e.clientName,
            clientObj: e.clientObj,
            totalDebt: 0,
            docs: []
          });
        }
        const g = grouped.get(e.clientKey);
        g.totalDebt = round2(g.totalDebt + e.balance);
        g.docs.push(e);
      });

      [...grouped.values()]
        .sort((a, b) => b.totalDebt - a.totalDebt)
        .forEach((group) => {
          const contact = group.clientObj
            ? [group.clientObj.phone, group.clientObj.email].filter(Boolean).join(' · ')
            : '';

          const block = document.createElement('div');
          block.className = 'debt-client-block';
          block.innerHTML = `
            <div class="debt-client-header">
              <div class="debt-client-title">
                <strong>${escapeHtml(group.clientName)}</strong>
                <span class="row-sub">${escapeHtml(contact || `${group.docs.length} documento/i da saldare`)}</span>
              </div>
              <div class="debt-header-right">
                <div class="debt-client-amount">Da saldare: ${formatEuro(group.totalDebt)}</div>
                <button type="button" class="btn btn-secondary btn-sm" data-open-ledger="${escapeHtml(group.clientKey)}">Conto &amp; Acconti</button>
                <button type="button" class="btn btn-success btn-sm" data-settle-client="${escapeHtml(group.clientKey)}">Salda Tutto</button>
              </div>
            </div>
            <div>
              ${group.docs.map((d) => `
                <div class="debt-doc-row">
                  <div>
                    <span class="code-badge ${d.kind === 'contratto' ? 'code-ctr' : 'code-com'}">${escapeHtml(d.code)}</span>
                    <strong>${escapeHtml(d.refLabel)}</strong>
                    <span class="row-sub">· ${formatDateIT(d.date)} · Totale ${formatEuro(d.total)}${d.paid > 0 ? ' · Versato ' + formatEuro(d.paid) : ''}</span>
                  </div>
                  <div class="debt-doc-actions">
                    <strong class="text-danger">${formatEuro(d.balance)}</strong>
                    <button type="button" class="btn btn-outline-accent btn-sm" data-quick-deposit="${escapeHtml(group.clientKey)}|${escapeHtml(d.kind)}:${escapeHtml(d.id)}">+ Acconto</button>
                    <button type="button" class="btn btn-success-soft btn-sm" data-debt-pay="${escapeHtml(d.kind)}:${escapeHtml(d.id)}">Segna Saldato</button>
                    <button type="button" class="btn btn-secondary btn-sm" data-debt-open="${escapeHtml(d.kind)}:${escapeHtml(d.id)}">Apri</button>
                  </div>
                </div>
              `).join('')}
            </div>
          `;
          debtsContainer.appendChild(block);
        });
    }

    // Monthly table
    $('rep-monthly-year-label').textContent = year === 'all' ? 'Tutti gli anni' : `Anno ${year}`;
    const monthlyTbody = $('rep-monthly-tbody');
    monthlyTbody.innerHTML = '';

    MONTHS_IT.forEach((mName, idx) => {
      const mCode = String(idx + 1).padStart(2, '0');
      if (month !== 'all' && month !== mCode) return;
      const mDocs = yearScopedRevenue.filter((e) => String(e.date || '').slice(5, 7) === mCode);
      const mTotal = round2(mDocs.reduce((s, e) => s + e.total, 0));
      const mPaid = round2(mDocs.reduce((s, e) => s + e.paid, 0));
      const mDebt = round2(mDocs.reduce((s, e) => s + e.balance, 0));
      const mDeliv = mDocs.filter((e) => e.delivered).length;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${mName}</strong></td>
        <td>${mDocs.length}</td>
        <td>${mDeliv}/${mDocs.length}</td>
        <td class="text-right">${formatEuro(mTotal)}</td>
        <td class="text-right text-success">${formatEuro(mPaid)}</td>
        <td class="text-right ${mDebt > 0.009 ? 'text-danger' : 'muted'}"><strong>${formatEuro(mDebt)}</strong></td>
      `;
      monthlyTbody.appendChild(tr);
    });

    // Per-Client table
    const cliTbody = $('rep-clients-tbody');
    cliTbody.innerHTML = '';
    const byClient = new Map();
    filteredRevenue.forEach((e) => {
      if (!byClient.has(e.clientKey)) {
        byClient.set(e.clientKey, { key: e.clientKey, name: e.clientName, count: 0, total: 0, paid: 0, debt: 0 });
      }
      const row = byClient.get(e.clientKey);
      row.count += 1;
      row.total = round2(row.total + e.total);
      row.paid = round2(row.paid + e.paid);
      row.debt = round2(row.debt + e.balance);
    });

    if (byClient.size === 0) {
      cliTbody.innerHTML = '<tr><td colspan="6" class="text-center muted" style="padding:20px;">Nessuna commessa o contratto nel periodo.</td></tr>';
    } else {
      [...byClient.values()]
        .sort((a, b) => b.total - a.total)
        .forEach((r) => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td><strong>${escapeHtml(r.name)}</strong></td>
            <td>${r.count}</td>
            <td class="text-right nowrap">${formatEuro(r.total)}</td>
            <td class="text-right nowrap text-success">${formatEuro(r.paid)}</td>
            <td class="text-right nowrap ${r.debt > 0.009 ? 'text-danger' : 'muted'}"><strong>${formatEuro(r.debt)}</strong></td>
            <td class="text-right">
              <button type="button" class="btn btn-secondary btn-sm" data-open-ledger="${escapeHtml(r.key)}">Conto &amp; Acconti</button>
            </td>
          `;
          cliTbody.appendChild(tr);
        });
    }
  }

  function handleReportTableOrDebtAction(e) {
    const openLedgerBtn = e.target.closest('button[data-open-ledger]');
    if (openLedgerBtn) {
      selectClientInReports(openLedgerBtn.dataset.openLedger, { scrollToLedger: true });
      return;
    }

    const quickDepBtn = e.target.closest('button[data-quick-deposit]');
    if (quickDepBtn) {
      const [cKey, target] = quickDepBtn.dataset.quickDeposit.split('|');
      selectClientInReports(cKey, { scrollToLedger: true, preselectTarget: target });
      return;
    }

    const ledgerDepBtn = e.target.closest('button[data-ledger-deposit]');
    if (ledgerDepBtn) {
      const target = ledgerDepBtn.dataset.ledgerDeposit;
      if ($('ledger-pay-target')) $('ledger-pay-target').value = target;
      if ($('ledger-pay-box')) {
        $('ledger-pay-box').classList.remove('hidden');
        $('ledger-pay-box').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if ($('ledger-pay-amount')) $('ledger-pay-amount').focus();
      return;
    }

    const ledgerPrintBtn = e.target.closest('button[data-ledger-print]');
    if (ledgerPrintBtn) {
      const job = state.history.find((j) => j.id === ledgerPrintBtn.dataset.ledgerPrint);
      if (job) printQuote(job, 'client');
      return;
    }

    const settleClientBtn = e.target.closest('button[data-settle-client]');
    if (settleClientBtn) {
      const cKey = settleClientBtn.dataset.settleClient;
      const openDocs = getActiveRevenueEntries().filter((d) => d.clientKey === cKey && d.balance > 0.009);
      const totDebt = round2(openDocs.reduce((s, d) => s + d.balance, 0));
      if (totDebt <= 0.009) return;
      const cName = openDocs[0]?.clientName || 'questo cliente';
      if (!confirm(`Saldare tutto il debito accumulato di ${cName} (${formatEuro(totDebt)} su ${openDocs.length} commesse/contratti)?`)) return;
      const res = recordClientPayment(cKey, {
        amount: totDebt,
        date: todayISO(),
        method: 'Contanti',
        note: 'Saldo totale debito accumulato',
        target: 'auto'
      });
      if (res.appliedTotal > 0) {
        showToast(`Saldato tutto il debito di ${cName}: ${formatEuro(res.appliedTotal)}`);
        renderOrders();
        renderReports();
      }
      return;
    }

    const delPayBtn = e.target.closest('button[data-del-pay]');
    if (delPayBtn) {
      const [kind, docId, payId] = delPayBtn.dataset.delPay.split('|');
      if (!confirm('Eliminare questo pagamento dallo storico e riaprire il relativo residuo?')) return;
      if (deletePaymentEntry(kind, docId, payId)) {
        showToast('Pagamento stornato dallo storico');
        renderOrders();
        renderReports();
      }
      return;
    }

    const promoteBtn = e.target.closest('button[data-sr-promote]');
    if (promoteBtn) {
      promoteQuoteToOrder(promoteBtn.dataset.srPromote);
      renderReports();
      return;
    }

    const payBtn = e.target.closest('button[data-debt-pay]');
    if (payBtn) {
      const [kind, id] = payBtn.dataset.debtPay.split(':');
      const method = ($('ledger-pay-method') && $('ledger-pay-method').value) || 'Contanti';
      const payDate = ($('ledger-pay-date') && $('ledger-pay-date').value) || todayISO();
      if (kind === 'commessa') {
        const job = state.history.find((j) => j.id === id);
        if (job) {
          const bal = getJobBalance(job);
          if (bal > 0.009) {
            addPaymentToDoc('commessa', job.id, {
              amount: bal,
              date: payDate,
              method,
              note: 'Saldo commessa'
            });
          }
          showToast(`Saldata commessa ${job.orderCode}`);
        }
      } else if (kind === 'contratto') {
        const ctr = state.contracts.find((c) => c.id === id);
        if (ctr) {
          const t = computeContractTotals(ctr);
          if (t.balance > 0.009) {
            addPaymentToDoc('contratto', ctr.id, {
              amount: t.balance,
              date: payDate,
              method,
              note: 'Saldo finale'
            });
          }
          showToast(`Saldato contratto ${ctr.contractNumber}`);
        }
      }
      renderOrders();
      renderReports();
      return;
    }

    const openBtn = e.target.closest('button[data-debt-open]');
    if (openBtn) {
      const [kind, id] = openBtn.dataset.debtOpen.split(':');
      if (kind === 'preventivo' || kind === 'commessa') {
        const job = state.history.find((j) => j.id === id);
        if (job) loadJobIntoCalculator(job);
      } else if (kind === 'contratto') {
        openContractInEditor(id);
        switchTab('contracts');
      }
    }
  }

  function handleLedgerAddPayment() {
    const clientKey = $('rep-client').value;
    if (!clientKey || clientKey === 'all') {
      showToast('Seleziona prima un cliente');
      return;
    }
    const amount = round2(num($('ledger-pay-amount').value, 0));
    if (amount <= 0.009) {
      showToast('Inserisci un importo valido maggiore di 0 €');
      $('ledger-pay-amount').focus();
      return;
    }
    const date = $('ledger-pay-date').value || todayISO();
    const method = $('ledger-pay-method').value || 'Contanti';
    const note = ($('ledger-pay-note').value || '').trim();
    const target = $('ledger-pay-target').value || 'auto';

    const res = recordClientPayment(clientKey, { amount, date, method, note, target });
    if (res.appliedTotal <= 0.009) {
      showToast('Nessun debito aperto da coprire per questo cliente');
      return;
    }

    $('ledger-pay-amount').value = '';
    $('ledger-pay-note').value = '';
    renderOrders();
    renderReports();
    showToast(`Registrato incasso di ${formatEuro(res.appliedTotal)} (${res.affectedCodes.join(', ')})`);
  }

  function handleLedgerSettleAll() {
    const clientKey = $('rep-client').value;
    if (!clientKey || clientKey === 'all') return;
    const openDocs = getActiveRevenueEntries().filter((d) => d.clientKey === clientKey && d.balance > 0.009);
    const totDebt = round2(openDocs.reduce((s, d) => s + d.balance, 0));
    if (totDebt <= 0.009) {
      showToast('Il cliente non ha debiti aperti');
      return;
    }
    const clientName = openDocs[0]?.clientName || 'questo cliente';
    const date = $('ledger-pay-date').value || todayISO();
    const method = $('ledger-pay-method').value || 'Contanti';
    const note = ($('ledger-pay-note').value || '').trim() || 'Saldo totale debito accumulato';

    if (!confirm(`Confermi il saldo totale del debito accumulato di ${clientName}: ${formatEuro(totDebt)} (${method}, ${formatDateIT(date)})?`)) {
      return;
    }

    const res = recordClientPayment(clientKey, { amount: totDebt, date, method, note, target: 'auto' });
    $('ledger-pay-amount').value = '';
    $('ledger-pay-note').value = '';
    renderOrders();
    renderReports();
    showToast(`Saldato tutto il debito di ${clientName}: ${formatEuro(res.appliedTotal)}`);
  }

  // ================= Print / PDF =================

  function printQuote(job, mode = 'client') {
    const isInternal = mode === 'internal';
    const isOrder = job.stage === 'commessa';
    const shop = state.settings.shopName || 'SogniIncisi';
    const sheet = $('print-sheet');
    const cli = getClientById(job.clientId);
    const paidAmt = getJobPaidAmount(job);
    const bal = getJobBalance(job);
    const qty = Math.max(1, num(job.qty, 1));
    const calcTotal = job.calculatedTotal != null ? num(job.calculatedTotal) : num(job.grandTotal);
    const isCustom = Boolean(job.hasCustomFinalTotal && job.customFinalTotal != null);
    const finalTotal = num(job.grandTotal);
    const unitFinal = finalTotal / qty;

    const extrasList = Array.isArray(job.extraComponents) ? job.extraComponents : [];
    const phasesList = Array.isArray(job.workPhases) ? job.workPhases : [];

    if (!isInternal) {
      // STAMPA COMMESSA / CLIENTE: solo descrizione voci (materiale, componenti extra, laser, fasi di lavoro) SENZA prezzi singoli;
      // solo prezzo finale del lavoro diviso per gli oggetti ordinati.
      const workItems = [];
      workItems.push(`
        <tr>
          <td>
            <strong>Supporto Materiale:</strong> ${escapeHtml(job.materialLabel)}
            ${job.pieceW && job.pieceH ? `<br><small>Dimensione singolo oggetto: ${formatNumber(job.pieceW, 1)} × ${formatNumber(job.pieceH, 1)} cm</small>` : ''}
          </td>
        </tr>
      `);

      extrasList.forEach((ec) => {
        workItems.push(`
          <tr>
            <td><strong>Componente / Materiale:</strong> ${escapeHtml(ec.clientLabel || ec.name)}</td>
          </tr>
        `);
      });

      if (job.cutEnabled) {
        workItems.push(`
          <tr>
            <td>
              <strong>Lavorazione Taglio Laser CO2</strong>
              ${job.cutNotes ? `<br><small>${escapeHtml(job.cutNotes)}</small>` : ''}
            </td>
          </tr>
        `);
      }

      if (job.engraveEnabled) {
        workItems.push(`
          <tr>
            <td>
              <strong>Lavorazione Incisione Laser CO2</strong>
              ${job.engraveNotes ? `<br><small>${escapeHtml(job.engraveNotes)}</small>` : ''}
            </td>
          </tr>
        `);
      }

      if (num(job.setupCost) > 0) {
        workItems.push(`
          <tr>
            <td><strong>Preparazione file e piazzamento macchina</strong></td>
          </tr>
        `);
      }

      if (phasesList.length > 0) {
        phasesList.forEach((p, i) => {
          workItems.push(`
            <tr>
              <td><strong>Lavorazione / Fase ${i + 1}:</strong> ${escapeHtml(p.name)}</td>
            </tr>
          `);
        });
      } else if (job.assemblyEnabled) {
        workItems.push(`
          <tr>
            <td>
              <strong>Montaggio, finitura e accessori</strong>
              ${job.assemblyNotes ? `<br><small>${escapeHtml(job.assemblyNotes)}</small>` : ''}
            </td>
          </tr>
        `);
      }

      sheet.innerHTML = `
        <div class="print-doc">
          <div class="print-contract-bar"><div class="bar-left"></div><div class="bar-right"></div></div>
          <div class="print-header">
            <div>
              <h1>${escapeHtml(shop)}</h1>
              <div>${isOrder ? 'SCHEDA COMMESSA LAVORAZIONE LASER CO2' : 'PROPOSTA LAVORAZIONE LASER CO2'}</div>
              ${state.settings.shopDetails ? `<small>${escapeHtml(state.settings.shopDetails)}</small>` : ''}
            </div>
            <div style="text-align:right">
              <div><strong>Rif.:</strong> ${escapeHtml(isOrder ? (job.orderCode || '') : (job.quoteCode || ''))}</div>
              <div><strong>Data:</strong> ${escapeHtml(formatDateIT(job.date || todayISO()))}</div>
              <div><strong>Oggetti ordinati:</strong> ${qty} pz</div>
              ${isOrder ? `<div><strong>Stato:</strong> ${job.delivered ? 'Consegnato' : 'Da consegnare'} · ${bal <= 0.009 ? 'Pagato' : 'Da saldare'}</div>` : ''}
            </div>
          </div>

          <div class="print-meta">
            <div><strong>Progetto / Lavorazione:</strong> ${escapeHtml(job.jobName)}</div>
            <div><strong>Cliente:</strong> ${escapeHtml(job.client || '—')}${cli && cli.phone ? ' · ' + escapeHtml(cli.phone) : ''}</div>
            <div><strong>Materiale:</strong> ${escapeHtml(job.materialLabel)}</div>
            <div><strong>Quantità ordinata:</strong> ${qty} pz</div>
          </div>

          <table class="print-table">
            <thead>
              <tr><th>Descrizione Materiale e Lavorazioni Eseguite</th></tr>
            </thead>
            <tbody>${workItems.join('')}</tbody>
          </table>

          <div class="print-totals">
            <div class="pt-row"><span>Oggetti ordinati</span><span><strong>${qty} pz</strong></span></div>
            <div class="pt-row"><span>Prezzo unitario (${qty} pz)</span><span><strong>${formatEuro(unitFinal)} / pz</strong></span></div>
            <div class="pt-row pt-grand"><span>PREZZO FINALE</span><span>${formatEuro(finalTotal)}</span></div>
            ${job.vatEnabled ? `<div class="pt-row"><span style="font-size:9.5pt;color:#555;">Comprensivo di IVA ${job.vatRate}%</span><span></span></div>` : ''}
            ${paidAmt > 0 ? `<div class="pt-row"><span>Versato / Acconto</span><span>${formatEuro(paidAmt)}</span></div>` : ''}
            ${isOrder && bal > 0.009 ? `<div class="pt-row"><span><strong>Residuo da saldare</strong></span><span><strong>${formatEuro(bal)}</strong></span></div>` : ''}
          </div>

          ${job.notes ? `<p style="margin-top:16px;"><strong>Note:</strong> ${escapeHtml(job.notes)}</p>` : ''}
        </div>
      `;
      window.print();
      return;
    }

    // SCHEDA INTERNA / PREVENTIVO COMPLETO: dati prodotto, prezzi acquisto, componenti extra, fasi pianificate, spese, totale dopo rincaro e prezzo finale
    const rows = [];
    rows.push(`
      <tr>
        <td>
          <strong>Supporto: ${escapeHtml(job.materialLabel)}</strong>${job.isCustomMaterial ? ' <small>(Occasionale / fuori magazzino)</small>' : ''}
          <br><small>Formato lastra: ${formatNumber(job.sheetW || 90, 0)} × ${formatNumber(job.sheetH || 60, 0)} cm · Prezzo acquisto foglio: ${formatEuro(job.sheetBuyPrice || 0)}</small>
          <br><small>Consumo: ${formatNumber(job.sheetsEquivalent, 2)} lastre (${formatNumber(job.totalAreaCm2, 0)} cm²) · Acquisto utilizzato: ${formatEuro(job.matBuyTotal)} + rincaro ${job.markupPct}%</small>
        </td>
        <td class="num">${formatEuro(job.matSellTotal)}</td>
      </tr>
    `);

    extrasList.forEach((ec) => {
      rows.push(`
        <tr>
          <td>
            <strong>Componente Extra: ${escapeHtml(ec.name)}</strong>
            <br><small>${escapeHtml(ec.badge || '')} · Costo acquisto: ${formatEuro(ec.buyTotal)} + rincaro ${formatNumber(ec.markupPct || 0, 0)}%</small>
          </td>
          <td class="num">${formatEuro(ec.sellTotal)}</td>
        </tr>
      `);
    });

    if (job.cutEnabled && job.cutTotalCost > 0) {
      rows.push(`
        <tr>
          <td>
            <strong>Taglio Laser CO2</strong> (${formatMinutes(job.totalCutMinutes)})
            ${job.cutNotes ? `<br><small>Parametri: ${escapeHtml(job.cutNotes)}</small>` : ''}
            <br><small>Tariffa: ${formatEuro(job.cutRate)}/min</small>
          </td>
          <td class="num">${formatEuro(job.cutTotalCost)}</td>
        </tr>
      `);
    }

    if (job.engraveEnabled && job.engraveTotalCost > 0) {
      rows.push(`
        <tr>
          <td>
            <strong>Incisione Laser CO2</strong> (${formatMinutes(job.totalEngraveMinutes)})
            ${job.engraveNotes ? `<br><small>Parametri: ${escapeHtml(job.engraveNotes)}</small>` : ''}
            <br><small>Tariffa: ${formatEuro(job.engraveRate)}/min</small>
          </td>
          <td class="num">${formatEuro(job.engraveTotalCost)}</td>
        </tr>
      `);
    }

    if (job.setupCost > 0) {
      rows.push(`
        <tr>
          <td><strong>Preparazione file e piazzamento macchina</strong></td>
          <td class="num">${formatEuro(job.setupCost)}</td>
        </tr>
      `);
    }

    if (phasesList.length > 0) {
      phasesList.forEach((p, idx) => {
        rows.push(`
          <tr>
            <td>
              <strong>Fase ${idx + 1}: ${escapeHtml(p.name)}</strong>
              <br><small>Tempo: ${formatMinutes(p.totalMinutes)} (${p.scope === 'per-piece' ? formatNumber(p.minutes, 1) + ' min/pz' : 'totale lotto'}) · Tariffa: ${formatEuro(p.rateHour)}/ora</small>
            </td>
            <td class="num">${formatEuro(p.cost)}</td>
          </tr>
        `);
      });
    } else if (job.assemblyEnabled && job.assemblyTotalCost > 0) {
      rows.push(`
        <tr>
          <td>
            <strong>Montaggio, finitura e accessori</strong>
            ${job.assemblyNotes ? `<br><small>${escapeHtml(job.assemblyNotes)}</small>` : ''}
            <br><small>Manodopera: ${formatMinutes(job.totalAssemblyMinutes)} (${formatEuro(job.assemblyLaborCost)}) + Extra acquistati: ${formatEuro(job.assemblyExtraCost)}</small>
          </td>
          <td class="num">${formatEuro(job.assemblyTotalCost)}</td>
        </tr>
      `);
    }

    const extrasBuySum = num(job.extrasBuyTotal, num(job.assemblyExtraCost, 0));

    sheet.innerHTML = `
      <div class="print-doc">
        <div class="print-contract-bar"><div class="bar-left"></div><div class="bar-right"></div></div>
        <div class="print-header">
          <div>
            <h1>${escapeHtml(shop)}</h1>
            <div>SCHEDA PREVENTIVO INTERNO — PRODOTTI, FASI, SPESE &amp; RINCARO</div>
            ${state.settings.shopDetails ? `<small>${escapeHtml(state.settings.shopDetails)}</small>` : ''}
          </div>
          <div style="text-align:right">
            <div><strong>Rif.:</strong> ${escapeHtml(isOrder ? (job.orderCode || '') : (job.quoteCode || ''))}</div>
            <div><strong>Data:</strong> ${escapeHtml(formatDateIT(job.date || todayISO()))}</div>
            <div><strong>Quantità:</strong> ${qty} pz</div>
          </div>
        </div>

        <div class="print-meta">
          <div><strong>Progetto:</strong> ${escapeHtml(job.jobName)}</div>
          <div><strong>Cliente:</strong> ${escapeHtml(job.client || '—')}${cli && cli.phone ? ' · ' + escapeHtml(cli.phone) : ''}</div>
          <div><strong>Supporto:</strong> ${escapeHtml(job.materialLabel)}</div>
          <div><strong>Tempo Laser / Fasi:</strong> ${formatMinutes(job.totalLaserMinutes)} / ${formatMinutes(job.totalAssemblyMinutes)}</div>
        </div>

        <table class="print-table">
          <thead>
            <tr><th>Descrizione prodotti, componenti extra &amp; fasi pianificate (con rincaro)</th><th class="num">Importo</th></tr>
          </thead>
          <tbody>${rows.join('')}</tbody>
        </table>

        <div class="print-totals">
          <div class="pt-row"><span>Totale Spese (costi vivi)</span><span>${formatEuro(job.rawDirectCost)}</span></div>
          <div class="pt-row"><span>Subtotale lavorazioni</span><span>${formatEuro(job.subtotal)}</span></div>
          ${job.discountPct > 0 ? `<div class="pt-row"><span>Sconto (${job.discountPct}%)</span><span>- ${formatEuro(job.discountValue)}</span></div>` : ''}
          ${job.vatEnabled ? `<div class="pt-row"><span>IVA (${job.vatRate}%)</span><span>${formatEuro(job.vatValue)}</span></div>` : ''}
          <div class="pt-row"><span>Totale dopo il Rincaro</span><span><strong>${formatEuro(calcTotal)}</strong></span></div>
          <div class="pt-row pt-grand"><span>PREZZO FINALE${isCustom ? ' (MOD.)' : ''}</span><span>${formatEuro(finalTotal)}</span></div>
          <div class="pt-row"><span>Prezzo unitario (${qty} pz)</span><span><strong>${formatEuro(unitFinal)} / pz</strong></span></div>
        </div>

        ${job.notes ? `<p style="margin-top:16px;"><strong>Note:</strong> ${escapeHtml(job.notes)}</p>` : ''}

        <div class="print-internal-box">
          <strong>Riepilogo Spese e Margine Interno (non consegnare al cliente)</strong><br>
          Acquisto supporto: ${formatEuro(job.matBuyTotal)} ·
          Acquisto componenti extra: ${formatEuro(extrasBuySum)} ·
          Costo vivo macchina CO2: ${formatEuro(job.machineRawCost)}<br>
          <strong>Totale spese: ${formatEuro(job.rawDirectCost)}</strong> —
          <strong>Totale dopo rincaro: ${formatEuro(calcTotal)}</strong> —
          <strong>Margine lordo reale: ${formatEuro(job.grossProfit)} (${formatNumber(job.marginPct, 1)}%)</strong>
        </div>
      </div>
    `;
    window.print();
  }

  function printContractColor(ctr) {
    const t = computeContractTotals(ctr);
    const c = ctr.customer || {};
    const shop = state.settings.shopName || 'SogniIncisi';
    const subtitle = state.settings.shopSubtitle || 'Taglio Laser CO2 · Incisioni Personalizzate';
    const sheet = $('print-sheet');

    const itemsRows = (ctr.items || [])
      .filter((it) => it.description || num(it.unit_price) > 0)
      .map((it) => {
        const lineTot = Math.max(0, num(it.quantity)) * Math.max(0, num(it.unit_price));
        return `
          <tr>
            <td>${escapeHtml(it.description || 'Lavorazione laser')}</td>
            <td class="num">${num(it.quantity, 1)}</td>
            <td class="num">${formatEuro(num(it.unit_price))}</td>
            <td class="num"><strong>${formatEuro(lineTot)}</strong></td>
          </tr>
        `;
      }).join('');

    const depositsHtml = (ctr.deposits && ctr.deposits.length > 0)
      ? `<div style="margin-top:12px;">
          <strong>Acconti e Pagamenti registrati:</strong>
          <ul style="margin:6px 0 0 18px;padding:0;font-size:10pt;">
            ${ctr.deposits.map((d) => `<li>${formatDateIT(d.date)} — <strong>${formatEuro(num(d.amount))}</strong>${d.note ? ' (' + escapeHtml(d.note) + ')' : ''}</li>`).join('')}
          </ul>
        </div>`
      : '';

    sheet.innerHTML = `
      <div class="print-doc">
        <div class="print-contract-bar"><div class="bar-left"></div><div class="bar-right"></div></div>
        <div class="print-header">
          <div>
            <h1>${escapeHtml(shop)}</h1>
            <div style="color:#b91c1c;font-weight:700;">${escapeHtml(subtitle)}</div>
            ${state.settings.shopDetails ? `<small>${escapeHtml(state.settings.shopDetails)}</small>` : ''}
          </div>
          <div style="text-align:right;">
            <div style="font-weight:800;font-size:13pt;">CONTRATTO DI LAVORAZIONE</div>
            <div><strong>N°:</strong> ${escapeHtml(ctr.contractNumber || '—')}</div>
            <div><strong>Data Stipula:</strong> ${formatDateIT(ctr.contractDate)}</div>
          </div>
        </div>

        <div class="print-contract-box">
          <div class="print-info-card">
            <h4>Dati Cliente</h4>
            <div><strong>${escapeHtml(c.name || '—')}</strong></div>
            ${c.address || c.city ? `<div>${escapeHtml([c.address, c.city].filter(Boolean).join(', '))}</div>` : ''}
            ${c.phone ? `<div>Tel: ${escapeHtml(c.phone)}</div>` : ''}
            ${c.email ? `<div>Email: ${escapeHtml(c.email)}</div>` : ''}
            ${c.vat ? `<div>P.IVA: ${escapeHtml(c.vat)}</div>` : ''}
            ${c.fiscal ? `<div>C.F.: ${escapeHtml(c.fiscal)}</div>` : ''}
            ${c.sdi ? `<div>SDI: ${escapeHtml(c.sdi)}</div>` : ''}
          </div>
          <div class="print-info-card">
            <h4>Dettagli Consegna &amp; Stato</h4>
            <div><strong>Consegna Prevista:</strong> ${formatDateIT(ctr.deliveryDate)}</div>
            <div><strong>Luogo Consegna:</strong> ${escapeHtml(ctr.deliveryLocation || c.destination || 'Ritiro in laboratorio')}</div>
            <div><strong>Stato Lavoro:</strong> ${ctr.completed ? 'Consegnato / Completato' : escapeHtml(ctr.status || 'Confermato')}</div>
            <div><strong>Stato Pagamento:</strong> ${t.balance <= 0.009 ? 'Saldato' : 'Residuo da saldare: ' + formatEuro(t.balance)}</div>
          </div>
        </div>

        <table class="print-table">
          <thead>
            <tr><th>Descrizione Lavorazione / Fornitura</th><th class="num">Q.tà</th><th class="num">Prezzo Unit.</th><th class="num">Importo</th></tr>
          </thead>
          <tbody>${itemsRows || '<tr><td colspan="4">Nessuna voce inserita</td></tr>'}</tbody>
        </table>

        <div class="print-totals">
          <div class="pt-row"><span>Totale Voci</span><span>${formatEuro(t.itemsTotal)}</span></div>
          ${t.discount > 0 ? `<div class="pt-row"><span>Sconto</span><span>- ${formatEuro(t.discount)}</span></div>` : ''}
          ${ctr.vatEnabled ? `<div class="pt-row"><span>IVA (${ctr.vatRate}%)</span><span>${formatEuro(t.vatValue)}</span></div>` : ''}
          <div class="pt-row pt-grand"><span>TOTALE CONTRATTO</span><span>${formatEuro(t.finalTotal)}</span></div>
          <div class="pt-row"><span>Acconti / Pagato</span><span>${formatEuro(t.paidTotal)}</span></div>
          <div class="pt-row"><span><strong>SALDO RESIDUO</strong></span><span><strong>${formatEuro(t.balance)}</strong></span></div>
        </div>

        ${depositsHtml}
        ${ctr.notes ? `<p style="margin-top:16px;"><strong>Note e Condizioni:</strong><br>${escapeHtml(ctr.notes).replace(/\n/g, '<br>')}</p>` : ''}

        <div class="print-signatures">
          <div>
            <div><strong>Per il Laboratorio (${escapeHtml(shop)})</strong></div>
            <div class="print-sig-line">Timbro e Firma</div>
          </div>
          <div>
            <div><strong>Per Accettazione Cliente (${escapeHtml(c.name || '')})</strong></div>
            <div class="print-sig-line">Firma Cliente</div>
          </div>
        </div>
      </div>
    `;
    window.print();
  }

  function printCurrentReport() {
    const year = $('rep-year').value;
    const month = $('rep-month').value;
    const clientSel = $('rep-client');
    const clientKey = clientSel.value;
    const clientLabel = clientSel.options[clientSel.selectedIndex]?.textContent || 'Tutti i clienti';
    const periodLabel = `${month === 'all' ? 'Tutti i mesi' : MONTHS_IT[parseInt(month, 10) - 1]} · ${year === 'all' ? 'Tutti gli anni' : year}`;

    // Build clean print-ready client summary rows (without UI action column)
    const cliRowsHtml = [...$('rep-clients-tbody').querySelectorAll('tr')].map((tr) => {
      const tds = [...tr.querySelectorAll('td')];
      if (tds.length < 5) return tr.outerHTML;
      return `<tr>${tds.slice(0, 5).map((td) => td.outerHTML).join('')}</tr>`;
    }).join('');

    let clientLedgerPrintHtml = '';
    if (clientKey && clientKey !== 'all') {
      const cDocs = getActiveRevenueEntries().filter((e) => e.clientKey === clientKey);
      const cPays = getClientPaymentHistory(clientKey);
      const totD = round2(cDocs.reduce((s, d) => s + d.total, 0));
      const paidD = round2(cDocs.reduce((s, d) => s + d.paid, 0));
      const balD = round2(cDocs.reduce((s, d) => s + d.balance, 0));

      clientLedgerPrintHtml = `
        <h3>Estratto Conto Cliente: ${escapeHtml(clientLabel)}</h3>
        <div class="print-meta">
          <div><strong>Totale Commesse/Contratti:</strong> ${formatEuro(totD)} (${cDocs.length} doc.)</div>
          <div><strong>Totale Incassato:</strong> ${formatEuro(paidD)}</div>
          <div><strong>Debito Residuo:</strong> ${formatEuro(balD)}</div>
          <div><strong>Movimenti Pagamento:</strong> ${cPays.length}</div>
        </div>
        <table class="print-table">
          <thead>
            <tr><th>Codice</th><th>Data</th><th>Lavorazione</th><th class="num">Totale</th><th class="num">Incassato</th><th class="num">Residuo</th></tr>
          </thead>
          <tbody>
            ${cDocs.length > 0 ? cDocs.map((d) => `
              <tr>
                <td>${escapeHtml(d.code)}</td>
                <td>${formatDateIT(d.date)}</td>
                <td>${escapeHtml(d.refLabel)}</td>
                <td class="num">${formatEuro(d.total)}</td>
                <td class="num">${formatEuro(d.paid)}</td>
                <td class="num"><strong>${formatEuro(d.balance)}</strong></td>
              </tr>
            `).join('') : '<tr><td colspan="6">Nessuna commessa registrata</td></tr>'}
          </tbody>
        </table>
        <h3>Storico Acconti &amp; Saldi — ${escapeHtml(clientLabel)}</h3>
        <table class="print-table">
          <thead>
            <tr><th>Data</th><th>Tipo</th><th>Documento</th><th>Metodo / Note</th><th class="num">Importo</th></tr>
          </thead>
          <tbody>
            ${cPays.length > 0 ? cPays.map((p) => `
              <tr>
                <td>${formatDateIT(p.date)}</td>
                <td>${p.type === 'saldo' ? 'Saldo' : 'Acconto'}</td>
                <td>${escapeHtml(p.docCode)} · ${escapeHtml(p.docTitle)}</td>
                <td>${escapeHtml(p.method)}${p.note ? ' · ' + escapeHtml(p.note) : ''}</td>
                <td class="num"><strong>${formatEuro(p.amount)}</strong></td>
              </tr>
            `).join('') : '<tr><td colspan="5">Nessun pagamento registrato</td></tr>'}
          </tbody>
        </table>
      `;
    }

    const sheet = $('print-sheet');
    sheet.innerHTML = `
      <div class="print-doc">
        <div class="print-contract-bar"><div class="bar-left"></div><div class="bar-right"></div></div>
        <div class="print-header">
          <div>
            <h1>${escapeHtml(state.settings.shopName || 'SogniIncisi')}</h1>
            <div>RESOCONTO CONTABILE, GRAFICI E DEBITI CLIENTI</div>
          </div>
          <div style="text-align:right;">
            <div><strong>Periodo:</strong> ${escapeHtml(periodLabel)}</div>
            <div><strong>Cliente:</strong> ${escapeHtml(clientLabel)}</div>
            <div><strong>Stampato il:</strong> ${formatDateIT(todayISO())}</div>
          </div>
        </div>

        <div class="print-meta">
          <div><strong>Commesse &amp; Contratti:</strong> ${$('rep-kpi-total').textContent}</div>
          <div><strong>Totale Incassato:</strong> ${$('rep-kpi-paid').textContent}</div>
          <div><strong>Debiti da Saldare:</strong> ${$('rep-kpi-debt').textContent}</div>
          <div><strong>Consegnati:</strong> ${$('rep-kpi-delivered').textContent} (${$('rep-kpi-laser').textContent})</div>
        </div>

        ${clientLedgerPrintHtml}

        <h3>${escapeHtml($('chart-monthly-title').textContent)}</h3>
        <div style="margin-bottom:16px;">${$('chart-monthly-svg').innerHTML}</div>

        <h3>Riepilogo per Cliente</h3>
        <table class="print-table">
          <thead>
            <tr><th>Cliente</th><th>Doc.</th><th class="num">Totale</th><th class="num">Incassato</th><th class="num">Debito</th></tr>
          </thead>
          <tbody>${cliRowsHtml}</tbody>
        </table>

        <h3>Dettaglio Mensile (${escapeHtml($('rep-monthly-year-label').textContent)})</h3>
        <table class="print-table">
          <thead>
            <tr><th>Mese</th><th>Doc.</th><th>Cons.</th><th class="num">Totale</th><th class="num">Incassato</th><th class="num">Da Saldare</th></tr>
          </thead>
          <tbody>${$('rep-monthly-tbody').innerHTML}</tbody>
        </table>
      </div>
    `;
    window.print();
  }

  // ================= Settings & Backup =================

  function updateMachineCostPreview() {
    const powerW = Math.max(0, num($('set-power-w').value, 0));
    const kwh = Math.max(0, num($('set-kwh-cost').value, 0));
    const tubeCost = Math.max(0, num($('set-tube-cost').value, 0));
    const tubeHours = Math.max(1, num($('set-tube-hours').value, 3000));
    const perHour = (powerW / 1000) * kwh + tubeCost / tubeHours;
    const perMin = perHour / 60;
    $('set-machine-hour-cost').textContent = `${formatEuro(perHour)} / ora`;
    $('set-machine-min-cost').textContent = `€ ${formatNumber(perMin, 3)} / min`;
  }

  function fillSettingsForm() {
    $('set-power-w').value = state.settings.powerW;
    $('set-kwh-cost').value = state.settings.kwhCost;
    $('set-tube-cost').value = state.settings.tubeCost;
    $('set-tube-hours').value = state.settings.tubeHours;
    $('set-shop-name').value = state.settings.shopName || '';
    $('set-shop-subtitle').value = state.settings.shopSubtitle || '';
    $('set-shop-details').value = state.settings.shopDetails || '';
    $('set-default-cut').value = state.settings.defaultCutRate;
    $('set-default-engrave').value = state.settings.defaultEngraveRate;
    $('set-default-assembly').value = state.settings.defaultAssemblyRate;
    $('set-default-vat').value = state.settings.defaultVatRate;
    updateMachineCostPreview();
  }

  function handleSaveSettings() {
    state.settings = {
      shopName: $('set-shop-name').value.trim() || 'SogniIncisi',
      shopSubtitle: $('set-shop-subtitle').value.trim() || 'Taglio Laser CO2 · Incisioni Personalizzate',
      shopDetails: $('set-shop-details').value.trim(),
      powerW: Math.max(0, num($('set-power-w').value, 1200)),
      kwhCost: Math.max(0, num($('set-kwh-cost').value, 0.30)),
      tubeCost: Math.max(0, num($('set-tube-cost').value, 450)),
      tubeHours: Math.max(1, num($('set-tube-hours').value, 3000)),
      defaultCutRate: Math.max(0, num($('set-default-cut').value, 0.80)),
      defaultEngraveRate: Math.max(0, num($('set-default-engrave').value, 0.60)),
      defaultAssemblyRate: Math.max(0, num($('set-default-assembly').value, 25)),
      defaultVatRate: Math.max(0, num($('set-default-vat').value, 22))
    };
    saveSettings();
    updateMachineCostPreview();
    recalculate();
    showToast('Impostazioni salvate');
  }

  function exportBackup() {
    const payload = {
      app: 'SogniIncisi',
      version: 3,
      exportedAt: new Date().toISOString(),
      settings: state.settings,
      materials: state.materials,
      stockMovements: state.stockMovements,
      clients: state.clients,
      history: state.history,
      contracts: state.contracts,
      recipes: state.recipes
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sogniincisi-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup completo esportato (.json)');
  }

  function importBackup(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || !Array.isArray(data.materials)) throw new Error('Formato non valido');
        if (data.settings) state.settings = { ...DEFAULT_SETTINGS, ...data.settings };
        state.materials = data.materials.map(normalizeLoadedMaterial);
        if (Array.isArray(data.stockMovements)) state.stockMovements = data.stockMovements;
        if (Array.isArray(data.clients)) state.clients = data.clients;
        if (Array.isArray(data.history)) state.history = data.history.map(normalizeLoadedJob);
        if (Array.isArray(data.contracts)) state.contracts = data.contracts;
        if (Array.isArray(data.recipes)) state.recipes = data.recipes;

        saveSettings();
        saveMaterials();
        saveStockMovements();
        saveClients();
        saveHistory();
        saveContracts();
        saveRecipes();
        populateMaterialSelect();
        populateClientSelects();
        populateRecipeSelect();
        applySelectedMaterialDefaults();
        fillSettingsForm();
        renderMaterialsCatalog();
        renderClientsCatalog();
        renderQuotes();
        renderOrders();
        renderContractsSelectorAndList();
        renderReports();
        showToast('Backup completo importato con successo');
      } catch (_) {
        showToast('Errore: file di backup non valido');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  }

  function resetDefaultMaterials() {
    if (!confirm('Ripristinare i materiali predefiniti? I materiali attuali verranno sostituiti (clienti, preventivi, commesse e contratti restano intatti).')) {
      return;
    }
    state.materials = DEFAULT_MATERIALS.map((m) => ({ ...m }));
    saveMaterials();
    populateMaterialSelect();
    applySelectedMaterialDefaults();
    renderMaterialsCatalog();
    showToast('Materiali predefiniti ripristinati');
  }

  // ================= Event Wiring =================

  function bindEvents() {
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Home quick-action buttons & Brand click -> Home
    document.querySelectorAll('[data-home-go]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.homeGo));
    });
    const brandHome = $('brand-home-btn');
    if (brandHome) {
      brandHome.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        switchTab('home');
      });
    }

    // Calculator live inputs
    const calcInputIds = [
      'job-name', 'job-client', 'job-qty', 'job-date', 'calc-deduct-whole-sheet',
      'calc-cmat-name', 'calc-cmat-w', 'calc-cmat-h', 'calc-cmat-buy', 'calc-cmat-markup',
      'calc-piece-w', 'calc-piece-h', 'calc-waste-pct',
      'op-cut-enabled', 'cut-min', 'cut-sec', 'cut-rate', 'cut-notes',
      'op-engrave-enabled', 'engrave-min', 'engrave-sec', 'engrave-rate', 'engrave-notes',
      'setup-cost',
      'calc-discount', 'calc-vat-enabled', 'calc-vat-rate', 'calc-notes', 'calc-custom-final-total'
    ];
    calcInputIds.forEach((id) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener('input', recalculate);
      el.addEventListener('change', recalculate);
    });

    // Supporto principale: Da Magazzino vs Materiale Occasionale
    document.querySelectorAll('#mat-source-switch .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => setMaterialSource(btn.dataset.matSource));
    });

    // Modelli / Ricette Prodotto
    if ($('calc-recipe-select')) {
      $('calc-recipe-select').addEventListener('change', (e) => {
        if ($('btn-delete-recipe')) $('btn-delete-recipe').classList.toggle('hidden', !e.target.value);
      });
    }
    if ($('btn-load-recipe')) {
      $('btn-load-recipe').addEventListener('click', () => applyRecipeById($('calc-recipe-select')?.value));
    }
    if ($('btn-save-recipe')) {
      $('btn-save-recipe').addEventListener('click', saveCurrentAsRecipe);
    }
    if ($('btn-delete-recipe')) {
      $('btn-delete-recipe').addEventListener('click', deleteSelectedRecipe);
    }

    // Componenti Extra (Fogli A4/A3/Custom, Accessori a pezzo, Forfait)
    if ($('btn-add-extra-sheet')) $('btn-add-extra-sheet').addEventListener('click', () => addExtraComponent('sheet'));
    if ($('btn-add-extra-piece')) $('btn-add-extra-piece').addEventListener('click', () => addExtraComponent('per-piece'));
    if ($('btn-add-extra-fixed')) $('btn-add-extra-fixed').addEventListener('click', () => addExtraComponent('fixed'));

    if ($('extra-components-list')) {
      $('extra-components-list').addEventListener('input', (e) => {
        const inp = e.target.closest('[data-ec-field]');
        if (!inp) return;
        const card = inp.closest('.extra-comp-card');
        if (!card) return;
        const idx = parseInt(card.dataset.ecIdx, 10);
        const comp = state.extraComponents[idx];
        if (!comp) return;
        const field = inp.dataset.ecField;
        if (field === 'name' || field === 'manualSheets') {
          comp[field] = inp.value;
        } else if (field === 'sheetPreset') {
          comp.sheetPreset = inp.value;
          const preset = EXTRA_SHEET_PRESETS[inp.value];
          if (preset && inp.value !== 'custom') {
            comp.sheetW = preset.w;
            comp.sheetH = preset.h;
          }
          renderExtraComponents();
        } else {
          comp[field] = num(inp.value, 0);
        }
        recalculate();
      });
      $('extra-components-list').addEventListener('change', (e) => {
        const sel = e.target.closest('select[data-ec-field="sheetPreset"]');
        if (!sel) return;
        const card = sel.closest('.extra-comp-card');
        if (!card) return;
        const idx = parseInt(card.dataset.ecIdx, 10);
        const comp = state.extraComponents[idx];
        if (!comp) return;
        comp.sheetPreset = sel.value;
        const preset = EXTRA_SHEET_PRESETS[sel.value];
        if (preset && sel.value !== 'custom') {
          comp.sheetW = preset.w;
          comp.sheetH = preset.h;
        }
        renderExtraComponents();
        recalculate();
      });
      $('extra-components-list').addEventListener('click', (e) => {
        const del = e.target.closest('[data-ec-del]');
        if (!del) return;
        const idx = parseInt(del.dataset.ecDel, 10);
        state.extraComponents.splice(idx, 1);
        renderExtraComponents();
        recalculate();
      });
    }

    // Pianificazione Fasi di Lavoro
    if ($('btn-add-work-phase')) {
      $('btn-add-work-phase').addEventListener('click', () => addWorkPhase());
    }
    if ($('work-phases-list')) {
      $('work-phases-list').addEventListener('input', (e) => {
        const inp = e.target.closest('[data-wp-field]');
        if (!inp) return;
        const row = inp.closest('.work-phase-row');
        if (!row) return;
        const idx = parseInt(row.dataset.wpIdx, 10);
        const phase = state.workPhases[idx];
        if (!phase) return;
        const field = inp.dataset.wpField;
        phase[field] = (field === 'name' || field === 'scope') ? inp.value : num(inp.value, 0);
        recalculate();
      });
      $('work-phases-list').addEventListener('change', (e) => {
        const sel = e.target.closest('select[data-wp-field="scope"]');
        if (!sel) return;
        const row = sel.closest('.work-phase-row');
        if (!row) return;
        const idx = parseInt(row.dataset.wpIdx, 10);
        if (state.workPhases[idx]) {
          state.workPhases[idx].scope = sel.value;
          recalculate();
        }
      });
      $('work-phases-list').addEventListener('click', (e) => {
        const del = e.target.closest('[data-wp-del]');
        if (!del) return;
        const idx = parseInt(del.dataset.wpDel, 10);
        state.workPhases.splice(idx, 1);
        renderWorkPhases();
        recalculate();
      });
    }

    if ($('btn-reset-custom-total')) {
      $('btn-reset-custom-total').addEventListener('click', () => {
        if ($('calc-custom-final-total')) $('calc-custom-final-total').value = '';
        recalculate();
      });
    }

    $('job-client-select').addEventListener('change', () => {
      const cli = getClientById($('job-client-select').value);
      if (cli) $('job-client').value = cli.name;
      recalculate();
    });

    $('calc-material-select').addEventListener('change', applySelectedMaterialDefaults);

    document.querySelectorAll('#time-scope-switch .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => setTimeScope(btn.dataset.scope));
    });

    $('btn-reset-calc').addEventListener('click', () => resetCalculator(false));
    $('btn-cancel-edit-job').addEventListener('click', () => resetCalculator(false));
    $('btn-quick-add-material').addEventListener('click', () => openMaterialModal(null, true));
    $('btn-calc-new-client').addEventListener('click', () => openClientModal(null, 'calculator'));
    $('btn-save-quote').addEventListener('click', () => saveCurrentJob({ forceNew: false }));
    $('btn-direct-to-order').addEventListener('click', () => {
      saveCurrentJob({ targetStage: 'commessa', forceNew: false });
      switchTab('orders');
    });
    $('btn-save-job-as-new').addEventListener('click', () => saveCurrentJob({ targetStage: 'preventivo', forceNew: true }));
    $('btn-print-client').addEventListener('click', () => printQuote(state.lastCalculation || computeJob(), 'client'));
    $('btn-print-internal').addEventListener('click', () => printQuote(state.lastCalculation || computeJob(), 'internal'));
    $('btn-job-to-contract').addEventListener('click', () => {
      const saved = saveCurrentJob({ targetStage: 'commessa', forceNew: false });
      createContractFromJob(saved);
    });

    // Preventivi tab
    $('quotes-filter-material').addEventListener('change', renderQuotes);
    $('quotes-search').addEventListener('input', renderQuotes);
    $('quotes-tbody').addEventListener('click', handleQuotesAction);

    // Commesse tab
    $('orders-filter-status').addEventListener('change', renderOrders);
    $('orders-filter-material').addEventListener('change', renderOrders);
    $('orders-search').addEventListener('input', renderOrders);
    $('orders-tbody').addEventListener('change', handleOrdersChange);
    $('orders-tbody').addEventListener('click', handleOrdersAction);

    // Clients
    $('btn-add-client').addEventListener('click', () => openClientModal(null, 'catalog'));
    $('client-search').addEventListener('input', renderClientsCatalog);
    $('client-filter-debt').addEventListener('change', renderClientsCatalog);
    $('clients-list').addEventListener('click', handleClientCardAction);
    $('client-form').addEventListener('submit', handleClientFormSubmit);
    $('btn-close-client-modal').addEventListener('click', closeClientModal);
    $('btn-cancel-client').addEventListener('click', closeClientModal);
    $('client-modal').addEventListener('click', (e) => { if (e.target === $('client-modal')) closeClientModal(); });

    // Contracts
    $('contract-selector').addEventListener('change', (e) => openContractInEditor(e.target.value));
    $('btn-new-contract').addEventListener('click', () => openContractInEditor('new'));
    $('contracts-mini-list').addEventListener('click', (e) => {
      const item = e.target.closest('[data-ctr-open]');
      if (item) openContractInEditor(item.dataset.ctrOpen);
    });
    $('ctr-client-select').addEventListener('change', () => {
      const cli = getClientById($('ctr-client-select').value);
      if (cli) fillContractCustomerFields(cli);
      recalcContractUI();
    });
    $('btn-ctr-new-client').addEventListener('click', () => {
      const c = readContractCustomerFields();
      openClientModal(c.name ? c : null, 'contract');
    });

    const ctrInputIds = [
      'ctr-number', 'ctr-date', 'ctr-delivery-date', 'ctr-delivery-location', 'ctr-status',
      'ctr-completed', 'ctr-paid',
      'ctr-cust-name', 'ctr-cust-address', 'ctr-cust-city', 'ctr-cust-phone', 'ctr-cust-email',
      'ctr-cust-vat', 'ctr-cust-fiscal', 'ctr-cust-sdi', 'ctr-cust-destination',
      'ctr-discount', 'ctr-vat-enabled', 'ctr-vat-rate', 'ctr-override-total', 'ctr-notes'
    ];
    ctrInputIds.forEach((id) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener('input', recalcContractUI);
      el.addEventListener('change', recalcContractUI);
    });

    $('btn-ctr-add-item').addEventListener('click', () => {
      state.contractItems.push({ description: '', quantity: 1, unit_price: 0 });
      renderContractItems();
      recalcContractUI();
    });
    $('ctr-items-list').addEventListener('input', (e) => {
      const inp = e.target.closest('[data-ci-field]');
      if (!inp) return;
      const idx = parseInt(inp.dataset.idx, 10);
      const field = inp.dataset.ciField;
      if (!state.contractItems[idx]) return;
      state.contractItems[idx][field] = field === 'description' ? inp.value : num(inp.value, 0);
      const rowTotEl = inp.closest('.dyn-row').querySelector('.dyn-row-total');
      if (rowTotEl) {
        rowTotEl.textContent = formatEuro(Math.max(0, num(state.contractItems[idx].quantity)) * Math.max(0, num(state.contractItems[idx].unit_price)));
      }
      recalcContractUI();
    });
    $('ctr-items-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ci-del]');
      if (!btn) return;
      const idx = parseInt(btn.dataset.ciDel, 10);
      if (state.contractItems.length <= 1) state.contractItems = [{ description: '', quantity: 1, unit_price: 0 }];
      else state.contractItems.splice(idx, 1);
      renderContractItems();
      recalcContractUI();
    });
    $('btn-ctr-add-deposit').addEventListener('click', () => {
      state.contractDeposits.push({ date: todayISO(), amount: 0, note: 'Acconto' });
      renderContractDeposits();
      recalcContractUI();
    });
    $('btn-ctr-pay-balance').addEventListener('click', () => {
      const t = computeContractTotals(readContractDraft());
      if (t.balance <= 0.009) { showToast('Il contratto è già interamente saldato'); return; }
      state.contractDeposits.push({ date: todayISO(), amount: t.balance, note: 'Saldo finale' });
      $('ctr-paid').checked = true;
      renderContractDeposits();
      recalcContractUI();
      showToast(`Registrato saldo di ${formatEuro(t.balance)}`);
    });
    $('ctr-deposits-list').addEventListener('input', (e) => {
      const inp = e.target.closest('[data-cd-field]');
      if (!inp) return;
      const idx = parseInt(inp.dataset.idx, 10);
      const field = inp.dataset.cdField;
      if (!state.contractDeposits[idx]) return;
      state.contractDeposits[idx][field] = field === 'amount' ? num(inp.value, 0) : inp.value;
      recalcContractUI();
    });
    $('ctr-deposits-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cd-del]');
      if (!btn) return;
      state.contractDeposits.splice(parseInt(btn.dataset.cdDel, 10), 1);
      renderContractDeposits();
      recalcContractUI();
    });
    $('btn-save-contract').addEventListener('click', saveActiveContract);
    $('btn-print-contract').addEventListener('click', () => printContractColor(readContractDraft()));
    $('btn-delete-contract').addEventListener('click', () => {
      if (state.activeContractId === 'new') return;
      if (confirm('Eliminare definitivamente questo contratto?')) {
        state.contracts = state.contracts.filter((c) => c.id !== state.activeContractId);
        state.history.forEach((j) => { if (j.linkedContractId === state.activeContractId) j.linkedContractId = null; });
        saveHistory();
        saveContracts();
        openContractInEditor('new');
        showToast('Contratto eliminato');
      }
    });

    // Magazzino Fogli: Carico, Scarico & Import CSV
    $('btn-add-material').addEventListener('click', () => openMaterialModal(null, false));
    $('btn-new-purchase').addEventListener('click', () => openPurchaseModal(null));
    $('btn-new-unload').addEventListener('click', () => openUnloadModal(null));
    $('unl-material').addEventListener('change', updateUnloadPreview);
    $('unl-qty').addEventListener('input', updateUnloadPreview);
    $('unload-form').addEventListener('submit', handleUnloadSubmit);
    $('btn-close-unload-modal').addEventListener('click', closeUnloadModal);
    $('btn-cancel-unload').addEventListener('click', closeUnloadModal);
    $('unload-modal').addEventListener('click', (e) => { if (e.target === $('unload-modal')) closeUnloadModal(); });

    // Scarica 1 foglio intero ora dal Calcolatore
    $('btn-calc-deduct-1-sheet').addEventListener('click', () => {
      const mat = getSelectedMaterial();
      if (!mat) return;
      const jobTitle = $('job-name').value.trim() || 'Lavoro dal calcolatore';
      if (confirm(`Scaricare subito 1 foglio intero di "${materialDisplayName(mat)}" (${mat.width}×${mat.height} cm) dal magazzino?`)) {
        deductWholeSheetsManual(mat.id, 1, jobTitle);
      }
    });
    $('mat-filter-category').addEventListener('change', renderMaterialsCatalog);
    $('mat-filter-stock').addEventListener('change', renderMaterialsCatalog);
    $('material-search').addEventListener('input', renderMaterialsCatalog);
    $('materials-list').addEventListener('click', handleMaterialCardAction);
    $('stock-mov-filter').addEventListener('change', renderStockMovements);
    $('btn-clear-stock-movs').addEventListener('click', () => {
      if (state.stockMovements.length === 0) return;
      if (confirm('Svuotare lo storico movimenti di magazzino? (Le giacenze attuali non vengono modificate)')) {
        state.stockMovements = [];
        saveStockMovements();
        renderStockMovements();
        showToast('Storico movimenti svuotato');
      }
    });

    $('material-form').addEventListener('submit', handleMaterialFormSubmit);
    $('btn-close-material-modal').addEventListener('click', closeMaterialModal);
    $('btn-cancel-material').addEventListener('click', closeMaterialModal);
    $('material-modal').addEventListener('click', (e) => { if (e.target === $('material-modal')) closeMaterialModal(); });

    $('pur-material').addEventListener('change', () => {
      const mat = getMaterialById($('pur-material').value);
      if (mat) {
        $('pur-cut-w').value = mat.width;
        $('pur-cut-h').value = mat.height;
        $('pur-cost').value = mat.buyPrice;
      }
      updatePurchasePreview();
    });
    ['pur-qty', 'pur-price-mode', 'pur-cut-w', 'pur-cut-h', 'pur-cost', 'pur-update-price'].forEach((id) => {
      $(id).addEventListener('input', updatePurchasePreview);
      $(id).addEventListener('change', updatePurchasePreview);
    });
    $('purchase-form').addEventListener('submit', handlePurchaseSubmit);
    $('btn-close-purchase-modal').addEventListener('click', closePurchaseModal);
    $('btn-cancel-purchase').addEventListener('click', closePurchaseModal);
    $('purchase-modal').addEventListener('click', (e) => { if (e.target === $('purchase-modal')) closePurchaseModal(); });

    $('btn-import-stock-open').addEventListener('click', () => $('import-stock-modal').classList.remove('hidden'));
    $('btn-close-import-stock').addEventListener('click', () => $('import-stock-modal').classList.add('hidden'));
    $('btn-cancel-import-stock').addEventListener('click', () => $('import-stock-modal').classList.add('hidden'));
    $('import-stock-modal').addEventListener('click', (e) => { if (e.target === $('import-stock-modal')) $('import-stock-modal').classList.add('hidden'); });
    $('btn-download-stock-csv').addEventListener('click', downloadStockCsvTemplate);
    $('input-stock-csv-file').addEventListener('change', handleStockCsvFile);
    $('btn-confirm-import-stock').addEventListener('click', importInitialStockFromText);

    // Reports & Advanced Search
    ['rep-query', 'rep-client', 'rep-doc-type', 'rep-debt-filter', 'rep-delivery-filter', 'rep-year', 'rep-month'].forEach((id) => {
      $(id).addEventListener('input', renderReports);
      $(id).addEventListener('change', renderReports);
    });
    $('btn-rep-reset-filters').addEventListener('click', () => {
      $('rep-query').value = '';
      $('rep-client').value = 'all';
      $('rep-doc-type').value = 'all';
      $('rep-debt-filter').value = 'all';
      $('rep-delivery-filter').value = 'all';
      $('rep-month').value = 'all';
      $('rep-year').value = String(new Date().getFullYear());
      renderReports();
    });
    $('rep-search-tbody').addEventListener('click', handleReportTableOrDebtAction);
    $('rep-debts-list').addEventListener('click', handleReportTableOrDebtAction);
    $('rep-clients-tbody').addEventListener('click', handleReportTableOrDebtAction);
    if ($('ledger-client-pills')) {
      $('ledger-client-pills').addEventListener('click', handleReportTableOrDebtAction);
    }
    if ($('ledger-orders-tbody')) {
      $('ledger-orders-tbody').addEventListener('click', handleReportTableOrDebtAction);
    }
    if ($('ledger-payments-tbody')) {
      $('ledger-payments-tbody').addEventListener('click', handleReportTableOrDebtAction);
    }
    if ($('ledger-client-quick')) {
      $('ledger-client-quick').addEventListener('change', (e) => {
        $('rep-client').value = e.target.value;
        renderReports();
      });
    }
    if ($('btn-ledger-add-payment')) {
      $('btn-ledger-add-payment').addEventListener('click', handleLedgerAddPayment);
    }
    if ($('btn-ledger-settle-all')) {
      $('btn-ledger-settle-all').addEventListener('click', handleLedgerSettleAll);
    }
    if ($('ledger-pay-amount')) {
      $('ledger-pay-amount').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleLedgerAddPayment();
        }
      });
    }
    $('btn-print-report').addEventListener('click', printCurrentReport);

    // Settings
    ['set-power-w', 'set-kwh-cost', 'set-tube-cost', 'set-tube-hours'].forEach((id) => {
      $(id).addEventListener('input', updateMachineCostPreview);
    });
    $('btn-save-settings').addEventListener('click', handleSaveSettings);
    $('btn-export-json').addEventListener('click', exportBackup);
    $('input-import-json').addEventListener('change', importBackup);
    $('btn-reset-defaults').addEventListener('click', resetDefaultMaterials);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMaterialModal();
        closeClientModal();
        closePurchaseModal();
        closeUnloadModal();
        $('import-stock-modal').classList.add('hidden');
      }
    });
  }

  // ================= Bootstrap =================

  function getFullSnapshot() {
    return {
      settings: state.settings,
      materials: state.materials,
      stockMovements: state.stockMovements,
      clients: state.clients,
      history: state.history,
      contracts: state.contracts,
      recipes: state.recipes
    };
  }

  function applyFullSnapshot(data) {
    if (!data || typeof data !== 'object') return;
    applyingRemoteSnapshot = true;
    try {
      if (data.settings) state.settings = { ...DEFAULT_SETTINGS, ...data.settings };
      if (Array.isArray(data.materials) && data.materials.length > 0) {
        state.materials = data.materials.map(normalizeLoadedMaterial);
      }
      if (Array.isArray(data.stockMovements)) state.stockMovements = data.stockMovements;
      if (Array.isArray(data.clients)) state.clients = data.clients;
      if (Array.isArray(data.history)) state.history = data.history.map(normalizeLoadedJob);
      if (Array.isArray(data.contracts)) state.contracts = data.contracts;
      if (Array.isArray(data.recipes)) state.recipes = data.recipes;

      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(state.settings));
      localStorage.setItem(STORAGE_KEYS.materials, JSON.stringify(state.materials));
      localStorage.setItem(STORAGE_KEYS.stockMovements, JSON.stringify(state.stockMovements));
      localStorage.setItem(STORAGE_KEYS.clients, JSON.stringify(state.clients));
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(state.history));
      localStorage.setItem(STORAGE_KEYS.contracts, JSON.stringify(state.contracts));
      localStorage.setItem(STORAGE_KEYS.recipes, JSON.stringify(state.recipes));

      updateNavCounts();
      populateMaterialSelect($('calc-material-select').value);
      populateClientSelects();
      populateRecipeSelect();
      recalculate();
      fillSettingsForm();
      renderMaterialsCatalog();
      renderClientsCatalog();
      renderQuotes();
      renderOrders();
      renderContractsSelectorAndList();
      renderReports();
    } finally {
      applyingRemoteSnapshot = false;
    }
  }

  function init() {
    loadStorage();
    updateNavCounts();
    $('job-date').value = todayISO();
    $('calc-vat-rate').value = state.settings.defaultVatRate;

    populateMaterialSelect();
    populateClientSelects();
    populateRecipeSelect();
    renderExtraComponents();
    renderWorkPhases();
    bindEvents();
    applySelectedMaterialDefaults();
    openContractInEditor('new');
    fillSettingsForm();

    if (window.LaserCloud && typeof window.LaserCloud.init === 'function') {
      window.LaserCloud.init({
        getSnapshot: getFullSnapshot,
        applySnapshot: applyFullSnapshot,
        onToast: showToast
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
