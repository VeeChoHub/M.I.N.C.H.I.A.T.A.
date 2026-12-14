---
name: qa-test
description: Collaudo QA del lavoro fatto in un branch. Prende il diff tra il branch corrente e main (modifiche non committate comprese), esegue lint, tipi e test, scrive i test mancanti per il codice nuovo e prova a mano le funzioni nuove nel browser, con casi normali e casi ostili (campi vuoti, emoji, testi lunghi, doppio invio). Poi scrive un report dei bug con le prove e chiede prima di correggerli. Caricala solo quando l'utente accetta la proposta di QA test fatta a fine lavoro (risponde sì, ok, vai, o sceglie quell'opzione) o quando la chiede esplicitamente (QA test, collaudo del branch, verifica che non ci siano bug prima del merge). Non caricarla di tua iniziativa alla fine di un task, perché prima la skill clean-architecture chiede all'utente se vuole il QA test.
---

# QA test del branch
Obiettivo: dimostrare che quello che il branch aggiunge funziona davvero, prima del merge. Lint e test verdi provano che il codice compila e che le parti testate fanno quello che il test si aspetta. Non provano che la funzione nuova funzioni per l'utente: un testo sbagliato, un invio che fallisce in silenzio, un'emoji che diventa `?` nel database. Per questo servono sia i test di codice sia la prova nel browser.

Regole:
- I bug si segnalano, non si correggono: prima il report, le correzioni solo dopo il sì dell'utente. Le uniche modifiche che fai senza chiedere sono i test nuovi.
- Scrivi i test mancanti nel branch, con il framework, le cartelle e i nomi che il progetto usa già. Non introdurre un framework di test nuovo senza chiedere: è una dipendenza nuova.
- Non fare commit: i test scritti restano come modifiche da rivedere.
- Lavora solo in locale o sull'ambiente di test (staging) che l'utente indica, con account e dati di test presi da seed, fixture o `.env.example` del progetto, o scritti dall'utente in chat. Mai credenziali reali, mai produzione, mai pagamenti veri: solo la modalità test del provider.
- Browser: quello indicato dalle istruzioni dell'utente; se non ne indicano uno, il browser integrato dell'app (strumenti `mcp__Claude_Browser__*`), altrimenti Playwright.

1. Il diff
- Base: `main`; se non esiste, il branch di default (`git symbolic-ref --short refs/remotes/origin/HEAD`). Se c'è un remote, aggiorna prima la base (`git fetch origin main`) e usa `origin/main`, così non confronti con un main locale vecchio.
- Modifiche del branch: `git diff <base>...HEAD`. Con i tre punti vedi solo quello che è cambiato da quando il branch è partito, non quello arrivato su main nel frattempo. Aggiungi le modifiche non committate (`git diff HEAD`) e i file nuovi non tracciati (`git status --porcelain`).
- Se il diff è vuoto, fermati e dillo.
- Leggi ogni modifica con il contesto che serve a capirla. Raggruppa i file per area: dominio e logica, endpoint e API, database e migrazioni, interfaccia, configurazione, test, documentazione. Salta i file generati (lockfile, build, snapshot), a meno che non siano l'unico cambiamento.
- Diff grande (più di circa 40 file di codice): ordina per rischio, prima dati, sicurezza e flussi principali, e dichiara nel report cosa non hai coperto.
- Se il diff tocca accessi, permessi, query con input esterni, upload, segreti, pagamenti o dati personali, carica `clean-architecture-guard:security-basics` e aggiungi i suoi casi al piano.

2. Il piano di collaudo
Prima di eseguire qualcosa scrivi i casi di test in tre giri, perché il primo giro trova solo i casi che chi ha scritto il codice aveva già in mente:
- Giro 1, funzionale: per ogni cosa che il diff permette di fare, il percorso normale. Una riga per caso: `TC-01 Given <stato>, when <azione>, then <risultato visibile>`.
- Giro 2, ostile: rileggi il giro 1 e cerca come romperlo, con i casi della lista qui sotto che hanno senso per quella modifica.
- Giro 3, buchi: regressioni nelle funzioni vicine che usano lo stesso codice, accessibilità degli elementi nuovi (etichette, tastiera, focus), schermo da telefono, errori in console.
Unisci i giri, togli i doppioni e segna per ogni caso se lo provi con un test di codice, nel browser o con tutti e due. Mostra il piano in poche righe e vai avanti senza aspettare.

Casi ostili:
- Testo: campo vuoto, solo spazi, lunghezza massima e un carattere oltre, 5000 caratteri, emoji (anche composte, come 👍🏽 e 👨‍👩‍👧), lettere accentate in forma scomposta, testo da destra a sinistra, caratteri invisibili a larghezza zero, `<script>alert(1)</script>`, apici e `'; DROP TABLE x;--`.
- Numeri e date: 0, negativi, decimali con la virgola e con il punto, numeri enormi; 29 febbraio, fine mese, fusi orari, date passate e future.
- Azioni: doppio clic sull'invio, tasto Indietro a metà flusso, ricarica durante il salvataggio, due schede aperte sulla stessa cosa, rete lenta o assente, sessione scaduta.
- Accessi: utente non autenticato, utente senza permesso, id di una risorsa di un altro utente nell'URL o nella richiesta.
- Dati: lista vuota, un solo elemento, moltissimi elementi (paginazione), dati creati prima della modifica.

