---
name: qa-accessibility
description: Parte del QA test del branch dedicata all'accessibilità (WCAG 2.2 AA) delle pagine toccate dal diff. Esegue la scansione automatica con gli strumenti già presenti nel progetto, su main e sul branch, e separa i problemi nuovi da quelli già esistenti. Poi fa i controlli che la scansione non copre, cioè navigazione da tastiera, focus, nomi e ruoli, etichette ed errori dei form, contrasto calcolato, dimensione dei bersagli, riflusso a 320 px, movimento ridotto, messaggi dinamici. Caricala quando la skill qa-test la richiama, o quando l'utente chiede esplicitamente solo il test di accessibilità del branch. Non caricarla di tua iniziativa.
---

# QA test: accessibilità
Obiettivo: dimostrare che quello che il branch aggiunge si usa anche da tastiera, con uno screen reader e con la vista ridotta, e che il branch non introduce problemi nuovi. La scansione automatica copre circa un terzo dei problemi: da sola non basta mai per dire che una pagina è accessibile.

Prima leggi `../qa-test/references/contract.md` (relativo alla cartella di questa skill). Se non ti ha avviato `qa-test`, fai prima i suoi passi 1, 2 e 4 (diff, comportamento atteso, ambiente con la base avviata su un'altra porta).

1. Scansione automatica, prima e dopo
- Usa gli strumenti che il progetto ha già: `axe-core` in `node_modules`, `@axe-core/playwright`, `jest-axe`, Lighthouse nella CI. Non scaricare librerie da internet dentro la pagina. Se il progetto non ne ha, scrivi "scansione automatica non fatta" e passa ai controlli manuali.
- Esegui la scansione sulle pagine toccate, sulla base e sul branch, con lo stesso stato.
- Riporta solo quello che il branch ha cambiato: problemi nuovi (bug), problemi risolti (da segnalare come buona notizia), problemi già presenti (solo il conteggio, nella sezione "Ambiente").
- Se un risultato dipende dall'interpretazione (un testo alternativo "poco descrittivo"), verificalo sulla pagina prima di segnalarlo.

2. Tastiera
Per ogni elemento interattivo nuovo o cambiato:
- si raggiunge con Tab, in un ordine che segue la lettura della pagina;
- il focus si vede: contorno o cambio di stile con contrasto di almeno 3:1, mai `outline: none` senza alternativa;
- Invio e Spazio lo attivano; Escape chiude menu e finestre;
- in una finestra modale il focus resta dentro e, alla chiusura, torna all'elemento che l'ha aperta;
- non ci sono trappole: si esce sempre con Tab o Escape.

3. Nomi, ruoli e struttura
Dall'albero di accessibilità:
- ogni controllo ha un ruolo e un nome che corrisponde all'etichetta visibile; i pulsanti con sola icona hanno un nome;
- le immagini informative hanno un testo alternativo, quelle decorative `alt=""`;
- i campi dei form hanno un'etichetta collegata; gli errori sono collegati al campo (`aria-describedby`, `aria-invalid`) e dicono cosa fare; un campo obbligatorio non è segnalato solo dal colore;
- un solo `h1`, livelli dei titoli senza salti, aree principali (`main`, `nav`), attributo `lang`, titolo della pagina che cambia a ogni route.

4. Vista
- Contrasto calcolato dai colori calcolati, con la formula WCAG: almeno 4.5:1 per il testo, 3:1 per il testo grande (24 px, o 18.66 px in grassetto) e per i componenti dell'interfaccia. Ripeti nel tema scuro se c'è.
- Bersagli di almeno 24×24 px, oppure con abbastanza spazio intorno.
- A 320 px di larghezza niente scorrimento orizzontale, tranne tabelle e mappe.
- Il colore non è l'unico modo per dare un'informazione (errori, stati, grafici).
- Le animazioni nuove rispettano `prefers-reduced-motion`.

5. Contenuti dinamici
Messaggi che compaiono dopo un'azione (conferme, errori, caricamenti) devono essere annunciati: in un'area `aria-live`, oppure spostando il focus sul messaggio.

6. Gravità e risultato
- Un ostacolo che impedisce di completare il percorso principale da tastiera o con uno screen reader è di gravità alta; gli altri problemi sono medi o bassi.
- Per ogni bug indica il criterio WCAG (ad esempio 2.4.7 Focus visibile) e se è nuovo o già presente sulla base.
- Restituisci il formato del contratto con l'area "Accessibilità". Senza problemi, scrivi "nessun problema trovato nei controlli eseguiti" ed elenca quali: mai "la pagina è accessibile".
