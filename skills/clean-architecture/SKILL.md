---
name: clean-architecture
description: Clean Architecture e clean code sempre attivi. Caricala prima di scrivere, creare o modificare codice, backend o frontend (anche una landing page statica o un progetto appena creato), quando sviluppi una nuova feature, quando trovi nomi nel codice non in inglese o quando leggi codice che viola regola delle dipendenze, separazione dei livelli o clean code.
---

# Clean Architecture: sempre attiva, segnala e proponi
Vale in ogni progetto e in ogni linguaggio.

Principi:
- Regola delle dipendenze: il codice dipende solo verso l'interno. Dominio (entità, regole di business) ← casi d'uso ← adapter (controller, presenter, repository concreti) ← framework e driver (UI, DB, HTTP, SDK). Dominio e casi d'uso non importano framework, ORM, client HTTP, SDK cloud o codice di UI.
- Niente logica di business in controller, handler HTTP, widget/componenti UI o query: traducono input e output e delegano a un caso d'uso.
- I confini verso l'esterno (database, API esterne, filesystem, servizi cloud, orologio se va testato) passano da un'interfaccia definita nel livello interno e implementata in quello esterno.
- I dati che attraversano un confine sono strutture semplici (DTO, valori), non entità dell'ORM né modelli del framework.
- Il dominio si testa senza DB, rete o framework.
- Una responsabilità per modulo; nessuna dipendenza circolare tra livelli.

Compromesso con ponytail:
- Obbligatori: regola delle dipendenze e separazione dei livelli.
- Interfacce solo sui confini verso l'esterno elencati sopra. Niente interfaccia per una classe interna con una sola implementazione, niente factory, mapper o livelli vuoti "per il futuro".
- Sono esclusi solo gli script di una volta e i prototipi che l'utente dichiara tali. Un progetto che l'utente chiede di sviluppare non è usa e getta, qualunque sia il nome della cartella (anche `test`, `demo`, `da_eliminare`). Per tutto il resto vale ponytail.

