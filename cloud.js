/* =========================================================
   LaserCalc CO2 — Auth (stile Apollo Events) & Firebase Cloud Sync
   Collezione dedicata isolata: lasercalc_co2_data / workspace
   ========================================================= */

(function () {
  'use strict';

  const ACCESS_KEY = '1988';
  const AUTH_KEY = 'lasercalc_co2_authenticated';
  const META_UPDATED_KEY = 'lasercalc_co2_updated_at';
  const DEVICE_ID_KEY = 'lasercalc_co2_device_id';

  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyC-5-K8t4t9W4-xzvDVYXjZtwiwnKlAhsU',
    authDomain: 'apollo-evens-2be21.firebaseapp.com',
    projectId: 'apollo-evens-2be21',
    storageBucket: 'apollo-evens-2be21.firebasestorage.app',
    messagingSenderId: '598522726587',
    appId: '1:598522726587:web:13d3ef280014cc24de419e'
  };

  const COLLECTION_NAME = 'lasercalc_co2_data';
  const DOC_ID = 'workspace';

  let db = null;
  let docRef = null;
  let unsub = null;
  let pushTimer = null;
  let hooks = {
    getSnapshot: null,
    applySnapshot: null,
    onToast: null
  };

  function getDeviceId() {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = `dev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  }

  function getLocalUpdatedAt() {
    return localStorage.getItem(META_UPDATED_KEY) || '';
  }

  function setLocalUpdatedAt(iso) {
    localStorage.setItem(META_UPDATED_KEY, iso);
  }

  function setCloudStatus(mode, text) {
    const btn = document.getElementById('cloud-status-btn');
    const txt = document.getElementById('cloud-status-text');
    if (!btn || !txt) return;
    btn.classList.remove('cloud-ok', 'cloud-syncing', 'cloud-local', 'cloud-err');
    btn.classList.add(`cloud-${mode}`);
    txt.textContent = text;
  }

  // ================= Login Gate =================

  function isAuthenticated() {
    return localStorage.getItem(AUTH_KEY) === 'true';
  }

  function showLoginScreen() {
    const screen = document.getElementById('login-screen');
    if (!screen) return;
    screen.classList.remove('hidden');
    const inp = document.getElementById('login-key-input');
    if (inp) {
      inp.value = '';
      setTimeout(() => inp.focus(), 50);
    }
  }

  function hideLoginScreen() {
    const screen = document.getElementById('login-screen');
    if (screen) screen.classList.add('hidden');
  }

  function setupAuthUI() {
    const form = document.getElementById('login-form');
    const input = document.getElementById('login-key-input');
    const errEl = document.getElementById('login-error');
    const logoutBtn = document.getElementById('btn-logout');

    if (isAuthenticated()) {
      hideLoginScreen();
    } else {
      showLoginScreen();
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = (input.value || '').trim();
        if (val === ACCESS_KEY) {
          localStorage.setItem(AUTH_KEY, 'true');
          if (errEl) errEl.classList.add('hidden');
          hideLoginScreen();
          connectCloud();
        } else {
          if (errEl) errEl.classList.remove('hidden');
          input.value = '';
          input.focus();
        }
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        localStorage.removeItem(AUTH_KEY);
        if (unsub) {
          unsub();
          unsub = null;
        }
        showLoginScreen();
      });
    }
  }

  // ================= Firebase Firestore Sync =================

  async function pushToCloud(silent = true) {
    if (!docRef || !hooks.getSnapshot || !isAuthenticated()) return;
    const nowIso = new Date().toISOString();
    setLocalUpdatedAt(nowIso);
    setCloudStatus('syncing', 'Sync...');

    try {
      const snap = hooks.getSnapshot();
      await docRef.set({
        version: 3,
        updatedAt: nowIso,
        deviceId: getDeviceId(),
        payloadJson: JSON.stringify(snap)
      });
      setCloudStatus('ok', 'Cloud OK');
      if (!silent && hooks.onToast) hooks.onToast('Dati sincronizzati con il Cloud');
    } catch (err) {
      console.warn('[LaserCloud] Errore salvataggio Cloud:', err);
      setCloudStatus('local', 'Offline');
      if (!silent && hooks.onToast) hooks.onToast('Connessione Cloud non disponibile (salvato in locale)');
    }
  }

  function schedulePush() {
    setLocalUpdatedAt(new Date().toISOString());
    if (!docRef || !isAuthenticated()) return;
    clearTimeout(pushTimer);
    setCloudStatus('syncing', 'Sync...');
    pushTimer = setTimeout(() => {
      pushToCloud(true);
    }, 450);
  }

  async function connectCloud() {
    if (!isAuthenticated()) return;
    if (typeof window.firebase === 'undefined' || !window.firebase.firestore) {
      setCloudStatus('local', 'Solo locale');
      return;
    }

    try {
      if (!window.firebase.apps || window.firebase.apps.length === 0) {
        window.firebase.initializeApp(FIREBASE_CONFIG);
      }
      db = window.firebase.firestore();
      docRef = db.collection(COLLECTION_NAME).doc(DOC_ID);
      setCloudStatus('syncing', 'Connessione...');

      const initialSnap = await docRef.get();
      const myDevice = getDeviceId();
      const localUpdated = getLocalUpdatedAt();

      if (initialSnap.exists) {
        const remote = initialSnap.data() || {};
        const remoteUpdated = remote.updatedAt || '';
        const hasRemotePayload = typeof remote.payloadJson === 'string' && remote.payloadJson.length > 2;

        if (hasRemotePayload && (!localUpdated || remoteUpdated > localUpdated)) {
          try {
            const parsed = JSON.parse(remote.payloadJson);
            if (hooks.applySnapshot) hooks.applySnapshot(parsed);
            setLocalUpdatedAt(remoteUpdated || new Date().toISOString());
          } catch (parseErr) {
            console.warn('[LaserCloud] Parse error:', parseErr);
          }
        } else if (localUpdated && (!remoteUpdated || localUpdated > remoteUpdated)) {
          await pushToCloud(true);
        }
      } else {
        // Prima inizializzazione del documento Cloud dedicato a LaserCalc CO2
        await pushToCloud(true);
      }

      setCloudStatus('ok', 'Cloud OK');

      // Ascolto aggiornamenti in tempo reale da altri PC / smartphone
      if (unsub) unsub();
      unsub = docRef.onSnapshot((snap) => {
        if (!snap.exists) return;
        const data = snap.data() || {};
        if (!data.payloadJson) return;
        if (data.deviceId === myDevice) return; // Ignora i nostri stessi salvataggi
        const curLocal = getLocalUpdatedAt();
        if (data.updatedAt && curLocal && data.updatedAt <= curLocal) return;

        try {
          const parsed = JSON.parse(data.payloadJson);
          if (hooks.applySnapshot) hooks.applySnapshot(parsed);
          setLocalUpdatedAt(data.updatedAt || new Date().toISOString());
          setCloudStatus('ok', 'Cloud OK');
          if (hooks.onToast) hooks.onToast('Dati aggiornati in tempo reale dal Cloud');
        } catch (err) {
          console.warn('[LaserCloud] Snapshot parse error:', err);
        }
      }, (err) => {
        console.warn('[LaserCloud] Listener error:', err);
        setCloudStatus('local', 'Offline');
      });
    } catch (err) {
      console.warn('[LaserCloud] Init error:', err);
      setCloudStatus('local', 'Offline');
    }
  }

  // ================= PWA Install & Service Worker (come Titan Gym) =================

  let deferredInstallPrompt = null;

  function setupPwaInstall() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    const homeBtn = document.getElementById('btn-install-pwa-home');
    const setBtn = document.getElementById('btn-install-pwa-settings');
    const helpEl = document.getElementById('pwa-install-help');

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (isStandalone) {
      if (homeBtn) homeBtn.classList.add('hidden');
      if (setBtn) {
        setBtn.textContent = 'App già installata ✓';
        setBtn.disabled = true;
      }
      if (helpEl) helpEl.textContent = 'Stai già usando SogniIncisi come applicazione installata su questo dispositivo!';
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (helpEl) helpEl.textContent = 'Questo dispositivo supporta l’installazione diretta: clicca "Installa App" per aggiungerla al Desktop e al menu Start!';
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      if (homeBtn) homeBtn.classList.add('hidden');
      if (setBtn) {
        setBtn.textContent = 'App installata ✓';
        setBtn.disabled = true;
      }
      if (hooks.onToast) hooks.onToast('SogniIncisi installata sul dispositivo!');
    });

    const triggerInstall = async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        try {
          await deferredInstallPrompt.userChoice;
        } catch (_) {}
        deferredInstallPrompt = null;
      } else {
        const msg = 'Apri https://sogniincisi.vercel.app in Chrome o Edge e clicca l’icona di installazione nella barra indirizzi (o Menu ⋮ → Trasmetti, salva e condividi → Installa pagina come app).';
        if (hooks.onToast) hooks.onToast(msg);
        else alert(msg);
      }
    };

    if (homeBtn) homeBtn.addEventListener('click', triggerInstall);
    if (setBtn) setBtn.addEventListener('click', triggerInstall);
  }

  function init(config) {
    hooks = { ...hooks, ...config };
    setupAuthUI();
    setupPwaInstall();

    const cloudBtn = document.getElementById('cloud-status-btn');
    if (cloudBtn) {
      cloudBtn.addEventListener('click', () => {
        if (!docRef) {
          connectCloud();
        } else {
          pushToCloud(false);
        }
      });
    }

    if (isAuthenticated()) {
      connectCloud();
    }
  }

  window.LaserCloud = {
    init,
    schedulePush,
    pushToCloud
  };
})();
