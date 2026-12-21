/* Marsa – app. Nessuna dipendenza: tutto resta nel telefono (localStorage). */
(function () {
  'use strict';

  var A = window.Marsa;
  var TEMI = A.Temi;
  var K = { nome: 'marsa.nome', visto: 'marsa.visto', vista: 'marsa.vista', note: 'marsa.note', contatti: 'marsa.contatti', piano: 'marsa.piano', profilo: 'marsa.profilo', giorni: 'marsa.giorni', ricordo: 'marsa.ricordo', notifiche: 'marsa.notifiche', ciclo: 'marsa.ciclo', pianoLitigi: 'marsa.pianoLitigi',
    cicloChiesto: 'marsa.cicloChiesto', maladh: 'marsa.maladh', maladhPausa: 'marsa.maladhPausa', maladhSospeso: 'marsa.maladhSospeso',
    lontananza: 'marsa.lontananza', lontananzaAperte: 'marsa.lontananzaAperte', lontananzaNote: 'marsa.lontananzaNote', raccontare: 'marsa.raccontare' };

  /* ---------- utilità ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function load(k, def) {
    try { var v = localStorage.getItem(k); return v === null ? def : JSON.parse(v); } catch (e) { return def; }
  }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (a) {
      if (a === 'text') el.textContent = attrs[a];
      else if (a === 'class') el.className = attrs[a];
      else if (a.slice(0, 2) === 'on') el.addEventListener(a.slice(2), attrs[a]);
      else if (attrs[a] !== null && attrs[a] !== undefined && attrs[a] !== false) el.setAttribute(a, attrs[a] === true ? '' : attrs[a]);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined || c === false) continue;
      el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return el;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  /* Illustrazione in fascia 2:1 in cima a una scheda (img/<id>.webp). Decorativa: alt vuoto; se manca, sparisce. */
  var IMMAGINI_PRONTE = ['benvenuto', 'base', 'presenza', 'emozioni', 'mentalizzare', 'relazioni', 'disagio', 'valore', 'mattina',
    'pomeriggio', 'notte', 'stop', 'posto', 'amica', 'onda', 'linehan', 'coppia'];   /* si allunga a ogni pubblicazione */
  /* Per accendere un’immagine nuova (fine-*, sc-*, acc-*, lit-*): aggiungi il nome qui e in IMMAGINI_EXTRA di sw.js; per una testata, anche in TESTATE. */
  var IMMAGINI_EXTRA = ['fine-base', 'fine-presenza', 'fine-emozioni', 'fine-mentalizzare', 'fine-relazioni', 'fine-disagio', 'fine-valore', 'fine-coppia', 'acc-esempio', 'acc-serve', 'acc-fatti', 'acc-come', 'acc-male', 'lit-esempio', 'lit-onda', 'lit-pausa', 'lit-giro', 'lit-riparare', 'lit-accettare',
    'sc-base-1', 'sc-base-2', 'sc-base-3', 'sc-base-4', 'sc-base-b1', 'sc-base-b2', 'sc-base-b3', 'sc-base-b4',
    'sc-coppia-1', 'sc-coppia-2', 'sc-coppia-3', 'sc-coppia-4', 'sc-coppia-5', 'sc-disagio-1', 'sc-disagio-2', 'sc-disagio-3',
    'sc-disagio-4', 'sc-disagio-5', 'sc-disagio-b1', 'sc-disagio-b2', 'sc-disagio-b3', 'sc-disagio-b4', 'sc-emozioni-1', 'sc-emozioni-2',
    'sc-emozioni-3', 'sc-emozioni-4', 'sc-emozioni-b1', 'sc-emozioni-b2', 'sc-emozioni-b3', 'sc-emozioni-b4', 'sc-mentalizzare-1', 'sc-mentalizzare-2',
    'sc-mentalizzare-3', 'sc-mentalizzare-4', 'sc-mentalizzare-b1', 'sc-mentalizzare-b2', 'sc-mentalizzare-b3', 'sc-mentalizzare-b4', 'sc-presenza-1', 'sc-presenza-2',
    'sc-presenza-3', 'sc-presenza-4', 'sc-presenza-b1', 'sc-presenza-b2', 'sc-presenza-b3', 'sc-presenza-b4', 'sc-relazioni-1', 'sc-relazioni-2',
    'sc-relazioni-3', 'sc-relazioni-4', 'sc-relazioni-b1', 'sc-relazioni-b2', 'sc-relazioni-b3', 'sc-relazioni-b4', 'sc-valore-1', 'sc-valore-2',
    'sc-valore-3', 'sc-valore-4', 'sc-valore-b1', 'sc-valore-b2', 'sc-valore-b3', 'sc-valore-b4', 'diario', 'perte', 'sere', 'su-marsa'];
  function pronta(id) { return !!id && (IMMAGINI_PRONTE.indexOf(id) >= 0 || IMMAGINI_EXTRA.indexOf(id) >= 0); }
  function fascia(id, cls) {
    if (!pronta(id)) return null;
    var box = h('div', { class: 'fascia' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' });
    box.appendChild(h('img', { src: 'img/' + id + '.webp', alt: '', width: '1200', height: '600', decoding: 'async',
      onerror: function () { if (box.parentNode) box.parentNode.removeChild(box); } }));
    return box;
  }
  /* Illustrazione piccola (800×400) dentro una scheda o una voce: `cls` 'fascia-vignetta' per le scene della sera. Come sopra: se non c’è, niente. */
  function illustra(id, cls) {
    if (!pronta(id)) return null;
    var box = h('div', { class: 'fascia fascia-piccola' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' });
    box.appendChild(h('img', { src: 'img/' + id + '.webp', alt: '', width: '800', height: '400', loading: 'lazy', decoding: 'async',
      onerror: function () { if (box.parentNode) box.parentNode.removeChild(box); } }));
    return box;
  }
  /* Testata di una pagina da consultare (img/<id>.webp, 2:1 ma più bassa): si mette una volta sola in cima, prima del titolo.
     Decorativa; se il file manca, sparisce. Le testate pronte stanno in TESTATE. */
  var TESTATE = ['litigi', 'accettare', 'parole', 'diario', 'perte', 'sere', 'su-marsa'];
  function mettiTestata(cont, prima, id) {
    if (!cont || TESTATE.indexOf(id) < 0 || cont.querySelector('.fascia-testata')) return;
    var box = h('div', { class: 'fascia fascia-piccola fascia-testata', 'aria-hidden': 'true' });
    box.appendChild(h('img', { src: 'img/' + id + '.webp', alt: '', width: '1200', height: '600', decoding: 'async',
      onerror: function () { if (box.parentNode) box.parentNode.removeChild(box); } }));
    cont.insertBefore(box, prima || null);
  }
  function testata(idVista, id) {
    var v = $('#v-' + idVista);
    if (v) mettiTestata(v, v.firstChild, id);
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* La «sera» finisce alle 5 del mattino: dopo mezzanotte conta ancora la serata di ieri. */
  function seraDi(d) {
    var x = new Date(d.getTime());
    if (x.getHours() < 5) x.setDate(x.getDate() - 1);
    return x;
  }
  function chiaveData(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function temaDelGiorno(giorno) {
    for (var i = 0; i < TEMI.length; i++) if (TEMI[i].giorno === giorno) return TEMI[i];
    return TEMI[0];
  }
  function temaPerId(id) {
    for (var i = 0; i < TEMI.length; i++) if (TEMI[i].id === id) return TEMI[i];
    /* temi fuori dalla settimana («Abbiamo litigato», js/coppia.js): si aprono su richiesta */
    var ex = A.TemiExtra || [];
    for (var j = 0; j < ex.length; j++) if (ex[j].id === id) return ex[j];
    return null;
  }
  function giornoMese(chiave) {
    var p = chiave.split('-');
    return +p[2] + ' ' + ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'][+p[1] - 1];
  }
  function dataLunga(chiave) {
    var p = chiave.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return A.Giorni[d.getDay()] + ' ' + d.getDate() + ' ' + ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'][d.getMonth()] + ' ' + d.getFullYear();
  }
  function saluto() {
    var o = new Date().getHours();
    var s = o >= 5 && o < 13 ? 'Buongiorno' : o >= 13 && o < 18 ? 'Buon pomeriggio' : o >= 18 && o < 23 ? 'Buonasera' : 'Buonanotte';
    var n = load(K.nome, '');
    return n ? s + ', ' + n : s;
  }

  /* ---------- finestre ---------- */
  function apri(dlg) {
    if (dlg.open) return;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  }
  function chiudi(dlg) {
    if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
    fermaRespiri();
  }
  document.querySelectorAll('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d && d.id !== 'dlg-benvenuto' && d.id !== 'dlg-dura') chiudi(d); });
    d.addEventListener('close', fermaRespiri);
  });
  document.querySelectorAll('[data-close]').forEach(function (b) {
    b.addEventListener('click', function () { chiudi(b.closest('dialog')); });
  });

  /* ---------- respiro guidato: dentro 4, fuori 6 ---------- */
  var respiriAttivi = [];
  function fermaRespiri() { respiriAttivi.slice().forEach(function (f) { f(); }); }

  function respiro(radice, durata) {
    var FASI = [{ nome: 'Inspira', sec: 4, scala: 1.5 }, { nome: 'Espira piano', sec: 6, scala: 1 }];
    var fase = 1, rem = 0, trascorsi = 0, timer = null, attivo = false;
    var num = h('span', { text: '' });
    var cerchio = h('div', { class: 'breath-circle' }, num);
    var etichetta = h('div', { class: 'breath-label', 'aria-live': 'polite', text: 'Quando vuoi, comincia.' });
    var tempo = h('div', { class: 'breath-time', text: '' });
    var bottone = h('button', { class: 'btn', type: 'button', text: 'Respira con me' });

    function ferma(finito) {
      attivo = false;
      clearTimeout(timer);
      var i = respiriAttivi.indexOf(ferma);
      if (i >= 0) respiriAttivi.splice(i, 1);
      cerchio.style.transition = 'transform 1.2s ease-out';
      cerchio.style.transform = 'scale(1)';
      num.textContent = '';
      tempo.textContent = '';
      etichetta.textContent = finito ? 'Bene così. Resta ancora un momento.' : 'Quando vuoi, ricomincia.';
      bottone.textContent = finito ? 'Ancora' : 'Respira con me';
    }
    function passo() {
      if (!attivo) return;
      if (rem === 0) {
        fase = (fase + 1) % 2;
        if (fase === 0 && trascorsi >= durata) { ferma(true); return; }
        rem = FASI[fase].sec;
        etichetta.textContent = FASI[fase].nome;
        cerchio.style.transition = 'transform ' + FASI[fase].sec + 's ease-in-out';
        cerchio.style.transform = 'scale(' + FASI[fase].scala + ')';
      }
      num.textContent = String(rem);
      rem--;
      trascorsi++;
      var r = Math.max(0, durata - trascorsi);
      tempo.textContent = 'ancora circa ' + Math.ceil(r / 60) + ' min';
      timer = setTimeout(passo, 1000);
    }
    bottone.addEventListener('click', function () {
      if (attivo) { ferma(false); return; }
      fermaRespiri();
      attivo = true; fase = 1; rem = 0; trascorsi = 0;
      respiriAttivi.push(ferma);
      bottone.textContent = 'Ferma';
      cerchio.getBoundingClientRect();
      passo();
    });
    radice.appendChild(h('div', { class: 'breath-stage' }, cerchio));
    radice.appendChild(etichetta);
    radice.appendChild(tempo);
    radice.appendChild(bottone);
  }

  /* ---------- note salvate ---------- */
  /* I dati salvati si ripuliscono sempre: tengono solo oggetti e stringhe del tipo giusto. */
  function stringhe(o) {
    var out = {};
    if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(function (k) { if (typeof o[k] === 'string') out[k] = o[k].slice(0, 4000); });
    return out;
  }
  function numero(v) { return typeof v === 'number' && isFinite(v) && v >= 0 && v <= 10 ? Math.round(v) : null; }
  /* Le scelte a risposta multipla: { idDomanda: [indici] }. Si tengono solo interi 0-9, senza doppioni. */
  function scelteSicure(o) {
    var out = {};
    if (!o || typeof o !== 'object' || Array.isArray(o)) return out;
    Object.keys(o).slice(0, 60).forEach(function (k) {
      if (k.length > 40 || !Array.isArray(o[k])) return;
      var v = o[k].filter(function (i, p, a) { return typeof i === 'number' && i >= 0 && i < 20 && i % 1 === 0 && a.indexOf(i) === p; }).slice(0, 10);
      if (v.length) out[k] = v;
    });
    return out;
  }
  /* ---------- profilo personale: PRIVATO, importato dall’utente sul proprio telefono ----------
     Non fa parte del sito: i testi personali non stanno mai nel repository pubblico. Qui c’è solo il codice
     generico che li legge, li ripulisce e li mostra; tutto resta nella memoria di questo telefono. */
  function txt(v, max) { return typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max) : ''; }
  function mappaTesti(o, max, maxChiavi) {
    var out = {};
    if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).slice(0, maxChiavi).forEach(function (k) {
      var t = txt(o[k], max);
      if (t && k.length <= 40) out[k] = t;
    });
    return out;
  }
  function elencoTesti(a, max, n) { return (Array.isArray(a) ? a : []).slice(0, n).map(function (x) { return txt(x, max); }).filter(Boolean); }
  function elencoPersone(a, n) {
    return (Array.isArray(a) ? a : []).slice(0, n).map(function (c) {
      if (!c || typeof c !== 'object') return null;
      var num = txt(c.num, 24);
      return { nome: txt(c.nome, 60), num: /[0-9]/.test(num) ? num : '', nota: txt(c.nota, 140) };
    }).filter(function (c) { return c && c.nome; });
  }
  function profiloSicuro(raw) {
    if (!raw || typeof raw !== 'object' || (raw.formato !== 'marsa-profilo-1' && raw.formato !== 'approdo-profilo-1')) return null;   // il vecchio formato resta valido: i profili già scritti si importano ancora
    var P = { formato: 'marsa-profilo-1', creato: txt(raw.creato, 20) };
    P.aree = (Array.isArray(raw.aree) ? raw.aree : []).slice(0, 14).map(function (a) {
      if (!a || typeof a !== 'object') return null;
      var o = { id: txt(a.id, 30), titolo: txt(a.titolo, 100), scala: txt(a.scala, 90), tecnico: txt(a.tecnico, 800), spiegato: txt(a.spiegato, 800), pratica: txt(a.pratica, 600) };
      return o.titolo && (o.tecnico || o.spiegato) ? o : null;
    }).filter(Boolean);
    P.risorse = (Array.isArray(raw.risorse) ? raw.risorse : []).slice(0, 8).map(function (r) {
      return r && typeof r === 'object' ? { titolo: txt(r.titolo, 80), testo: txt(r.testo, 500) } : null;
    }).filter(function (r) { return r && r.titolo && r.testo; });
    P.tecniche = {};
    if (raw.tecniche && typeof raw.tecniche === 'object' && !Array.isArray(raw.tecniche)) Object.keys(raw.tecniche).slice(0, 20).forEach(function (k) {
      var x = raw.tecniche[k];
      if (k.length <= 30 && x && typeof x === 'object') P.tecniche[k] = { nota: txt(x.nota, 600), nascondi: x.nascondi === true };
    });
    var ar = raw.arrivo && typeof raw.arrivo === 'object' ? raw.arrivo : {};
    P.arrivo = {};
    ['tensione', 'emozioni', 'corpo', 'bisogni', 'giornata', 'sonno', 'ieri'].forEach(function (g) { P.arrivo[g] = mappaTesti(ar[g], 500, 40); });
    var gi = raw.giornata && typeof raw.giornata === 'object' ? raw.giornata : {};
    P.giornata = {};
    ['tensione', 'emozioni', 'sonno', 'cosa', 'corpo', 'verifica', 'notte'].forEach(function (g) { P.giornata[g] = mappaTesti(gi[g], 500, 40); });
    P.scene = {};
    if (raw.scene && typeof raw.scene === 'object' && !Array.isArray(raw.scene)) Object.keys(raw.scene).slice(0, 80).forEach(function (q) {
      if (q.length <= 40) P.scene[q] = mappaTesti(raw.scene[q], 500, 12);
    });
    var s = raw.sicurezza && typeof raw.sicurezza === 'object' ? raw.sicurezza : null;
    P.sicurezza = null;
    if (s) {
      var S2 = { titolo: txt(s.titolo, 90) || 'Il mio piano per le sere più dure', intro: txt(s.intro, 500), segnali: elencoTesti(s.segnali, 240, 10), passi: elencoTesti(s.passi, 280, 10), persone: elencoPersone(s.persone, 10), servizi: elencoPersone(s.servizi, 8), chiusura: txt(s.chiusura, 320) };
      if (S2.intro || S2.segnali.length || S2.passi.length || S2.persone.length || S2.servizi.length) P.sicurezza = S2;
    }
    return P.aree.length || P.risorse.length || P.sicurezza || Object.keys(P.tecniche).length ? P : null;
  }
  var PROF = profiloSicuro(load(K.profilo, null));
  function perTe(gruppo, id) { return (PROF && PROF.arrivo[gruppo] && PROF.arrivo[gruppo][id]) || ''; }
  function perTeG(gruppo, id) { return (PROF && PROF.giornata && PROF.giornata[gruppo] && PROF.giornata[gruppo][id]) || ''; }

  function tutteLeNote() {
    var n = load(K.note, {}), out = {};
    if (!n || typeof n !== 'object' || Array.isArray(n)) return out;
    Object.keys(n).forEach(function (k) {
      var x = n[k];
      if (!x || typeof x !== 'object' || typeof x.tema !== 'string' || !temaPerId(x.tema)) return;
      out[k] = { tema: x.tema, prima: numero(x.prima), dopo: numero(x.dopo), campi: stringhe(x.campi), scelte: scelteSicure(x.scelte), nota: typeof x.nota === 'string' ? x.nota.slice(0, 4000) : '', completa: x.completa === true, t: typeof x.t === 'number' ? x.t : 0, serie: x.serie === 'b' ? 'b' : 'a' };
    });
    return out;
  }
  function listaContatti() {
    var l = load(K.contatti, []);
    if (!Array.isArray(l)) return [];
    return l.filter(function (c) { return c && typeof c === 'object' && typeof c.num === 'string' && numeroPulito(c.num); })
      .map(function (c) { return { nome: typeof c.nome === 'string' ? c.nome.slice(0, 40) : '', num: c.num.slice(0, 20) }; }).slice(0, 8);
  }
  function chiaveNota(data, id) { return data + '|' + id; }
  function leggiNota(data, id) { return tutteLeNote()[chiaveNota(data, id)] || null; }
  function scriviNota(data, id, nota) {
    var n = tutteLeNote();
    n[chiaveNota(data, id)] = nota;
    return save(K.note, n);
  }

  /* ---------- STASERA ---------- */
  var S = null; /* stato della serata in corso */
  var radice = $('#stasera-root');

  function avviaSerata(tema, aggiungi) {
    var oggi = seraDi(new Date());
    var data = chiaveData(oggi);
    var salvata = leggiNota(data, tema.id);
    S = {
      tema: tema, data: data, oggi: temaDelGiorno(oggi.getDay()).id === tema.id,
      passo: salvata && salvata.completa ? 4 : 0,
      prima: salvata && typeof salvata.prima === 'number' ? salvata.prima : null,
      dopo: salvata && typeof salvata.dopo === 'number' ? salvata.dopo : null,
      campi: salvata && salvata.campi ? salvata.campi : {},
      scelte: salvata && salvata.scelte ? salvata.scelte : {},
      nota: salvata && salvata.nota ? salvata.nota : '',
      completa: !!(salvata && salvata.completa),
      serie: salvata ? salvata.serie : serieNuova(tema.id, data),
      sub: 0, ieri: domaniPrecedente(data)
    };
    segnaPasso(!aggiungi);
    disegnaSerata();
  }
  function salvaSerata() {
    if (!S) return;
    scriviNota(S.data, S.tema.id, {
      tema: S.tema.id, prima: S.prima, dopo: S.dopo, campi: S.campi, scelte: S.scelte, nota: S.nota,
      completa: S.completa, t: Date.now(), serie: S.serie
    });
  }
  function vaiPasso(n) {
    salvaSerata();
    S.passo = n;
    disegnaSerata();
    window.scrollTo(0, 0);
    focusTitolo();
    segnaPasso(false);
  }
  /* Il gesto «indietro» dell’iPhone (e il tasto indietro) riporta alla schermata precedente della serata:
     ogni passo e ogni domanda dell’Arrivo è una voce della cronologia, e `popstate` la ridisegna. */
  function segnaPasso(sostituisci) {
    if (!S) return;
    var st = { marsa: 1, p: S.passo, s: S.sub || 0 };
    try { if (sostituisci) history.replaceState(st, ''); else history.pushState(st, ''); } catch (e) { /* niente */ }
  }

  function intestazione() {
    var t = S.tema;
    var oggi = seraDi(new Date());
    return [
      h('div', { class: 'hero' },
        h('p', { class: 'quando', text: A.Giorni[oggi.getDay()] + ' sera' }),
        h('h1', { text: saluto() }),
        sceltaMomento(),
        cartaCiclo(false)),
      schedaLontananza(),
      h('div', { class: 'card tema-card', 'data-colore': t.colore },
        fascia(t.id),
        h('p', { class: 'sotto', text: S.oggi ? 'Il tema di stasera' : 'Un altro tema, per stasera' }),
        h('p', { class: 'nome', text: t.nome }),
        h('p', { class: 'sotto', text: t.sotto }),
        h('p', { class: 'fonte', text: t.fonte }))
    ];
  }
  function punti(passo) {
    var p = h('div', { class: 'punti', role: 'img', 'aria-label': 'Passo ' + (passo + 1) + ' di 4' });
    for (var i = 0; i < 4; i++) p.appendChild(h('i', { class: i <= passo ? 'on' : '' }));
    return p;
  }
  /* La tensione ha tre livelli, quanti sono i feedback che riceve (una scala 0-10 darebbe sempre lo stesso risultato).
     Si salva comunque un numero 0-10 (2, 5 o 9), così restano valide le note già salvate con la vecchia scala. */
  var LIVELLI = [
    { nome: 'abbastanza calma', breve: 'bassa', valore: 2 },
    { nome: 'un po’ tesa', breve: 'media', valore: 5 },
    { nome: 'molto tesa', breve: 'alta', valore: 9 }
  ];
  function livello(v) { return typeof v !== 'number' ? null : v <= 3 ? 0 : v <= 7 ? 1 : 2; }
  function breveLiv(v) { var l = livello(v); return l === null ? '' : LIVELLI[l].breve; }
  function scalaUmore(valore, onChange, id, labelId) {
    var corrente = livello(valore);
    var gruppo = h('div', { class: 'scala-liv', id: id, role: 'group', 'aria-labelledby': labelId || null });
    var tasti = [];
    function aggiorna() { tasti.forEach(function (b, i) { b.setAttribute('aria-pressed', corrente === i ? 'true' : 'false'); }); }
    LIVELLI.forEach(function (L, i) {
      var b = h('button', { class: 'liv', type: 'button', text: L.nome.charAt(0).toUpperCase() + L.nome.slice(1), 'aria-pressed': 'false', onclick: function () {
        corrente = corrente === i ? null : i;   /* un secondo tocco toglie la scelta */
        aggiorna();
        onChange(corrente === null ? null : L.valore);
      } });
      tasti.push(b);
      gruppo.appendChild(b);
    });
    aggiorna();
    return gruppo;
  }

  /* ---------- domande a scelta multipla con spiegazione ---------- */
  function percorso(t) { return (A.Percorso && A.Percorso[t.id]) || null; }
  /* Le scene hanno due serie che si alternano (js/percorso_b.js): la prima volta di un tema la A, la volta dopo la B.
     La serie si decide all’inizio della serata e resta scritta nella nota, così riaprendola si ritrovano le stesse domande. */
  function sceneB(id) { var b = A.PercorsoB && A.PercorsoB[id]; return Array.isArray(b) && b.length ? b : null; }
  function sceneDi(t, serie) { var P = percorso(t); return !P ? [] : (serie === 'b' && sceneB(t.id)) || P.scene; }
  function serieNuova(id, data) {
    if (!sceneB(id)) return 'a';
    var note = tutteLeNote();
    var fatte = Object.keys(note).filter(function (k) { return note[k].tema === id && note[k].completa && k.split('|')[0] < data; }).length;
    return fatte % 2 ? 'b' : 'a';
  }
  /* tutte le domande di un tema, di entrambe le serie: per il diario, il riepilogo e le risposte sensibili */
  function tutteLeScene(P, id) { return P.scene.concat(sceneB(id) || []); }
  function tutteLeDomande(P, id) { return tutteLeScene(P, id).concat([P.chiusura]); }
  /* Rimandi a Diario GET, che ha già Scheda Crisi, Pianificazione, check-in e Guida: qui non si rifanno. */
  var DIARIO_GET = 'https://diario-get.150796.xyz/';
  function rimandoGet(vai, testo) {
    if (!/^(crisi|pian|check|guida\/[a-z]+)$/.test(vai || '')) return null;
    return h('a', { class: 'rimando', href: DIARIO_GET + '#' + vai, target: '_blank', rel: 'noopener', text: testo + ' ↗' });
  }

  /* Una domanda: si tocca una risposta e compare subito la spiegazione. Nessuna risposta è «giusta».
     Le domande 'kit' (multi) si spuntano più volte. Ogni scelta si salva subito nella serata. */
  var ETICHETTE_DOMANDA = { riconosci: 'Ti riconosci?', mito: 'Mito o realtà?', kit: 'Scegli quelle che fanno per te' };
  function cartaDomanda(q, ctx) {
    ctx = ctx || { scelte: S.scelte, salva: salvaSerata };   /* la serata, o un momento della giornata */
    var scelte = (ctx.scelte[q.id] || []).filter(function (i) { return q.opzioni[i]; });
    var pq = PROF && PROF.scene && PROF.scene[q.id];   /* note «Per te» del profilo personale, se importato */
    var gruppo = h('div', { class: 'quiz-opz', role: 'group', 'aria-labelledby': 'qd-' + q.id });
    var spieg = h('div', { class: 'quiz-spieg' });
    /* il lettore di schermo legge solo l’ultima spiegazione, non tutte a ogni tocco */
    var annuncio = h('div', { class: 'sr', role: 'status', 'aria-live': 'polite' });
    var bottoni = [];
    function mostra() {
      if (q.extra) fermaRespiri();   /* un respiro tolto dalla pagina non deve restare attivo nascosto */
      clear(spieg);
      scelte.slice().sort().forEach(function (i) {
        var o = q.opzioni[i];
        var corto = (q.breve && o.breve) || '';   /* risposta in una riga, senza passo né fonte */
        spieg.appendChild(h('div', { class: 'quiz-sp' },
          q.multi ? h('b', { text: o.testo }) : null,
          h('p', { text: corto || o.spiegazione }),
          !corto && o.passo ? h('p', { class: 'quiz-passo' }, h('b', { text: 'Un piccolo passo: ' }), o.passo) : null,
          !corto && (o.fonte || q.fonte) ? h('p', { class: 'fonte', text: o.fonte || q.fonte }) : null,
          (o.perte || (pq && pq[String(i)])) ? h('p', { class: 'quiz-perte' }, h('b', { text: 'Per te: ' }), o.perte || pq[String(i)]) : null,
          q.extra ? q.extra(o) : null));
        if (o.crisi) spieg.appendChild(h('button', { class: 'chip', type: 'button', text: nomeDura(), onclick: function () { apriDura(); } }));
      });
      bottoni.forEach(function (b, i) { b.setAttribute('aria-pressed', scelte.indexOf(i) >= 0 ? 'true' : 'false'); });
    }
    q.opzioni.forEach(function (o, i) {
      var b = h('button', { class: 'quiz-o', type: 'button', text: o.testo, 'aria-pressed': 'false', onclick: function () {
        var p = scelte.indexOf(i);
        if (p >= 0) scelte.splice(p, 1);          /* un secondo tocco toglie la risposta */
        else { if (!q.multi) scelte.length = 0; else if (q.max && scelte.length >= q.max) scelte.shift(); scelte.push(i); }
        if (scelte.length) ctx.scelte[q.id] = scelte.slice(); else delete ctx.scelte[q.id];
        ctx.salva();
        mostra();
        annuncio.textContent = p >= 0 ? '' : q.breve && o.breve ? o.testo + '. ' + o.breve : o.testo + '. ' + o.spiegazione + (o.passo ? ' Un piccolo passo: ' + o.passo : '');
      } });
      bottoni.push(b);
      gruppo.appendChild(b);
    });
    mostra();
    return h('div', { class: 'quiz-q' },
      q.tipo && ETICHETTE_DOMANDA[q.tipo] ? h('p', { class: 'sotto', text: ETICHETTE_DOMANDA[q.tipo] + (q.multi ? ' (anche più di una)' : '') }) : null,
      h('p', { class: 'quiz-dom', id: 'qd-' + q.id, text: q.domanda }),
      gruppo, spieg, annuncio,
      q.piano ? bloccoPianoLitigi(q) : null,
      q.get ? rimandoGet(q.get.vai, q.get.testo) : null);
  }

  /* ---------- IL PIANO PER I LITIGI (marsa.pianoLitigi) ----------
     Campi in Marsa.Coppia.piano (js/coppia.js), scritti a mente fredda. Compare sotto le scene coppia-2 e coppia-5 e in «Stasera è dura»;
     entra solo nel file delle note («Salva le note in un file»), non nel riepilogo né nel profilo; «Cancella tutto» lo toglie. */
  var PL = (A.Coppia && A.Coppia.piano) || null;
  function pianoLitigi() {
    var raw = stringhe(load(K.pianoLitigi, {})), out = {};
    if (PL) PL.campi.forEach(function (c) { if (typeof raw[c.id] === 'string') out[c.id] = raw[c.id].slice(0, 600); });
    return out;
  }
  function righePianoLitigi() {
    var p = pianoLitigi();
    return PL ? PL.campi.filter(function (c) { return p[c.id] && p[c.id].trim(); }).map(function (c) { return [c.etichetta, p[c.id].trim()]; }) : [];
  }
  function bloccoPianoLitigi(q) {
    if (!PL) return null;
    var tutti = q.piano === true;
    var campi = PL.campi.filter(function (c) { return tutti || q.piano.indexOf(c.id) >= 0; });
    var p = pianoLitigi();
    var pieno = campi.some(function (c) { return p[c.id] && p[c.id].trim(); });
    var corpo = h('div', { class: 'acc-body' }, h('p', { class: 'small', text: PL.intro }));
    campi.forEach(function (c) {
      var id = 'pl-' + q.id + '-' + c.id;
      var ta = h('textarea', { id: id, rows: '2', maxlength: '600', 'data-pl': c.id, placeholder: 'Per esempio: ' + c.esempio });
      ta.value = p[c.id] || '';
      ta.addEventListener('input', function () {
        var cur = pianoLitigi(); cur[c.id] = ta.value; save(K.pianoLitigi, cur);
        /* lo stesso campo può comparire in due scene della stessa pagina: si tengono uguali */
        [].forEach.call(document.querySelectorAll('textarea[data-pl="' + c.id + '"]'), function (x) { if (x !== ta && x.value !== ta.value) x.value = ta.value; });
      });
      corpo.appendChild(h('label', { class: 'campo', for: id, text: c.etichetta }));
      corpo.appendChild(ta);
    });
    corpo.appendChild(h('p', { class: 'small', text: 'Si salva da solo, solo su questo telefono. Lo ritrovi in «' + nomeDura() + '», alla voce «Ho litigato, o sto litigando».' }));
    return h('details', { class: 'acc piano-litigi', open: tutti || pieno }, h('summary', { text: tutti ? PL.titolo : 'Il mio piano per la pausa' }), corpo);
  }
  /* Apre il tema «Abbiamo litigato», se serve direttamente su una scena (es. 'coppia-4'). */
  var SCENA_DA_APRIRE = null;
  function apriCoppia(scena) {
    chiudi($('#dlg-dura'));
    SCENA_DA_APRIRE = scena || null;
    if (location.hash === '#tema=coppia') route(); else location.hash = '#tema=coppia';
  }
  A.apriCoppia = apriCoppia;

  /* Che cosa è emerso stasera: il tag più scelto fra tutte le risposte dà la frase e la piccola cosa per domani. */
  function riepilogoSerata() { return riepilogoPer(S.tema, S.scelte); }
  function riepilogoPer(tema, scelte) {
    var P = tema && percorso(tema);
    if (!P || !P.riepilogo || !scelte) return null;
    var conta = {}, ordine = [];
    /* Contano solo le scene «Ti riconosci?», dove si descrive com’è. Le abilità del kit, i miti e la chiusura
       portano il tag del problema che curano: attribuirli alla persona sarebbe sbagliato. */
    tutteLeScene(P, tema.id).filter(function (q) { return q.tipo === 'riconosci'; }).forEach(function (q) {
      (scelte[q.id] || []).forEach(function (i) {
        var o = q.opzioni[i];
        if (!o || !o.tag || !P.riepilogo[o.tag]) return;
        if (!(o.tag in conta)) { conta[o.tag] = 0; ordine.push(o.tag); }
        conta[o.tag]++;
      });
    });
    if (!ordine.length) return null;
    ordine.sort(function (a, b) { return conta[b] - conta[a]; });
    return P.riepilogo[ordine[0]];
  }

  /* ---------- ARRIVO: una domanda alla volta, ogni risposta riceve subito il suo feedback ---------- */
  function dateDa(chiave) { var p = chiave.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  /* La «piccola cosa per domani» dell’ultima serata finita (al massimo due sere fa), per chiedere com’è andata. */
  function domaniPrecedente(dataSera) {
    var note = tutteLeNote();
    var chiavi = Object.keys(note).filter(function (k) { return k.split('|')[0] < dataSera && note[k].completa; }).sort();
    if (!chiavi.length) return null;
    var k = chiavi[chiavi.length - 1], n = note[k];
    var giorni = Math.round((dateDa(dataSera) - dateDa(k.split('|')[0])) / 86400000);
    if (giorni > 2) return null;
    var r = riepilogoPer(temaPerId(n.tema), n.scelte);
    if (!r || !r.domani) return null;
    return { etichetta: giorni === 1 ? 'Ieri sera' : 'Due sere fa', domani: r.domani };
  }
  function cinqueSensi() {
    var voci = [['5', 'cose che vedi'], ['4', 'cose che senti con il tatto (i vestiti, il letto, le mani)'], ['3', 'cose che senti con le orecchie'], ['2', 'cose che riesci a odorare'], ['1', 'cosa che puoi assaggiare, o un respiro che ti piace']];
    var ol = h('ol', { class: 'five' });
    voci.forEach(function (v) { ol.appendChild(h('li', null, h('b', { text: v[0] }), ' ' + v[1])); });
    return ol;
  }
  function domandaArrivo(id, domanda, lista, opz) {
    opz = opz || {};
    return cartaDomanda({
      id: 'ar-' + id, domanda: domanda, multi: !!opz.multi, max: opz.max || 0, extra: opz.extra || null, breve: !!opz.breve,
      opzioni: lista.map(function (o) { return { testo: o.testo, spiegazione: o.spiegazione, breve: o.breve || '', passo: o.passo || '', fonte: o.fonte || '', azione: o.azione || '', perte: perTe(opz.gruppo, o.id) }; })
    });
  }
  /* dopo il cambio di schermata il tasto premuto sparisce: il focus passa al titolo (utile con la tastiera e il lettore di schermo) */
  function focusTitolo() {
    var t1 = radice.querySelector('.passo-titolo, h1');
    if (t1) { t1.setAttribute('tabindex', '-1'); t1.focus({ preventScroll: true }); }
  }
  /* Il feedback della tensione. Bassa o media: una riga sola, con la spiegazione intera dietro «Perché?»
     (le stesse parole a ogni apertura stancano). Alta: tutto in vista, come sempre. */
  function feedbackTensione(f, pt, alta) {
    if (alta || !f.breve) return bloccoSpiegazione(f, pt);
    return h('div', { class: 'quiz-sp' }, h('p', { text: f.breve }),
      h('details', { class: 'perche' }, h('summary', { text: 'Perché?' }), bloccoSpiegazione(f, pt)));
  }

  /* L’Arrivo è una schermata sola, con una domanda sola (dalla v1.18): la tensione, che serve a capire se stasera
     è dura e a confrontare il prima e il dopo. Emozioni, corpo, bisogno, giornata e sonno non si chiedono più
     (il check-in lo fa già Diario GET); le risposte delle vecchie serate restano leggibili nel diario. */
  function disegnaArrivo() {
    var AR = A.Arrivo;
    intestazione().forEach(function (e) { if (e) radice.appendChild(e); });
    radice.appendChild(punti(0));
    var card = h('div', { class: 'card quiz' },
      h('h2', { class: 'passo-titolo', text: 'Come arrivi stasera?' }),
      h('p', { id: 'q-prima', text: 'Quanto sei tesa o agitata, in questo momento? Tocca una risposta, oppure salta.' }));
    /* la piccola cosa proposta nell’ultima serata: una domanda facoltativa, che con la tensione alta si nasconde */
    var ieri = AR && S.ieri ? h('div', { class: 'card quiz' },
      h('h2', { text: S.ieri.etichetta }),
      h('p', { class: 'intro', text: 'Ti avevo proposto una piccola cosa:' }),
      h('p', { class: 'quiz-dom', text: S.ieri.domani }),
      domandaArrivo('ieri', 'Com’è andata?', AR.ieri, { gruppo: 'ieri', breve: true })) : null;
    var fb = h('div', { class: 'quiz-spieg', role: 'status', 'aria-live': 'polite' });
    var mostraTensione = function (v) {
      fermaRespiri();
      clear(fb);
      var l = livello(v);
      if (ieri) ieri.hidden = l === 2;
      if (l === null || !AR || !AR.tensione[l]) return;
      var blocco = feedbackTensione(AR.tensione[l], perTe('tensione', String(l)), l === 2);
      if (l === 2) {
        var rb = h('div', { class: 'breath' });
        blocco.appendChild(rb);
        respiro(rb, 60);
        blocco.appendChild(h('button', { class: 'chip', type: 'button', text: nomeDura() + ': altre tecniche', onclick: function () { apriDura(); } }));
      }
      fb.appendChild(blocco);
    };
    card.appendChild(scalaUmore(S.prima, function (v) { S.prima = v; salvaSerata(); mostraTensione(v); }, 'sc-prima', 'q-prima'));
    card.appendChild(fb);
    mostraTensione(S.prima);
    radice.appendChild(card);
    if (ieri) radice.appendChild(ieri);
    radice.appendChild(h('div', { class: 'nav-passi' },
      !S.oggi ? h('a', { class: 'btn btn-ghost', href: '#sere', text: 'Le sere' }) : null,
      h('button', { class: 'btn' + (S.oggi ? ' btn-block' : ''), type: 'button', text: 'Cominciamo', onclick: function () { vaiPasso(1); } })));
    var piede = piedeCiclo(false);
    if (piede) radice.appendChild(piede);
  }
  function disegnaSerata() {
    fermaRespiri();
    clear(radice);
    var t = S.tema;

    if (S.passo === 4) { disegnaFatto(); return; }

    /* ---- 0 · arrivo ---- */
    if (S.passo === 0) { disegnaArrivo(); return; }

    radice.appendChild(punti(S.passo));

    /* ---- 1 · lettura ---- */
    if (S.passo === 1) {
      var testo = h('div', { class: 'testo' });
      t.lettura.forEach(function (p) { testo.appendChild(h('p', { text: p })); });
      radice.appendChild(h('div', { class: 'card tema-card', 'data-colore': t.colore },
        fascia(t.id),
        h('p', { class: 'sotto', text: 'Lettura · ' + t.nome }),
        h('h2', { class: 'passo-titolo', text: t.sotto }),
        testo,
        t.approfondisci && (t.approfondisci.vai === 'accettare' || t.approfondisci.vai === 'litigi') && t.approfondisci.testo ? h('div', { class: 'row-btns' }, h('a', { class: 'btn btn-ghost', href: '#' + t.approfondisci.vai, text: t.approfondisci.testo })) : null,
        t.fonte ? h('p', { class: 'fonte', text: 'Fonti: ' + t.fonte }) : null,
        t.avviso ? h('div', { class: 'avviso', text: t.avviso }) : null));
      radice.appendChild(navPassi(0, 2, 'Avanti, l’esercizio'));
      return;
    }

    /* ---- 2 · esercizio ---- */
    if (S.passo === 2) {
      var e = t.esercizio;
      var lista = h('ol', { class: 'passi-lista' });
      e.passi.forEach(function (p) { lista.appendChild(h('li', { text: p })); });
      var card = h('div', { class: 'card' },
        h('p', { class: 'sotto', text: 'Esercizio' }),
        h('h2', { class: 'passo-titolo', text: e.titolo }),
        h('p', { class: 'intro', text: e.intro }),
        lista);
      if (e.respiro) {
        var rb = h('div', { class: 'breath' });
        card.appendChild(rb);
        respiro(rb, 180);
      }
      var P2 = percorso(t);
      if (P2) {
        card.appendChild(h('p', { class: 'small', text: 'Qui sotto ci sono alcune domande. Non ci sono risposte giuste o sbagliate: tocca quella che ti somiglia di più e leggi cosa c’è dietro. Puoi saltare quelle che non ti vanno.' }));
      } else if (e.campi && e.campi.length) {
        card.appendChild(h('h3', { text: 'Se ti va, scrivi' }));
        e.campi.forEach(function (c) {
          var id = 'campo-' + c.id;
          var ta = h('textarea', { id: id, rows: '2', placeholder: c.aiuto || '' });
          ta.value = S.campi[c.id] || '';
          ta.addEventListener('input', function () { S.campi[c.id] = ta.value; });
          ta.addEventListener('blur', salvaSerata);
          card.appendChild(h('label', { class: 'campo', for: id, text: c.etichetta }));
          card.appendChild(ta);
        });
        card.appendChild(h('p', { class: 'small', text: 'Quello che scrivi resta solo sul tuo telefono. Puoi lasciare vuoto qualsiasi campo.' }));
      }
      radice.appendChild(card);
      if (P2) sceneDi(t, S.serie).forEach(function (q) { radice.appendChild(h('div', { class: 'card quiz' }, illustra('sc-' + q.id, 'fascia-vignetta'), cartaDomanda(q))); });
      radice.appendChild(navPassi(1, 3, 'Avanti, la buonanotte'));
      return;
    }

    /* ---- 3 · buonanotte ---- */
    if (S.passo === 3) {
      var P3 = percorso(t), domandaFine;
      if (P3) {
        domandaFine = cartaDomanda(P3.chiusura);
      } else {
        var ta2 = h('textarea', { id: 'nota-fin', rows: '3', placeholder: 'Anche una riga sola.' });
        ta2.value = S.nota;
        ta2.addEventListener('input', function () { S.nota = ta2.value; });
        ta2.addEventListener('blur', salvaSerata);
        domandaFine = h('div', null, h('label', { class: 'campo', for: 'nota-fin', text: t.domanda }), ta2);
      }
      var card3 = h('div', { class: 'card' },
        h('p', { class: 'sotto', text: 'Buonanotte' }),
        h('h2', { class: 'passo-titolo', text: 'Per chiudere la serata' }),
        domandaFine,
        h('p', { class: 'campo-t', id: 'q-dopo', text: 'Adesso, quanto sei tesa o agitata?' }),
        scalaUmore(S.dopo, function (v) { S.dopo = v; }, 'sc-dopo', 'q-dopo'));
      radice.appendChild(card3);

      if (t.file) {
        radice.appendChild(h('div', { class: 'card audio-box' },
          h('h3', { text: 'Ascolta mentre ti addormenti' }),
          h('audio', { controls: true, preload: 'none', src: t.file })));
      }
      radice.appendChild(h('div', { class: 'chiusura-frase', text: t.frase }));
      radice.appendChild(h('div', { class: 'nav-passi' },
        h('button', { class: 'btn btn-ghost', type: 'button', text: 'Indietro', onclick: function () { vaiPasso(2); } }),
        h('button', { class: 'btn', type: 'button', text: 'Ho finito', onclick: function () {
          S.completa = true; salvaSerata(); S.passo = 4; disegnaSerata(); window.scrollTo(0, 0); segnaPasso(false);
        } })));
    }
  }

  /* ---------- I MOMENTI DELLA GIORNATA: mattina, pomeriggio, notte (la sera è la serata a tema) ----------
     L’app è aperta tutto il giorno; «Oggi» mostra il momento dell’ora (o quello scelto con i tasti in alto). */
  var GI = A.Giornata || null;
  var ORDINE_MOMENTI = ['mattina', 'pomeriggio', 'sera', 'notte'];
  var MOMENTI_SALVATI = ['mattina', 'pomeriggio', 'notte'];
  function momentoDi(d) { var o = d.getHours(); return o < 5 ? 'notte' : o < 12 ? 'mattina' : o < 18 ? 'pomeriggio' : 'sera'; }
  var MOM = momentoDi(new Date());   /* il momento mostrato in «Oggi» */
  var SCELTA = null;                 /* { m, auto }: il momento scelto a mano vale finché l’ora non cambia momento */
  function momentoVoluto() {
    var auto = momentoDi(new Date());
    if (!GI) return 'sera';
    return SCELTA && SCELTA.auto === auto ? SCELTA.m : auto;
  }
  function diGiorno() { return MOM === 'mattina' || MOM === 'pomeriggio'; }
  function nomeDura() { return diGiorno() ? 'Oggi è dura' : 'Stasera è dura'; }

  function tuttiIGiorni() {
    var n = load(K.giorni, {}), out = {};
    if (!n || typeof n !== 'object' || Array.isArray(n)) return out;
    Object.keys(n).slice(0, 400).forEach(function (d) {
      var x = n[d];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !x || typeof x !== 'object' || Array.isArray(x)) return;
      var g = {};
      MOMENTI_SALVATI.forEach(function (m) {
        var y = x[m];
        if (!y || typeof y !== 'object' || Array.isArray(y)) return;
        g[m] = { prima: numero(y.prima), scelte: scelteSicure(y.scelte), fatto: y.fatto === true, t: typeof y.t === 'number' ? y.t : 0 };
      });
      var vc = A.Ciclo ? A.Ciclo.vociSicure(x.ciclo) : null;   /* le voci della sera (funzione «Il ciclo») */
      if (vc) g.ciclo = vc;
      if (Object.keys(g).length) out[d] = g;
    });
    return out;
  }
  function vuotoMomento(y) { return !y || (y.prima === null && !Object.keys(y.scelte).length && !y.fatto); }

  var G = null;   /* stato del momento in corso */
  function caricaMomento(m) {
    var data = chiaveData(seraDi(new Date()));
    var s = (tuttiIGiorni()[data] || {})[m] || null;
    G = { momento: m, data: data, sub: 0, prima: s ? s.prima : null, scelte: s ? s.scelte : {}, fatto: !!(s && s.fatto) };
    if (G.fatto) G.sub = passiMomento().length;   /* già fatto oggi: si apre sulla schermata finale */
  }
  function avviaMomento(m, aggiungi) { caricaMomento(m); segnaPassoG(!aggiungi); disegnaMomento(); }
  function salvaMomento() {
    if (!G) return;
    var tutti = load(K.giorni, {});
    if (!tutti || typeof tutti !== 'object' || Array.isArray(tutti)) tutti = {};
    var giorno = tutti[G.data] && typeof tutti[G.data] === 'object' ? tutti[G.data] : {};
    giorno[G.momento] = { prima: G.prima, scelte: G.scelte, fatto: G.fatto, t: Date.now() };
    tutti[G.data] = giorno;
    save(K.giorni, tutti);
  }
  function segnaPassoG(sostituisci) {
    if (!G) return;
    var st = { marsa: 1, g: G.momento, s: G.sub };
    try { if (sostituisci) history.replaceState(st, ''); else history.pushState(st, ''); } catch (e) { /* niente */ }
  }
  function passiMomento() {
    if (!G) return [];
    var f = filoDi(G.data);
    if (G.momento === 'mattina') return ['sonno', 'stato'].concat(f && f.mattina ? ['filo'] : [], ['cosa', 'respiro']);
    if (G.momento === 'pomeriggio') return ['respiro', 'stato', 'corpo'].concat(f && f.pomeriggio ? ['filo'] : [], ['verifica']);
    return ['notte'];
  }
  function vaiMomento(n) { salvaMomento(); G.sub = n; disegnaMomento(); window.scrollTo(0, 0); focusTitolo(); segnaPassoG(false); }

  function sceltaMomento() {
    if (!GI) return null;
    var g = h('div', { class: 'momenti', role: 'group', 'aria-label': 'Momento della giornata' });
    ORDINE_MOMENTI.forEach(function (m) {
      g.appendChild(h('button', { class: 'momento', type: 'button', 'aria-pressed': m === MOM ? 'true' : 'false', text: GI.momenti[m].nome, onclick: function () {
        if (m === MOM) return;
        SCELTA = { m: m, auto: momentoDi(new Date()) };
        apriMomento(m, true);
      } }));
    });
    return g;
  }
  /* mostra un momento in «Oggi»: la sera è la serata a tema, gli altri sono i momenti della giornata */
  function apriMomento(m, aggiungi, tema) {
    MOM = m;
    applicaTemaAuto();
    fermaRespiri();
    if (m === 'sera') {
      var voluto = tema || temaDelGiorno(seraDi(new Date()).getDay());
      if (!S || S.tema.id !== voluto.id || S.data !== chiaveData(seraDi(new Date()))) avviaSerata(voluto, aggiungi);
      else { disegnaSerata(); if (aggiungi) segnaPasso(false); }
    } else {
      if (!G || G.momento !== m || G.data !== chiaveData(seraDi(new Date()))) avviaMomento(m, aggiungi);
      else { disegnaMomento(); if (aggiungi) segnaPassoG(false); }
    }
    window.scrollTo(0, 0);
    focusTitolo();
  }
  function heroMomento() {
    return h('div', { class: 'hero' },
      h('p', { class: 'quando', text: A.Giorni[seraDi(new Date()).getDay()] + ' · ' + GI.momenti[G.momento].nome.toLowerCase() }),
      h('h1', { text: saluto() }),
      sceltaMomento(),
      cartaCiclo(G.momento === 'mattina'));
  }
  function heroLontananza() { return schedaLontananza(); }
  function bloccoSpiegazione(f, pt) {
    var b = h('div', { class: 'quiz-sp' }, h('b', { text: f.titolo }), h('p', { text: f.frase }));
    if (f.passo) b.appendChild(h('p', { class: 'quiz-passo' }, h('b', { text: 'Un piccolo passo: ' }), f.passo));
    if (f.passi) {
      var ol = h('ol', { class: 'passi-lista' });
      f.passi.forEach(function (x) { ol.appendChild(h('li', { text: x })); });
      b.appendChild(ol);
    }
    if (pt) b.appendChild(h('p', { class: 'quiz-perte' }, h('b', { text: 'Per te: ' }), pt));
    if (f.fonte) b.appendChild(h('p', { class: 'fonte', text: f.fonte }));
    return b;
  }
  function domandaG(id, domanda, lista, opz) {
    opz = opz || {};
    return cartaDomanda({
      id: 'g-' + id, domanda: domanda, multi: !!opz.multi, max: opz.max || 0, extra: opz.extra || null,
      opzioni: lista.map(function (o) { return { testo: o.testo, spiegazione: o.spiegazione, passo: o.passo || '', fonte: o.fonte || '', azione: o.azione || '', crisi: !!o.crisi, perte: perTeG(opz.gruppo, o.id) }; })
    }, { scelte: G.scelte, salva: salvaMomento });
  }
  /* «Tre minuti di respiro»: tre fasi da un minuto, con il tempo che scorre */
  function treMinuti(box) {
    var T = GI.treMinuti, fase = -1, rem = 0, timer = null;
    var tit = h('p', { class: 'tm-titolo', text: '' });
    var testo = h('p', { class: 'tm-testo', text: T.intro });
    var tempo = h('p', { class: 'breath-time', text: '' });
    var tre = h('div', { class: 'punti', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));
    var live = h('div', { class: 'sr', role: 'status', 'aria-live': 'polite' });
    var b = h('button', { class: 'btn', type: 'button', text: 'Comincia i tre minuti' });
    function segna(n) { [].forEach.call(tre.children, function (e, j) { e.className = j <= n ? 'on' : ''; }); }
    function ferma(finito) {
      clearTimeout(timer); timer = null;
      var x = respiriAttivi.indexOf(ferma); if (x >= 0) respiriAttivi.splice(x, 1);
      segna(finito === true ? 2 : -1);
      fase = -1;
      tempo.textContent = '';
      tit.textContent = finito === true ? 'Fatto' : '';
      testo.textContent = finito === true ? 'Tre minuti solo per te. Adesso torna alla giornata, piano.' : T.intro;
      b.textContent = finito === true ? 'Ancora' : 'Comincia i tre minuti';
    }
    function tick() {
      if (fase < 0) return;
      tempo.textContent = 'ancora ' + rem + ' secondi';
      if (rem <= 0) { vai(fase + 1); return; }
      rem--;
      timer = setTimeout(tick, 1000);
    }
    function vai(n) {
      if (n >= T.fasi.length) { ferma(true); return; }
      fase = n; rem = 60;
      tit.textContent = (n + 1) + ' · ' + T.fasi[n].titolo;
      testo.textContent = T.fasi[n].testo;
      live.textContent = T.fasi[n].titolo + '. ' + T.fasi[n].testo;
      segna(n);
      tick();
    }
    b.addEventListener('click', function () {
      if (fase >= 0) { ferma(false); return; }
      respiriAttivi.push(ferma);
      b.textContent = 'Ferma';
      vai(0);
    });
    [tit, testo, tre, tempo, b, live, h('p', { class: 'fonte', text: T.fonte })].forEach(function (e) { box.appendChild(e); });
    return box;
  }
  /* ciò che la notte propone nella pagina stessa */
  function extraNotte(o) {
    if (o.azione === 'conta' || o.azione === 'respiro') { var rb = h('div', { class: 'breath' }); respiro(rb, 120); return rb; }
    if (o.azione === 'sensi') return h('div', null, h('p', { class: 'small', text: 'Piano, a occhi aperti:' }), cinqueSensi());
    if (o.azione === 'sakina') return h('a', { class: 'btn btn-ghost', href: 'https://sakina.150796.xyz/', target: '_blank', rel: 'noopener', text: 'Apri Sakina, con il timer di spegnimento' });
    return null;
  }
  /* il filo del giorno: l’abilità del tema della sera, portata nella mattina e nel pomeriggio */
  function temaDi(data) { return temaDelGiorno(dateDa(data).getDay()); }
  function filoDi(data) { var t = temaDi(data); return (A.Filo && t && A.Filo[t.id]) || null; }
  function cosaDiStamattina() {
    var m = (tuttiIGiorni()[G.data] || {}).mattina;
    var i = m && m.scelte['g-cosa'] && m.scelte['g-cosa'][0];
    return typeof i === 'number' && GI.mattina.cosa[i] ? GI.mattina.cosa[i] : null;
  }

  function disegnaMomento() {
    fermaRespiri();
    clear(radice);
    var M = GI.momenti[G.momento], L = passiMomento();
    var i = Math.max(0, Math.min(G.sub || 0, L.length)), id = L[i] || 'fine';
    if (i === 0 || id === 'fine') { radice.appendChild(heroMomento()); var lm = heroLontananza(); if (lm) radice.appendChild(lm); }
    if (id === 'fine') { disegnaFineMomento(); return; }
    if (i === 0) radice.appendChild(h('div', { class: 'card tema-card', 'data-colore': G.momento === 'notte' ? 'blue' : G.momento === 'mattina' ? 'amber' : 'teal' },
      fascia(G.momento),
      h('p', { class: 'sotto', text: M.nome }),
      h('p', { class: 'nome', text: M.titolo }),
      h('p', { class: 'sotto', text: M.sotto }),
      h('p', { class: 'fonte', text: M.fonte })));
    var card = h('div', { class: 'card quiz' }, L.length > 1 ? h('p', { class: 'sotto', text: M.nome + ' · ' + (i + 1) + ' di ' + L.length }) : null);

    if (id === 'sonno') {
      card.appendChild(h('h2', { class: 'passo-titolo', text: 'Come hai dormito?' }));
      card.appendChild(domandaG('sonno', 'Com’è stata la notte?', GI.mattina.sonno, { gruppo: 'sonno' }));
    }
    if (id === 'stato') {
      card.appendChild(h('h2', { class: 'passo-titolo', text: 'Come stai, adesso?' }));
      card.appendChild(h('p', { id: 'q-g', text: 'Quanto sei tesa o agitata, in questo momento?' }));
      var fb = h('div', { class: 'quiz-spieg', role: 'status', 'aria-live': 'polite' });
      var mostra = function (v) {
        fermaRespiri();
        clear(fb);
        var l = livello(v);
        if (l === null) return;
        var blocco = feedbackTensione(GI.tensione[l], perTeG('tensione', String(l)), l === 2);
        if (l === 2) {
          var rb = h('div', { class: 'breath' });
          blocco.appendChild(rb);
          respiro(rb, 60);
          blocco.appendChild(h('button', { class: 'chip', type: 'button', text: nomeDura() + ': altre tecniche', onclick: function () { apriDura(); } }));
        }
        fb.appendChild(blocco);
      };
      card.appendChild(scalaUmore(G.prima, function (v) { G.prima = v; salvaMomento(); mostra(v); }, 'sc-g', 'q-g'));
      card.appendChild(fb);
      mostra(G.prima);   /* le emozioni non si chiedono più (v1.18): le vecchie risposte restano nel diario */
    }
    if (id === 'cosa' || (id === 'verifica' && !cosaDiStamattina())) {
      card.appendChild(h('h2', { class: 'passo-titolo', text: id === 'cosa' ? 'Una cosa per oggi' : 'Una cosa per il resto della giornata' }));
      card.appendChild(h('p', { class: 'intro', text: id === 'cosa' ? 'Una sola, e piccola. Nel pomeriggio, se passi di qui, ti chiederò com’è andata.' : 'Una sola, e piccola: la giornata non è ancora finita.' }));
      card.appendChild(domandaG('cosa', 'Che cosa scegli?', GI.mattina.cosa, { gruppo: 'cosa' }));
    } else if (id === 'verifica') {
      var c = cosaDiStamattina();
      card.appendChild(h('h2', { class: 'passo-titolo', text: 'La cosa di stamattina' }));
      card.appendChild(h('p', { class: 'intro', text: 'Avevi scelto:' }));
      card.appendChild(h('p', { class: 'quiz-dom', text: c.testo }));
      card.appendChild(domandaG('verifica', 'Com’è andata, finora?', GI.pomeriggio.verifica, { gruppo: 'verifica' }));
    }
    if (id === 'filo') {
      var tf = temaDi(G.data), F = filoDi(G.data);
      card.className = 'card quiz tema-card';
      card.setAttribute('data-colore', tf.colore);
      if (G.momento === 'mattina') {
        var fm = F.mattina;
        card.appendChild(h('p', { class: 'sotto', text: 'Il filo di oggi · ' + tf.nome }));
        card.appendChild(h('h2', { class: 'passo-titolo', text: fm.abilita }));
        card.appendChild(h('h3', { text: 'In termini tecnici' }));
        card.appendChild(h('p', { text: fm.tecnico }));
        card.appendChild(h('h3', { text: 'In parole semplici' }));
        card.appendChild(h('p', { text: fm.spiegato }));
        card.appendChild(h('p', { class: 'quiz-passo' }, h('b', { text: 'Da portare nella giornata: ' }), fm.pratica));
        if (fm.fonte) card.appendChild(h('p', { class: 'fonte', text: fm.fonte }));
        card.appendChild(h('p', { class: 'small', text: 'Stasera il tema «' + tf.nome + '» continua, con la lettura e l’esercizio.' }));
      } else {
        var fp = F.pomeriggio, fmt = F.mattina;
        card.appendChild(h('p', { class: 'sotto', text: 'Il filo di oggi · ' + tf.nome }));
        card.appendChild(h('h2', { class: 'passo-titolo', text: fmt ? fmt.abilita : tf.nome }));
        card.appendChild(cartaDomanda({ id: 'g-filo', tipo: fp.tipo, domanda: fp.domanda, multi: false, opzioni: fp.opzioni }, { scelte: G.scelte, salva: salvaMomento }));
      }
    }
    if (id === 'respiro') {
      card.appendChild(h('h2', { class: 'passo-titolo', text: 'Tre minuti di respiro' }));
      card.appendChild(h('p', { class: 'intro', text: G.momento === 'mattina'
        ? 'È la prima delle tre pause della giornata: una adesso, una nel pomeriggio, una la sera. Se adesso non c’è tempo, puoi saltarla.'
        : 'Una pausa breve, a orario fisso: aiuta di più se diventa un’abitudine, non solo quando è dura.' }));
      card.appendChild(treMinuti(h('div', { class: 'tre-minuti' })));
    }
    if (id === 'corpo') {
      card.appendChild(h('h2', { class: 'passo-titolo', text: 'Il corpo, a metà giornata' }));
      card.appendChild(domandaG('corpo', 'Che cosa vale per te, oggi? (fino a tre)', GI.pomeriggio.corpo, { multi: true, max: 3, gruppo: 'corpo' }));
    }
    if (id === 'notte') {
      card.appendChild(h('h2', { class: 'passo-titolo', text: 'Che cosa ti tiene sveglia?' }));
      card.appendChild(domandaG('notte', 'Tocca quello che vale per te, adesso.', GI.notte.motivi, { extra: extraNotte, gruppo: 'notte' }));
    }
    radice.appendChild(card);
    var ultimo = i === L.length - 1;
    radice.appendChild(h('div', { class: 'nav-passi' },
      i > 0 ? h('button', { class: 'btn btn-ghost', type: 'button', text: 'Indietro', onclick: function () { vaiMomento(i - 1); } })
        : (G.momento === 'notte' ? h('button', { class: 'btn btn-ghost', type: 'button', text: 'Torna alla serata', onclick: function () { SCELTA = { m: 'sera', auto: momentoDi(new Date()) }; apriMomento('sera', true); } }) : null),
      h('button', { class: 'btn', type: 'button', text: ultimo ? 'Ho finito' : 'Avanti', onclick: function () {
        if (ultimo) { G.fatto = true; vaiMomento(L.length); } else vaiMomento(i + 1);
      } })));
    if (i === 0) { var piede = piedeCiclo(G.momento === 'mattina'); if (piede) radice.appendChild(piede); }
  }
  function disegnaFineMomento() {
    var m = G.momento, righe = [];
    var alta = livello(G.prima) === 2 || GI.notte.motivi.some(function (o, i) { return o.crisi && m === 'notte' && (G.scelte['g-notte'] || []).indexOf(i) >= 0; });
    var titolo = m === 'mattina' ? 'Buona giornata' : m === 'pomeriggio' ? 'Buon proseguimento' : 'Buon riposo';
    if (m === 'mattina') {
      var ci = (G.scelte['g-cosa'] || [])[0], c = typeof ci === 'number' ? GI.mattina.cosa[ci] : null;
      if (c) righe.push(h('div', { class: 'riepilogo' }, h('p', { class: 'sotto', text: 'La tua cosa per oggi' }), h('p', { text: c.testo }), c.passo ? h('p', null, h('b', { text: 'Il primo passo: ' }), c.passo) : null));
      righe.push(h('p', { text: 'Nel pomeriggio, se ti va, torna per una pausa di tre minuti.' }));
    }
    if (m === 'pomeriggio') {
      var t = temaDelGiorno(seraDi(new Date()).getDay());
      righe.push(h('p', { text: 'Stasera ti aspetta «' + t.nome + '». A dopo.' }));
    }
    if (m === 'notte') righe.push(h('p', { text: 'Prova a riposare, anche senza dormire. Il telefono può stare lontano: buonanotte.' }));
    if (alta) righe.push(h('div', null,
      h('p', { text: 'Se la tensione è ancora alta, non restare sola: qui sotto trovi una strada breve per calmarti.' }),
      h('button', { class: 'btn btn-alert', type: 'button', text: nomeDura(), onclick: function () { apriDura(); } })));
    var card = h('div', { class: 'card fatto' }, h('h2', { class: 'passo-titolo', text: titolo }));
    righe.forEach(function (r) { card.appendChild(r); });
    radice.appendChild(card);
    radice.appendChild(h('div', { class: 'nav-passi' },
      h('button', { class: 'btn btn-ghost', type: 'button', text: 'Rivedi', onclick: function () { vaiMomento(0); } }),
      m === 'pomeriggio'
        ? h('button', { class: 'btn', type: 'button', text: 'Vai alla sera', onclick: function () { SCELTA = { m: 'sera', auto: momentoDi(new Date()) }; apriMomento('sera', true); } })
        : h('a', { class: 'btn', href: '#diario', text: 'Il mio diario' })));
  }

  /* righe leggibili di un momento salvato, per il diario e il riepilogo */
  function righeMomento(m, y, data) {
    var out = [];
    if (!GI || !y) return out;
    var nome = GI.momenti[m].nome;
    if (y.prima !== null) out.push([nome + ' · tensione', breveLiv(y.prima)]);
    var liste = [['emo', 'come mi sentivo', A.Arrivo ? A.Arrivo.emozioni : []]];
    if (m === 'mattina') liste.unshift(['sonno', 'il sonno', GI.mattina.sonno]);
    if (m === 'mattina' || m === 'pomeriggio') liste.push(['cosa', 'una cosa per oggi', GI.mattina.cosa]);
    if (m === 'pomeriggio') liste.push(['corpo', 'il corpo', GI.pomeriggio.corpo], ['verifica', 'la cosa di stamattina', GI.pomeriggio.verifica]);
    var fd = data && m === 'pomeriggio' ? filoDi(data) : null;
    if (fd && fd.pomeriggio) liste.push(['filo', 'il filo del giorno (' + temaDi(data).nome + ')', fd.pomeriggio.opzioni]);
    if (m === 'notte') liste = [['notte', 'che cosa mi teneva sveglia', GI.notte.motivi]];
    liste.forEach(function (r) {
      var v = (y.scelte['g-' + r[0]] || []).filter(function (i) { return r[2][i]; }).map(function (i) { return r[2][i].testo; });
      if (v.length) out.push([nome + ' · ' + r[1], v.join(' · ')]);
    });
    return out;
  }
  function righeGiorno(g, data) {
    var out = [];
    MOMENTI_SALVATI.forEach(function (m) { if (!vuotoMomento(g[m])) righeMomento(m, g[m], data).forEach(function (r) { out.push(r); }); });
    righeVociCiclo(g).forEach(function (r) { out.push(r); });
    var n = out.length && data ? cicloGiornoDi(data) : null;
    if (n) out.unshift(['Ciclo', 'giorno ' + n]);
    return out;
  }
  function umoreGiorno(g) {
    return MOMENTI_SALVATI.filter(function (m) { return g[m] && g[m].prima !== null; })
      .map(function (m) { return breveLiv(g[m].prima); }).join(' → ');
  }

  function navPassi(indietro, avanti, testoAvanti) {
    return h('div', { class: 'nav-passi' },
      h('button', { class: 'btn btn-ghost', type: 'button', text: 'Indietro', onclick: function () { vaiPasso(indietro); } }),
      h('button', { class: 'btn', type: 'button', text: testoAvanti, onclick: function () { vaiPasso(avanti); } }));
  }

  /* Un solo rimando a Diario GET a fine serata, e solo quando la tensione non è alta:
     la sera in cui la tensione è scesa, la crisi sventata; prima e dopo il fine settimana, la Pianificazione. */
  function ponteGet(t, lp, ld) {
    var r = null;
    if (lp === 2 && ld !== null && ld < 2) r = ['crisi', 'Se oggi hai attraversato un momento duro senza peggiorarlo, nel modello GET si chiama «crisi sventata»: vale la pena annotarla.', 'Apri la Scheda Crisi del Diario GET'];
    else if (S.oggi && (t.id === 'relazioni' || t.id === 'disagio')) r = ['pian', 'Il fine settimana è vicino: prepararlo adesso, con calma, rende più leggeri i momenti che temi.', 'Apri la Pianificazione del Diario GET'];
    else if (S.oggi && t.id === 'base') r = ['pian', 'Com’è andato il fine settimana rispetto a ciò che avevi previsto? Guardarlo aiuta a preparare il prossimo.', 'Apri la Pianificazione del Diario GET'];
    return r ? h('div', { class: 'ponte-get' }, h('p', { class: 'small', text: r[1] }), rimandoGet(r[0], r[2])) : null;
  }
  function disegnaFatto() {
    var t = S.tema;
    var entrambi = S.dopo !== null && S.prima !== null;
    var lp = livello(S.prima), ld = livello(S.dopo);
    var diff = entrambi ? lp - ld : 0;   /* > 0: più calma; < 0: la tensione è salita */
    var Pf = percorso(t);
    /* una risposta sensibile (es. un impulso che fa male) conta quanto una tensione alta */
    var crisiScelta = !!Pf && tutteLeDomande(Pf, t.id).some(function (q) {
      return (S.scelte[q.id] || []).some(function (i) { return q.opzioni[i] && q.opzioni[i].crisi; });
    });
    var alta = crisiScelta || ld === 2 || (entrambi && diff < 0);
    var riga = !entrambi ? 'Anche essere venuta qui conta.'
      : diff > 0 ? 'Prima eri ' + LIVELLI[lp].nome + ', adesso ' + LIVELLI[ld].nome + '. Un po’ più di calma.'
        : diff < 0 ? 'Stasera la tensione è salita: da «' + LIVELLI[lp].nome + '» a «' + LIVELLI[ld].nome + '». Capita, e non vuol dire che hai sbagliato qualcosa.'
          : 'La tensione è rimasta uguale (' + LIVELLI[lp].nome + '). Anche essere venuta qui conta.';
    var ri = riepilogoSerata();
    var imgFine = fascia('fine-' + t.id, 'fascia-piccola');   /* chiusura del tema: la stessa scena, a sera fatta */
    if (imgFine) radice.appendChild(imgFine);
    radice.appendChild(h('div', { class: 'card fatto' },
      h('h1', { text: 'Serata fatta' }),
      h('p', { class: 'lede', text: riga }),
      ri ? h('div', { class: 'riepilogo' },
        h('p', { class: 'sotto', text: 'Quello che è emerso stasera' }),
        h('p', { text: ri.frase }),
        h('p', null, h('b', { text: 'Una piccola cosa per domani: ' }), ri.domani)) : null,
      h('div', { class: 'chiusura-frase', text: t.frase }),
      alta
        ? h('div', null,
          h('p', { text: 'Se la tensione è ancora alta, non restare sola con questa sera: qui sotto trovi una strada breve per calmarti.' }),
          h('button', { class: 'btn btn-alert', type: 'button', text: nomeDura(), onclick: function () { apriDura(); } }))
        : h('p', { text: 'Puoi posare il telefono. Buonanotte.' }),
      alta ? null : ponteGet(t, lp, ld)));
    var cv = cartaVociCiclo(S.data);
    if (cv) radice.appendChild(cv);
    radice.appendChild(h('div', { class: 'nav-passi' },
      h('button', { class: 'btn btn-ghost', type: 'button', text: 'Rileggi la serata', onclick: function () { vaiPasso(1); } }),
      h('a', { class: 'btn', href: '#diario', text: 'Il mio diario' })));
  }

  /* ---------- LE SETTE SERE ---------- */
  function disegnaSere() {
    var el = $('#sere-lista');
    var ll = $('#sere-lontananza');
    if (ll) ll.hidden = !lontPacchetto();
    testata('sere', 'sere');
    clear(el);
    var oggiG = seraDi(new Date()).getDay();
    [1, 2, 3, 4, 5, 6, 0].forEach(function (g) {
      var t = temaDelGiorno(g);
      var b = h('button', { class: 'sera-item' + (g === oggiG ? ' oggi' : ''), type: 'button', onclick: function () { location.hash = '#tema=' + t.id; } },
        h('span', { class: 'gg', text: g === oggiG ? 'Stasera' : A.Giorni[g] }),
        h('span', null, h('span', { class: 'nm', text: t.nome }), h('span', { class: 'st', text: t.sotto })));
      el.appendChild(b);
    });
    var cp = temaPerId('coppia');   /* fuori dalla settimana: si apre quando serve */
    if (cp) el.appendChild(h('button', { class: 'sera-item', type: 'button', onclick: function () { location.hash = '#tema=' + cp.id; } },
      h('span', { class: 'gg', text: 'Se serve' }),
      h('span', null, h('span', { class: 'nm', text: cp.nome }), h('span', { class: 'st', text: cp.sotto }))));
  }

  /* ---------- DIARIO ---------- */
  /* Le risposte dell’arrivo (emozioni, corpo, bisogno, giornata, sonno) come righe leggibili. */
  function righeArrivo(n) {
    var AR = A.Arrivo, out = [];
    if (!AR || !n.scelte) return out;
    [['La piccola cosa di ieri', 'ieri', AR.ieri], ['Come mi sentivo', 'emo', AR.emozioni], ['Nel corpo', 'corpo', AR.corpo], ['Avevo bisogno di', 'bisogno', AR.bisogni], ['La giornata', 'giornata', AR.giornata], ['Il sonno', 'sonno', AR.sonno]].forEach(function (r) {
      var v = (n.scelte['ar-' + r[1]] || []).filter(function (i) { return r[2][i]; }).map(function (i) { return r[2][i].testo; });
      if (v.length) out.push([r[0], v.join(' · ')]);
    });
    return out;
  }
  function righeNota(n) {
    var t = temaPerId(n.tema);
    var out = [];
    if (!t) return out;
    righeArrivo(n).forEach(function (r) { out.push(r); });
    t.esercizio.campi.forEach(function (c) {
      var v = n.campi && n.campi[c.id];
      if (v && String(v).trim()) out.push([c.etichetta, String(v).trim()]);
    });
    var P = percorso(t);
    if (P && n.scelte) tutteLeDomande(P, t.id).forEach(function (q) {
      var sel = (n.scelte[q.id] || []).filter(function (i) { return q.opzioni[i]; }).map(function (i) { return q.opzioni[i].testo; });
      if (sel.length) out.push([q.domanda, sel.join(' · ')]);
    });
    if (n.nota && String(n.nota).trim()) out.push([t.domanda, String(n.nota).trim()]);
    return out;
  }
  /* le date con qualcosa da raccontare (serate e momenti della giornata), in ordine */
  function datePresenti(note, giorni, soloFinite) {
    var set = {};
    Object.keys(note).forEach(function (k) { if (!soloFinite || note[k].completa) set[k.split('|')[0]] = 1; });
    Object.keys(giorni).forEach(function (d) { if (righeGiorno(giorni[d]).length) set[d] = 1; });
    return Object.keys(set).sort();
  }
  function disegnaDiario() {
    var el = $('#diario-lista');
    testata('diario', 'diario');
    clear(el);
    disegnaCicloInizi();
    var note = tutteLeNote(), giorni = tuttiIGiorni();
    /* le giornate (mattina, pomeriggio, notte) e le serate, dalla più recente; nello stesso giorno la serata sta sopra */
    var recenti = cicloGiorniRecenti();   /* oggi e ieri, a funzione accesa: ci si possono aggiungere le voci anche se la serata non è arrivata alla fine */
    var voci = Object.keys(note).map(function (k) { return { o: k.split('|')[0] + '|1|' + k, k: k }; })
      .concat(Object.keys(giorni).concat(recenti).filter(function (d, i, a) { return a.indexOf(d) === i && (recenti.indexOf(d) >= 0 || righeGiorno(giorni[d]).length); }).map(function (d) { return { o: d + '|0', d: d }; }))
      .sort(function (a, b) { return a.o < b.o ? 1 : a.o > b.o ? -1 : 0; });
    if (!voci.length) {
      el.appendChild(h('p', { class: 'vuoto', text: 'Qui compariranno le tue giornate e le tue serate.' }));
      return;
    }
    voci.forEach(function (vc) {
      if (vc.d) {
        var gd = giorni[vc.d] || {}, dlg = h('dl', null);
        var rgd = righeGiorno(gd, vc.d);
        rgd.forEach(function (r) { dlg.appendChild(h('dt', { text: r[0] })); dlg.appendChild(h('dd', { text: r[1] })); });
        if (!rgd.length) dlg.appendChild(h('dd', { text: 'Ancora niente di segnato in questa giornata.' }));
        var zonaVoci = h('div', { class: 'ciclo-diario' });
        if (recenti.indexOf(vc.d) >= 0) {
          var bv = h('button', { class: 'btn btn-ghost', type: 'button', text: gd.ciclo ? 'Correggi le voci della sera' : 'Aggiungi le voci della sera', onclick: function () {
            bv.hidden = true;
            zonaVoci.appendChild(cartaVociCiclo(vc.d, function () { disegnaDiario(); }));
          } });
          zonaVoci.appendChild(bv);
        }
        var canc = h('button', { class: 'btn btn-ghost', type: 'button', text: 'Elimina questa giornata', onclick: function () {
          if (!confirm('Eliminare mattina, pomeriggio, notte e voci della sera di questo giorno dal diario? La serata resta.')) return;
          var tutti = load(K.giorni, {}); if (tutti && typeof tutti === 'object') { delete tutti[vc.d]; save(K.giorni, tutti); }
          if (G && G.data === vc.d) G = null;
          disegnaDiario();
        } });
        el.appendChild(h('details', { class: 'nota' },
          h('summary', null,
            h('span', null, h('span', { class: 'n-data', text: dataLunga(vc.d) }), h('br'), h('span', { class: 'n-tema', text: 'La giornata' })),
            h('span', { class: 'n-umore', text: umoreGiorno(gd) })),
          h('div', { class: 'n-corpo' }, dlg, zonaVoci, h('div', { class: 'row-btns' }, canc))));
        return;
      }
      var k = vc.k;
      var n = note[k];
      var t = temaPerId(n.tema);
      if (!t) return;
      var data = k.split('|')[0];
      var dl = h('dl', null);
      var righe = righeNota(n), gc = cicloGiornoDi(data);
      if (gc) righe.unshift(['Ciclo', 'giorno ' + gc]);
      righe.forEach(function (r) { dl.appendChild(h('dt', { text: r[0] })); dl.appendChild(h('dd', { text: r[1] })); });
      if (!righe.length) dl.appendChild(h('dd', { text: 'Nessuna risposta salvata in questa serata.' }));
      var umore = n.prima !== null ? (breveLiv(n.prima) + (n.dopo !== null ? ' → ' + breveLiv(n.dopo) : '')) : '';
      var cancella = h('button', { class: 'btn btn-ghost', type: 'button', text: 'Elimina questa serata', onclick: function () {
        if (!confirm('Eliminare questa serata dal diario?')) return;
        var tutte = tutteLeNote(); delete tutte[k]; save(K.note, tutte); disegnaDiario();
      } });
      el.appendChild(h('details', { class: 'nota' },
        h('summary', null,
          h('span', null, h('span', { class: 'n-data', text: dataLunga(data) }), h('br'), h('span', { class: 'n-tema', text: t.nome + (n.completa ? '' : ' (incompleta)') })),
          h('span', { class: 'n-umore', text: umore })),
        h('div', { class: 'n-corpo' }, dl, h('div', { class: 'row-btns' }, cancella))));
    });
  }
  $('#btn-esporta').addEventListener('click', function () {
    var note = tutteLeNote(), giorni = tuttiIGiorni();
    var hint = $('#diario-hint');
    var date = datePresenti(note, giorni, false);
    var pianoRighe = righePianoLitigi();
    if (!date.length && !pianoRighe.length) { hint.textContent = 'Non c’è ancora niente da salvare.'; return; }
    var righe = ['MARSA – le mie note', ''];
    date.forEach(function (d) {
      var rg = giorni[d] ? righeGiorno(giorni[d], d) : [];
      if (rg.length) {
        righe.push(dataLunga(d) + ' · la giornata');
        rg.forEach(function (r) { righe.push('  ' + r[0] + ': ' + r[1]); });
        righe.push('');
      } else if (cicloGiornoDi(d)) {
        righe.push(dataLunga(d) + ' · il ciclo');
        righe.push('  Ciclo: giorno ' + cicloGiornoDi(d));
        righe.push('');
      }
      Object.keys(note).filter(function (k) { return k.split('|')[0] === d; }).sort().forEach(function (k) {
        var n = note[k], t = temaPerId(n.tema);
        if (!t) return;
        righe.push(dataLunga(d) + ' · ' + t.nome + (n.prima !== null ? ' · tensione ' + breveLiv(n.prima) + (n.dopo !== null ? ' → ' + breveLiv(n.dopo) : '') : ''));
        righeNota(n).forEach(function (r) { righe.push('  ' + r[0] + ': ' + r[1].replace(/\n/g, ' ')); });
        righe.push('');
      });
    });
    if (pianoRighe.length) {
      righe.push('Il mio piano per i litigi');
      pianoRighe.forEach(function (r) { righe.push('  ' + r[0] + ': ' + r[1].replace(/\n/g, ' ')); });
      righe.push('');
    }
    try {
      var blob = new Blob([righe.join('\n')], { type: 'text/plain;charset=utf-8' });
      var a = h('a', { href: URL.createObjectURL(blob), download: 'marsa-note.txt' });
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      hint.textContent = 'File salvato. Condividilo solo con chi vuoi tu.';
    } catch (e) { hint.textContent = 'Non sono riuscita a creare il file su questo telefono.'; }
  });

  /* Riepilogo da condividere con chi mi segue: solo date, tensione e scelte (mai i testi liberi), e solo se lo decido io. */
  $('#btn-riepilogo').addEventListener('click', function () {
    var note = tutteLeNote(), giorni = tuttiIGiorni();
    var hint = $('#diario-hint');
    var date = datePresenti(note, giorni, true).slice(-30);
    if (!date.length) { hint.textContent = 'Il riepilogo si crea dopo almeno un momento della giornata o una serata finita.'; return; }
    var righe = ['MARSA – riepilogo delle mie ultime giornate e serate', 'Lo condivido io, perché ho scelto di farlo. Le risposte sono scelte fra opzioni date: non sono una valutazione clinica. La tensione ha tre livelli: bassa (abbastanza calma), media (un po’ tesa), alta (molto tesa).', ''];
    var altaPrima = 0, altaDopo = 0, nPrima = 0, nDopo = 0, conta = { mattina: [0, 0], pomeriggio: [0, 0] };
    date.forEach(function (d) {
      var gd = giorni[d], rg = gd ? righeGiorno(gd, d) : [];
      if (rg.length) {
        righe.push(dataLunga(d) + ' · la giornata');
        rg.forEach(function (r) { righe.push('  – ' + r[0] + ': ' + r[1]); });
        ['mattina', 'pomeriggio'].forEach(function (m) { if (gd[m] && gd[m].prima !== null) { conta[m][1]++; if (livello(gd[m].prima) === 2) conta[m][0]++; } });
        righe.push('');
      } else if (cicloGiornoDi(d)) {
        righe.push(dataLunga(d) + ' · il ciclo');
        righe.push('  – Ciclo: giorno ' + cicloGiornoDi(d));
        righe.push('');
      }
      Object.keys(note).filter(function (k) { return k.split('|')[0] === d && note[k].completa; }).sort().forEach(function (k) { rigaSerata(k); });
    });
    function rigaSerata(k) {
      var n = note[k], t = temaPerId(n.tema);
      if (!t) return;
      righe.push(dataLunga(k.split('|')[0]) + ' · ' + t.nome + (n.prima !== null ? ' · tensione ' + breveLiv(n.prima) + (n.dopo !== null ? ' → ' + breveLiv(n.dopo) : '') : ''));
      if (n.prima !== null) { nPrima++; if (livello(n.prima) === 2) altaPrima++; }
      if (n.dopo !== null) { nDopo++; if (livello(n.dopo) === 2) altaDopo++; }
      righeArrivo(n).forEach(function (r) { righe.push('  – ' + r[0] + ': ' + r[1]); });
      var P = percorso(t);
      if (P) tutteLeDomande(P, t.id).forEach(function (q) {
        var sel = (n.scelte[q.id] || []).filter(function (i) { return q.opzioni[i]; }).map(function (i) { return q.opzioni[i].testo; });
        if (sel.length) righe.push('  – ' + (q.domanda.length > 80 ? q.domanda.slice(0, 77) + '…' : q.domanda) + ' → ' + sel.join(' · '));
      });
      righe.push('');
    }
    if (conta.mattina[1] || conta.pomeriggio[1]) righe.push('Tensione alta di mattina: ' + conta.mattina[0] + ' su ' + conta.mattina[1] + '; di pomeriggio: ' + conta.pomeriggio[0] + ' su ' + conta.pomeriggio[1] + '.');
    if (nPrima || nDopo) righe.push('Tensione alta a inizio serata: ' + altaPrima + ' su ' + nPrima + '; a fine serata: ' + altaDopo + ' su ' + nDopo + '.');
    var testo = righe.join('\n');
    function scarica() {
      try {
        var blob = new Blob([testo], { type: 'text/plain;charset=utf-8' });
        var a = h('a', { href: URL.createObjectURL(blob), download: 'marsa-riepilogo.txt' });
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
        hint.textContent = 'File salvato. Condividilo solo con chi vuoi tu.';
      } catch (e) { hint.textContent = 'Non sono riuscita a creare il file su questo telefono.'; }
    }
    if (navigator.share) {
      navigator.share({ title: 'Marsa – riepilogo', text: testo }).then(function () { hint.textContent = 'Fatto.'; }).catch(function (e) { if (!e || e.name !== 'AbortError') scarica(); });
    } else scarica();
  });

  /* ---------- PER TE: il profilo personale (solo se importato) ---------- */
  function disegnaPerTe() {
    var el = $('#perte-lista');
    clear(el);
    if (!PROF) return;
    testata('perte', 'perte');
    el.appendChild(h('p', { class: 'lede', text: 'Questo profilo è solo tuo e resta su questo telefono. Spiega come lavorano le tue difficoltà e le tue risorse, con i termini tecnici e le parole semplici accanto.' }));
    PROF.aree.forEach(function (a) {
      var corpo = h('div', { class: 'acc-body' });
      if (a.tecnico) { corpo.appendChild(h('h3', { text: 'In termini tecnici' })); corpo.appendChild(h('p', { text: a.tecnico })); }
      if (a.spiegato) { corpo.appendChild(h('h3', { text: 'In parole semplici' })); corpo.appendChild(h('p', { text: a.spiegato })); }
      if (a.pratica) { corpo.appendChild(h('h3', { text: 'Una pratica da due minuti' })); corpo.appendChild(h('p', { text: a.pratica })); }
      el.appendChild(h('details', { class: 'acc' }, h('summary', { class: 'perte-sum' }, h('span', { text: a.titolo }), a.scala ? h('small', { text: a.scala }) : null), corpo));
    });
    if (PROF.risorse.length) {
      el.appendChild(h('h2', { class: 'perte-h', text: 'Le tue risorse' }));
      PROF.risorse.forEach(function (r) { el.appendChild(h('div', { class: 'card' }, h('h3', { text: r.titolo }), h('p', { text: r.testo }))); });
    }
    if (PROF.sicurezza) {
      el.appendChild(h('div', { class: 'row-btns' },
        h('button', { class: 'btn btn-ghost', type: 'button', text: PROF.sicurezza.titolo, onclick: function () { apriDura(); } })));
    }
  }

  /* ---------- LE EMOZIONI: le dodici voci da consultare quando si vuole (prima erano risposte dell’Arrivo) ---------- */
  function disegnaParole() {
    var el = $('#parole-lista');
    testata('parole', 'parole');
    clear(el);
    ((A.Arrivo && A.Arrivo.emozioni) || []).forEach(function (o) {
      var g = (GI && GI.emozioni && GI.emozioni[o.id]) || null, pt = perTe('emozioni', o.id);
      var corpo = h('div', { class: 'acc-body' },
        h('p', { text: o.spiegazione }),
        o.passo ? h('p', { class: 'quiz-passo' }, h('b', { text: 'Un piccolo passo: ' }), o.passo) : null,
        o.fonte ? h('p', { class: 'fonte', text: o.fonte }) : null);
      if (g && g.spiegazione) {
        corpo.appendChild(h('h3', { text: 'Di giorno' }));
        corpo.appendChild(h('p', { text: g.spiegazione }));
        if (g.passo) corpo.appendChild(h('p', { class: 'quiz-passo' }, h('b', { text: 'Un piccolo passo: ' }), g.passo));
        if (g.fonte) corpo.appendChild(h('p', { class: 'fonte', text: g.fonte }));
      }
      if (pt) corpo.appendChild(h('p', { class: 'quiz-perte' }, h('b', { text: 'Per te: ' }), pt));
      /* un’immagine piccola accanto al nome (decorativa, 96 px, con larghezza e altezza dichiarate); se manca, sparisce */
      var emo = h('img', { class: 'emo-img', src: 'img/emo-' + o.id + '.webp', alt: '', width: '96', height: '96', loading: 'lazy', decoding: 'async',
        onerror: function () { if (emo.parentNode) emo.parentNode.removeChild(emo); } });
      el.appendChild(h('details', { class: 'acc acc-emo' }, h('summary', null, emo, h('span', { text: o.testo })), corpo));
    });
  }

  /* ---------- L’ACCETTAZIONE RADICALE: un esempio piccolo in vista e sette voci da aprire (da consultare, senza rispondere) ---------- */
  /* Una pagina da consultare (esempio in vista e voci da aprire): `pre` è il prefisso degli elementi in index.html. */
  function disegnaPagina(AC, pre, prefissoId, daSerata) {
    if (!AC) return;
    testata(pre, pre);
    $('#' + pre + '-lede').textContent = AC.lede;
    /* chi arriva da una serata in corso torna a quella stessa serata, allo stesso passo: con #tema=… sempre, anche se è la serata di oggi
       (#stasera passa da momentoVoluto() e, se nel frattempo cambia il momento della giornata, riporterebbe al momento) */
    var torna = $('#' + pre + '-torna'), allaSerata = !!(daSerata && S);
    torna.setAttribute('href', allaSerata ? '#tema=' + S.tema.id : '#stasera');
    torna.textContent = allaSerata ? 'Torna alla serata' : 'Torna a stasera';
    var el = $('#' + pre + '-corpo');
    clear(el);
    var testo = h('div', { class: 'testo' });
    AC.esempio.testo.forEach(function (p) { testo.appendChild(h('p', { text: p })); });
    if (AC.inBreve) el.appendChild(h('p', { class: 'in-breve', text: AC.inBreve }));
    el.appendChild(h('div', { class: 'card' }, illustra(AC.esempio.img), h('h2', { text: AC.esempio.titolo }), testo));
    if (AC.prova) {
      var lista = h('ol', { class: 'passi-lista' });
      AC.prova.passi.forEach(function (p) { lista.appendChild(h('li', { text: p })); });
      el.appendChild(h('div', { class: 'card prova-card' }, h('h2', { text: AC.prova.titolo }), lista));
    }
    AC.voci.forEach(function (v) {
      var corpo = h('div', { class: 'acc-body' }, illustra(v.img));
      v.testo.forEach(function (p) { corpo.appendChild(h('p', { text: p })); });
      el.appendChild(h('details', { class: 'acc', id: prefissoId + v.id }, h('summary', { text: v.titolo }), corpo));
    });
    el.appendChild(h('p', { class: 'fonte', text: 'Fonti: ' + AC.fonte }));
  }
  function disegnaAccettare(daSerata) { disegnaPagina(A.Accettare, 'accettare', 'acc-', daSerata); }
  function disegnaLitigi(daSerata) { disegnaPagina(A.Litigi, 'litigi', 'litigi-', daSerata); }

  /* ---------- STASERA È DURA ---------- */
  var duraPronta = false;
  function apriDura() {
    var d = $('#dlg-dura');
    if (!duraPronta) preparaDura();
    $('#dura-titolo').textContent = nomeDura();   /* «Oggi è dura» di giorno, «Stasera è dura» la sera e la notte */
    disegnaLitigioDura();
    var cs = cicloStato(), cn = $('#dura-ciclo');
    if (cn) { cn.textContent = cs && cs.tipo ? (cs.tipo === 'inizio' ? A.Ciclo.TESTI.duraInizio : A.Ciclo.TESTI.duraPrima) : ''; cn.hidden = !cn.textContent; }
    disegnaSosLontananza();
    apri(d);
    var rb = $('#breath-dura');
    if (!rb.firstChild) respiro(rb, 120);
    var pi = stringhe(load(K.piano, {})), compilato = Object.keys(pi).some(function (k) { return pi[k].trim(); });
    var acc = $('#acc-piano');
    if (compilato && acc && !acc.dataset.spostato) {
      acc.dataset.spostato = '1';
      acc.setAttribute('open', '');
      var primo = $('#dlg-dura .acc');
      primo.parentNode.insertBefore(acc, primo);
    }
  }
  /* «Ho litigato, o sto litigando»: due strade («sta succedendo adesso» e «è finito») e, sempre in vista, la sicurezza.
     Il piano per i litigi, se scritto, parla qui; se manca, c’è un testo di base. Si ridisegna a ogni apertura. */
  function disegnaLitigioDura() {
    var box = $('#litigio-corpo');
    if (!box) return;
    clear(box);
    var p = pianoLitigi();
    var campo = function (id) {
      var c = PL && PL.campi.filter(function (x) { return x.id === id; })[0];
      return (p[id] && p[id].trim()) || (c && c.standard) || '';
    };
    var scritto = !!(PL && ['pausa', 'durata', 'cose'].some(function (id) { return p[id] && p[id].trim(); }));
    var AVVISO = 'Acqua fredda e movimento deciso: evitali se hai problemi di cuore o di battito, se prendi farmaci che rallentano il cuore, se sei in gravidanza, se hai un disturbo alimentare o allergia al freddo; in quel caso fermati al respiro lento.';
    var adesso = h('div', { id: 'litigio-adesso', hidden: true },
      h('p', { text: 'Se senti la spinta a colpire o a rompere qualcosa, non è il momento di parlare: è il momento di uscire dalla stanza.' }),
      h('h3', { text: 'La mia frase per la pausa' }), h('p', { class: 'litigio-piano', text: campo('pausa') }),
      h('h3', { text: 'Quanto dura, e quando riprendiamo' }), h('p', { class: 'litigio-piano', text: campo('durata') }),
      h('h3', { text: 'Che cosa faccio durante la pausa' }), h('p', { class: 'litigio-piano', text: campo('cose') }),
      h('p', { text: 'Non rifare il litigio nella testa, a preparare le risposte: se parte, riportati al corpo.' }),
      h('h3', { text: 'Per calmare il corpo (TIP)' }),
      h('ul', null,
        h('li', { text: 'Temperatura: acqua fredda sul viso per pochi secondi, senza trattenere il respiro a lungo.' }),
        h('li', { text: 'Intensità: qualche minuto di movimento deciso, camminare svelti o scuotere braccia e gambe.' }),
        h('li', { text: 'Respiro lento: dentro per quattro, fuori per sei. Più a lungo fuori che dentro.' })),
      h('p', { class: 'small', text: AVVISO }),
      scritto ? null : h('p', { class: 'small', text: 'Questo è un piano di base. Il tuo lo scrivi a mente fredda, con le tue parole.' }),
      h('button', { class: 'btn btn-ghost', type: 'button', text: scritto ? 'Rivedi il mio piano' : 'Scrivi il mio piano', onclick: function () { apriCoppia('coppia-5'); } }));
    var finito = h('div', { id: 'litigio-finito', hidden: true },
      h('h3', { text: 'Stanotte, solo calmarti' }),
      h('ul', null,
        h('li', { text: 'Respira piano: fuori più lungo di dentro.' }),
        h('li', { text: 'Qualcosa di caldo da bere, una coperta, la luce bassa.' }),
        h('li', { text: 'Se la mente rifà il litigio, riportala al corpo: i piedi sul pavimento, le mani sulle gambe.' })),
      h('h3', { text: 'Niente messaggi lunghi, stasera' }),
      h('p', { text: 'Di notte ogni parola pesa di più. Se devi scrivere, un messaggio solo e breve: «Stasera sono scossa. Domani ne parliamo con calma».' }),
      h('h3', { text: 'Riparare, domani' }),
      h('p', { text: 'Si ripara a mente più calma, non adesso.' }),
      p.ripara && p.ripara.trim() ? h('p', { class: 'litigio-piano', text: p.ripara.trim() }) : null,
      h('button', { class: 'btn btn-ghost', type: 'button', text: 'Prepara il giorno dopo', onclick: function () { apriCoppia('coppia-4'); } }));
    var b1 = h('button', { class: 'quiz-o', type: 'button', text: 'Sta succedendo adesso', 'aria-pressed': 'false' });
    var b2 = h('button', { class: 'quiz-o', type: 'button', text: 'È finito', 'aria-pressed': 'false' });
    function scegli(quale) {
      adesso.hidden = quale !== 1; finito.hidden = quale !== 2;
      b1.setAttribute('aria-pressed', quale === 1 ? 'true' : 'false');
      b2.setAttribute('aria-pressed', quale === 2 ? 'true' : 'false');
    }
    b1.addEventListener('click', function () { scegli(1); });
    b2.addEventListener('click', function () { scegli(2); });
    function apriVoce(sel) { var t = $(sel); if (t) { t.setAttribute('open', ''); t.scrollIntoView({ block: 'center' }); } }
    /* la sicurezza sta in cima, prima dei due tasti: si vede appena la voce si apre */
    box.appendChild(h('div', { class: 'avviso litigio-sicurezza' },
      h('b', { text: 'Se senti la spinta a fare male a te o all’altra persona' }),
      h('p', { text: 'Allontanati subito, in un’altra stanza o fuori, e non restare sola con questa spinta. Poi apri il tuo piano di sicurezza e cerca una persona di cui ti fidi.' }),
      h('p', { text: 'Se hai paura di come reagisce l’altra persona, mettiti al sicuro e cerca una persona di cui ti fidi: in quel caso la pausa non basta.' }),
      h('div', { class: 'row-btns' },
        h('button', { class: 'btn btn-alert', type: 'button', text: 'Apri il mio piano di sicurezza', onclick: function () { apriVoce($('#acc-sicurezza') ? '#acc-sicurezza' : '#acc-piano'); } }),
        h('button', { class: 'btn btn-ghost', type: 'button', text: 'Le mie persone', onclick: function () { apriVoce('#acc-contatti'); } }))));
    box.appendChild(h('p', { text: 'Non devi sistemare niente adesso. Dimmi dove sei.' }));
    box.appendChild(h('div', { class: 'quiz-opz', role: 'group', 'aria-label': 'Dove sei, con il litigio' }, b1, b2));
    box.appendChild(adesso);
    box.appendChild(finito);
  }
  function numeroPulito(s) { return String(s).replace(/[^0-9+]/g, ''); }

  function disegnaContatti() {
    var el = $('#contatti-lista');
    clear(el);
    var lista = listaContatti();
    lista.forEach(function (c, i) {
      el.appendChild(h('div', { class: 'contatto' },
        h('a', { class: 'chiama', href: 'tel:' + numeroPulito(c.num) }, h('b', { text: String(c.nome || 'Senza nome') }), h('span', { text: String(c.num) })),
        h('button', { class: 'icon-btn del', type: 'button', 'aria-label': 'Togli ' + String(c.nome || ''), text: '✕', onclick: function () {
          var l = listaContatti(); l.splice(i, 1); save(K.contatti, l); disegnaContatti();
        } })));
    });
    if (!el.firstChild) el.appendChild(h('p', { class: 'small', text: 'Ancora nessuno. Aggiungi una o due persone di cui ti fidi.' }));
  }
  /* Le parti della finestra che dipendono dal profilo personale (tecniche con le note «Per te», piano di sicurezza
     personale): si ricostruiscono quando il profilo viene importato o tolto. */
  function costruisciDuraProfilo() {
    var extra = $('#tecniche-extra');
    clear(extra);
    (A.Tecniche || []).forEach(function (tc) {
      var pn = PROF && PROF.tecniche[tc.id];
      if (pn && pn.nascondi) return;
      var ol = h('ol', null);
      tc.passi.forEach(function (x) { ol.appendChild(h('li', { text: x })); });
      extra.appendChild(h('details', { class: 'acc' }, h('summary', { text: tc.titolo }),
        h('div', { class: 'acc-body' }, fascia(tc.id, 'fascia-piccola'), h('p', { text: tc.intro }), ol,
          tc.fonte ? h('p', { class: 'fonte', text: tc.fonte }) : null,
          pn && pn.nota ? h('p', { class: 'quiz-perte' }, h('b', { text: 'Per te: ' }), pn.nota) : null)));
    });
    var vecchio = $('#acc-sicurezza');
    if (vecchio) vecchio.remove();
    if (!PROF || !PROF.sicurezza) return;
    var s = PROF.sicurezza, corpo = h('div', { class: 'acc-body' });
    if (s.intro) corpo.appendChild(h('p', { text: s.intro }));
    if (s.segnali.length) {
      var ul = h('ul', null);
      s.segnali.forEach(function (x) { ul.appendChild(h('li', { text: x })); });
      corpo.appendChild(h('h3', { text: 'Segnali che sta arrivando' }));
      corpo.appendChild(ul);
    }
    if (s.passi.length) {
      var ol2 = h('ol', null);
      s.passi.forEach(function (x) { ol2.appendChild(h('li', { text: x })); });
      corpo.appendChild(h('h3', { text: 'Che cosa faccio, nell’ordine' }));
      corpo.appendChild(ol2);
    }
    function elenco(titolo, arr) {
      if (!arr.length) return;
      corpo.appendChild(h('h3', { text: titolo }));
      arr.forEach(function (c) {
        var dettaglio = (c.num || '') + (c.num && c.nota ? ' · ' : '') + (c.nota || '');
        corpo.appendChild(h('div', { class: 'contatto' }, c.num
          ? h('a', { class: 'chiama', href: 'tel:' + numeroPulito(c.num) }, h('b', { text: c.nome }), h('span', { text: dettaglio }))
          : h('div', { class: 'chiama' }, h('b', { text: c.nome }), dettaglio ? h('span', { text: dettaglio }) : null)));
      });
    }
    elenco('Chi posso cercare', s.persone);
    if (!s.persone.length) {   /* lista vuota: si rimanda a «Le mie persone», che riempie lei sul telefono */
      corpo.appendChild(h('h3', { text: 'Chi posso cercare' }));
      corpo.appendChild(h('p', { class: 'small', text: 'Questa lista la scrivi tu, in un momento calmo, con le persone di cui ti fidi.' }));
      corpo.appendChild(h('button', { class: 'btn btn-ghost', type: 'button', text: 'Apri «Le mie persone»', onclick: function () {
        var a = $('#acc-contatti'); if (a) { a.setAttribute('open', ''); a.scrollIntoView({ block: 'center' }); }
      } }));
    }
    elenco('Servizi a cui posso rivolgermi', s.servizi);
    if (!s.servizi.length) {
      corpo.appendChild(h('h3', { text: 'Servizi a cui posso rivolgermi' }));
      corpo.appendChild(h('p', { class: 'small', text: 'Da scrivere insieme a chi ti segue (terapeuta, gruppo, centro di salute mentale): finché non c’è, parlane alla prossima seduta.' }));
    }
    if (s.chiusura) corpo.appendChild(h('p', { class: 'small', text: s.chiusura }));
    var acc = h('details', { class: 'acc', id: 'acc-sicurezza', open: true }, h('summary', { text: s.titolo }), corpo);
    var primo = $('#dlg-dura .acc');
    primo.parentNode.insertBefore(acc, primo);
  }
  function preparaDura() {
    duraPronta = true;
    costruisciDuraProfilo();
    disegnaContatti();
    $('#contatti-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = $('#c-nome').value.trim(), num = $('#c-num').value.trim();
      if (!numeroPulito(num)) return;
      var l = listaContatti();
      if (l.length >= 8) return;
      l.push({ nome: nome, num: num });
      save(K.contatti, l);
      $('#c-nome').value = ''; $('#c-num').value = '';
      disegnaContatti();
    });
    var piano = stringhe(load(K.piano, {}));
    var campi = [
      ['segnali', 'Come capisco che sta arrivando una sera dura'],
      ['aiuta', 'Che cosa mi aiuta di solito'],
      ['posto', 'Un posto, in casa, dove mi sento più al sicuro'],
      ['ragioni', 'Che cosa conta per me, le mie ragioni per restare'],
      ['casa', 'Che cosa posso fare per rendere più sicuro l’ambiente stasera (anche con l’aiuto di qualcuno)'],
      ['chi', 'Chi mi segue, e come lo contatto'],
      ['servizi', 'Servizi a cui posso rivolgermi (centro di salute mentale, pronto soccorso)']
    ];
    var box = $('#piano-campi');
    campi.forEach(function (c) {
      var ta = h('textarea', { id: 'piano-' + c[0], rows: '2' });
      ta.value = piano[c[0]] || '';
      ta.addEventListener('input', function () { piano[c[0]] = ta.value; save(K.piano, piano); });
      box.appendChild(h('label', { class: 'campo', for: 'piano-' + c[0], text: c[1] }));
      box.appendChild(ta);
    });
  }
  /* Non c’è più un tasto fisso: «Stasera è dura» si apre dal benvenuto, dal suggerimento con tensione alta,
     dalle risposte sensibili e dalla schermata finale. `Marsa.apriDura` serve alle prove automatiche. */
  A.apriDura = apriDura;

  /* ---------- tema chiaro / notte ---------- */
  function applicaTema(t) {
    document.documentElement.setAttribute('data-theme', t);
    var b = $('#btn-theme');
    b.setAttribute('aria-pressed', t === 'giorno' ? 'true' : 'false');
    b.setAttribute('aria-label', t === 'giorno' ? 'Passa al tema notte' : 'Passa al tema chiaro');
    var m = $('#meta-theme'); if (m) m.setAttribute('content', t === 'giorno' ? '#f6f1e8' : '#14131c');
  }
  /* Di giorno il tema chiaro, la sera e la notte quello scuro. Se lo cambi a mano, la scelta vale
     fino al momento successivo della giornata (poi torna automatico). */
  function applicaTemaAuto() {
    var v = load(K.vista, null), ora = new Date();
    var manuale = v && typeof v === 'object' && (v.t === 'giorno' || v.t === 'notte') && v.m === momentoDi(ora) && v.d === chiaveData(ora);
    applicaTema(manuale ? v.t : (diGiorno() ? 'giorno' : 'notte'));
  }
  $('#btn-theme').addEventListener('click', function () {
    var nuovo = document.documentElement.getAttribute('data-theme') === 'giorno' ? 'notte' : 'giorno';
    var ora = new Date();
    applicaTema(nuovo);
    save(K.vista, { t: nuovo, m: momentoDi(ora), d: chiaveData(ora) });
  });
  applicaTemaAuto();

  /* ---------- IL CICLO (v1.21) ----------
     Funzione facoltativa, spenta di default («Su Marsa»). I dati stanno in «marsa.ciclo» ({attivo, durata, inizi}); le voci della
     sera in «marsa.giorni», nel campo `ciclo` di ogni giornata ([cinque voti 0-3 o null]). Le previsioni stanno in js/ciclo.js.
     Il service worker non legge localStorage: la pagina gli lascia, nella Cache Storage («ciclo-avviso»), un record con le
     sole date dell’avviso, e il worker lo usa per il testo della notifica del mattino. Il server delle notifiche non riceve niente.
     Collegamento facoltativo con Maladh (v1.27): «marsa.maladh» = {codice}; al server di Maladh vanno solo il codice e «pausa sì/no», mai date o durate. */
  var CI = A.Ciclo || null;
  var CACHE_CICLO = 'ciclo-avviso';
  var cicloDaRidisegnare = false;
  function cicloLeggi() { return CI ? CI.pulisci(load(K.ciclo, null), oggiCal()) : { attivo: false, durata: 28, inizi: [], fini: {}, giorni: 5, giorniScelti: false }; }
  function cicloScrivi(c) {
    var o = { attivo: c.attivo, durata: c.durata, inizi: c.inizi, fini: CI ? CI.finiValide(c.inizi, c.fini) : {} };
    if (c.giorniScelti) o.giorni = c.giorni;   /* senza una scelta resta il predefinito (5) e «mai chiesto» */
    save(K.ciclo, o);
    cicloAggiornaSW(c);
  }
  function oggiCal() { return chiaveData(new Date()); }
  function cicloAggiornaSW(c) {
    if (typeof caches === 'undefined') return Promise.resolve();
    c = c || cicloLeggi();
    var f = CI && c.attivo ? CI.finestre(c, oggiCal()) : null;
    if (!f) return caches.delete(CACHE_CICLO).catch(function () { /* niente */ });
    return caches.open(CACHE_CICLO).then(function (cc) {
      return cc.put(new URL('ciclo-avviso.json', document.baseURI).href,
        new Response(JSON.stringify({ v: 1, prima: f.prima, inizio: f.inizio }), { headers: { 'Content-Type': 'application/json' } }));
    }).catch(function () { /* niente */ });
  }
  function cicloPulisciSW() { return typeof caches === 'undefined' ? Promise.resolve() : caches.delete(CACHE_CICLO).catch(function () { /* niente */ }); }
  function cicloGiornoDi(data) { var c = cicloLeggi(); return CI && c.attivo ? CI.giornoCiclo(c, data) : null; }
  /* tensione della sera e voci di ogni giorno, per la frase personale */
  function datiCiclo() {
    var note = tutteLeNote(), giorni = tuttiIGiorni(), somma = {}, voci = {}, tensione = {};
    Object.keys(note).forEach(function (k) {
      var l = livello(note[k].prima), d = k.split('|')[0];
      if (l === null) return;
      if (!somma[d]) somma[d] = [];
      somma[d].push(l);
    });
    Object.keys(somma).forEach(function (d) { tensione[d] = somma[d].reduce(function (a, b) { return a + b; }, 0) / somma[d].length; });
    Object.keys(giorni).forEach(function (d) { if (giorni[d].ciclo) voci[d] = giorni[d].ciclo; });
    return { tensione: tensione, voci: voci };
  }
  /* lo stato di oggi: null con la funzione spenta; altrimenti { c, oggi, tipo ('prima'|'inizio'|null), giorno, testo } */
  function cicloStato() {
    var c = cicloLeggi();
    if (!CI || !c.attivo) return null;
    var oggi = oggiCal(), av = CI.avviso(c, oggi), fr = CI.fraseDelGiorno(c, oggi), testo = fr ? fr.testo : '';
    if (av.tipo === 'prima') {   /* sette giorni prima: se negli ultimi cicli quei giorni pesavano, la frase personale */
      var pv = CI.previsione(c, oggi);
      if (pv && CI.gg(pv.primo) - CI.gg(oggi) === 7 && CI.frasePersonale(c, datiCiclo()).personale) testo = CI.TESTI.personale;
    }
    if (!testo) testo = av.tipo === 'inizio' ? CI.TESTI.inizio(av.giorno) : av.tipo === 'prima' ? CI.TESTI.prima : '';
    return { c: c, oggi: oggi, tipo: av.tipo, giorno: av.giorno, testo: testo };
  }
  /* in fondo alla pagina iniziale: il giorno del ciclo, la frase del giorno e il prossimo probabile; null se la funzione è spenta o non c’è nulla da dire.
     La frase sta qui, tranne di mattina nei giorni con avviso: lì è già la riga in evidenza della scheda in alto (conRiga), così non compare due volte. */
  function piedeCiclo(conRiga) {
    var st = cicloStato();
    if (!st) return null;
    var pr = CI.prossimo(st.c, st.oggi), frase = st.testo && !(conRiga && st.tipo) ? st.testo : '';
    if (!st.giorno && !pr && !frase) return null;
    return h('div', { class: 'ciclo-piede' },
      st.giorno ? h('p', { class: 'ciclo-giorno', text: 'Giorno ' + st.giorno + ' del ciclo' }) : null,
      frase ? h('p', { class: 'ciclo-frase', text: frase }) : null,
      pr ? h('p', { class: 'small ciclo-prossimo', text: 'Il prossimo probabilmente tra ' + pr.da + ' e ' + pr.a + ' giorni' }) : null);
  }
  /* la scheda di «Oggi»: il tasto «È iniziato il ciclo», il giorno del ciclo e, di mattina, la riga in evidenza */
  function cartaCiclo(conRiga, messaggio) {
    var st = cicloStato();
    if (!st) return null;
    var c = st.c, box = h('div', { class: 'card ciclo', 'data-ciclo': '1', 'data-riga': conRiga ? '1' : '0' });
    function ridisegna(msg) {
      var nuova = cartaCiclo(conRiga, msg);
      if (box.parentNode) { if (nuova) box.parentNode.replaceChild(nuova, box); else box.parentNode.removeChild(box); }
      aggiornaPiede();
    }
    /* il piede di pagina (giorno del ciclo) segue lo stato: si sostituisce, si toglie o, se manca, si crea in fondo */
    function aggiornaPiede() {
      var vecchio = radice.querySelector('.ciclo-piede'), nuovo = piedeCiclo(conRiga);
      if (vecchio) { if (nuovo) vecchio.parentNode.replaceChild(nuovo, vecchio); else vecchio.parentNode.removeChild(vecchio); }
      else if (nuovo && radice.querySelector('.nav-passi') && !radice.querySelector('.card.fatto')) radice.appendChild(nuovo);
    }
    function segna(d, msg) {
      var cc = cicloLeggi(), vic = CI.inizioVicino(cc, d);
      if (vic) {   /* meno di 15 giorni da un altro inizio: si chiede se è lo stesso ciclo */
        if (!confirm('C’è già un inizio il ' + giornoMese(vic) + '. Lo sostituisco con questo?')) { ridisegna('Va bene, lascio com’era.'); return; }
        cc.inizi = CI.sostituisciInizio(cc, vic, d);
      } else cc.inizi = CI.aggiungiInizio(cc, d);
      cicloScrivi(cc);
      cicloDopoInizio(d, vic);
      ridisegna(msg);
    }
    if (conRiga && st.tipo && st.testo) box.appendChild(h('p', { class: 'ciclo-riga', text: st.testo }));
    if (!c.inizi.length) box.appendChild(h('p', { class: 'small', text: 'Segna il primo giorno del ciclo: da lì Marsa conta i giorni.' }));
    var msg = h('p', { class: 'small ciclo-msg', role: 'status', 'aria-live': 'polite', text: messaggio || '' });
    var fineBox = bloccoFineCiclo(st, null);   /* la scheda si ridisegna da sé (ridisegnaCartaCiclo) */
    var inData = h('input', { type: 'date', id: 'ciclo-altra-data', max: st.oggi, 'aria-label': 'Primo giorno del ciclo' });
    var altro = h('div', { class: 'ciclo-altro', hidden: true },
      h('label', { class: 'campo', for: 'ciclo-altra-data', text: 'Quale giorno?' }), inData,
      h('button', { class: 'btn btn-ghost', type: 'button', text: 'Segna questo giorno', onclick: function () {
        var v = inData.value;
        if (!v || !CI || CI.gg(v) === null || CI.gg(v) > CI.gg(oggiCal())) { msg.textContent = 'Scegli un giorno fino a oggi.'; return; }
        segna(v, 'Segnato: ' + dataLunga(v) + '.');
      } }));
    var link = h('button', { class: 'link-piccolo', type: 'button', text: 'era un altro giorno', 'aria-expanded': 'false', onclick: function () {
      altro.hidden = !altro.hidden;
      link.setAttribute('aria-expanded', altro.hidden ? 'false' : 'true');
    } });
    box.appendChild(h('div', { class: 'row-btns' },
      h('button', { class: 'btn', type: 'button', text: 'È iniziato il ciclo', onclick: function () { segna(oggiCal(), 'Segnato: oggi è il primo giorno.'); } }),
      link));
    box.appendChild(altro);
    if (fineBox) box.appendChild(fineBox);
    box.appendChild(msg);
    return box;
  }
  /* la scheda della sera: cinque voci, quattro tasti ciascuna, facoltative, salvate al tocco */
  function salvaVoceCiclo(data, i, v) {
    var tutti = load(K.giorni, {});
    if (!tutti || typeof tutti !== 'object' || Array.isArray(tutti)) tutti = {};
    var g = tutti[data] && typeof tutti[data] === 'object' && !Array.isArray(tutti[data]) ? tutti[data] : {};
    var cur = CI.vociSicure(g.ciclo) || [null, null, null, null, null];
    cur[i] = v;
    if (cur.some(function (x) { return x !== null; })) g.ciclo = cur; else delete g.ciclo;
    if (Object.keys(g).length) tutti[data] = g; else delete tutti[data];
    save(K.giorni, tutti);
  }
  /* oggi e ieri (con la regola della sera: fino alle 5 conta ancora ieri), solo a funzione accesa */
  function cicloGiorniRecenti() {
    if (!CI || !cicloLeggi().attivo) return [];
    var oggi = seraDi(new Date()), ieri = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate() - 1);
    return [chiaveData(oggi), chiaveData(ieri)];
  }
  function cartaVociCiclo(data, finito) {
    if (!CI || !cicloLeggi().attivo) return null;
    var cur = ((tuttiIGiorni()[data] || {}).ciclo || [null, null, null, null, null]).slice();
    var card = h('div', { class: 'card quiz ciclo-voci' },
      h('h2', { class: 'passo-titolo', text: 'Come è stata oggi l’onda?' }),
      h('p', { class: 'intro', text: 'Facoltativo, solo per te: tocca quello che vale per oggi. Serve a vedere, nel tempo, se i giorni prima del ciclo pesano.' }));
    CI.VOCI.forEach(function (nome, i) {
      var tasti = [];
      var gruppo = h('div', { class: 'quiz-opz ciclo-voti', role: 'group', 'aria-labelledby': 'cv-' + data + '-' + i });
      CI.VALORI.forEach(function (etichetta, v) {
        var b = h('button', { class: 'quiz-o', type: 'button', text: etichetta, 'aria-pressed': cur[i] === v ? 'true' : 'false', onclick: function () {
          cur[i] = cur[i] === v ? null : v;   /* un secondo tocco toglie la risposta */
          salvaVoceCiclo(data, i, cur[i]);
          tasti.forEach(function (x, j) { x.setAttribute('aria-pressed', cur[i] === j ? 'true' : 'false'); });
        } });
        tasti.push(b);
        gruppo.appendChild(b);
      });
      card.appendChild(h('div', { class: 'quiz-q' }, h('p', { class: 'quiz-dom', id: 'cv-' + data + '-' + i, text: nome }), gruppo));
    });
    if (finito) card.appendChild(h('div', { class: 'row-btns' }, h('button', { class: 'btn', type: 'button', text: 'Fatto', onclick: finito })));
    return card;
  }
  /* le voci di una giornata come riga leggibile, per il diario e le esportazioni (solo con la funzione accesa) */
  function righeVociCiclo(g) {
    if (!CI || !g || !g.ciclo || !cicloLeggi().attivo) return [];
    var v = g.ciclo.map(function (x, i) { return typeof x === 'number' ? CI.VOCI[i] + ': ' + CI.VALORI[x] + ' (' + x + ')' : null; }).filter(Boolean);
    return v.length ? [['Ciclo · le voci della sera', v.join(' · ')]] : [];
  }
  /* l’elenco degli inizi in «Il mio diario», ciascuno cancellabile (si vede anche a funzione spenta, se ci sono date) */
  function disegnaCicloInizi() {
    var box = $('#ciclo-inizi');
    if (!box) return;
    var c = cicloLeggi(), el = $('#ciclo-inizi-lista');
    box.hidden = !c.inizi.length;
    clear(el);
    c.inizi.slice().reverse().forEach(function (d) {
      el.appendChild(h('div', { class: 'ciclo-inizio' },
        h('span', { text: dataLunga(d) }),
        h('button', { class: 'btn btn-ghost', type: 'button', text: 'Togli', 'aria-label': 'Togli l’inizio del ' + dataLunga(d), onclick: function () {
          if (!confirm('Togliere questa data dal diario?')) return;
          var cc = cicloLeggi(), eraUltimo = cc.inizi[cc.inizi.length - 1] === d;
          var t = CI.togliInizio(cc, d);   /* con l’inizio se ne va anche la sua fine */
          cc.inizi = t.inizi; cc.fini = t.fini;
          cicloScrivi(cc);
          if (eraUltimo && grezzo(K.maladhPausa) === '1') maladhImposta(false);   /* la pausa l’aveva messa Marsa per quel ciclo */
          disegnaDiario();
        } })));
    });
  }
  /* ---------- fine del ciclo e collegamento con Maladh (v1.27) ---------- */
  var MALADH_SERVER = 'https://push.150796.xyz';
  function grezzo(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function scrivi(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* niente */ } }
  function togli(k) { try { localStorage.removeItem(k); } catch (e) { /* niente */ } }
  /* il codice di collegamento salvato (già normalizzato), o null se non si è collegati */
  function maladhCodice() {
    var m = load(K.maladh, null);
    return CI && m && typeof m === 'object' && !Array.isArray(m) ? CI.normalizzaCodice(m.codice) : null;
  }
  /* POST JSON al server di Maladh: si manda solo il codice (e «pausa»). Risolve { stato: 200|404, dati }; rete o errore del server → rifiuta */
  function maladhPost(percorso, corpo, keepalive) {
    if (typeof fetch === 'undefined') return Promise.reject(new Error('rete'));
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, 12000) : null;
    return fetch(MALADH_SERVER + percorso, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo), keepalive: keepalive === true, signal: ctl ? ctl.signal : undefined })
      .then(function (r) {
        if (t) clearTimeout(t);
        if (r.status === 404) return { stato: 404 };
        if (!r.ok) throw new Error('http');
        return r.json().then(function (j) { return { stato: 200, dati: j }; });
      }, function (e) { if (t) clearTimeout(t); throw e; });
  }
  function maladhScaduto() {
    togli(K.maladh); togli(K.maladhPausa); togli(K.maladhSospeso);
    aggiornaMaladhUI();
    domandaCiclo({ titolo: 'Maladh', testo: 'Il collegamento con Maladh è scaduto: puoi rifarlo da Maladh.', tasti: [{ testo: 'Va bene' }] });
  }
  /* manda l’ultima operazione in sospeso (solo l’ultima conta); offline o errore: resta lì e si riprova all’apertura e al ritorno della rete */
  function maladhInvia() {
    var s = load(K.maladhSospeso, null);
    if (!s || typeof s !== 'object' || typeof s.pausa !== 'boolean') return Promise.resolve();
    /* un sospeso con il proprio codice è di un collegamento già tolto («Scollega» offline): si manda a quello */
    var scoll = typeof s.codice === 'string' ? CI.normalizzaCodice(s.codice) : null, cod = scoll || maladhCodice();
    if (!cod) return Promise.resolve();
    return maladhPost('/pausa', { codice: cod, pausa: s.pausa }).then(function (r) {
      if (r.stato === 404) { if (scoll) togli(K.maladhSospeso); else maladhScaduto(); return; }
      var ora = load(K.maladhSospeso, null);
      if (ora && ora.pausa === s.pausa) togli(K.maladhSospeso);
    }, function () { /* resta in sospeso */ });
  }
  /* pausa sì/no verso Maladh, se si è collegati; chi mette la pausa lo ricorda in «marsa.maladhPausa» */
  function maladhImposta(pausa) {
    if (!maladhCodice()) return Promise.resolve();
    if (pausa) scrivi(K.maladhPausa, '1'); else togli(K.maladhPausa);
    save(K.maladhSospeso, { pausa: pausa });
    return maladhInvia();
  }
  /* dopo aver segnato un inizio: oggi o ieri → pausa; un inizio più vecchio non manda nulla (e toglie la pausa nostra, se era di quello sostituito) */
  function cicloDopoInizio(d, sostituito) {
    if (!maladhCodice()) return;
    var n = CI.gg(d), o = CI.gg(oggiCal());
    if (n !== null && n >= o - 1 && n <= o) maladhImposta(true);
    else if (sostituito && grezzo(K.maladhPausa) === '1') maladhImposta(false);
  }
  /* segna la fine del ciclo iniziato il giorno `inizio`; collegati: la pausa di Maladh finisce */
  function cicloSegnaFine(inizio, fine, msg) {
    var cc = cicloLeggi();
    cc.fini = CI.aggiungiFine(cc, inizio, fine);
    cicloScrivi(cc);
    if (maladhCodice()) maladhImposta(false); else togli(K.maladhPausa);
    ridisegnaCartaCiclo(msg);
  }
  /* rimette a posto la scheda «Oggi» e il piede della pagina iniziale, se sono sullo schermo */
  function ridisegnaCartaCiclo(msg) {
    var box = radice && radice.querySelector('[data-ciclo]'), riga = box ? box.getAttribute('data-riga') === '1' : false;
    if (box && box.parentNode) {
      var nuova = cartaCiclo(riga, msg);
      if (nuova) box.parentNode.replaceChild(nuova, box); else box.parentNode.removeChild(box);
    }
    var vecchio = radice && radice.querySelector('.ciclo-piede');
    if (vecchio) { var nuovo = piedeCiclo(riga); if (nuovo) vecchio.parentNode.replaceChild(nuovo, vecchio); else vecchio.parentNode.removeChild(vecchio); }
  }
  /* «È finito» e il testo sui giorni, mentre c’è un ciclo in corso senza fine; null altrimenti. dopo(msg) ridisegna chi chiama */
  function bloccoFineCiclo(st, dopo) {
    var u = st && CI.inCorso(st.c, st.oggi);
    if (!u) return null;
    return h('div', { class: 'ciclo-fine' },
      h('p', { class: 'small', text: 'Di solito dura circa ' + CI.giorniMedi(st.c) + ' giorni.' }),
      h('button', { class: 'btn btn-ghost', type: 'button', text: 'È finito', onclick: function () {
        var m = 'Segnato: il ciclo è finito oggi.';
        cicloSegnaFine(u, st.oggi, m);
        if (dopo) dopo(m);
      } }));
  }
  /* una finestra calma con un testo e uno o più tasti: { titolo, testo, nota, tasti: [{ testo, fai }] } */
  function domandaCiclo(o) {
    var d = $('#dlg-ciclo-fine');
    if (!d) return;
    $('#ciclo-fine-titolo').textContent = o.titolo;
    $('#ciclo-fine-testo').textContent = o.testo;
    var nota = $('#ciclo-fine-nota');
    nota.textContent = o.nota || ''; nota.hidden = !o.nota;
    var box = $('#ciclo-fine-tasti');
    clear(box);
    o.tasti.forEach(function (t, i) {
      box.appendChild(h('button', { class: 'btn' + (i === 0 ? '' : ' btn-ghost'), type: 'button', text: t.testo, onclick: function () { chiudi(d); if (t.fai) t.fai(); } }));
    });
    apri(d);
  }
  /* all’apertura, dal giorno inizio + media − 1 fino a inizio + 14: una volta al giorno «Il ciclo è finito?» */
  function domandaFinePrevista() {
    if (!CI || document.querySelector('dialog[open]')) return;
    var c = cicloLeggi(), oggi = oggiCal();
    if (!c.attivo) return;
    var u = CI.domandaFine(c, oggi);
    if (!u || grezzo(K.cicloChiesto) === oggi) return;
    scrivi(K.cicloChiesto, oggi);
    var ieri = CI.data(CI.gg(oggi) - 1);
    if (CI.gg(ieri) < CI.gg(u)) ieri = u;
    domandaCiclo({
      titolo: 'Il ciclo è finito?', testo: 'Se vuoi, dimmelo: così i conti dei giorni restano giusti.',
      nota: maladhCodice() ? 'Con «Sì», Maladh riprende gli avvisi.' : '',
      tasti: [
        { testo: 'Sì, oggi', fai: function () { cicloSegnaFine(u, oggi); } },
        { testo: 'Sì, ieri', fai: function () { cicloSegnaFine(u, ieri); } },
        { testo: 'Non ancora' }
      ]
    });
  }
  /* all’apertura: invia l’eventuale operazione in sospeso; se la pausa è nostra e in Maladh è stata tolta, lo chiede; poi la domanda del giorno */
  function cicloApertura() {
    if (!CI) return;
    var avevaSospeso = !!load(K.maladhSospeso, null);   /* con un sospeso si ritenta quello e basta: niente /stato né «Hai tolto la pausa?» */
    maladhInvia().then(function () {
      var c = cicloLeggi(), cod = maladhCodice(), u = c.attivo ? CI.inCorso(c, oggiCal()) : null;
      if (cod && u && !avevaSospeso && !load(K.maladhSospeso, null) && grezzo(K.maladhPausa) === '1') {
        return maladhPost('/stato', { codice: cod }).then(function (r) {
          if (r.stato === 404) { maladhScaduto(); return true; }
          if (r.dati && r.dati.pausa === false) {
            togli(K.maladhPausa);
            domandaCiclo({
              titolo: 'Maladh', testo: 'Hai tolto la pausa in Maladh: segno la fine del ciclo a oggi?',
              tasti: [{ testo: 'Sì', fai: function () { cicloSegnaFine(u, oggiCal()); } }, { testo: 'No' }]
            });
            return true;
          }
          return false;
        }, function () { return false; });
      }
      return false;
    }).then(function (fatto) { if (!fatto) domandaFinePrevista(); });
  }
  window.addEventListener('online', function () { maladhInvia(); });

  /* «Su Marsa»: l’interruttore, la durata abituale */
  function cicloUI() {
    var on = $('#ciclo-on');
    if (!on) return;
    var c = cicloLeggi();
    on.checked = c.attivo;
    $('#ciclo-box').hidden = !c.attivo;
    $('#ciclo-durata').value = c.durata;
    $('#ciclo-giorni').value = c.giorni;
    $('#ciclo-stato').textContent = '';
    $('#maladh-stato').textContent = '';
    aggiornaMaladhUI();
    disegnaFineInfo();
  }
  /* «È finito» dentro «Su Marsa» */
  function disegnaFineInfo(msg) {
    var box = $('#ciclo-fine-box');
    if (!box) return;
    clear(box);
    var st = cicloStato(), b = st ? bloccoFineCiclo(st, function (m) { disegnaFineInfo(m); }) : null;
    if (b) box.appendChild(b);
    if (msg) box.appendChild(h('p', { class: 'small', role: 'status', text: msg }));
  }
  function aggiornaMaladhUI() {
    var on = !!maladhCodice(), a = $('#maladh-da-collegare'), b = $('#maladh-collegato');
    if (!a || !b) return;
    a.hidden = on; b.hidden = !on;
  }
  (function collegaCiclo() {
    var on = $('#ciclo-on');
    if (!on) return;
    function stato(t) { $('#ciclo-stato').textContent = t; }
    on.addEventListener('change', function () {
      var c = cicloLeggi();
      c.attivo = on.checked;
      if (!c.attivo && grezzo(K.maladhPausa) === '1') maladhImposta(false);   /* spento: la pausa messa da Marsa non deve restare accesa (offline resta in sospeso) */
      cicloScrivi(c);
      cicloDaRidisegnare = true;
      $('#ciclo-box').hidden = !c.attivo;
      if (c.attivo) { $('#ciclo-durata').value = c.durata; stato('Acceso. Da «Oggi» puoi segnare il primo giorno del ciclo.'); $('#ciclo-durata').focus(); }
      else stato('Spento. Le date restano nel diario finché non le togli.');
    });
    $('#ciclo-durata-salva').addEventListener('click', function () {
      var n = parseInt($('#ciclo-durata').value, 10);
      if (!(n >= 20 && n <= 45)) { stato('Scrivi un numero da 20 a 45.'); return; }
      var c = cicloLeggi();
      c.durata = n;
      cicloScrivi(c);
      cicloDaRidisegnare = true;
      stato('Fatto: di solito ' + n + ' giorni.');
    });
    var sel = $('#ciclo-giorni');
    for (var gi = 3; gi <= 10; gi++) sel.appendChild(h('option', { value: String(gi), text: String(gi) }));
    sel.value = '5';
    $('#ciclo-giorni-salva').addEventListener('click', function () {
      var n = parseInt(sel.value, 10);
      if (!(n >= 3 && n <= 10)) { stato('Scegli un numero da 3 a 10.'); return; }
      var c = cicloLeggi();
      c.giorni = n; c.giorniScelti = true;
      cicloScrivi(c);
      cicloDaRidisegnare = true;
      disegnaFineInfo();
      stato('Fatto: di solito ' + n + ' giorni.');
    });
    function statoM(t) { $('#maladh-stato').textContent = t; }
    $('#maladh-collega').addEventListener('click', function () {
      var cod = CI.normalizzaCodice($('#maladh-codice').value), bt = $('#maladh-collega');
      if (!cod) { statoM('Il codice non è valido: sono 26 lettere e cifre. Ricontrollalo in Maladh.'); return; }
      bt.disabled = true; statoM('Controllo…');
      maladhPost('/stato', { codice: cod }).then(function (r) {
        bt.disabled = false;
        if (r.stato === 404) { statoM('Codice non trovato: ricontrollalo in Maladh.'); return; }
        save(K.maladh, { codice: cod });
        var so = load(K.maladhSospeso, null);
        if (!so || !so.codice) togli(K.maladhSospeso);   /* resta solo un sospeso di un collegamento vecchio, col suo codice */
        togli(K.maladhPausa);
        $('#maladh-codice').value = '';
        aggiornaMaladhUI();
        if (!cicloLeggi().giorniScelti) { statoM('Collegato. Di solito quanti giorni dura il ciclo? Scegli qui sopra e tocca «Salva».'); $('#ciclo-giorni').focus(); }
        else statoM('Collegato a Maladh.');
      }, function () { bt.disabled = false; statoM('Non riesco a raggiungere Maladh: riprova tra poco.'); });
    });
    $('#maladh-scollega').addEventListener('click', function () {
      var cod = maladhCodice(), pausaNostra = grezzo(K.maladhPausa) === '1';
      togli(K.maladh); togli(K.maladhPausa); togli(K.maladhSospeso);
      if (cod && pausaNostra) { save(K.maladhSospeso, { pausa: false, codice: cod }); maladhInvia(); }   /* prima la pausa messa da Marsa si toglie; offline resta in sospeso, col codice */
      aggiornaMaladhUI();
      statoM('Scollegato.');
    });
    $('#dlg-info').addEventListener('close', function () { if (cicloDaRidisegnare) { cicloDaRidisegnare = false; route(); } });
  })();

  /* ---------- LONTANANZA (v1.32) ----------
     Funzione facoltativa, spenta finché non si importa un pacchetto privato («marsa-lontananza-1», da «Su Marsa»). Il pacchetto non è nel repository.
     Meta (senza file) in «marsa.lontananza»; i file (audio e video) come Blob in IndexedDB «marsa-lontananza»; buste aperte in «marsa.lontananzaAperte»,
     note delle sere in «marsa.lontananzaNote», «marsa.raccontare» non si scrive più (la sezione «Cose da raccontarle» è stata tolta; se esiste, si cancella all’avvio). Funzioni pure e lettura del contenitore: js/lontananza.js;
     testi generici: js/lontananza_testi.js. Il service worker legge il solo record «lontananza-avviso» (nome, periodo, date delle buste chiuse).
     Testo del pacchetto e delle note: sempre textContent (h()). */
  var LO = A.Lontananza || null;
  var CACHE_LONT = 'lontananza-avviso';
  var LONT_DEF = {
    prima: '{nome} sta per partire: {quando}. Da quel momento, ogni giorno qui troverai una busta.',
    busta: { chiusa: 'La busta di {nome} per questo giorno è ancora chiusa.', oggi: 'C’è una busta per te, oggi.', oggiLei: '{nome} ti ha lasciato una busta per oggi.', passata: 'C’è una busta, ancora da aprire.', passataLei: 'C’è una busta di {nome}, ancora da aprire.', apri: 'Apri la busta', sos: 'Una busta di {nome} per quando è dura' },
    fineSettimana: {
      titolo: 'Prima del fine settimana', testo: 'Nel modello GET il fine settimana e il tempo vuoto sono i momenti più delicati.',
      rimando: 'Pianifica sabato e domenica in Diario GET', sogliaTitolo: 'Com’è la tua soglia stasera?', sogliaIntro: ''
    },
    ritorno: '{nome} torna {quando}.',
    dopo: 'Le buste che hai aperto restano qui, da rileggere quando vuoi.'
  };
  function lontPacchetto() { return LO ? LO.unisciSpeciali(LO.pulisci(load(K.lontananza, null))) : null; }
  function lontAperte() { return LO ? LO.pulisciAperte(load(K.lontananzaAperte, [])) : []; }
  function lontNote() { return LO ? LO.pulisciNote(load(K.lontananzaNote, {})) : {}; }
  try { localStorage.removeItem(K.raccontare); } catch (e) { /* niente */ }   /* chiave di una versione tolta */
  /* i testi generici, con quelli di riserva se manca una voce */
  function lontTesti() {
    var T = A.LontananzaTesti || {}, o = {};
    Object.keys(LONT_DEF).forEach(function (k) {
      var d = LONT_DEF[k], t = T[k];
      if (k === 'fineSettimana') { o[k] = {}; Object.keys(d).forEach(function (j) { o[k][j] = t && typeof t[j] === 'string' && t[j] ? t[j] : d[j]; }); o[k].soglia = t && Array.isArray(t.soglia) ? t.soglia : []; }
      else if (typeof d === 'string') o[k] = typeof t === 'string' && t ? t : d;
      else { o[k] = {}; Object.keys(d).forEach(function (j) { o[k][j] = t && typeof t[j] === 'string' && t[j] ? t[j] : d[j]; }); }
    });
    return o;
  }
  function lontSost(t, pk, quando) {
    return String(t || '').replace(/\{nome\}/g, function () { return pk.nome; }).replace(/\{quando\}/g, function () { return quando || ''; });
  }
  function lontQuando(s) { return dataLunga(s.slice(0, 10)) + ' alle ' + s.slice(11); }
  function lontLibera(urls) { while (urls && urls.length) { try { URL.revokeObjectURL(urls.pop()); } catch (e) { /* niente */ } } }
  /* gli indirizzi dei file mostrati: una lista per ogni blocco, liberate tutte a ogni cambio di vista */
  var LONT_LISTE = [];
  function lontNuovaLista() { var l = []; LONT_LISTE.push(l); return l; }
  function lontLiberaTutto() { LONT_LISTE.forEach(lontLibera); LONT_LISTE = []; }
  var LONT_URLS_SOS = [];
  function lontAggiornaSW() {
    if (typeof caches === 'undefined' || !LO) return Promise.resolve();
    var pk = lontPacchetto(), av = pk ? LO.avviso(pk, lontAperte()) : null;
    if (!av) return caches.delete(CACHE_LONT).catch(function () { /* niente */ });
    return caches.open(CACHE_LONT).then(function (cc) {
      return cc.put(new URL('lontananza-avviso.json', document.baseURI).href,
        new Response(JSON.stringify(av), { headers: { 'Content-Type': 'application/json' } }));
    }).catch(function () { /* niente */ });
  }
  function lontPulisciTutto() {
    var p = typeof caches === 'undefined' ? Promise.resolve() : caches.delete(CACHE_LONT).catch(function () { /* niente */ });
    return p.then(function () { return LO ? LO.eliminaDB() : null; });
  }

  /* carica un file della busta in un elemento (audio, video o img): al primo errore di lettura o dell'elemento un solo nuovo tentativo
     (rilettura da IndexedDB e nuovo indirizzo); se fallisce ancora, al posto dell'elemento una riga calma e il resto della busta resta */
  function lontCarica(nome, urls, el, ripiazza, cosa) {
    var provato = false, ultimo = null, finito = false;
    function errore() {
      if (finito) return;
      finito = true;
      var pos = ripiazza || el;
      if (!pos.parentNode) return;
      pos.parentNode.replaceChild(h('p', { class: 'small lont-errore', text: 'Questo ' + cosa + ' non si apre più su questo telefono. Per riaverlo, importa di nuovo il pacchetto da «Su Marsa»: le buste aperte e le tue note restano.' }), pos);
    }
    function fallisce() {
      if (finito || !(ripiazza || el).parentNode) return;
      if (ultimo) { lontLibera([ultimo]); urls.splice(urls.indexOf(ultimo), 1); ultimo = null; }
      if (provato) { errore(); return; }
      provato = true;
      carica();
    }
    function carica() {
      LO.leggiMedia(nome).then(function (b) {
        if (finito) return;
        if (!b) { fallisce(); return; }
        var u;
        try { u = URL.createObjectURL(b); } catch (e) { fallisce(); return; }
        ultimo = u;
        urls.push(u);
        el.src = u;
      });
    }
    el.addEventListener('error', fallisce);
    carica();
  }
  /* audio o video dal file salvato: l’elemento c’è subito, la sorgente arriva dopo */
  function lontMedia(tag, nome, urls) {
    var el = tag === 'audio'
      ? h('audio', { controls: true, preload: 'metadata', class: 'lont-media' })
      : h('video', { controls: true, playsinline: true, preload: 'metadata', class: 'lont-media' });
    if (tag === 'video') LO.leggiMedia(nome + '.poster').then(function (pb) {   /* l'anteprima, se il pacchetto la porta */
      if (!pb) return;
      var pu = URL.createObjectURL(pb);
      urls.push(pu);
      el.poster = pu;
    });
    lontCarica(nome, urls, el, null, tag === 'audio' ? 'messaggio vocale' : 'video');
    return el;
  }
  /* testo, audio e video sono la voce di lei; la nota è di Marsa (psicoeducativa), sotto i media, con la sua etichetta */
  /* l'immagine in testa alla busta aperta: a tutta larghezza, decorativa, senza caricamento pigro (dentro i dialog il lazy non funziona su iPhone) */
  function lontImmagine(nome, urls) {
    var box = h('div', { class: 'fascia fascia-piccola lont-immagine', 'aria-hidden': 'true' }), img = h('img', { alt: '', width: '1200', height: '600', decoding: 'async' });
    box.appendChild(img);
    if (/^img\//.test(nome)) { box.style.aspectRatio = '4 / 3'; img.addEventListener('error', function () { box.hidden = true; }); img.src = nome; return box; }   /* immagine del sito (buste speciali), non da IndexedDB */
    lontCarica(nome, urls, img, box, 'immagine');
    return box;
  }
  function lontContenuto(testoBusta, audio, video, urls, nota, immagine, dettagli) {
    var box = h('div', { class: 'lont-contenuto' });
    if (immagine) box.appendChild(lontImmagine(immagine, urls));
    if (testoBusta) box.appendChild(h('div', { class: 'lont-testo', text: testoBusta }));
    if (dettagli && dettagli.voci && dettagli.voci.length) {
      var ul = h('ul');
      dettagli.voci.forEach(function (v) { ul.appendChild(h('li', { text: v })); });
      box.appendChild(h('details', { class: 'lont-dettagli' }, h('summary', { text: dettagli.titolo || 'Dettagli' }), ul));
    }
    if (audio) box.appendChild(lontMedia('audio', audio, urls));
    if (video) box.appendChild(lontMedia('video', video, urls));
    if (nota) box.appendChild(h('div', { class: 'lont-nota' }, h('p', { class: 'lont-etichetta', text: 'Marsa' }), h('div', { class: 'lont-testo', text: nota })));
    return box;
  }
  /* una busta: chiusa con la sola data (futura, o da aprire adesso), oppure aperta */
  function lontBusta(pk, b, aperte, now, urls, ridisegna) {
    var st = LO.statoBusta(pk, b.data, aperte, now), T = lontTesti();
    var box = h('div', { class: 'lont-busta lont-' + st }, h('p', { class: 'sotto', text: dataLunga(b.data) }));
    if (st === 'aperta') { box.appendChild(lontContenuto(b.testo, b.audio, b.video, urls, b.nota, b.immagine, b.dettagli)); return box; }
    /* con la sola nota il testo non nomina lei: non è un messaggio suo */
    /* il testo «per un altro giorno» è solo per le buste future; oggi e nei giorni passati una riga calda, con il nome solo se c'è la voce di lei */
    var lei = !LO.soloNota(b);
    box.appendChild(h('p', { text: st === 'futura' ? (b.ora && b.data === now.d ? 'Questa busta si apre ' + LO.oraBusta(b) + '.' : lei ? lontSost(T.busta.chiusa, pk, dataLunga(b.data)) : 'Questa busta è per un altro giorno. Per ora resta chiusa.')
      : lontSost(b.data === now.d ? (lei ? T.busta.oggiLei : T.busta.oggi) : (lei ? T.busta.passataLei : T.busta.passata), pk, dataLunga(b.data)) }));
    if (st === 'da-aprire') box.appendChild(h('button', { class: 'btn', type: 'button', text: b.data === now.d ? T.busta.apri : 'Apri la busta', onclick: function () {
      var a = lontAperte();
      if (a.indexOf(b.data) < 0) a.push(b.data);
      save(K.lontananzaAperte, a);
      lontAggiornaSW();
      ridisegna();
    } }));
    return box;
  }
  /* la rotta di oggi: luogo, testo, ora lì, segnale, tappa in corso */
  function lontRotta(pk, now) {
    var r = LO.rottaDi(pk, now.d), T = lontTesti();
    if (!r) return null;
    var box = h('div', { class: 'lont-rotta' },
      h('h3', { text: r.luogo || 'Oggi' }),
      r.testo ? h('p', { class: 'lont-testo', text: r.testo }) : null,
      r.differenza !== 0 ? h('p', { class: 'small', text: 'Lì sono le ' + LO.oraLi(now, r.differenza) + '.' }) : null);
    var t = LO.tappaInCorso(r, now);
    if (t) box.appendChild(h('p', { class: 'lont-tappa' }, h('b', { text: t.ora + ' · ' }), t.testo, h('span', { class: 'lont-ora-it', text: ' · ora italiana' })));
    return box;
  }
  /* il venerdì, nel periodo: Pianificazione di Diario GET per il fine settimana; solo il primo venerdì anche le quattro voci della soglia (da guardare, niente da compilare) */
  function lontFineSettimana(pk, now) {
    var v = LO.venerdi(pk, now);
    if (!v) return null;
    var T = lontTesti().fineSettimana, box = h('div', { class: 'lont-fine-sett', 'data-lont': 'fine-settimana' },
      h('h3', { text: T.titolo }), h('p', { text: lontSost(T.testo, pk, '') }));
    if (v === 'primo' && T.soglia.length) {
      var ul = h('ul', { class: 'lont-soglia' });
      T.soglia.forEach(function (x) {
        if (x && typeof x === 'object') ul.appendChild(h('li', null, h('b', { text: lontSost(String(x.titolo || ''), pk, '') + ': ' }), lontSost(String(x.azione || ''), pk, '')));
      });
      box.appendChild(h('h4', { class: 'lont-soglia-titolo', text: T.sogliaTitolo }));
      if (T.sogliaIntro) box.appendChild(h('p', { class: 'small', text: lontSost(T.sogliaIntro, pk, '') }));
      box.appendChild(ul);
    }
    var r = rimandoGet('pian', T.rimando);
    if (r) box.appendChild(h('p', { class: 'lont-rimando' }, r));
    return box;
  }
  /* la scheda principale: titolo, busta di oggi, rotta di oggi, elenco dei giorni; prima e dopo il periodo, il solo testo del momento */
  function lontScheda(pk) {
    var box = h('div', { class: 'card lont', 'data-lont': 'scheda' }), urls = lontNuovaLista();
    function riempi() {
      lontLibera(urls);
      clear(box);
      var now = LO.adesso(new Date()), f = LO.fase(pk, now), T = lontTesti();
      var ritornoOggi = now.d === pk.ritorno.slice(0, 10) && now.s < pk.ritorno;
      if (f === 'nulla' && !ritornoOggi) return false;
      box.appendChild(h('h2', { text: pk.titolo || 'Lontananza' }));
      if (f === 'prima') { box.appendChild(h('p', { text: lontSost(T.prima, pk, lontQuando(pk.inizio)) })); return true; }
      if (f === 'dopo') {
        var seraRitorno = LO.indiceRitorno(pk, now) >= 0;   /* nelle tre sere dopo il ritorno: la busta di oggi (se c'è), poi «Dopo il ritorno» e la sera; niente rotta */
        var ultima = seraRitorno || LO.nelPeriodo(pk, now) ? LO.bustaDel(pk, now.d) : null;   /* una busta dopo la fine si apre nel suo giorno */
        if (ultima) box.appendChild(lontBusta(pk, ultima, lontAperte(), now, urls, riempi));
        if (seraRitorno) box.appendChild(h('p', { class: 'sotto', text: 'Dopo il ritorno' }));
        box.appendChild(h('p', { text: lontSost(T.dopo, pk, lontQuando(pk.ritorno)) }));
        box.appendChild(h('div', { class: 'row-btns' }, h('a', { class: 'btn btn-ghost', href: '#lontananza', text: 'Rileggi le buste' })));
        return true;
      }
      if (ritornoOggi) box.appendChild(h('p', { class: 'lont-ritorno', text: lontSost(T.ritorno, pk, lontQuando(pk.ritorno)) }));
      if (f === 'nulla') return true;
      var aperte = lontAperte();
      var oggi = LO.bustaDel(pk, now.d);
      if (oggi) box.appendChild(lontBusta(pk, oggi, aperte, now, urls, riempi));
      var rt = lontRotta(pk, now);
      if (rt) box.appendChild(rt);
      var fs = lontFineSettimana(pk, now);
      if (fs) box.appendChild(fs);
      if (pk.buste.length) {
        var corpo = h('div', { class: 'acc-body' });
        pk.buste.forEach(function (b) {
          var st = LO.statoBusta(pk, b.data, aperte, now);
          var d = h('details', { class: 'lont-giorno' },
            h('summary', { text: dataLunga(b.data) + (st === 'aperta' ? '' : st === 'futura' ? ' · chiusa' : ' · da aprire') }));
          d.addEventListener('toggle', function () {   /* il contenuto (con i file) si crea solo quando si apre il giorno */
            if (d.open && !d.querySelector('.lont-busta')) d.appendChild(lontBusta(pk, b, lontAperte(), LO.adesso(new Date()), urls, riempi));
          });
          corpo.appendChild(d);
        });
        box.appendChild(h('details', { class: 'acc lont-giorni' }, h('summary', { text: 'I giorni' }), corpo));
      }
      return true;
    }
    return riempi() ? box : null;
  }
  /* collegamento facoltativo di una sera: una pagina di Marsa o un tema; altro non vale */
  function lontVai(vai) {
    var v = vai && typeof vai === 'object' ? vai : { vai: vai };
    var id = typeof v.vai === 'string' ? v.vai.replace(/^#/, '') : '';
    var NOMI = { accettare: 'L’accettazione radicale', litigi: 'Quando litighiamo', parole: 'Le emozioni', sere: 'Le sette sere' };
    var href = null, nome = '';
    if (NOMI[id]) { href = '#' + id; nome = NOMI[id]; }
    else if (id.indexOf('tema=') === 0 && temaPerId(id.slice(5))) { href = '#' + id; nome = temaPerId(id.slice(5)).nome; }
    if (!href) return null;
    return h('div', { class: 'row-btns' }, h('a', { class: 'btn btn-ghost', href: href, text: typeof v.testo === 'string' && v.testo ? v.testo : nome }));
  }
  /* la sera della lontananza del giorno (una di quattordici, dal giorno di partenza) */
  function lontSera(pk, ritorno) {
    var L = ritorno ? A.SereRitorno : A.SereLontananza, sost = function (t) { return lontSost(t, pk, ''); };
    if (!Array.isArray(L) || !L.length) return null;
    var now = LO.adesso(new Date());
    var s = L[ritorno ? LO.indiceRitorno(pk, now) : LO.indiceSera(pk, now, L.length)];
    if (!s || typeof s !== 'object') return null;
    /* la sera per intero solo dalle 17:00; prima, una riga sola, senza campi né esercizi */
    if (now.m < 17 * 60) return h('div', { class: 'card lont lont-anteprima', 'data-lont': 'sera-anteprima' }, h('p', { class: 'small', text: 'Stasera: ' + sost(String(s.titolo || '')) }));
    var card = h('div', { class: 'card lont', 'data-lont': 'sera' },
      h('p', { class: 'sotto', text: typeof s.sotto === 'string' ? sost(s.sotto) : 'La sera di oggi' }),
      h('h2', { text: sost(String(s.titolo || '')) }));
    (Array.isArray(s.testo) ? s.testo : s.testo ? [s.testo] : []).forEach(function (p) { card.appendChild(h('p', { text: sost(String(p)) })); });
    var pr = Array.isArray(s.pratica) ? s.pratica : s.pratica ? [s.pratica] : [];
    if (pr.length) {
      var ol = h('ol', { class: 'passi-lista' });
      pr.forEach(function (x) { ol.appendChild(h('li', { text: sost(String(x)) })); });
      card.appendChild(ol);
    }
    if (s.campo) {
      var c = typeof s.campo === 'object' ? s.campo : { etichetta: String(s.campo) };
      var ta = h('textarea', { id: 'lont-campo', rows: '3', maxlength: String(LO.MAX_NOTA), placeholder: sost(String(c.aiuto || '')) });
      ta.value = lontNote()[now.d] || '';
      ta.addEventListener('input', function () {
        var n = lontNote(), v = ta.value.slice(0, LO.MAX_NOTA);
        if (v.trim()) n[now.d] = v; else delete n[now.d];
        save(K.lontananzaNote, n);
      });
      card.appendChild(h('label', { class: 'campo', for: 'lont-campo', text: sost(String(c.etichetta || 'Se ti va, scrivi')) }));
      card.appendChild(ta);
    }
    var vv = lontVai(s.vai);
    if (vv) card.appendChild(vv);
    if (s.fonte) card.appendChild(h('p', { class: 'fonte', text: 'Fonti: ' + sost(String(s.fonte)) }));
    var gt = s.get && typeof s.get === 'object' ? rimandoGet(s.get.vai, sost(String(s.get.testo || ''))) : null;   /* crisi sventata: in fondo alla sera intera */
    if (gt) card.appendChild(h('p', { class: 'lont-get' }, gt));
    return card;
  }
  /* in cima alla pagina iniziale: la scheda e la sera (la sera solo da inizio al giorno dopo fine) */
  function schedaLontananza() {
    if (!LO) return null;
    var pk = lontPacchetto();
    if (!pk) return null;
    var wrap = h('div', { class: 'lont-wrap', 'data-lontananza': '1' });
    var sc = lontScheda(pk);
    if (sc) wrap.appendChild(sc);
    var f = LO.fase(pk, LO.adesso(new Date()));
    if (f === 'dopo' && LO.indiceRitorno(pk, LO.adesso(new Date())) >= 0) { var sr = lontSera(pk, true); if (sr) wrap.appendChild(sr); }   /* le tre sere dopo il ritorno */
    if (f === 'durante' && LO.adesso(new Date()).g <= LO.gg(pk.fine)) { var se = lontSera(pk); if (se) wrap.appendChild(se); }   /* niente sera il giorno dopo la fine */
    return wrap.firstChild ? wrap : null;
  }
  /* la pagina #lontananza: le buste, da aprire o da rileggere */
  function disegnaLontananza() {
    var el = $('#lont-pagina'), pk = lontPacchetto();
    if (!el || !pk) return;
    lontLiberaTutto();
    clear(el);
    var now = LO.adesso(new Date()), urls = lontNuovaLista(), corrente = null;
    el.appendChild(h('h2', { text: pk.titolo || 'Lontananza' }));
    function stato(b) { return LO.statoBusta(pk, b.data, lontAperte(), now); }
    function etichetta(b) { var st = stato(b); return st === 'aperta' ? 'aperta' : st === 'da-aprire' ? 'da aprire' : 'chiusa'; }
    function titoloRiga(b) { return dataLunga(b.data) + (b.testo || b.audio || b.video ? ' · di ' + pk.nome : ''); }
    /* una busta per volta: i file (immagine, audio, video, anteprima) si creano solo all'apertura e si rilasciano alla chiusura */
    function chiudi() {
      if (!corrente) return;
      lontLibera(urls);
      clear(corrente.det);
      corrente.det.hidden = true;
      corrente.btn.setAttribute('aria-expanded', 'false');
      corrente = null;
    }
    var passate = pk.buste.filter(function (b) { return stato(b) !== 'futura'; }).reverse();
    var future = pk.buste.filter(function (b) { return stato(b) === 'futura'; });
    if (!passate.length) el.appendChild(h('p', { class: 'small', text: 'Non c’è ancora nessuna busta da aprire.' }));
    var elenco = h('div', { class: 'lont-elenco' });
    passate.forEach(function (b) {
      var det = h('div', { class: 'lont-dettaglio', hidden: true }), voce = h('div', { class: 'lont-voce' });
      var btn = h('button', { class: 'lont-riga', type: 'button', 'aria-expanded': 'false' },
        h('span', { class: 'lont-riga-data', text: titoloRiga(b) }), h('span', { class: 'lont-riga-stato', text: etichetta(b) }));
      function mostra() {
        lontLibera(urls);
        clear(det);
        det.appendChild(lontBusta(pk, b, lontAperte(), now, urls, mostra));
        btn.querySelector('.lont-riga-stato').textContent = etichetta(b);
      }
      btn.addEventListener('click', function () {
        var eraQuesta = corrente && corrente.btn === btn;
        chiudi();
        if (eraQuesta) return;
        corrente = { det: det, btn: btn };
        det.hidden = false;
        btn.setAttribute('aria-expanded', 'true');
        mostra();
      });
      voce.appendChild(btn);
      voce.appendChild(det);
      elenco.appendChild(voce);
    });
    future.forEach(function (b) {   /* le future: righe non toccabili, solo la data */
      elenco.appendChild(h('div', { class: 'lont-riga lont-riga-futura', 'aria-disabled': 'true' },
        h('span', { class: 'lont-riga-data', text: dataLunga(b.data) }), h('span', { class: 'lont-riga-stato', text: 'chiusa' })));
    });
    el.appendChild(elenco);
    el.appendChild(h('div', { class: 'row-btns' }, h('a', { class: 'btn btn-ghost', href: '#stasera', text: 'Torna a Oggi' })));
  }
  /* «Stasera è dura»: una riga in più, solo con il pacchetto, la busta SOS e il periodo giusto */
  function disegnaSosLontananza() {
    var box = $('#dura-sos');
    if (!box) return;
    lontLibera(LONT_URLS_SOS);
    clear(box);
    box.hidden = true;
    var pk = LO ? lontPacchetto() : null;
    if (!pk || !pk.sos || !LO.nelPeriodo(pk, LO.adesso(new Date()))) return;
    var T = lontTesti(), corpo = h('div', { class: 'lont-sos-corpo', hidden: true }), fatto = false;
    var b = h('button', { class: 'btn btn-ghost btn-block', type: 'button', id: 'dura-sos-btn', 'aria-expanded': 'false', text: lontSost(LO.soloNota(pk.sos) ? T.busta.sos.replace(/ di \{nome\}/, '') : T.busta.sos, pk, ''), onclick: function () {
      if (!fatto) { corpo.appendChild(lontContenuto(pk.sos.testo, pk.sos.audio, pk.sos.video, LONT_URLS_SOS, pk.sos.nota, pk.sos.immagine)); fatto = true; }
      corpo.hidden = !corpo.hidden;
      b.setAttribute('aria-expanded', corpo.hidden ? 'false' : 'true');
    } });
    box.appendChild(b);
    box.appendChild(corpo);
    box.hidden = false;
  }
  $('#dlg-dura').addEventListener('close', function () {
    document.querySelectorAll('#dura-sos audio, #dura-sos video').forEach(function (m) { try { m.pause(); } catch (e) { /* niente */ } });
    lontLibera(LONT_URLS_SOS);
  });

  /* «Su Marsa»: importare e rimuovere il pacchetto */
  function lontUI() {
    var pk = lontPacchetto(), st = $('#lont-stato');
    if (!st) return;
    $('#lont-rimuovi').hidden = !pk;
    st.textContent = pk ? 'Pacchetto importato: ' + pk.buste.length + (pk.buste.length === 1 ? ' busta.' : ' buste.') : 'Nessun pacchetto importato.';
    $('#lont-hint').textContent = '';
  }
  function lontImporta(file) {
    var hint = $('#lont-hint');
    hint.textContent = 'Lo sto leggendo…';
    if (!LO) { hint.textContent = 'Questa funzione non è disponibile.'; return; }
    LO.leggiContenitore(file).then(function (c) {
      var pk = LO.pulisci(c.pacchetto);
      if (!pk) throw new Error('Questo non sembra un pacchetto di Lontananza (formato non riconosciuto).');
      var nomi = LO.nomiMedia(pk), presenti = c.file.filter(function (f) { return nomi.indexOf(f.nome) >= 0 || (/\.poster$/.test(f.nome) && nomi.indexOf(f.nome.slice(0, -7)) >= 0); });
      var mancano = nomi.filter(function (n) { return !c.file.some(function (f) { return f.nome === n; }); }).length;
      return LO.salvaMedia(presenti).then(null, function () {
        throw new Error('Non sono riuscita a salvare i file: forse non c’è abbastanza spazio su questo telefono.');
      }).then(function () {
        if (!save(K.lontananza, pk)) throw new Error('Non sono riuscita a salvarlo su questo telefono.');
        try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* niente */ }
        return lontAggiornaSW();
      }).then(function () {
        lontUI();
        $('#lont-hint').textContent = 'Pacchetto importato.' + (mancano > 0 ? ' Mancano ' + mancano + ' file (audio o video): il resto funziona.' : '');
        S = null;
        route();
      });
    }).catch(function (e) {
      hint.textContent = e && e.message ? e.message : 'Non sono riuscita a importarlo.';
    });
  }
  if ($('#lont-file')) {
    $('#lont-file').addEventListener('change', function () {
      var f = this.files && this.files[0];
      this.value = '';
      if (f) lontImporta(f);
    });
    $('#lont-rimuovi').addEventListener('click', function () {
      if (!confirm('Togliere il pacchetto da questo telefono? Le tue note restano.')) return;
      try { localStorage.removeItem(K.lontananza); } catch (e) { /* niente */ }
      Promise.resolve(LO ? LO.svuotaMedia() : null).then(lontAggiornaSW).then(function () {
        lontUI();
        $('#lont-hint').textContent = 'Pacchetto tolto.';
        S = null;
        if (location.hash === '#lontananza') location.hash = '#stasera'; else route();
      });
    });
  }
  A.lontananza = { pacchetto: lontPacchetto, aggiornaSW: lontAggiornaSW };

  /* ---------- su Marsa e benvenuto ---------- */
  $('#btn-info').addEventListener('click', function () {
    $('#info-nome').value = load(K.nome, '');
    cicloUI();
    lontUI();
    copiaAggiornaUI();
    $('#copia-conferma').hidden = true; $('#copia-hint').textContent = '';
    var din = $('#dlg-info .dlg-in'), dh = din && din.querySelector('.dlg-head');
    if (dh) mettiTestata(din, dh.nextSibling, 'su-marsa');   /* testata di «Su Marsa» (quando il file è pronto) */
    var v = A.Version;
    $('#info-versione').textContent = v ? 'Versione ' + v.v + ' · ' + v.date : '';
    apri($('#dlg-info'));
  });
  $('#info-nome-salva').addEventListener('click', function () {
    save(K.nome, $('#info-nome').value.trim());
    chiudi($('#dlg-info'));
    route();
  });
  $('#info-cancella').addEventListener('click', function () {
    if (!confirm('Cancellare tutte le tue note? Non si può annullare.')) return;
    try { localStorage.removeItem(K.note); } catch (e) { /* niente */ }
    chiudi($('#dlg-info'));
    S = null;
    route();
  });
  $('#info-cancella-tutto').addEventListener('click', function () {
    if (!confirm('Cancellare tutto: note, nome, persone, piano e preferenze? Non si può annullare.')) return;
    /* con le notifiche attive si toglie prima l’iscrizione dal server */
    /* la pausa messa da Marsa si toglie in Maladh, una volta sola: con keepalive la richiesta parte anche se la pagina si ricarica */
    var codM = maladhCodice();
    if (codM && grezzo(K.maladhPausa) === '1') maladhPost('/pausa', { codice: codM, pausa: false }, true).catch(function () { /* una volta e basta */ });
    var prima = A.Notifiche && A.Notifiche.attive() ? A.Notifiche.disattiva(true) : Promise.resolve();
    prima.then(cicloPulisciSW).then(lontPulisciTutto).then(function () {
      Object.keys(K).forEach(function (k) { try { localStorage.removeItem(K[k]); } catch (e) { /* niente */ } });
      location.hash = '#stasera';
      location.reload();
    });
  });
  /* ---------- copia di sicurezza completa (formato marsa-copia-1) ----------
     Dentro: tutte le chiavi marsa.* di localStorage. Fuori: marsa.profilo (solo con la casella), marsa.lontananza (meta del
     pacchetto: senza i file di IndexedDB non serve) e lo stato che appartiene a questo telefono o è temporaneo: marsa.notifiche
     (iscrizione push del dispositivo), marsa.vista (ultimo suggerimento mostrato), marsa.cicloChiesto (domanda già fatta oggi),
     marsa.maladhPausa e marsa.maladhSospeso (stato della pausa sul server), marsa.raccontare (chiave di una versione tolta).
     IndexedDB non si tocca mai. */
  var COPIA_FORMATO = 'marsa-copia-1';
  var COPIA_ESCLUSE = [K.lontananza, K.notifiche, K.vista, K.cicloChiesto, K.maladhPausa, K.maladhSospeso, K.raccontare];
  var copiaPronta = null;   /* dati letti e validati, in attesa del sì */
  function copiaChiavi() {
    var out = [];
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('marsa.') === 0) out.push(k); } } catch (e) { /* niente */ }
    return out;
  }
  function copiaAggiornaUI() {
    var c = grezzo(K.profilo) !== null;
    $('#copia-profilo-riga').hidden = !c;
    if (!c) $('#copia-profilo').checked = false;
  }
  function copiaMsg(t) { $('#copia-hint').textContent = t; }
  function copiaSalva() {
    var inclProf = !$('#copia-profilo-riga').hidden && $('#copia-profilo').checked;
    var dati = {};
    copiaChiavi().forEach(function (k) {
      if (COPIA_ESCLUSE.indexOf(k) >= 0) return;
      if (k === K.profilo && !inclProf) return;
      var v = grezzo(k);
      if (typeof v === 'string') dati[k] = v;
    });
    var ora = new Date(), v = A.Version;
    var copia = { formato: COPIA_FORMATO, creata: ora.toISOString(), versione: v ? String(v.v) : '', dati: dati };
    var nome = 'marsa-copia-' + chiaveData(ora) + '.json';
    var file;
    try { file = new File([JSON.stringify(copia)], nome, { type: 'application/json' }); } catch (e) { copiaMsg('Non sono riuscita a creare il file su questo telefono.'); return; }
    function scarica() {
      try {
        var a = h('a', { href: URL.createObjectURL(file), download: nome });
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
        copiaMsg('Copia salvata. Tienila in un posto solo tuo.');
      } catch (e) { copiaMsg('Non sono riuscita a creare il file su questo telefono.'); }
    }
    var puoCondividere = false;
    try { puoCondividere = !!(navigator.canShare && navigator.share && navigator.canShare({ files: [file] })); } catch (e) { puoCondividere = false; }
    if (puoCondividere) {
      navigator.share({ files: [file], title: 'Copia di Marsa' }).then(function () {
        copiaMsg('Copia salvata. Tienila in un posto solo tuo.');
      }).catch(function (e) {
        if (e && e.name === 'AbortError') { copiaMsg('Non l’ho salvata: puoi riprovare quando vuoi.'); return; }
        scarica();
      });
    } else scarica();
  }
  /* Controlla il testo di una copia; restituisce { creata, dati } oppure null. */
  function copiaLeggi(testo) {
    var o;
    try { o = JSON.parse(String(testo)); } catch (e) { return null; }
    if (!o || typeof o !== 'object' || Array.isArray(o) || o.formato !== COPIA_FORMATO) return null;
    if (!o.dati || typeof o.dati !== 'object' || Array.isArray(o.dati)) return null;
    var dati = {}, ok = true;
    Object.keys(o.dati).forEach(function (k) {
      if (k.indexOf('marsa.') !== 0 || COPIA_ESCLUSE.indexOf(k) >= 0 || typeof o.dati[k] !== 'string') { ok = false; return; }
      dati[k] = o.dati[k];
    });
    if (!ok) return null;
    return { creata: typeof o.creata === 'string' ? o.creata : '', dati: dati };
  }
  function copiaDataLunga(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
  }
  function copiaSceltaFile(f) {
    copiaPronta = null;
    $('#copia-conferma').hidden = true;
    var sbagliato = 'Questo file non sembra una copia di Marsa.';
    if (f.size > 5 * 1024 * 1024) { copiaMsg('Il file è troppo grande per essere una copia di Marsa.'); return; }
    var r = new FileReader();
    r.onload = function () {
      var c = copiaLeggi(r.result);
      if (!c) { copiaMsg(sbagliato); return; }
      copiaPronta = c;
      var dl = copiaDataLunga(c.creata);
      $('#copia-conferma-testo').textContent = (dl ? 'Questa copia è del ' + dl + '. ' : 'Questa copia non ha la data. ') + 'Sostituisce le note e le impostazioni di questo telefono.';
      $('#copia-conferma').hidden = false;
      copiaMsg('');
    };
    r.onerror = function () { copiaMsg('Non sono riuscita a leggere il file.'); };
    r.readAsText(f);
  }
  function copiaRicarica() {
    var c = copiaPronta;
    if (!c) return;
    copiaPronta = null;
    /* tutto o niente: prima si ricordano i valori di ogni chiave che si tocca, e se qualcosa non va si rimette com'era */
    var toglibili = copiaChiavi().filter(function (k) {
      return COPIA_ESCLUSE.indexOf(k) < 0 && !(k === K.profilo && !Object.prototype.hasOwnProperty.call(c.dati, k));   /* il profilo resta se la copia non ne ha uno */
    });
    var prima = {};
    toglibili.concat(Object.keys(c.dati)).forEach(function (k) { if (!(k in prima)) prima[k] = grezzo(k); });
    try {
      toglibili.forEach(function (k) { localStorage.removeItem(k); });
      Object.keys(c.dati).forEach(function (k) { localStorage.setItem(k, c.dati[k]); });
    } catch (e) {
      Object.keys(prima).forEach(function (k) {
        try { if (prima[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, prima[k]); } catch (x) { /* niente */ }
      });
      copiaMsg('Non sono riuscita a ricaricare la copia: i tuoi dati sono rimasti come prima.');
      return;
    }
    location.hash = '#stasera';
    location.reload();
  }
  $('#copia-salva').addEventListener('click', copiaSalva);
  $('#copia-file').addEventListener('change', function () {
    var f = this.files && this.files[0];
    this.value = '';
    if (f) copiaSceltaFile(f);
  });
  $('#copia-si').addEventListener('click', copiaRicarica);
  $('#copia-no').addEventListener('click', function () { copiaPronta = null; $('#copia-conferma').hidden = true; copiaMsg(''); });
  copiaAggiornaUI();

  /* ---------- importazione del profilo personale (resta solo su questo telefono) ---------- */
  function aggiornaProfiloUI() {
    $('#tab-perte').hidden = !PROF;
    $('#profilo-rimuovi').hidden = !PROF;
    $('#profilo-stato').textContent = PROF
      ? 'Profilo importato' + (PROF.creato ? ' (' + PROF.creato + ')' : '') + ': ' + PROF.aree.length + (PROF.aree.length === 1 ? ' scheda' : ' schede') + ' in «Per te»' + (PROF.sicurezza ? ' e il tuo piano per le sere più dure.' : '.')
      : 'Nessun profilo importato.';
  }
  function importaProfilo(testo) {
    var hint = $('#profilo-hint'), raw = null;
    try { raw = JSON.parse(String(testo)); } catch (e) { hint.textContent = 'Questo testo non è un profilo di Marsa.'; return false; }
    var P = profiloSicuro(raw);
    if (!P) { hint.textContent = 'Questo non sembra un profilo di Marsa (formato non riconosciuto).'; return false; }
    if (!save(K.profilo, P)) { hint.textContent = 'Non sono riuscita a salvarlo su questo telefono.'; return false; }
    PROF = P;
    if (duraPronta) costruisciDuraProfilo();
    aggiornaProfiloUI(); copiaAggiornaUI();
    $('#profilo-box').hidden = true;
    $('#profilo-testo').value = '';
    S = null;   /* le note «Per te» entrano subito nelle risposte */
    route();
    hint.textContent = 'Profilo importato. Lo trovi nella scheda «Per te».';
    return true;
  }
  $('#profilo-incolla').addEventListener('click', function () {
    var b = $('#profilo-box');
    b.hidden = !b.hidden;
    if (!b.hidden) $('#profilo-testo').focus();
  });
  $('#profilo-conferma').addEventListener('click', function () { importaProfilo($('#profilo-testo').value); });
  $('#profilo-file').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    if (f.size > 300000) { $('#profilo-hint').textContent = 'Il file è troppo grande per essere un profilo.'; return; }
    var r = new FileReader();
    r.onload = function () { importaProfilo(r.result); };
    r.onerror = function () { $('#profilo-hint').textContent = 'Non sono riuscita a leggere il file.'; };
    r.readAsText(f);
    this.value = '';
  });
  $('#profilo-rimuovi').addEventListener('click', function () {
    if (!confirm('Rimuovere il profilo personale da questo telefono? Le tue note restano.')) return;
    try { localStorage.removeItem(K.profilo); } catch (e) { /* niente */ }
    PROF = null;
    if (duraPronta) costruisciDuraProfilo();
    aggiornaProfiloUI(); copiaAggiornaUI();
    S = null;
    $('#profilo-hint').textContent = 'Profilo rimosso.';
    if (location.hash === '#perte') location.hash = '#stasera'; else route();
  });
  A.importaProfilo = importaProfilo;
  aggiornaProfiloUI();

  $('#ben-dura').addEventListener('click', function () { apriDura(); });
  $('#ben-form').addEventListener('submit', function (e) {
    e.preventDefault();
    save(K.nome, $('#ben-nome').value.trim());
    save(K.visto, 1);
    chiudi($('#dlg-benvenuto'));
    route();
  });
  $('#dlg-benvenuto').addEventListener('cancel', function (e) { e.preventDefault(); });

  /* ---------- navigazione ---------- */
  var VISTE = ['stasera', 'sere', 'diario', 'perte', 'parole', 'accettare', 'litigi', 'lontananza'];
  var VISTA_ORA = '';   /* la vista mostrata: serve a «Torna a stasera» dell’accettazione radicale */
  function route() {
    fermaRespiri();
    var hash = location.hash.replace(/^#/, '');
    var vista = 'stasera', tema = null;
    if (hash.indexOf('tema=') === 0) { tema = temaPerId(hash.slice(5)); vista = 'stasera'; }
    else if (VISTE.indexOf(hash) >= 0) vista = hash;
    if (vista === 'perte' && !PROF) vista = 'stasera';   /* «Per te» esiste solo con un profilo importato */
    if (vista === 'lontananza' && !lontPacchetto()) vista = 'stasera';   /* come sopra: solo con un pacchetto importato */
    lontLiberaTutto();
    var vistaPrima = VISTA_ORA;
    VISTA_ORA = vista;

    VISTE.forEach(function (v) { $('#v-' + v).hidden = v !== vista; });
    document.querySelectorAll('.tabs a').forEach(function (a) {
      if (a.getAttribute('data-tab') === (vista === 'parole' || vista === 'accettare' || vista === 'litigi' || vista === 'lontananza' ? 'sere' : vista)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (vista === 'stasera') {
      if (tema) SCELTA = { m: 'sera', auto: momentoDi(new Date()) };   /* un tema aperto dalle «Sere» è la serata */
      apriMomento(tema ? 'sera' : momentoVoluto(), false, tema);
    } else applicaTemaAuto();
    if (vista === 'sere') disegnaSere();
    if (vista === 'diario') disegnaDiario();
    if (vista === 'perte') disegnaPerTe();
    if (vista === 'parole') disegnaParole();
    if (vista === 'accettare') disegnaAccettare(vistaPrima === 'stasera');
    if (vista === 'litigi') disegnaLitigi(vistaPrima === 'stasera');
    if (vista === 'lontananza') disegnaLontananza();
    var titoli = { stasera: 'Oggi', sere: 'Le sette sere', diario: 'Il mio diario', perte: 'Per te', parole: 'Le emozioni', accettare: 'L’accettazione radicale', litigi: 'Quando litighiamo', lontananza: 'Lontananza' };
    document.title = titoli[vista] + ' · Marsa';
    window.scrollTo(0, 0);
    var t1 = $('#v-' + vista + ' h1');
    if (t1) { t1.setAttribute('tabindex', '-1'); t1.focus({ preventScroll: true }); }
    /* da «Stasera è dura» si arriva direttamente a una scena del tema «Abbiamo litigato» (le scene stanno tutte nel passo 2) */
    if (SCENA_DA_APRIRE) {
      var scena = SCENA_DA_APRIRE; SCENA_DA_APRIRE = null;
      if (vista === 'stasera' && S && S.tema.id === 'coppia') {
        S.passo = 2; disegnaSerata(); segnaPasso(false);
        var qe = document.getElementById('qd-' + scena);
        if (qe) qe.scrollIntoView({ block: 'start' });
      }
    }
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('popstate', function (e) {
    var st = e.state, vista = $('#v-stasera');
    if (!st || !st.marsa || !vista || vista.hidden) return;
    if (st.g) {   /* un momento della giornata */
      if (!GI || !GI.momenti[st.g] || st.g === 'sera') return;
      MOM = st.g; SCELTA = { m: st.g, auto: momentoDi(new Date()) }; applicaTemaAuto();
      if (!G || G.momento !== st.g) caricaMomento(st.g);
      G.sub = st.s;
      disegnaMomento();
    } else {
      if (!S) return;
      MOM = 'sera'; SCELTA = { m: 'sera', auto: momentoDi(new Date()) }; applicaTemaAuto();
      S.passo = st.p; S.sub = st.s;
      disegnaSerata();
    }
    window.scrollTo(0, 0);
    focusTitolo();
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) fermaRespiri(); });

  /* ---------- uscita rapida: X in alto, svuota la schermata e porta a un sito neutro (la pagina sostituisce quella dell'app nella cronologia) ---------- */
  var PAGINA_NEUTRA = 'https://www.internazionale.it/';
  var TITOLO_APP = document.title;
  function copri(si) {
    var c = document.getElementById('copertura');
    if (!c && si) { c = document.createElement('div'); c.id = 'copertura'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); }
    if (c) c.hidden = !si;
  }
  function uscitaRapida() {
    fermaRespiri();
    document.querySelectorAll('dialog[open]').forEach(function (d) { try { d.close(); } catch (e) { d.removeAttribute('open'); } });
    document.querySelectorAll('audio, video').forEach(function (m) { try { m.pause(); } catch (e) { /* niente */ } });
    var main = document.getElementById('main');
    while (main && main.firstChild) main.removeChild(main.firstChild);
    window.__ultimoPdf = null; window.__ultimoBackup = null;
    copri(true);
    document.title = 'Internazionale';
    location.replace(PAGINA_NEUTRA);
  }
  $('#btn-esci').addEventListener('click', uscitaRapida);
  window.addEventListener('pageshow', function (e) { if (e.persisted) { copri(false); document.title = TITOLO_APP; route(); } });

  route();
  /* una volta per avvio, dopo il primo disegno e senza bloccare la pagina: i file salvati come Blob da una versione vecchia diventano { tipo, dati } */
  setTimeout(function () { if (LO && LO.migraMedia && lontPacchetto()) LO.migraMedia(); }, 1500);
  if (!load(K.visto, 0)) apri($('#dlg-benvenuto'));
  cicloAggiornaSW();
  lontAggiornaSW();
  cicloApertura();

  /* ---------- uso senza rete ---------- */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* niente: l’app funziona lo stesso */ });
  }
})();
