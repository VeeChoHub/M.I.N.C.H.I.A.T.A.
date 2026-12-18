<p align="center">
  <img src="assets/logo.svg" alt="Logo MINCHIATE: una grande M viola sfumata davanti a un sole al tramonto a strisce" width="320">
</p>

# MINCHIATE

**M**odules, **I**nterfaces, **N**aming, **C**lean code, **H**ardening, **I**ntegrity, **A**rchitecture, **T**esting **E**ngine.
Il plugin che non lascia passare minchiate.

Plugin per Claude Code che tiene sempre attive Clean Architecture, clean code e backend design:
- le nuove feature nascono già a livelli (domain, application, infrastructure, presentation), anche nel frontend: file del framework sottili, una sezione per file, logica e testi fuori dai componenti, colori solo dai token del tema, nessuna azione che fallisce in silenzio;
- per le applicazioni destinate alla produzione Claude chiede prima le decisioni costose da cambiare (stack, database, autenticazione, integrazioni, contenuti) e porta il progetto al livello di produzione: test, configurazione validata, CI, monitoraggio, accessibilità, privacy, documentazione;
- prima di chiudere un task Claude rilegge i file che ha scritto (duplicazioni, valori magici, testi e logica nei componenti, import tra feature, codice morto) e li corregge;
- nei progetti esistenti Claude segue le convenzioni del progetto con un ordine preciso: sicurezza e integrità dei dati prima di tutto, poi coerenza con i contratti già in uso (formato degli errori, API, database), poi i principi delle skill per il codice nuovo, poi lo stile del progetto. Se le convenzioni sono miste segue la più diffusa; se mancano usa i default e propone di registrarli nel CLAUDE.md del progetto;
- lato server, prima di scrivere codice Claude mostra schema dati (campi, chiavi, vincoli, relazioni), endpoint (metodo, percorso, input, output, status code), regole e transazioni;
- i nomi nel codice sono in inglese: nei file che Claude modifica, quelli in un'altra lingua vengono tradotti in automatico, con il nome originale in un commento accanto alla dichiarazione (`// it: calcolaTotale`). Restano invariati testi per l'utente, commenti, nomi di file e cartelle e nomi salvati o esposti all'esterno (colonne, campi JSON, API), per cui si usa la mappatura del framework;
- le altre violazioni nel codice esistente vengono segnalate a fine risposta con `file:riga` e una correzione proposta, mai corrette senza chiedere. Problemi di sicurezza e rischi di perdita di dati vengono segnalati per primi;
- alla fine di un lavoro su un branch Claude chiede se fare un QA test del diff rispetto a `main`, e lo fa solo se l'utente risponde sì.