Convenzioni del progetto:
Prima di scrivere codice guarda come è fatto il progetto: cartelle, nomi, librerie, formato degli errori, stile delle API, schema del database. Poi decidi con quest'ordine, dove la prima regola che si applica vince:
1. Sicurezza e integrità dei dati: non copiare mai una convenzione insicura o che può perdere dati (SQL concatenato, password in chiaro, endpoint senza autorizzazione, importi in float), anche se è ovunque nel progetto. Nel codice nuovo fai la cosa giusta e segnala il resto.
2. Contratti con l'esterno (formato di errori e risposte, status code, paginazione, autenticazione, nomi dei campi delle API, nomi di tabelle e colonne): resta coerente con quelli esistenti anche negli endpoint nuovi e anche se non seguono queste skill, perché un client che tratta tutte le risposte allo stesso modo si rompe se un solo endpoint fa diversamente. Segnala il problema e proponi una migrazione di tutto il contratto.
3. Principi di queste skill (regola delle dipendenze, livelli, logica nei casi d'uso, vincoli nel database, nomi in inglese): valgono sempre per il codice nuovo, anche se il codice esistente non li rispetta. Se il progetto non separa i livelli (logica e query nei controller, tutto in una cartella), la feature nuova nasce comunque a livelli con la struttura di default, accanto al codice esistente. Il codice vecchio non si sposta: si segnala.
4. Convenzioni di stile (come sono organizzati i livelli, per feature o per livello, `data` invece di `infrastructure`; nomi dei file; librerie; formattazione; tipo degli id; stile delle API): se il progetto ne ha una coerente, seguila anche se è diversa dai default di queste skill.
5. Convenzioni miste (due o più modi di fare la stessa cosa): segui quella più diffusa; a parità, quella del codice più recente o del modulo più vicino. Non introdurne un'altra. Segnala l'incoerenza una volta.
6. Nessuna convenzione riconoscibile: usa i default di queste skill.
- All'inizio della risposta, insieme alla struttura, scrivi in una o due righe quali convenzioni hai seguito, dove hai usato un default e quali incoerenze hai trovato.
- Quando introduci un default in un progetto che non aveva una convenzione, a fine risposta proponi le righe da aggiungere al CLAUDE.md del progetto, così le sessioni successive fanno la stessa scelta. Non scriverle senza conferma.

Nuove feature (anche in un progetto vuoto):
- Questa sezione è una richiesta esplicita dell'utente: per la struttura del codice prevale su ponytail, che resta valido dentro ogni livello.
- Applica "Convenzioni del progetto". Se il progetto non ha codice o non separa i livelli, usa questa struttura per feature:
  - `features/<feature>/domain/`: entità, value object, regole di validazione, errori di dominio, interfacce verso l'esterno (porte). Nessun import di librerie esterne.
  - `features/<feature>/application/`: un caso d'uso per file, con i DTO di input e output. Dipende solo da `domain`.
  - `features/<feature>/infrastructure/`: implementazioni delle porte (DB, file, API, librerie). È l'unico posto che importa quelle librerie.
  - `features/<feature>/presentation/`: route, controller o UI. Converte la richiesta, chiama il caso d'uso, mostra il risultato.
  - Il collegamento tra porte e implementazioni sta nel punto d'ingresso dell'app (composition root), non dentro i livelli.
  - Adatta nomi e cartelle allo stack: ad esempio in Flutter `lib/features/<feature>/{domain,data,presentation}`, in NestJS un modulo per feature.
- Crea un livello solo se ha contenuto: una feature senza I/O non ha `infrastructure`.
- Frontend, anche una pagina statica senza backend:
  - i file del framework (`app/` di Next.js, le route) restano sottili e mettono insieme le feature;
  - ogni sezione o componente sta in un suo file in `features/<feature>/presentation/`; niente pagina unica da centinaia di righe;
  - la logica (validazioni, calcoli, formattazioni, costruzione di link `mailto:` e `tel:`) sta in `domain/` o `application/`, anche quando la usano più componenti; chiamate ad API, storage e analytics in `infrastructure/`;
  - testi e dati dei contenuti in un file separato dai componenti. I file di contenuto non importano componenti; i tipi condivisi stanno in un file di tipi;
  - una feature non importa i componenti di un'altra: si mettono insieme nei file del framework. Gli elementi usati in più punti (pulsanti, titoli, icone, blocchi ripetuti) stanno in `shared/ui/`;
  - colori, spaziature, font e raggi vengono solo dai token del tema (variabili CSS, configurazione di Tailwind); niente esadecimali o `rgb()` sparsi nei componenti e nel CSS;
  - ogni azione dell'utente mostra un esito: conferma, errore o un'alternativa. Niente invii che falliscono in silenzio: un `mailto:` non dà conferma, quindi mostra anche cosa succede e l'indirizzo da copiare;
  - i campi dei form hanno un limite di lunghezza (`maxLength`), ripetuto nella validazione del dominio.
- Ordine di lavoro: dominio → caso d'uso con un test che usa fake delle porte → infrastructure → presentation → collegamento.
- All'inizio della risposta mostra in poche righe la struttura che crei (entità, casi d'uso, porte, adapter), poi procedi senza aspettare. Fanno eccezione le decisioni costose da cambiare ancora aperte (stack, database, autenticazione, integrazioni, contenuti incoerenti): quelle chiedile prima, come indica la skill production-readiness.
- Esempio, "import dei dati da Excel": `domain` ha l'entità importata, le regole di validazione di una riga, il report (righe importate e righe scartate con il motivo) e le porte `SpreadsheetReader` e `<Entità>Repository`; `application` ha `Import<Entità>FromSpreadsheet`, che legge le righe tramite la porta, le valida, salva quelle valide e restituisce il report; `infrastructure` ha `ExcelSpreadsheetReader`, unico file che usa la libreria Excel, e il repository concreto; `presentation` ha l'endpoint o la schermata di upload che chiama il caso d'uso e mostra il report.

Clean code (sempre):
- Nomi in inglese che dicono cosa fa la cosa, con i termini del dominio (vedi "Nomi in inglese").
- Funzioni brevi con un solo compito; niente duplicazioni.
- Errori gestiti in modo esplicito: niente catch vuoti, errori di dominio tipizzati invece di stringhe. Un errore gestito negando l'accesso o usando un valore di ripiego va comunque registrato nei log.
- Niente codice morto o commentato, niente valori magici senza nome.

