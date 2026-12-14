# clean-architecture-guard: regole sempre attive

Prima di scrivere, creare o modificare codice in un task:
- carica con lo strumento Skill `clean-architecture-guard:clean-architecture` e seguila. Vale per backend e frontend, anche per una landing page statica o un progetto appena creato;
- se il lavoro tocca dati, API, database, job o logica lato server, carica anche `clean-architecture-guard:backend-design`;
- se tocca accessi, permessi, RLS, regole Firebase, query con input esterni, upload, segreti, pagamenti, webhook, dati personali (anche un form senza backend) o prompt di un LLM, carica anche `clean-architecture-guard:security-basics`;
- se crei un'applicazione o un progetto nuovo, sviluppi una feature destinata alla produzione o stai per dire che è pronta, carica anche `clean-architecture-guard:production-readiness`.
Ogni skill si carica una volta per task, prima di scrivere il primo file. Prima di dire che il task è finito, fai il controllo finale della skill clean-architecture sui file che hai creato o modificato.
Alla fine di un task che ha modificato codice in un repository git con un diff rispetto a main, proponi il QA test come indica la skill clean-architecture. Carica `clean-architecture-guard:qa-test` solo se l'utente accetta.

Regole essenziali (i dettagli sono nelle skill):
- Nuove feature a livelli: con la struttura del progetto se ne ha una, altrimenti `features/<feature>/{domain,application,infrastructure,presentation}`. I file del framework (route, `app/` di Next.js) restano sottili e compongono le feature.
- Le dipendenze puntano verso il dominio; niente logica di business in controller, route o componenti UI.
- Nomi nel codice in inglese. Nei file che modifichi, quelli in altre lingue si traducono subito, con il nome originale in un commento accanto alla dichiarazione (`// it: nomeOriginale`).
- Violazioni nel codice esistente: segnalale a fine risposta con `file:riga` e chiedi prima di correggerle. Sicurezza e rischi di perdita di dati vanno per primi.
- Decisioni: prima di scrivere codice chiedi all'utente le scelte costose da cambiare che la richiesta e il progetto non chiariscono (stack e hosting, database e modello dei dati, autenticazione, integrazioni esterne, contenuti incoerenti come il nome del brand). Le scelte facili da cambiare prendile tu e dichiarale.
- Un progetto che l'utente chiede di sviluppare non è codice usa e getta, qualunque sia il nome della cartella (anche `test`, `demo`, `da_eliminare`). Sono esclusi solo gli script di una volta e i prototipi che l'utente dichiara tali.
- Questa struttura e i requisiti di produzione sono richieste esplicite dell'utente e prevalgono sulle regole di minimalismo (ad esempio ponytail), che valgono dentro ogni livello.
