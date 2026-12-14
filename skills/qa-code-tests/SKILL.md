---
name: qa-code-tests
description: Parte del QA test del branch dedicata ai test di codice. Esegue lint, controllo dei tipi e tutti i test, separa le regressioni del branch dai fallimenti già presenti su main, mappa i comportamenti cambiati nel diff ai test che li coprono, scrive i test mancanti partendo dai più critici e dimostra che ogni test nuovo fallisce su main e passa sul branch. Caricala quando la skill qa-test la richiama, o quando l'utente chiede esplicitamente solo i test di codice del branch. Non caricarla di tua iniziativa.
---

# QA test: test di codice
Obiettivo: sapere se il codice del branch è coperto da test che lo proteggono davvero, e se rompe qualcosa che prima funzionava. Conta la copertura dei comportamenti, non delle righe.

Prima leggi `../qa-test/references/contract.md` (relativo alla cartella di questa skill). Se non ti ha avviato `qa-test`, fai prima i suoi passi 1, 2 e 4 (diff, comportamento atteso, ambiente).

1. Comandi
- Trova i comandi in quest'ordine: workflow della CI (`.github/workflows`), CLAUDE.md e README, script del progetto (`package.json`, `Makefile`, `pyproject.toml`, `composer.json`). La CI vince, perché è lei che decide il merge.
- Esegui lint, controllo dei tipi e tutti i test. Riporta ogni comando con il codice di uscita e il numero di test passati e falliti.

2. Regressioni o problemi già presenti
- Un test che fallisce: rieseguilo una volta. Se passa, è instabile: segnalalo come tale, non come bug del branch.
- Se fallisce di nuovo, eseguilo anche nel worktree della base. Fallisce anche lì: è un problema già presente, va nella sezione "Ambiente". Passa sulla base e fallisce sul branch: è una regressione, bug di gravità almeno alta.

3. Mappa della copertura
Per ogni comportamento nuovo o cambiato nel diff (funzione, ramo, endpoint, regola, messaggio di errore) cerca il test che lo esercita: per nome, per chiamata, o con lo strumento di copertura del progetto limitato ai file del diff. Guarda in particolare:
- percorsi di errore che possono fallire in silenzio (catch che restituisce un valore di ripiego, errore ignorato);
- valori limite: vuoto, zero, massimo, uno oltre il massimo;
- rami di logica di business e casi di validazione negativi;
- concorrenza e codice asincrono: due richieste insieme, ordine degli eventi;
- punti di integrazione: database, API esterne, code.
Dai a ogni comportamento scoperto una criticità da 1 a 10: 9-10 perdita di dati, sicurezza o blocco del sistema; 7-8 logica di business visibile all'utente; 5-6 casi limite; 4 o meno, getter, setter e codice banale, che non serve testare.

4. Test da scrivere
- Scrivi i test in ordine di criticità, tutti quelli da 7 in su; quelli da 5-6 se costano poco. Dichiara nel report quelli lasciati fuori.
- Usa il framework, le cartelle e i nomi che il progetto usa già; non introdurne uno nuovo senza chiedere. Unitari per dominio e casi d'uso, con fake delle porte; di integrazione per endpoint e query; preferisci estendere un test a tabella esistente.
- Prima di scrivere ogni test, scrivi in una riga quale regressione intercetta. Se non sai dirlo, quel test non serve.
- I valori attesi vengono dai criteri, scritti a mano. Mai un valore calcolato dal codice che stai provando, mai uno snapshot rigenerato dal codice nuovo.
- Prova che il test serve: eseguilo nel worktree della base, copiandoci il file del test. Per una funzione nuova o un bug corretto deve fallire sulla base e passare sul branch. Se passa anche sulla base, non prova il cambiamento: riscrivilo. Per un comportamento che doveva restare uguale, deve passare su entrambi.
- Se il progetto ha già test end-to-end (Playwright, Cypress), esegui quelli dei flussi toccati e aggiungine uno per ogni flusso principale nuovo, riusando il setup e il login che il progetto ha già. Scrivi un'asserzione solo dopo aver visto quel comportamento nel browser.
- Un test nuovo che fallisce sul branch è un bug trovato, se il test è corretto: non cambiarlo per farlo passare. Lascialo con un commento che dice atteso e ottenuto; fallirà finché il bug non viene corretto.

5. Qualità dei test nel diff
Rileggi i test che il branch ha aggiunto o cambiato e segnala, come bug di gravità bassa o media:
- test che verificano l'implementazione invece del comportamento (chiamate interne, ordine dei mock);
- mock che sostituiscono proprio la cosa che il test dovrebbe provare;
- asserzioni deboli (`toBeTruthy`, solo "non lancia errori") dove serve un valore preciso;
- test che passerebbero anche senza il codice nuovo.

6. Risultato
Restituisci il formato del contratto con l'area "Test di codice", più:
- comandi eseguiti con codice di uscita e conteggi;
- test scritti: file, comportamento coperto, regressione che intercetta, esito sulla base e sul branch;
- comportamenti scoperti lasciati senza test, con la criticità.