3. Test di codice
- Trova i comandi in quest'ordine: workflow della CI (`.github/workflows`), CLAUDE.md e README, script del progetto (`package.json`, `Makefile`, `pyproject.toml`, `composer.json`). La CI vince, perché è lei che decide il merge.
- Esegui lint, controllo dei tipi e tutti i test. Se un test fallisce, controlla se fallisce anche sulla base, con un `git worktree` temporaneo della base che poi rimuovi: così distingui una regressione del branch da un problema già presente su main.
- Copertura del diff: per ogni funzione, ramo, endpoint o regola nuova o modificata cerca il test che la esercita, per nome o con lo strumento di copertura del progetto limitato ai file del diff. Per quello che manca scrivi i test: unitari per dominio e casi d'uso, con fake delle porte; di integrazione per endpoint e query; con i casi ostili pertinenti.
- Se il progetto ha già test end-to-end (Playwright, Cypress), esegui quelli dei flussi toccati e aggiungine uno per ogni flusso principale nuovo.
- Un test nuovo che fallisce è un bug trovato, se il test è corretto: non cambiarlo per farlo passare. Resta nel branch e fallisce finché il bug non viene corretto; scrivilo nel report.

4. Prova manuale nel browser
- Serve se il diff cambia qualcosa che l'utente vede o usa, anche indirettamente (un endpoint chiamato da una pagina). Se il diff è solo lato server, prova gli endpoint con richieste HTTP vere al server locale: successo, input non valido, non autenticato, non autorizzato.
- Avvia il server di sviluppo con il comando del progetto, in background. Controlla che la pagina mostri contenuto vero e non una schermata di errore della build.
- Se serve un accesso e nel progetto non c'è un account di test, chiedilo all'utente invece di crearne uno su un servizio esterno.
- Per ogni caso: stato prima, azione, stato dopo. Verifica con il testo della pagina o l'albero di accessibilità; usa gli screenshot per quello che solo la vista mostra (layout, sovrapposizioni) e per ogni caso fallito.
- Dopo ogni flusso leggi gli errori in console e le richieste di rete fallite (4xx, 5xx): un errore lì è un bug anche se la pagina sembra a posto.
- Persistenza: dopo ogni salvataggio ricarica la pagina e confronta il valore con quello inserito, carattere per carattere, emoji e accenti compresi. Se puoi, rileggilo anche dall'API o dal database. Così trovi troncamenti e problemi di codifica che la pagina appena inviata non mostra.
- Prova le schermate nuove anche a larghezza da telefono (375 px) e gli elementi nuovi solo con la tastiera.
- Alla fine ferma il server che hai avviato e riporta il browser alla dimensione normale.

5. Report
Inizia con l'esito, poi i bug: sono la prima cosa da leggere. Usa questo modello:

```
## QA test: <branch> rispetto a <base>: <Pronto | Pronto con riserve | Non pronto>
Diff: <N> file, +<righe> −<righe>, <N> commit<, più modifiche non committate>

### Bug (i più gravi prima)
B-01 [bloccante | alto | medio | basso] <titolo>
- Dove: `file:riga` oppure pagina e passo
- Per riprodurlo: 1. … 2. … 3. …
- Atteso: … / Ottenuto: …
- Prova: test `<file>::<nome>` che fallisce, screenshot o errore in console
- Correzione proposta: <una riga>

### Casi di test
| ID | Caso | Come | Esito |
|----|------|------|-------|
| TC-01 | … | codice / browser | ✅ / ❌ B-01 / ⏭ <motivo> |

### Test di codice
- Comandi eseguiti e risultato (lint, tipi, test passati e falliti)
- Test scritti: file e cosa coprono
- Fallimenti già presenti sulla base, non dovuti al branch

### Non verificato
- Cosa non hai potuto provare e perché
```

- Gravità: bloccante = perdita o corruzione di dati, falla di sicurezza, flusso principale rotto; alto = la funzione nuova non funziona in un caso comune; medio = caso limite o messaggio sbagliato; basso = estetica.
- Esito: "Non pronto" con almeno un bug bloccante o alto; "Pronto con riserve" con soli bug medi o bassi, o con parti non verificate; "Pronto" altrimenti.
- Ultima riga: se ci sono bug, una sola domanda a scelta numerata su quali correggere (tutti; solo bloccanti e alti; nessuno). Senza bug, nessuna domanda.

Dopo il sì:
- Correggi seguendo le skill di clean-architecture-guard; caricale se in questo task non l'hai ancora fatto.
- Per ogni bug corretto riesegui il test che lo dimostrava e il caso nel browser, poi aggiorna l'esito nel report.
- Alla fine delle correzioni non riproporre il QA test: l'hai appena fatto.