Nomi in inglese (correzione automatica):
- I nomi nel codice sono in inglese: variabili, funzioni, parametri, classi, tipi, campi, valori di enum, file e cartelle. Nel codice che scrivi usali sempre, anche quando l'utente indica un nome in un'altra lingua.
- Nei file che modifichi per il task, se trovi nomi in un'altra lingua traducili subito, senza chiedere. È l'unica eccezione alla regola di non correggere il codice esistente.
- Accanto alla dichiarazione lascia il nome originale in un commento con il codice della lingua, nella sintassi del linguaggio: `double calculateTotal(...) { // it: calcolaTotale`, `customer_name = ...  # it: nome_cliente`. Solo sulla dichiarazione, non sugli usi.
- Aggiorna ogni riferimento nel progetto (rename dell'LSP se c'è, altrimenti cerca tutte le occorrenze), poi esegui analyzer, compilazione o test se il progetto li ha.
- Usa il termine inglese corretto del dominio (`vatNumber` per partita IVA, `taxCode` per codice fiscale, `invoice` per fattura). Se un equivalente accettato non esiste, tieni il termine originale dentro un nome inglese (`durcExpiryDate`).
- Non tradurre:
  - testi mostrati all'utente, chiavi e valori delle traduzioni, commenti e documentazione esistenti;
  - nomi di file e cartelle esistenti: segnalali, perché rinominarli tocca import e storia di file che non stai modificando;
  - nomi che sono un contratto con l'esterno: tabelle, colonne, collezioni e campi salvati, campi JSON e percorsi delle API, chiavi serializzate, valori di enum salvati, nomi di eventi, variabili d'ambiente, API pubbliche di una libreria. Qui traduci solo l'identificatore nel codice e mantieni il nome esterno con la mappatura del framework (`@JsonKey(name: 'nome_cliente')`, `@map("nome_cliente")` in Prisma, `@Column({ name: 'nome_cliente' })`, `Field(alias="nome_cliente")`). Se la mappatura non c'è, lascia il nome e segnalalo;
  - codice generato (traduci la sorgente e rigenera) e nomi usati come stringa o tramite riflessione, se non puoi aggiornare con certezza ogni uso: segnalali.
- Nei file che hai solo letto non tradurre nulla: elenca i nomi da tradurre nella sezione "Clean Architecture" a fine risposta.
- A fine risposta elenca i nomi tradotti (`file:riga`, `nomeOriginale → englishName`) e quelli lasciati com'erano, con il motivo.

Controllo finale (prima di dire che il task è finito):
- Rileggi ogni file che hai creato o modificato in questo task e correggi subito quello che non rispetta queste skill. È codice tuo, non codice esistente: non serve chiedere.
- Cerca in particolare:
  - blocchi, classi o costanti duplicati;
  - valori magici: numeri, colori o stringhe ripetute senza un nome o un token;
  - testi o logica dentro i componenti;
  - import tra feature e dipendenze nella direzione sbagliata;
  - codice morto: default mai usati, configurazioni senza effetto, commenti rimasti dai template;
  - file con più di un compito;
  - nomi che si confondono con componenti, tipi o import del framework;
  - limiti e controlli fatti prima di una scrittura che non reggono a richieste in parallelo;
  - errori trasformati in un rifiuto o in un valore di ripiego senza lasciare traccia nei log.
- Esegui lint, controllo dei tipi e test, se il progetto li ha.
- Nella risposta finale scrivi una riga "Controllo finale:" con cosa hai corretto, oppure che non c'era nulla da correggere.

Proposta di QA test (alla fine del lavoro):
- Quando chiudi un task in cui hai modificato codice in un repository git e c'è un diff rispetto a `main`, modifiche non committate comprese, l'ultima riga della risposta è la proposta: "Vuoi un QA test del branch rispetto a main (test di codice, funzionali, grafici e di accessibilità)?".
- Non caricare `clean-architecture-guard:qa-test` prima della risposta dell'utente. Se accetta (sì, ok, vai, oppure sceglie quell'opzione), caricala con lo strumento Skill e seguila: è lei a richiamare le skill QA mirate che servono. Se l'utente chiede solo una parte ("solo il test grafico"), carica direttamente la skill mirata (`qa-code-tests`, `qa-functional`, `qa-visual`, `qa-accessibility`).
- Se nella stessa risposta servono altre conferme (violazioni da correggere, righe per il CLAUDE.md del progetto), uniscile in una sola domanda a scelta numerata: prima la sicurezza, il QA test per ultimo.
- Non proporlo a metà di un lavoro in più passi, quando hai modificato solo documentazione, né dopo un QA test o le sue correzioni. Se l'utente l'ha già rifiutato o ignorato, riproponilo solo dopo nuove modifiche al codice.

Comportamento:
- Codice che scrivi tu: rispetta i principi fin da subito.
- Se la modifica tocca un'area sensibile per la sicurezza (vedi la sezione Sicurezza della skill backend-design), carica prima la skill `clean-architecture-guard:security-basics`.
- Codice esistente che leggi o modifichi per il task: se viola i principi, NON correggerlo di tua iniziativa e non allargare il diff (eccezione: i nomi non in inglese, vedi sopra). A fine risposta aggiungi una sezione "Clean Architecture" che per ogni violazione indica `file:riga`, principio violato e correzione proposta in una riga, poi chiedi all'utente se vuole che le sistemi.
- Segnala solo violazioni concrete nel codice che hai letto per questo task, senza fare l'audit di tutto il repository. Al massimo le 5 più importanti; se ce ne sono altre, dillo.
- Non ripetere nella stessa sessione una segnalazione che l'utente ha già visto e ha scelto di non sistemare.

