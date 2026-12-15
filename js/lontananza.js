/* Marsa – Lontananza. Funzioni pure (nessun accesso a localStorage né al documento) più la lettura del pacchetto e il deposito dei file in IndexedDB.
   Funzione facoltativa: si accende soltanto importando un pacchetto privato («marsa-lontananza-1», file .marsa o solo JSON), che non sta mai nel repository.
   Date: «AAAA-MM-GG»; momenti: «AAAA-MM-GGTHH:MM», sempre nell’ora del telefono. */
(function () {
  'use strict';

  var A = typeof window !== 'undefined' ? (window.Marsa = window.Marsa || {}) : {};

  var FORMATO = 'marsa-lontananza-1';
  var SEGNALI = ['buono', 'poco', 'nessuno'];
  var MAX_ROTTA = 60, MAX_BUSTE = 60, MAX_TAPPE = 24, MAX_APERTE = 400, MAX_NOTE = 400;
  var MAX_NOTA_BUSTA = 1200, MAX_TESTO = 4000, MAX_NOTA = 2000;
  var MAX_INTESTAZIONE = 2 * 1024 * 1024;     /* intestazione del contenitore .marsa */
  var MAX_JSON = 2 * 1024 * 1024;             /* pacchetto di solo JSON */
  var DB_NOME = 'marsa-lontananza', DB_STORE = 'media';

  /* ---------- date ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function gg(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof s === 'string' ? s : '');
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3], t = Date.UTC(y, mo - 1, d), x = new Date(t);
    if (x.getUTCFullYear() !== y || x.getUTCMonth() !== mo - 1 || x.getUTCDate() !== d) return null;
    return Math.round(t / 86400000);
  }
  function data(n) {
    var x = new Date(n * 86400000);
    return x.getUTCFullYear() + '-' + pad(x.getUTCMonth() + 1) + '-' + pad(x.getUTCDate());
  }
  function ora(s) {   /* «HH:MM» → minuti dalla mezzanotte, o null */
    var m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(typeof s === 'string' ? s : '');
    return m ? +m[1] * 60 + +m[2] : null;
  }
  function oraTesto(min) { return pad(Math.floor(min / 60)) + ':' + pad(min % 60); }
  /* «AAAA-MM-GGTHH:MM» → { d, g, m, s } oppure null */
  function momento(s) {
    var m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/.exec(typeof s === 'string' ? s : '');
    if (!m || gg(m[1]) === null || ora(m[2]) === null) return null;
    return { d: m[1], g: gg(m[1]), m: ora(m[2]), s: s };
  }
  /* l’istante di un oggetto Date, nell’ora del telefono */
  function adesso(dt) {
    var d = dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate());
    var min = dt.getHours() * 60 + dt.getMinutes();
    return { d: d, g: gg(d), m: min, s: d + 'T' + oraTesto(min) };
  }

  /* ---------- ripulitura ---------- */
  function testo(v, max) { return typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim().slice(0, max) : ''; }
  function nomeFile(v) { return typeof v === 'string' && v.trim() && v.length <= 120 ? v.trim() : null; }
  function intero(v, min, max, def) { return typeof v === 'number' && isFinite(v) && Math.floor(v) === v && v >= min && v <= max ? v : def; }

  function pulisciTappe(raw) {
    var out = [];
    (Array.isArray(raw) ? raw : []).forEach(function (t) {
      if (!t || typeof t !== 'object' || out.length >= MAX_TAPPE) return;
      var o = ora(t.ora), x = testo(t.testo, 500);
      if (o === null || !x) return;
      out.push({ ora: t.ora, testo: x });
    });
    return out.sort(function (a, b) { return ora(a.ora) - ora(b.ora); });
  }
  function pulisciSos(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var s = { testo: testo(raw.testo, MAX_TESTO), nota: testo(raw.nota, MAX_NOTA_BUSTA), audio: nomeFile(raw.audio), video: nomeFile(raw.video), immagine: nomeFile(raw.immagine) };
    return s.testo || s.nota || s.audio || s.video ? s : null;
  }
  /* il pacchetto intero; qualunque cosa non quadri → null (la funzione resta spenta) */
  function pulisci(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.formato !== FORMATO) return null;
    var nome = testo(raw.nome, 40), ini = momento(raw.inizio), rit = momento(raw.ritorno), fine = gg(raw.fine);
    if (!nome || !ini || !rit || fine === null || fine < ini.g) return null;
    var visti = {}, rotta = [], buste = [];
    (Array.isArray(raw.rotta) ? raw.rotta : []).forEach(function (r) {
      if (!r || typeof r !== 'object' || rotta.length >= MAX_ROTTA || gg(r.data) === null || visti[r.data]) return;
      visti[r.data] = 1;
      rotta.push({
        data: r.data, luogo: testo(r.luogo, 80), testo: testo(r.testo, MAX_TESTO),
        segnale: SEGNALI.indexOf(r.segnale) >= 0 ? r.segnale : 'poco',
        differenza: intero(r.differenza, -14, 14, 0), tappe: pulisciTappe(r.tappe)
      });
    });
    visti = {};
    (Array.isArray(raw.buste) ? raw.buste : []).forEach(function (b) {
      if (!b || typeof b !== 'object' || buste.length >= MAX_BUSTE || gg(b.data) === null || visti[b.data]) return;
      var x = { data: b.data, testo: testo(b.testo, MAX_TESTO), nota: testo(b.nota, MAX_NOTA_BUSTA), audio: nomeFile(b.audio), video: nomeFile(b.video), immagine: nomeFile(b.immagine) };
      if (ora(b.ora) !== null) x.ora = b.ora;
      if (!x.testo && !x.nota && !x.audio && !x.video) return;   /* una busta vuota non esiste */
      visti[b.data] = 1;
      buste.push(x);
    });
    rotta.sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    buste.sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    return { formato: FORMATO, nome: nome, titolo: testo(raw.titolo, 120), inizio: raw.inizio, fine: raw.fine, ritorno: raw.ritorno,
      rotta: rotta, buste: buste, sos: pulisciSos(raw.sos) };
  }
  function pulisciAperte(raw) {
    var visti = {}, out = [];
    (Array.isArray(raw) ? raw : []).forEach(function (d) {
      if (gg(d) === null || visti[d] || out.length >= MAX_APERTE) return;
      visti[d] = 1; out.push(d);
    });
    return out;
  }
  function pulisciNote(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).slice(0, MAX_NOTE).forEach(function (d) {
      if (gg(d) === null || typeof raw[d] !== 'string') return;
      var t = raw[d].slice(0, MAX_NOTA);
      if (t.trim()) out[d] = t;
    });
    return out;
  }
  /* ---------- tempi ---------- */
  /* 'prima' (prima di inizio) · 'durante' (da inizio al giorno dopo fine) · 'nulla' (fra la fine e il ritorno) · 'dopo' (dal ritorno in poi) */
  function fase(pk, now) {
    var ini = momento(pk.inizio), rit = momento(pk.ritorno);
    if (now.s >= rit.s) return 'dopo';
    if (now.s < ini.s) return 'prima';
    return now.g <= gg(pk.fine) + 1 ? 'durante' : 'nulla';
  }
  /* da inizio al giorno dopo fine: vale per la riga di «Stasera è dura» e per le notifiche */
  function nelPeriodo(pk, now) {
    return now.s >= pk.inizio && now.g <= gg(pk.fine) + 1;
  }
  function bustaDel(pk, d) {
    for (var i = 0; i < pk.buste.length; i++) if (pk.buste[i].data === d) return pk.buste[i];
    return null;
  }
  /* la busta del giorno D si apre da mezzanotte di D; la prima (la più antica) da inizio */
  function apribile(pk, d, now) {
    if (!bustaDel(pk, d)) return false;
    if (pk.buste[0].data === d) return now.s >= pk.inizio;
    var o = ora(bustaDel(pk, d).ora);   /* busta con un'ora: nel suo giorno resta chiusa fino a quell'ora */
    if (o !== null && now.g === gg(d) && now.m < o) return false;
    return now.g >= gg(d);
  }
  /* «alle 19» (o «alle 19:30») per la busta con un'ora */
  function oraBusta(b) {
    var o = ora(b && b.ora);
    return o === null ? '' : 'alle ' + (o % 60 ? oraTesto(o) : pad(Math.floor(o / 60)));
  }
  /* le buste speciali scritte nel codice (v1.34): si uniscono al pacchetto importato, senza reimportarlo */
  var SPECIALI = [{ data: '2026-12-15', ora: '19:00', testo: 'Caro amore mio, un pensierino da delle isolette lontane, dove ogni pensiero era rivolto a te.', nota: '', audio: null, video: null, immagine: 'img/buste/pensierini-capo-verde.webp', dettagli: { titolo: 'Cosa c’è nel pacchetto', voci: ['La toppa di Capo Verde, da cucire sul tuo zaino da trekking: le dieci stelle sono le dieci isole.', 'Le ciambelline al cocco, fatte a mano da Crisolita Monteiro a Mindelo, sull’isola di São Vicente.', 'Il caffè Crioulinho, macinato, caffè di Capo Verde.', 'Le chips di manioca, artigianali, di Santo Antão.', 'Il sapone naturale alla menta, con aloe e olio d’oliva, fatto a Porto Novo, Santo Antão. È fatto per aiutare i bambini di Capo Verde.'] } }];
  function unisciSpeciali(pk) {
    if (!pk) return pk;
    SPECIALI.forEach(function (sp) {
      if (sp.data < pk.inizio.slice(0, 10)) return;   /* prima dell'inizio del pacchetto non ha senso (e diventerebbe la «prima busta») */
      var i = -1;
      pk.buste.forEach(function (b, k) { if (b.data === sp.data) i = k; });
      if (i < 0) pk.buste.push(Object.assign({}, sp));
      else {   /* il pacchetto ha già una busta di quel giorno: non si sostituisce, si tiene il suo testo e si aggiunge la speciale */
        var b = pk.buste[i];
        pk.buste[i] = Object.assign({}, b, { ora: sp.ora, immagine: b.immagine || sp.immagine, dettagli: b.dettagli || sp.dettagli, testo: b.testo ? b.testo + '\n\n' + sp.testo : sp.testo });
      }
    });
    pk.buste.sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    return pk;
  }
  /* 'aperta' · 'da-aprire' (si può aprire adesso) · 'futura' (solo la data) */
  function statoBusta(pk, d, aperte, now) {
    if (!apribile(pk, d, now)) return 'futura';
    return aperte.indexOf(d) >= 0 ? 'aperta' : 'da-aprire';
  }
  function rottaDi(pk, d) {
    for (var i = 0; i < pk.rotta.length; i++) if (pk.rotta[i].data === d) return pk.rotta[i];
    return null;
  }
  /* «lì sono le HH:MM» */
  function oraLi(now, differenza) {
    var m = (((now.m + differenza * 60) % 1440) + 1440) % 1440;
    return oraTesto(m);
  }
  /* l’ultima tappa con ora ≤ adesso, o null */
  function tappaInCorso(rotta, now) {
    var t = null;
    ((rotta && rotta.tappe) || []).forEach(function (x) { if (ora(x.ora) <= now.m) t = x; });
    return t;
  }
  /* indice (da 0) della sera della lontananza: giorni da inizio, ripreso da capo se le sere sono meno dei giorni */
  function indiceSera(pk, now, quante) {
    if (!quante || quante < 1) return 0;
    var i = now.g - gg(pk.inizio.slice(0, 10));
    return i < 0 ? 0 : Math.min(i, quante - 1);
  }
  /* sere del ritorno: i tre giorni dopo il giorno del ritorno (ritorno + 1, + 2, + 3), solo da 'dopo'. Indice 0-2, oppure -1 */
  function indiceRitorno(pk, now) {
    if (!pk || fase(pk, now) !== 'dopo') return -1;
    var i = now.g - gg(pk.ritorno.slice(0, 10)) - 1;
    return i >= 0 && i <= 2 ? i : -1;
  }
  /* giorno della settimana di un «AAAA-MM-GG» (0 = domenica) */
  function giornoSettimana(d) { var n = gg(d); return n === null ? null : (n + 4) % 7; }
  /* il venerdì dentro il periodo (da inizio a fine + 1): 'primo' il primo venerdì del periodo, 'altro' i successivi, null in ogni altro giorno */
  function venerdi(pk, now) {
    if (!nelPeriodo(pk, now) || giornoSettimana(now.d) !== 5) return null;
    var i0 = gg(pk.inizio.slice(0, 10)), primo = i0 + ((5 - giornoSettimana(pk.inizio.slice(0, 10)) + 7) % 7);
    return now.g === primo ? 'primo' : 'altro';
  }
  /* una busta (o la SOS) con la sola nota di Marsa: niente testo, audio o video, quindi non è un messaggio di lei */
  function soloNota(b) { return !!b && !b.testo && !b.audio && !b.video && !!b.nota; }
  /* il piccolo record per il service worker: solo nome, periodo e date delle buste ancora chiuse */
  function avviso(pk, aperte) {
    if (!pk) return null;
    return { v: 1, nome: pk.nome, da: pk.inizio, a: data(gg(pk.fine) + 1),
      non: pk.buste.map(function (b) { return b.data; }).filter(function (d) { return aperte.indexOf(d) < 0; }),
      senza: pk.buste.filter(function (b) { return soloNota(b); }).map(function (b) { return b.data; }) };
  }
  /* i file che il pacchetto nomina */
  function nomiMedia(pk) {
    var v = {}, out = [];
    function add(n) { if (n && !v[n]) { v[n] = 1; out.push(n); } }
    pk.buste.forEach(function (b) { add(b.audio); add(b.video); add(b.immagine); });
    if (pk.sos) { add(pk.sos.audio); add(pk.sos.video); add(pk.sos.immagine); }
    return out;
  }

  /* ---------- contenitore .marsa ---------- */
  function leggiBuffer(blob) {
    if (blob.arrayBuffer) return blob.arrayBuffer();
    return new Promise(function (ok, no) {
      var r = new FileReader();
      r.onload = function () { ok(r.result); };
      r.onerror = function () { no(new Error('lettura')); };
      r.readAsArrayBuffer(blob);
    });
  }
  function aTesto(buf) { return new TextDecoder('utf-8').decode(new Uint8Array(buf)); }
  /* legge un File o un Blob; risolve con { pacchetto (grezzo, da pulire), file: [{nome, tipo, blob}] }; rifiuta con un Error dal testo chiaro */
  function leggiContenitore(blob) {
    var errore = function (m) { return Promise.reject(new Error(m)); };
    if (!blob || !blob.size) return errore('Il file è vuoto.');
    return leggiBuffer(blob.slice(0, 24)).then(function (buf) {
      var b = new Uint8Array(buf);
      if (b[0] === 0x7B) {   /* «{»: solo JSON, senza file */
        if (blob.size > MAX_JSON) return errore('Il file non è un pacchetto di Marsa.');
        return leggiBuffer(blob).then(function (tutto) {
          var raw;
          try { raw = JSON.parse(aTesto(tutto)); } catch (e) { return errore('Il file non è un pacchetto di Marsa.'); }
          return { pacchetto: raw, file: [] };
        });
      }
      var n = 0, i = 0;
      while (i < b.length && b[i] >= 48 && b[i] <= 57 && i < 9) { n = n * 10 + (b[i] - 48); i++; }
      if (i === 0 || b[i] !== 10 || n < 2 || n > MAX_INTESTAZIONE) return errore('Il file non è un pacchetto di Marsa.');
      var base = i + 1;
      if (base + n > blob.size) return errore('Il file è incompleto.');
      return leggiBuffer(blob.slice(base, base + n)).then(function (hb) {
        var head;
        try { head = JSON.parse(aTesto(hb)); } catch (e) { return errore('Il file non è un pacchetto di Marsa.'); }
        if (!head || typeof head !== 'object' || !head.pacchetto || !Array.isArray(head.file)) return errore('Il file non è un pacchetto di Marsa.');
        var dati = base + n, file = [];
        for (var k = 0; k < head.file.length; k++) {
          var f = head.file[k];
          if (!f || typeof f.nome !== 'string' || !f.nome || typeof f.inizio !== 'number' || typeof f.lunghezza !== 'number' ||
              f.inizio < 0 || f.lunghezza <= 0 || dati + f.inizio + f.lunghezza > blob.size) return errore('Il file è incompleto o rovinato.');
          var tipo = typeof f.tipo === 'string' && /^(audio|video|image)\/[a-z0-9.+-]+$/i.test(f.tipo) ? f.tipo : 'application/octet-stream';
          file.push({ nome: f.nome, tipo: tipo, blob: blob.slice(dati + f.inizio, dati + f.inizio + f.lunghezza, tipo) });
        }
        return { pacchetto: head.pacchetto, file: file };
      });
    });
  }

  /* ---------- IndexedDB: i file del pacchetto (Blob) ---------- */
  function apriDB() {
    return new Promise(function (ok, no) {
      if (typeof indexedDB === 'undefined') { no(new Error('IndexedDB non disponibile')); return; }
      var r;
      try { r = indexedDB.open(DB_NOME, 1); } catch (e) { no(e); return; }
      r.onupgradeneeded = function () { if (!r.result.objectStoreNames.contains(DB_STORE)) r.result.createObjectStore(DB_STORE); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { no(r.error || new Error('IndexedDB')); };
      r.onblocked = function () { no(new Error('IndexedDB bloccato')); };
    });
  }
  /* sostituisce i file: un clear iniziale, poi un file per transazione, sempre come { tipo, dati: ArrayBuffer } (mai Blob: su iOS i Blob
     in IndexedDB sono file a parte che possono diventare illeggibili); il buffer è liberato prima del file successivo.
     Se qualcosa va storto a metà, il pacchetto non viene salvato e l’importazione si ferma con l’errore. */
  function transazione(fai) {
    return apriDB().then(function (db) {
      return new Promise(function (ok, no) {
        var tx, fatto = false;
        function fine(errore) {
          if (fatto) return;
          fatto = true;
          try { db.close(); } catch (e) { /* niente */ }
          if (errore) no(errore); else ok();
        }
        try { tx = db.transaction(DB_STORE, 'readwrite'); fai(tx.objectStore(DB_STORE)); } catch (e) { fine(e); return; }
        tx.oncomplete = function () { fine(null); };
        /* alcuni WebKit segnalano l’errore della richiesta ma non annullano la transazione: la si annulla a mano */
        tx.onerror = function () { var e = tx.error || new Error('scrittura'); try { tx.abort(); } catch (x) { /* niente */ } fine(e); };
        tx.onabort = function () { fine(tx.error || new Error('scrittura')); };
      });
    });
  }
  function salvaMedia(file) {
    var i = 0;
    function prossimo() {
      if (i >= file.length) return Promise.resolve();
      var f = file[i++];
      return leggiBuffer(f.blob).then(function (buf) {
        var v = { tipo: f.blob.type, dati: buf };
        return transazione(function (st) { st.put(v, f.nome); }).then(function () { v = buf = null; });
      }).then(prossimo);
    }
    return transazione(function (st) { st.clear(); }).then(prossimo);
  }
  /* il valore grezzo salvato (Blob di una versione vecchia, record { dati, tipo }, o undefined); null se la lettura fallisce */
  function leggiGrezzo(nome) {
    return apriDB().then(function (db) {
      return new Promise(function (ok) {
        var q;
        try { q = db.transaction(DB_STORE, 'readonly').objectStore(DB_STORE).get(nome); } catch (e) { db.close(); ok(null); return; }
        q.onsuccess = function () { db.close(); ok(q.result === undefined ? null : q.result); };
        q.onerror = function () { db.close(); ok(null); };
      });
    }).catch(function () { return null; });
  }
  var ILLEGGIBILI = [];   /* nomi dei file che la migrazione non è riuscita a leggere (solo in memoria) */
  function eBlob(v) { return typeof Blob !== 'undefined' && v instanceof Blob; }
  function eBuffer(d) { return d instanceof ArrayBuffer || (typeof ArrayBuffer !== 'undefined' && ArrayBuffer.isView && ArrayBuffer.isView(d)); }
  function leggiMedia(nome) {
    return leggiGrezzo(nome).then(function (v) {
      if (!v || typeof v !== 'object') return null;
      if (eBlob(v)) return v;
      if (!eBuffer(v.dati)) return null;
      try { return new Blob([v.dati], { type: typeof v.tipo === 'string' ? v.tipo : '' }); } catch (e) { return null; }
    });
  }
  /* una volta per avvio: ogni Blob salvato da una versione vecchia è letto e riscritto come { tipo, dati }; se non si legge, resta com’è */
  function migraMedia() {
    return apriDB().then(function (db) {
      return new Promise(function (ok) {
        var q;
        try { q = db.transaction(DB_STORE, 'readonly').objectStore(DB_STORE).getAllKeys(); } catch (e) { db.close(); ok([]); return; }
        q.onsuccess = function () { db.close(); ok(q.result || []); };
        q.onerror = function () { db.close(); ok([]); };
      });
    }).then(function (chiavi) {
      var i = 0;
      function prossimo() {
        if (i >= chiavi.length) return Promise.resolve();
        var nome = chiavi[i++];
        return leggiGrezzo(nome).then(function (v) {
          if (!eBlob(v)) return null;
          var timer;
          var scadenza = new Promise(function (ok, no) { timer = setTimeout(function () { no(new Error('timeout')); }, 20000); });
          return Promise.race([leggiBuffer(v), scadenza]).then(function (buf) {
            clearTimeout(timer);
            if (!buf || !buf.byteLength) throw new Error('vuoto');
            var r = { tipo: v.type, dati: buf };
            /* get e put nella stessa transazione: si scrive solo se il record è ancora un Blob (non sostituito né tolto nel frattempo) */
            return transazione(function (st) {
              var g = st.get(nome);
              g.onsuccess = function () { if (eBlob(g.result)) st.put(r, nome); };
            }).then(function () { r = buf = null; });
          }).catch(function () { if (ILLEGGIBILI.indexOf(nome) < 0) ILLEGGIBILI.push(nome); });
        }).then(prossimo);
      }
      return prossimo();
    }).catch(function () { /* niente */ });
  }
  function svuotaMedia() {
    return apriDB().then(function (db) {
      return new Promise(function (ok) {
        var tx = db.transaction(DB_STORE, 'readwrite');
        tx.objectStore(DB_STORE).clear();
        tx.oncomplete = function () { db.close(); ok(); };
        tx.onerror = tx.onabort = function () { db.close(); ok(); };
      });
    }).catch(function () { /* niente */ });
  }
  function eliminaDB() {
    return new Promise(function (ok) {
      if (typeof indexedDB === 'undefined') { ok(); return; }
      try {
        var r = indexedDB.deleteDatabase(DB_NOME);
        r.onsuccess = r.onerror = r.onblocked = function () { ok(); };
      } catch (e) { ok(); }
    });
  }

  var Lontananza = {
    FORMATO: FORMATO, MAX_NOTA: MAX_NOTA,
    gg: gg, data: data, ora: ora, momento: momento, adesso: adesso,
    pulisci: pulisci, pulisciAperte: pulisciAperte, pulisciNote: pulisciNote,
    fase: fase, nelPeriodo: nelPeriodo, bustaDel: bustaDel, apribile: apribile, oraBusta: oraBusta, unisciSpeciali: unisciSpeciali, statoBusta: statoBusta, soloNota: soloNota, giornoSettimana: giornoSettimana, venerdi: venerdi, rottaDi: rottaDi,
    oraLi: oraLi, tappaInCorso: tappaInCorso, indiceSera: indiceSera, indiceRitorno: indiceRitorno, avviso: avviso, nomiMedia: nomiMedia,
    leggiContenitore: leggiContenitore, salvaMedia: salvaMedia, leggiMedia: leggiMedia, migraMedia: migraMedia, illeggibili: ILLEGGIBILI, svuotaMedia: svuotaMedia, eliminaDB: eliminaDB
  };
  A.Lontananza = Lontananza;
  if (typeof module !== 'undefined' && module.exports) module.exports = Lontananza;
})();
