---
name: qa-functional
description: Parte del QA test del branch dedicata ai test funzionali. Prova a mano nel browser i percorsi che il diff tocca, dall'ingresso alle conseguenze finali, con dati ostili (vuoti, emoji, testi lunghi, apici, script), azioni ostili (doppio invio, Indietro, ricarica, due schede, sessione scaduta), accessi senza permesso e controllo che i dati salvati restino identici dopo la ricarica. Prova gli endpoint con richieste HTTP vere. Caricala quando la skill qa-test la richiama, o quando l'utente chiede esplicitamente solo i test funzionali o manuali del branch nel browser. Non caricarla di tua iniziativa.
---

# QA test: test funzionali
Obiettivo: usare l'app come la userebbe una persona e dimostrare che ogni percorso toccato dal diff arriva al risultato giusto, anche quando qualcuno prova a romperlo. Giudichi l'app che gira, non il codice: il codice serve solo a sapere dove guardare.

Prima leggi `../qa-test/references/contract.md` (relativo alla cartella di questa skill). Se non ti ha avviato `qa-test`, fai prima i suoi passi 1, 2 e 4 (diff, comportamento atteso, ambiente).

1. Percorsi
Per ogni superficie toccata dal diff scrivi il percorso completo:
- ingresso: da dove arriva l'utente (link, menu, URL diretto);
- azioni e punti di scelta: errore di validazione, lista vuota, permesso negato;
- conseguenze: cosa deve cambiare e dove, anche in altre pagine (contatori, liste, notifiche, email in modalità test);
- stato finale vero: dove porta il clic finale e cosa mostra.
Un percorso passa solo se arriva allo stato finale vero, non quando compare il messaggio di conferma.

2. Controllo della pagina, dopo ogni navigazione
- L'URL è quello atteso e non c'è stato un rinvio al login.
- La pagina ha contenuto vero, non un guscio vuoto o una schermata di errore della build.
- Nessun errore nuovo in console e nessuna richiesta fallita (4xx, 5xx) causata dall'azione. Separa il rumore di terze parti (analytics, estensioni) dagli errori dell'app.
Un errore in console o una richiesta fallita è un bug anche se la pagina sembra a posto.

3. Ogni azione
- Leggi lo stato prima, fai l'azione, rileggi lo stato dopo, con l'albero di accessibilità o il testo della pagina.
- Un controllo che non produce né una richiesta di rete né un cambiamento nella pagina è un bug: un pulsante che non fa niente.
- Aspetta segnali veri (un testo, un URL, un elemento), mai pause fisse.

4. Dati ostili
Crea almeno tre record attraverso l'app stessa (un form, o l'API che il form usa), con il marcatore della corsa e valori come:
- campo vuoto, solo spazi, lunghezza massima e un carattere oltre, 5000 caratteri;
- emoji anche composte (👍🏽, 👨‍👩‍👧), lettere accentate in forma scomposta, testo da destra a sinistra, cinese o giapponese, caratteri invisibili a larghezza zero;
- apostrofi e apici (`l'utente "test"`), `<script>alert(1)</script>`, `'; DROP TABLE x;--`;
- numeri: 0, negativi, decimali con la virgola e con il punto, numeri enormi; date: 29 febbraio, fine mese, fusi orari, passato e futuro;
- email molto lunghe, l'ultima opzione di ogni menu a tendina.
Una lista vuota non è un test: se la pagina mostra dati, prova con dati veri.

5. Azioni ostili
Doppio clic sull'invio, tasto Indietro a metà percorso, ricarica durante il salvataggio, due schede sulla stessa cosa, rete lenta o assente, sessione scaduta, andata e ritorno tra due pagine senza ricaricare (per trovare dati vecchi in cache).

6. Persistenza e conseguenze
- Dopo ogni creazione o modifica: ricarica, poi esci e rientra dalla pagina. Confronta il valore con quello inserito, carattere per carattere, emoji e accenti compresi. Se puoi, rileggilo anche dall'API o dal database.
- Dopo una cancellazione, controlla che il dato non compaia più in nessuna delle pagine che lo mostravano.
- Segui le conseguenze fino alla fine: il destinatario giusto, la pagina giusta, il dato giusto ovunque deve comparire.

7. Accessi
Se il diff tocca pagine o endpoint protetti: prova da utente non autenticato, da utente senza permesso e con l'id di una risorsa di un altro utente nell'URL o nella richiesta. Deve rispondere con un rifiuto, non con i dati.

8. API e diff solo lato server
- Per ogni endpoint cambiato: successo, risorsa vuota o inesistente (non un 500), input non valido (4xx), utente non autenticato e non autorizzato, combinazioni di filtri, e una lettura dopo ogni scrittura. Annota richiesta, stato HTTP e un pezzo della risposta.
- Se cambiano sia API sia interfaccia, prova prima il contratto dell'API: se è rotto, i risultati nell'interfaccia non sono affidabili.
- Non usare come prova un endpoint di salute che non c'entra con la modifica.

9. Intoppi d'uso
Rifai il percorso principale come chi lo vede per la prima volta. Testi poco chiari, passaggi inutili, errori che non dicono cosa fare, pulsanti difficili da trovare: segnali come bug di gravità bassa, non come opinioni.

10. Risultato
Restituisci il formato del contratto con l'area "Funzionali". Per ogni bug, prima di segnalarlo, riproducilo una seconda volta dallo stesso stato. Elenca i dati di test creati.
