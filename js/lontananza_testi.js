/* Marsa – «Lontananza»: i testi delle quattordici sere in cui {nome} è lontana, con poca rete.
   Testi generici (nessun luogo, nessuna data, nessun nome): `{nome}` è sostituito a runtime.
   Parafrasi originali dalle fonti cliniche (Bowlby, Linehan, Young e colleghi, Bateman e Fonagy, Lachkar): nessun passo è copiato.
   `fonte` è mostrata in piccolo in fondo alla sera. Indice 0 = prima sera, la sera della partenza. */
window.Marsa = window.Marsa || {};

window.Marsa.SereLontananza = [
  {
    titolo: 'Un viaggio da una base sicura',
    sotto: 'Chi parte da una base sicura, ci torna.',
    testo: [
      'John Bowlby, che ha studiato i legami, descrive la base sicura così: un luogo da cui si può partire perché si sa che si potrà tornare. I bambini che hanno una base così esplorano di più, non di meno.',
      'Stasera {nome} è partita per un viaggio. La base c’è ancora, e non si è mossa: è il legame, e sta in piedi anche quando non la vedi.',
      'È normale che il corpo faccia fatica a crederci, la prima sera. Non devi sentirti tranquilla. Devi solo darti qualcosa di concreto a cui appoggiarti.'
    ],
    pratica: [
      'Prendi in mano un oggetto di {nome}: una maglia, una tazza, qualunque cosa.',
      'Senti il peso, la temperatura, la superficie.',
      'Cerca intorno a te cinque cose che noti: forme, colori, rumori.',
      'Dì a voce bassa: «È in viaggio. La base c’è.»',
      'Respira lungo fuori, due volte.'
    ],
    campo: { etichetta: 'L’oggetto che ho scelto', aiuto: 'Che cosa hai in mano, e che cosa ti ricorda di lei?' },
    fonte: 'John Bowlby, Una base sicura'
  },
  {
    titolo: 'La parte bambina e l’adulto',
    sotto: 'Dai voce a chi ha paura, poi rispondi da adulta.',
    testo: [
      'La Schema therapy dice che dentro di noi convivono più parti. Una è la parte bambina, quella che teme l’abbandono: quando {nome} è lontana, si sveglia e parla forte, e le sue frasi sembrano fatti.',
      'Un’altra è l’adulto sano, la parte che sa che le persone partono e tornano. Non serve zittire la prima. Serve ascoltarla e poi rispondere con calma, come faresti con una bambina spaventata.',
      'Funziona meglio per iscritto, perché le due voci si separano.'
    ],
    pratica: [
      'Scrivi che cosa dice la parte che ha paura, con le sue parole.',
      'Dille: «Capisco perché hai paura. Ti ascolto.»',
      'Poi risponde l’adulto: che cosa sa, davvero, di questa situazione?',
      'Chiudi con una frase di cura, come quella che diresti a una piccola.',
      'Rileggi le due voci, una dopo l’altra.'
    ],
    campo: { etichetta: 'La parte che ha paura dice…', aiuto: 'Poi, sotto, che cosa risponde l’adulto?' },
    fonte: 'Young, Klosko e Weishaar, Schema Therapy; Schema Therapy with Couples'
  },
  {
    titolo: 'Verificare i fatti quando un messaggio tarda',
    sotto: 'Che cosa so, che cosa penso, che cos’altro può essere.',
    testo: [
      'Nella DBT c’è un’abilità che si chiama «verificare i fatti» (Check the facts): quando un’emozione è forte, la mente parte con una storia, e la storia sembra la realtà. Prima di crederle, la si controlla.',
      'Con poca rete, un messaggio che tarda è quasi la regola. Il fatto è uno solo: il messaggio non è arrivato. Tutto il resto, «si è dimenticata di me», «si sta allontanando», è un’interpretazione.',
      'Le interpretazioni non sono vietate. Sono solo una delle spiegazioni possibili, e di solito non la più probabile.'
    ],
    pratica: [
      'Scrivi il fatto, in una riga, senza aggettivi.',
      'Scrivi che cosa stai pensando che significhi.',
      'Trova altre tre spiegazioni possibili, anche noiose: niente rete, batteria scarica, una giornata lunga.',
      'Chiediti: se un’amica mi raccontasse questa cosa, che cosa le direi?',
      'Guarda come si è mosso l’emozione.'
    ],
    campo: { etichetta: 'Il fatto è…', aiuto: 'E che cosa mi sto raccontando? Quali altre spiegazioni ci sono?' },
    fonte: 'Marsha Linehan, DBT Skills Training Handouts: regolazione delle emozioni'
  },
  {
    titolo: 'Forse pensa a te anche quando non scrive',
    sotto: 'Tre ipotesi, nessuna certezza.',
    testo: [
      'La terapia basata sulla mentalizzazione (Bateman e Fonagy) parte da un’idea semplice: gli altri hanno una mente, e noi la vediamo solo da fuori. Possiamo fare delle ipotesi su che cosa stanno vivendo, ma non leggerla con certezza.',
      'Quando {nome} non scrive, la mente tende a riempire il vuoto con un’idea sola e dolorosa. Provare ad avere più ipotesi, contemporaneamente, allarga il campo.',
      'Una di queste ipotesi può essere: sta facendo strada, è stanca, pensa a me e non ha segnale. Non è una bugia confortante: è una delle possibilità vere.'
    ],
    pratica: [
      'Immagina {nome} in questo momento: dov’è, che cosa fa, che cosa sente nel corpo.',
      'Scrivi tre ipotesi diverse su che cosa sta vivendo.',
      'Una almeno deve essere gentile verso di te.',
      'Ricorda che sono ipotesi: puoi tenerle in mano senza scegliere.',
      'Respira, e poi lasciale andare.'
    ],
    campo: { etichetta: 'Tre ipotesi su di lei', aiuto: 'Che cosa potrebbe stare vivendo adesso?' },
    fonte: 'Bateman e Fonagy, Mentalization-Based Treatment'
  },
  {
    titolo: 'Prepararsi ai giorni con poco segnale',
    sotto: 'Immagina il momento difficile, e decidi prima che cosa farai.',
    testo: [
      'Nella DBT si chiama «Cope ahead», cioè «affrontare in anticipo». Si sceglie una situazione difficile che sai che arriverà, la si immagina con cura, e si decide già adesso come ti comporterai.',
      'Qui la situazione è facile da prevedere: ci saranno giorni con poco o niente segnale, e ci sarà un momento, magari la sera, in cui la mancanza si farà acuta.',
      'Non serve prevedere tutto. Basta un piano piccolo e vero, scritto adesso che stai bene abbastanza da pensarci.'
    ],
    pratica: [
      'Immagina il momento più difficile dei prossimi giorni: ora, luogo, che cosa senti.',
      'Scegli due cose concrete che farai: una per il corpo, una per la mente.',
      'Immaginati mentre le fai, con calma, e vedi come finisce.',
      'Scrivi il piano in una riga e tienilo dove lo ritrovi.'
    ],
    campo: { etichetta: 'Se arriva il momento difficile, io…', aiuto: 'Una cosa per il corpo, una per la mente.' },
    fonte: 'Marsha Linehan, DBT Skills Training Handouts: Cope Ahead'
  },
  {
    titolo: 'Il silenzio non è un messaggio',
    sotto: 'Il silenzio è un posto, non un messaggio.',
    testo: [
      'Quando non senti {nome}, il silenzio sembra dirti qualcosa. Ma il silenzio è un luogo dove lei è, senza rete, senza telefono, con il suo respiro e i suoi passi. Non è una risposta rivolta a te.',
      'Accettare con radicalità, in questo caso, vuol dire: «Adesso non c’è segnale. È così.» Non significa che ti piaccia, né che non ti manchi. Significa smettere di litigare con un fatto che non puoi cambiare.',
      'Il dolore resta, ma si toglie il secondo strato: la lotta contro la realtà.'
    ],
    pratica: [
      'Dì ad alta voce: «Non c’è segnale. È così.»',
      'Nota dove nel corpo si stringe la lotta: spalle, mascella, stomaco.',
      'Ammorbidisci quel punto, anche solo un po’.',
      'Aggiungi: «Mi manca, ed è comprensibile.»',
      'Se vuoi, apri la pagina sull’accettazione radicale.'
    ],
    campo: null,
    fonte: 'Marsha Linehan, DBT Skills Training Handouts: tolleranza della sofferenza',
    vai: '#accettare'
  },
  {
    titolo: 'Qualcosa di tuo',
    sotto: 'Un piccolo progetto per questi giorni.',
    testo: [
      'Nella DBT si chiama «Build mastery»: fare ogni giorno una cosa che ti dà la sensazione di saperla fare, una cosa piccola ma che porti a termine. Aiuta l’umore perché ti ricorda che sei capace, anche mentre aspetti.',
      'La lontananza lascia spazio e, se non lo riempi tu, lo riempie l’attesa. Un progetto tuo non ti distrae da {nome}: ti restituisce a te stessa.',
      'Deve essere abbastanza piccolo da riuscire anche in una sera storta.'
    ],
    pratica: [
      'Scegli una cosa da fare in questi giorni: cucinare un piatto, riordinare un cassetto, un disegno.',
      'Dividila in passi da dieci minuti.',
      'Fai il primo passo adesso, anche solo mezzo.',
      'Alla fine, nota che l’hai fatto.'
    ],
    campo: { etichetta: 'Il mio piccolo progetto', aiuto: 'Che cosa vuoi portare a termine nei prossimi giorni?' },
    fonte: 'Marsha Linehan, DBT Skills Training Handouts: Build Mastery'
  },
  {
    titolo: 'Il corpo che si calma',
    sotto: 'I cinque sensi come porta d’ingresso.',
    testo: [
      'Quando la mancanza si fa forte, il corpo è in allarme: respiro corto, stomaco chiuso. Non lo calmi ragionando. Lo calmi parlandogli nella sua lingua, cioè quella dei sensi.',
      'Nella DBT questa è una delle abilità per attraversare i momenti duri: usare vista, udito, olfatto, gusto e tatto per dire al corpo che adesso, qui, è al sicuro.',
      'Se hai un oggetto che ricorda {nome}, un odore o una stoffa, è un buon alleato: i sensi la portano subito vicina.'
    ],
    pratica: [
      'Vista: guarda qualcosa di bello, per un minuto.',
      'Udito: una musica calma o il silenzio della stanza.',
      'Olfatto: l’oggetto che la ricorda, o un tè.',
      'Tatto: una coperta, acqua tiepida sulle mani.',
      'Resta con uno solo, il più piacevole, per due minuti.'
    ],
    campo: { etichetta: 'Che cosa mi calma di più', aiuto: 'Quale senso, e quale cosa precisa?' },
    fonte: 'Marsha Linehan, DBT Skills Training Handouts: tolleranza della sofferenza'
  },
  {
    titolo: 'Metà strada',
    sotto: 'Le sere già passate sono prove.',
    testo: [
      'Sei più o meno a metà. Guarda indietro: ci sono sere che avevi paura di non reggere, e le hai attraversate. Non perfette, non senza lacrime, ma attraversate.',
      'È un fatto, e conta più delle paure. La mente riparte da zero ogni sera, come se non sapesse niente; tu invece hai una storia, di pochi giorni, che dice «ce la faccio».',
      'E c’è un altro fatto: il legame con {nome} non si è consumato. La costanza di un legame non dipende dal sentirlo a ogni ora.'
    ],
    pratica: [
      'Ripensa alla sera più dura finora.',
      'Scrivi che cosa ti ha aiutata, anche una cosa minima.',
      'Scrivi una cosa che hai imparato di te.',
      'Dì a te stessa: «Ne ho già attraversate.»'
    ],
    campo: { etichetta: 'La sera più dura, e che cosa mi ha aiutata', aiuto: 'Anche una cosa piccola vale.' },
    fonte: 'John Bowlby, Una base sicura'
  },
  {
    titolo: 'Quando arriva la spinta a cercarla subito',
    sotto: 'Non è sbagliato sentirla. Si può scegliere che cosa farne.',
    testo: [
      'A volte la mancanza diventa una spinta: scrivere a raffica, chiamare dieci volte, chiedere di nuovo se va tutto bene. Nelle coppie succede spesso uno schema che Lachkar descrive: più una cerca, più l’altra si ritira, e più l’altra si ritira, più si cerca.',
      'Non c’è niente da giudicare. La spinta è paura che cerca sollievo. Ma con poca rete, i messaggi a raffica rischiano di arrivare tutti insieme, pesanti.',
      'L’azione opposta, nella DBT, è fare con calma il contrario di quello che l’impulso chiede: aspettare, e fare una cosa gentile verso di te.'
    ],
    pratica: [
      'Nota la spinta e dille: «Ti vedo.»',
      'Chiediti: che cosa voglio davvero? Sentirmi al sicuro.',
      'Scrivi il messaggio, ma non mandarlo: lascialo in bozza.',
      'Fai qualcosa per venti minuti: una doccia, una camminata, un tè.',
      'Poi rileggi: se serve, manda un solo messaggio, breve e caldo.'
    ],
    campo: { etichetta: 'Il messaggio che avrei voluto mandare', aiuto: 'Scrivilo qui, senza mandarlo. Poi guarda come lo senti dopo.' },
    fonte: 'Marsha Linehan, DBT Skills Training Handouts: azione opposta; Joan Lachkar, terapia di coppia'
  },
  {
    titolo: 'Non sei sola',
    sotto: 'La solitudine si regge meglio a piccole dosi, e con aiuto.',
    testo: [
      '{nome} è lontana, ma non è l’unica persona della tua vita. Ci sono amiche, familiari, persone che ti vogliono bene, e probabilmente non sanno quanto è dura, se non lo dici.',
      'Chiedere aiuto non vuol dire pesare. Vuol dire dare a qualcuno la possibilità di esserci. A volte basta una telefonata breve, un caffè, una passeggiata insieme.',
      'La solitudine lunga è la più difficile. A piccole dosi, con qualcuno ogni tanto, si regge molto meglio.'
    ],
    pratica: [
      'Scrivi i nomi di due o tre persone che potresti contattare.',
      'Scegline una, e decidi come: messaggio, chiamata, invito.',
      'Scrivile adesso, con una frase semplice: «Ti va di sentirci?»',
      'Se non ti risponde subito, non è un segnale su di te: prova con un’altra.'
    ],
    campo: { etichetta: 'Le persone vicine a cui posso scrivere', aiuto: 'Anche solo due nomi.' },
    fonte: 'Marsha Linehan, DBT Skills Training Handouts: efficacia interpersonale'
  },
  {
    titolo: 'Quando torna il segnale',
    sotto: 'Accogli il messaggio, e di’ che cosa è mancato.',
    testo: [
      'Quando arriva un messaggio di {nome} dopo giorni di silenzio, possono succedere due cose: sollievo, o rabbia che esce fuori. Tutte e due sono normali, e anche tutte e due insieme.',
      'Se la rabbia c’è, nominala per te prima di rispondere. Poi puoi dire che cosa ti è mancato, senza accusare: «Mi è mancato sentirti» è una frase che apre, mentre «Sei sparita» chiude.',
      'La DBT offre due guide: GIVE, per restare in relazione (gentile, interessata, che convalida, con tono rilassato), e un DEAR MAN morbido per chiedere quello che ti serve.'
    ],
    pratica: [
      'Respira prima di rispondere.',
      'Comincia da qualcosa di vero e caldo: «Che bello leggerti.»',
      'Di’ che cosa ti è mancato, in prima persona.',
      'Chiedi una cosa piccola: un messaggio breve a una certa ora, se possibile.',
      'Chiudi con un grazie.'
    ],
    campo: { etichetta: 'Che cosa mi è mancato e che cosa vorrei dirle', aiuto: 'Scrivilo in prima persona, con parole gentili.' },
    fonte: 'Marsha Linehan, DBT Skills Training Handouts: efficacia interpersonale (GIVE, DEAR MAN)'
  },
  {
    titolo: 'Preparare il ritorno',
    sotto: 'Il primo incontro può essere strano. È normale.',
    testo: [
      'Dopo una lontananza, il ritorno non è sempre un film. Si può essere stanche, impacciate, un po’ estranee per un’ora. Succede anche quando ci si vuole bene.',
      'Se te lo aspetti, non lo prendi come un segno che qualcosa è cambiato. Puoi dirti: «È un riavvicinamento, ci vuole un po’.»',
      'Aspettative gentili vuol dire lasciare spazio a tutte e due: lei ha vissuto cose che tu non hai visto, e tu altrettante che lei non ha visto.'
    ],
    pratica: [
      'Immagina il primo incontro, con calma, anche goffo.',
      'Scrivi che cosa speri, e che cosa può andare diversamente.',
      'Decidi un piccolo gesto per accoglierla: una tisana, una luce calda.',
      'Dì a te stessa: «Non deve essere perfetto.»'
    ],
    campo: { etichetta: 'Come vorrei accoglierla', aiuto: 'Un gesto piccolo, e un’aspettativa gentile.' },
    fonte: 'Marsha Linehan, DBT Skills Training Handouts: Cope Ahead'
  },
  {
    titolo: 'Il ritorno alla base',
    sotto: 'Sei arrivata alla fine, e ci sei arrivata tu.',
    testo: [
      'Sono passate quattordici sere. Alcune leggere, altre pesanti, tutte attraversate. Quello che hai fatto non è poco: hai tenuto un legame vivo da lontano, senza che fosse sempre confermato.',
      'Bowlby direbbe che la base sicura si è dimostrata tale: lei è partita, ha esplorato, e torna. E anche tu hai esplorato, un pezzo di te che non conoscevi.',
      'Tra le cose che hai scritto in questi giorni, e quelle che hai pensato, ce ne sono alcune da raccontare a {nome}.'
    ],
    pratica: [
      'Rileggi le «Cose da raccontarle» che hai messo da parte.',
      'Scegli le tre che ti stanno più a cuore.',
      'Pensa a una cosa che vuoi dirle e una che vuoi sentirti dire.',
      'Concediti un respiro lungo: ce l’hai fatta.'
    ],
    campo: null,
    fonte: 'John Bowlby, Una base sicura'
  }
];