Le regole sono in quattro skill, più cinque skill di QA test, SCATTO, bozza e revisione:
- `skills/clean-architecture/SKILL.md` (caricata prima di scrivere qualsiasi codice): livelli, anche nel frontend, regola delle dipendenze, convenzioni del progetto, nomi in inglese, clean code;
- `skills/backend-design/SKILL.md` (caricata per il lavoro lato server): modello dati e migrazioni, endpoint, logica e transazioni, sicurezza minima, log;
- `skills/security-basics/SKILL.md` (caricata quando serve): cybersecurity di base. SQL e NoSQL injection, prompt injection, autenticazione, autorizzazione e IDOR, policy RLS, regole Firebase, segreti, CORS e CSRF, upload, webhook, pagamenti. Claude la carica prima di toccare codice sensibile: accessi, permessi, query con input esterni, segreti, dati personali, prompt e tool di un LLM.
- `skills/production-readiness/SKILL.md` (caricata quando si crea un'app o una feature per la produzione e prima di dirla pronta): decisioni da chiedere prima del codice, test di unità, integrazione ed end-to-end, configurazione validata all'avvio, CI e rilascio, monitoraggio degli errori, stati e accessibilità del frontend, SEO, privacy e GDPR, README e note sulle decisioni;
- `skills/qa-test/SKILL.md` (caricata solo quando l'utente accetta la proposta di QA test a fine lavoro, o la chiede): coordina il collaudo del diff tra il branch corrente e `main`, modifiche non committate comprese. Cerca il comportamento atteso (richiesta, issue, PR, documenti; il diff solo come ultima fonte, segnalata), classifica le modifiche, scrive il piano in tre giri (normale, ostile, buchi), prepara l'ambiente una volta sola (app avviata, account di test, main avviato in un worktree per i confronti) e richiama le skill mirate che servono. Il report unisce i risultati: esito, bug ordinati per gravità con passi per riprodurli e prove, casi per area, e sempre l'elenco di ciò che non è stato verificato. I bug non vengono corretti senza il sì dell'utente. Le regole comuni (stati dei casi, forza delle prove, formato dei bug, sicurezza) sono in `skills/qa-test/references/contract.md`;
- `skills/qa-code-tests/SKILL.md`: lint, tipi e test; separa le regressioni del branch dai fallimenti già presenti su main; mappa i comportamenti cambiati ai test che li coprono, scrive quelli mancanti in ordine di criticità e prova che ogni test nuovo fallisce su main e passa sul branch; segnala i test deboli aggiunti dal branch;
- `skills/qa-functional/SKILL.md`: percorsi completi nel browser fino alle conseguenze finali, controllo della pagina dopo ogni navigazione (console, rete, rinvii al login), dati ostili (emoji, testi lunghi, apici, script), azioni ostili (doppio invio, Indietro, ricarica, due schede), persistenza dopo la ricarica, accessi senza permesso, richieste HTTP vere per le API;
- `skills/qa-visual/SKILL.md`: confronto grafico tra main e branch a 375, 768 e 1440 px e nel tema scuro, con screenshot e misure dagli stili calcolati; differenze volute e non volute, token del tema, tipografia, stati dei componenti, overflow, immagini, spostamenti del layout;
- `skills/qa-accessibility/SKILL.md`: WCAG 2.2 AA sulle pagine toccate; scansione automatica con gli strumenti del progetto su main e sul branch (solo i problemi nuovi sono bug), poi tastiera, focus, nomi e ruoli, form, contrasto calcolato, bersagli, riflusso a 320 px, movimento ridotto, messaggi dinamici;
- `skills/scatto/SKILL.md` (SCATTO, **S**imulator **C**apture of **A**ll **T**ouched **T**argets & **O**utcomes): per una revisione grafica rapida fotografa ogni schermata e funzionalità toccata dal lavoro: senza argomento quello fatto nella sessione corrente o, se non ce n'è, il diff del branch con `main` (`/scatto`); con un argomento un branch, un intervallo o una versione (`/scatto 1.1.7`). Su un'app mobile usa il simulatore iOS, iPhone e iPad in chiaro e scuro; su un progetto solo web, il browser a 1440, 1280, 768 e 375 px. Prima chiede sempre conferma dell'elenco, delle varianti (mirate o complete) e se affiancare la versione precedente. Poi fa le foto in una sessione separata su Sonnet con effort medio, a blocchi di 5-6 schermate in subagenti, salvando gli scatti senza aprirli per tenere basso il consumo, e le raccoglie in un artefatto a foglio di provini. Una revisione a blocchi cerca i difetti grafici (testi tagliati, sovrapposizioni, spaziature, contrasto, tema scuro, iPad, immagini, testi di prova): l'artefatto li elenca per gravità e li segna con riquadri numerati sopra gli scatti, con le schermate non raggiunte sempre elencate. Alla fine chiede quali difetti correggere. Alla fine dice quanti punti del limite settimanale ha usato;
- `skills/bozza/SKILL.md`: prima di sviluppare una funzionalità, un aggiornamento o un componente, ne disegna una bozza grafica su una tavola di design (artefatto canvas) da commentare e correggere (`/bozza schermata profilo`). Rispetta lo stile già presente nel progetto, usa [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) per le regole UX e le scelte nuove (se manca, chiede di installarlo globalmente), mette accanto la schermata di oggi e quella nuova, e non scrive codice dell'app finché la bozza non è approvata;
- `skills/revisione/SKILL.md`: prima di consegnare, rivede il lavoro come lo rivede il cliente (`/revisione`, `/revisione 1.1.7`, `/revisione 17` per una sola specifica). Il comportamento atteso viene da quello che il cliente ha chiesto, dal resto dell'app, dai dati veri e dalle regole di dominio, mai da quello che il codice fa oggi. Funziona anche con poco materiale: le fonti possono essere una specifica, le sole comunicazioni del cliente (email, messaggi, riunioni) o una nostra analisi funzionale, e ogni requisito dice da dove viene. Le richieste vaghe e le fonti in contrasto diventano domande per il cliente, ognuna con la nostra proposta se non risponde. Prima di aprire il codice scrive la matrice dei requisiti. Poi un revisore indipendente per area (numeri e dominio, grafica e testi, rete e concorrenza, rilascio e permessi, flussi e riconoscimento) la controlla con le lenti A-H, in subagenti coordinati da una sessione separata a contesto vuoto, perché chi ha scritto il codice non lo approva. Se il progetto ha un documento sul metodo del cliente (`LOGICA_REVISIONE_CLIENTE.md`), lo usa. Prima di partire chiede conferma delle fonti trovate, di dove sono le comunicazioni che mancano, delle aree e della prova dal vivo (in locale o sullo staging, mai in produzione), che confronta i numeri al centesimo con i file di prova (se mancano, ne prepara di finti con l'atteso calcolato a mano). Ogni punto ha dove, esempio con numeri, deve, caso di prova, prova e origine (cliente, nostra analisi, app, dati, dominio oppure nuovo). Il rapporto è un artefatto con il verdetto, la base delle fonti, i punti «Da chiudere per primi», le domande per il cliente, i test che mancano, la copertura dei requisiti e quello che non è stato provato. Non corregge niente: alla fine chiede cosa correggere e dice quanto limite settimanale ha usato.

Le skill di QA test non si attivano da sole: `qa-test` parte quando l'utente accetta la proposta a fine lavoro, le skill mirate quando le richiama `qa-test` o quando l'utente chiede solo una parte (ad esempio "fai solo il test grafico"). Anche SCATTO, bozza e revisione partono solo quando l'utente le chiede.

Il pacchetto include anche il mod `quota-tracker` (`hooks/quota-tracker/`): una barra sopra il prompt con la quota settimanale rimasta, il consumo dell'ultimo prompt, il totale di sessione e i token; `/quota` apre la cronologia per turno e `/quota-clear` la cancella. Tutto resta in locale, senza salvare prompt o conversazioni; i dettagli sono in `hooks/quota-tracker/README.md`.

Un hook `SessionStart` carica in ogni sessione un nucleo breve di regole (`hooks/session-context.md`), che impone a Claude di caricare le skill complete con lo strumento Skill prima di scrivere codice. Il nucleo deve restare breve: dei testi troppo lunghi aggiunti da un hook, Claude Code mostra al modello solo un'anteprima. Un hook `PostToolUse`, dopo ogni modifica a un file di codice, a uno schema (`.prisma`, `.graphql`) o a una migrazione (`.sql`), ricorda le regole e di caricare le skill se non è ancora stato fatto; se il file sembra sensibile (dal nome, come `auth`, `policy`, `.rules`, `.env`, o dal contenuto, come `CREATE POLICY`, `password`, `innerHTML`), ricorda anche di caricare `security-basics`. Richiede `jq`.

## Installazione

```
/plugin marketplace add VeeChoHub/minchiate
/plugin install minchiate@minchiate
```

## Aggiornamento

Da terminale, prima scarica la versione nuova del marketplace, poi aggiorna il plugin:

```bash
claude plugin marketplace update minchiate
claude plugin update minchiate@minchiate
```

Le regole nuove valgono dalla sessione successiva: chiudi e riapri Claude Code, oppure avvia una nuova sessione.

Per vedere la versione installata:

```bash
claude plugin list
```
