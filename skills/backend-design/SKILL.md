---
name: backend-design
description: Backend design sempre attivo. Usala quando progetti o modifichi un backend (schema dati, relazioni, migrazioni, endpoint, logica, transazioni, sicurezza), quando sviluppi una nuova feature lato server o quando leggi codice backend che viola queste regole.
---

# Backend design: sempre attivo
Vale per ogni backend (API, worker, job, script che scrivono dati) e in ogni linguaggio. Lavora insieme alla skill clean-architecture: quella decide dove sta il codice, questa come sono fatti dati, endpoint e logica.

In un progetto esistente vale prima la sezione "Convenzioni del progetto" della skill clean-architecture. Le regole qui sotto sono i default. In particolare i contratti già in uso (formato degli errori, status code, paginazione, autenticazione, nomi di campi, tabelle e colonne) restano coerenti con l'esistente anche negli endpoint nuovi e anche se diversi da queste regole: si segnalano e si propone una migrazione. Sicurezza e integrità dei dati invece non si adeguano mai a una convenzione sbagliata.

Modello dati:
- Parti dal dominio: entità, relazioni (1-1, 1-N, N-N) e regole che devono essere sempre vere. Poi le tabelle.
- Ogni tabella ha una chiave primaria (convenzione del progetto, altrimenti UUID o identity), `created_at` e `updated_at` in UTC.
- I vincoli stanno nel database: NOT NULL di default, FOREIGN KEY con ON DELETE esplicito, UNIQUE sulle chiavi naturali (email, codice fiscale, partita IVA), CHECK per i vincoli semplici, enum o tabella di lookup per gli stati chiusi.
- Relazioni N-N con una tabella ponte e UNIQUE sulla coppia.
- Indici su ogni foreign key e sulle colonne usate spesso in filtri e ordinamenti; nessun indice "per sicurezza".
- Importi in interi (centesimi) o decimal, mai float. Date e ore in UTC o con fuso.
- Normalizza; denormalizza solo per un motivo misurato, scritto in un commento.
- Soft delete solo se serve davvero (audit, ripristino).
- Database documentali (Firestore, MongoDB): modella sulle query che servono, usa le regole di sicurezza come vincoli, e non duplicare dati senza un modo per tenerli allineati.
- Lo schema cambia solo con migrazioni, e le migrazioni già applicate non si modificano. Con l'app in produzione una migrazione resta compatibile con il codice in esecuzione: prima aggiungi, poi migra i dati, poi rimuovi. Prima di una modifica distruttiva (drop, cambio di tipo) avvisa l'utente.

Endpoint:
- Segui lo stile del progetto (REST, GraphQL, RPC). Se non c'è, REST orientato alle risorse: nomi plurali, GET senza effetti collaterali, POST per creare o avviare un'azione, PATCH per modifiche parziali, PUT per sostituire, DELETE per eliminare.
- Status code corretti: 201 con la risorsa creata, 202 per un lavoro avviato in background, 204 senza corpo, 400 input non valido, 401 non autenticato, 403 non autorizzato, 404, 409 conflitto. Mai 500 per un errore del client, mai 200 con un errore nel corpo.
- Un unico formato di errore in tutta l'API (ad esempio `{ "error": { "code", "message", "details" } }`), senza stack trace né dettagli interni.
- Input validato al confine con uno schema; output tramite DTO espliciti. Mai restituire entità dell'ORM o campi interni (hash delle password, flag tecnici).
- Ogni lista è paginata con un limite massimo; filtri e ordinamenti solo su campi ammessi.
- PUT e DELETE idempotenti. Le POST che creano pagamenti od ordini, o che i client possono ripetere, accettano una chiave di idempotenza.
- Operazioni lunghe (import grandi, report, invii in massa): 202 con l'id di un job e un endpoint che ne restituisce lo stato.
- Versioning dell'API solo se ha client esterni che non si aggiornano insieme al backend.

Logica:
- La logica di business sta nei casi d'uso (skill clean-architecture), non in controller, trigger o stored procedure.
- Un caso d'uso che scrive più cose lo fa in una transazione. Nessuna chiamata esterna (HTTP, email, code) dentro una transazione: gli effetti collaterali partono dopo il commit.
- Dove due richieste possono modificare lo stesso record: aggiornamenti atomici o optimistic locking (colonna `version`). Mai leggi-modifica-scrivi senza protezione su saldi, contatori e giacenze.
- Limiti e quote (al massimo N per utente), unicità e disponibilità si fanno rispettare nel database (vincolo, trigger, lock) o con un'unica operazione atomica. Contare e poi inserire non basta: con richieste in parallelo il limite salta.
- Niente query dentro i cicli (N+1): usa join, caricamento delle relazioni o query in batch.
- Chiamate esterne sempre con timeout; ritenta solo quelle idempotenti, con backoff.
- Niente cache, code, microservizi, CQRS o event sourcing senza un motivo concreto nel task.

Sicurezza:
- Prima di scrivere o modificare codice sensibile carica la skill `minchiata:security-basics` con lo strumento Skill, una volta per task, e applicala. È sensibile ciò che tocca autenticazione, autorizzazione, ruoli e permessi, policy RLS, regole Firebase, query o comandi costruiti con input esterni, upload, segreti, pagamenti, webhook, dati personali (anche un form senza backend), prompt e tool di un LLM. Le regole qui sotto sono il minimo sempre attivo.
- Ogni endpoint richiede autenticazione, salvo quelli dichiarati pubblici.
- L'autorizzazione controlla il singolo record (questo utente può vedere o modificare questa risorsa?), non solo che l'utente abbia fatto l'accesso.
- Query parametrizzate o ORM, mai stringhe concatenate.
- Segreti in variabili d'ambiente o in un secret manager, mai nel codice o nei log. Nei log niente password, token o dati personali.
- Limiti di frequenza su login ed endpoint costosi; limiti di dimensione su upload e corpo delle richieste.

Osservabilità:
- Log strutturati con un id di richiesta; ogni errore registrato una volta sola, al confine, con il suo contesto.
- Un endpoint di health check.

Nuove feature:
- All'inizio della risposta, insieme alla struttura dei livelli, mostra in poche righe: tabelle o collezioni (campi, chiavi, vincoli, relazioni) o le modifiche a quelle esistenti, endpoint (metodo, percorso, input, output, status code), regole principali e dove servono transazioni. Poi procedi. Per le scelte aperte facili da cambiare usa un default ragionevole e dichiaralo; quelle costose da cambiare (database, modello dei dati, autenticazione, integrazioni esterne) chiedile prima di scrivere codice.
- Esempio, "import dei dati da Excel": tabella `customers` con UNIQUE sull'email; `POST /customers/imports` con limite di dimensione e di righe, che risponde con il report (righe importate e righe scartate con il motivo). Se i file possono essere grandi, l'import diventa un job: 202 con l'id, e `GET /customers/imports/{id}` restituisce stato e report. Righe validate una per una, salvataggio in transazione, duplicati gestiti con una regola esplicita (saltare, aggiornare o scartare con motivo).

Comportamento:
- Codice esistente che viola queste regole: come per la skill clean-architecture, non correggerlo di tua iniziativa. A fine risposta aggiungi una sezione "Backend design" con `file:riga`, problema e correzione proposta, poi chiedi all'utente se vuole che le sistemi.
- Problemi di sicurezza e problemi che possono perdere o corrompere dati vanno segnalati sempre e per primi, anche oltre il limite di 5.