window.Marsa.LontananzaTesti = {
  prima: 'Hai importato il pacchetto prima dell’inizio. La prima busta si apre {quando}: fino ad allora non c’è niente da fare, solo da sapere che è pronta.',
  segnale: {
    buono: 'Oggi c’è segnale: bene, godilo senza metterci aspettative extra. Può cambiare, e va bene lo stesso.',
    poco: 'Oggi il segnale è poco. Un messaggio che tarda è quasi sempre la rete, non un messaggio su di te.',
    nessuno: 'Oggi non c’è segnale. Il silenzio è il posto dove {nome} si trova, non te. Non dice niente su di voi.'
  },
  busta: {
    chiusa: 'Questa busta è per un altro giorno: {nome} l’ha preparata per quando sarà il momento. Per ora resta chiusa.',
    apri: 'Apri la busta di oggi',
    sos: 'Una busta di {nome} per quando la senti lontanissima'
  },
  raccontare: {
    titolo: 'Cose da raccontarle',
    aiuto: 'Quando ti viene in mente qualcosa che vorresti dire a {nome}, scrivilo qui. Lo leggerete insieme quando torna.',
    vuoto: 'Ancora niente. Quando ti viene un pensiero per lei, mettilo qui: così non lo perdi.'
  },
  ritorno: 'Oggi {nome} torna. Qualunque cosa succeda nel primo incontro, goffa o dolce, va bene. Prenditi il tempo che serve.',
  dopo: 'Quando vi sentite pronte, leggete insieme le cose da raccontarle: possono essere un buon modo per ricominciare a parlare.'
};
