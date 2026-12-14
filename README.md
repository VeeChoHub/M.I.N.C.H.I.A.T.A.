# clean-architecture-guard

Plugin per Claude Code che tiene sempre attive Clean Architecture, clean code e backend design:
- le nuove feature nascono già a livelli (domain, application, infrastructure, presentation), anche nel frontend: file del framework sottili, una sezione per file, logica e testi fuori dai componenti, colori solo dai token del tema, nessuna azione che fallisce in silenzio;
- per le applicazioni destinate alla produzione Claude chiede prima le decisioni costose da cambiare (stack, database, autenticazione, integrazioni, contenuti) e porta il progetto al livello di produzione: test, configurazione validata, CI, monitoraggio, accessibilità, privacy, documentazione;
- prima di chiudere un task Claude rilegge i file che ha scritto (duplicazioni, valori magici, testi e logica nei componenti, import tra feature, codice morto) e li corregge;
- nei progetti esistenti Claude segue le convenzioni del progetto con un ordine preciso: sicurezza e integrità dei dati prima di tutto, poi coerenza con i contratti già in uso (formato degli errori, API, database), poi i principi delle skill per il codice nuovo, poi lo stile del progetto. Se le convenzioni sono miste segue la più diffusa; se mancano usa i default e propone di registrarli nel CLAUDE.md del progetto;
- lato server, prima di scrivere codice Claude mostra schema dati (campi, chiavi, vincoli, relazioni), endpoint (metodo, percorso, input, output, status code), regole e transazioni;
- i nomi nel codice sono in inglese: nei file che Claude modifica, quelli in un'altra lingua vengono tradotti in automatico, con il nome originale in un commento accanto alla dichiarazione (`// it: calcolaTotale`). Restano invariati testi per l'utente, commenti, nomi di file e cartelle e nomi salvati o esposti all'esterno (colonne, campi JSON, API), per cui si usa la mappatura del framework;
- le altre violazioni nel codice esistente vengono segnalate a fine risposta con `file:riga` e una correzione proposta, mai corrette senza chiedere. Problemi di sicurezza e rischi di perdita di dati vengono segnalati per primi;
- alla fine di un lavoro su un branch Claude chiede se fare un QA test del diff rispetto a `main`, e lo fa solo se l'utente risponde sì.

Le regole sono in cinque skill:
- `skills/clean-architecture/SKILL.md` (caricata prima di scrivere qualsiasi codice): livelli, anche nel frontend, regola delle dipendenze, convenzioni del progetto, nomi in inglese, clean code;
- `skills/backend-design/SKILL.md` (caricata per il lavoro lato server): modello dati e migrazioni, endpoint, logica e transazioni, sicurezza minima, log;
- `skills/security-basics/SKILL.md` (caricata quando serve): cybersecurity di base. SQL e NoSQL injection, prompt injection, autenticazione, autorizzazione e IDOR, policy RLS, regole Firebase, segreti, CORS e CSRF, upload, webhook, pagamenti. Claude la carica prima di toccare codice sensibile: accessi, permessi, query con input esterni, segreti, dati personali, prompt e tool di un LLM.
- `skills/production-readiness/SKILL.md` (caricata quando si crea un'app o una feature per la produzione e prima di dirla pronta): decisioni da chiedere prima del codice, test di unità, integrazione ed end-to-end, configurazione validata all'avvio, CI e rilascio, monitoraggio degli errori, stati e accessibilità del frontend, SEO, privacy e GDPR, README e note sulle decisioni;
- `skills/qa-test/SKILL.md` (caricata solo quando l'utente accetta la proposta di QA test a fine lavoro, o la chiede): collaudo del diff tra il branch corrente e `main`, modifiche non committate comprese. Esegue lint, controllo dei tipi e test, scrive i test mancanti per il codice nuovo e prova a mano le funzioni nuove nel browser, con casi normali e ostili (campi vuoti, emoji, testi lunghi, doppio invio, accessi senza permesso) e il controllo che i dati salvati restino identici dopo una ricarica. Il risultato è un report con esito, bug ordinati per gravità con passi per riprodurli e prove, casi di test e parti non verificate. I bug non vengono corretti senza il sì dell'utente.

Un hook `SessionStart` carica in ogni sessione un nucleo breve di regole (`hooks/session-context.md`), che impone a Claude di caricare le skill complete con lo strumento Skill prima di scrivere codice. Il nucleo deve restare breve: dei testi troppo lunghi aggiunti da un hook, Claude Code mostra al modello solo un'anteprima. Un hook `PostToolUse`, dopo ogni modifica a un file di codice, a uno schema (`.prisma`, `.graphql`) o a una migrazione (`.sql`), ricorda le regole e di caricare le skill se non è ancora stato fatto; se il file sembra sensibile (dal nome, come `auth`, `policy`, `.rules`, `.env`, o dal contenuto, come `CREATE POLICY`, `password`, `innerHTML`), ricorda anche di caricare `security-basics`. Richiede `jq`.

## Installazione

```
/plugin marketplace add VeeChoHub/clean-architecture-guard
/plugin install clean-architecture-guard@clean-architecture-guard
```

## Aggiornamento

Da terminale, prima scarica la versione nuova del marketplace, poi aggiorna il plugin:

```bash
claude plugin marketplace update clean-architecture-guard
claude plugin update clean-architecture-guard@clean-architecture-guard
```

Le regole nuove valgono dalla sessione successiva: chiudi e riapri Claude Code, oppure avvia una nuova sessione.

Per vedere la versione installata:

```bash
claude plugin list
```
