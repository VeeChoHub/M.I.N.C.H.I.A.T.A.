---
name: qa-visual
description: Parte del QA test del branch dedicata ai test grafici. Confronta main e branch sulle stesse pagine, con gli stessi dati e le stesse larghezze (375, 768, 1440 px, tema scuro se c'è), con screenshot e misure prese dagli stili calcolati. Verifica che le differenze volute corrispondano ai criteri e trova quelle non volute. Controlla token del tema, tipografia, spaziature, stati (hover, focus, disabilitato, caricamento, vuoto, errore), overflow, sovrapposizioni, immagini e spostamenti del layout. Caricala quando la skill qa-test la richiama, o quando l'utente chiede esplicitamente solo il test grafico o visivo del branch. Non caricarla di tua iniziativa.
---

# QA test: test grafici
Obiettivo: dimostrare che le pagine toccate dal diff hanno l'aspetto voluto a ogni larghezza e in ogni stato, e che il resto della pagina non è cambiato senza motivo. Il giudizio a occhio è la prova più debole: dove puoi, misura.

Prima leggi `../qa-test/references/contract.md` (relativo alla cartella di questa skill). Se non ti ha avviato `qa-test`, fai prima i suoi passi 1, 2 e 4 (diff, comportamento atteso, ambiente con la base avviata su un'altra porta).

1. Riferimenti del design
Prima di guardare le pagine, cerca cosa dice il progetto: `DESIGN.md`, linee guida e guida di stile (`docs/`, `context/`), configurazione di Tailwind, variabili CSS in `:root`, file del tema, link a Figma nella issue o nella PR. Sono loro i criteri grafici. Se non ci sono, il riferimento è il resto dell'app: componenti simili devono avere lo stesso aspetto.

2. Cosa catturare
Per ogni pagina o componente toccato:
- larghezze 375, 768 e 1440 px; tema scuro se l'app lo supporta (emulazione del tema scuro, o il selettore dell'app se l'emulazione non ha effetto);
- stati: normale, hover, focus, premuto, disabilitato; caricamento, vuoto, errore;
- contenuti difficili: nomi lunghissimi, titoli su tre righe, liste con moltissimi elementi, immagine mancante.
Usa gli stessi dati e lo stesso stato sulla base e sul branch, in due schede affiancate.

3. Misure, sulla base e sul branch
Con lo strumento JavaScript in sola lettura, per i componenti cambiati e per la pagina:
- posizione e dimensioni (`getBoundingClientRect`);
- stili calcolati: font, dimensione, peso, interlinea, colore, sfondo, margini, padding, gap, bordi, raggi, ombre;
- overflow orizzontale della pagina (`scrollWidth` maggiore della larghezza visibile), testo tagliato in un contenitore (`scrollWidth > clientWidth` con overflow nascosto), elementi fuori dallo schermo, elementi interattivi sovrapposti;
- immagini rotte (`naturalWidth` uguale a 0) o deformate (proporzioni naturali diverse da quelle mostrate);
- font non caricati (`document.fonts`);
- spostamenti del layout: posizione dei blocchi principali al caricamento e dopo 3 secondi.
Confronta i numeri tra base e branch:
- differenze nelle parti che il diff voleva cambiare: controlla che corrispondano ai criteri e ai token;
- differenze in parti che il diff non doveva toccare: possibile regressione, da verificare e descrivere;
- nessuna differenza dove il criterio chiedeva un cambiamento: il cambiamento non si vede, è un bug.
Se la base non è disponibile, il confronto è `NON VERIFICATO`; i controlli dei passi 4 e 5 restano validi.

4. Token e coerenza
- Nel diff: colori esadecimali, `rgb()` o `hsl()` scritti a mano, spaziature in pixel fuori scala, font dichiarati senza passare dal tema. Ognuno è un bug di gravità bassa o media.
- Nella pagina: i valori calcolati dei componenti nuovi devono corrispondere ai token, e componenti simili (pulsanti, titoli, card) devono avere le stesse misure del resto dell'app.
- Gerarchia: titoli, testo e azioni principali devono avere la dimensione e il peso che la scala tipografica prevede.

5. Controlli a ogni larghezza
- niente scorrimento orizzontale, sovrapposizioni o testo tagliato senza puntini e senza modo di leggerlo per intero;
- su telefono, elementi toccabili di almeno 44 px e non attaccati tra loro;
- immagini della dimensione giusta e non deformate;
- nel tema scuro: niente testo invisibile, bordi spariti o sfondi bianchi rimasti fissi;
- stati di caricamento, vuoto ed errore disegnati, non una pagina bianca;
- nessun blocco che salta di posizione dopo il caricamento.

6. Come giudicare
- Descrivi prima cosa osservi ("Nello screenshot a 375 px il pulsante va a capo e copre il prezzo"), poi giudica.
- Diverso dalla base non vuol dire giusto; un cambiamento grafico è "fatto" solo quando misure o screenshot lo dimostrano.
- Per affermazioni su posizione, dimensione o allineamento, riporta i numeri.
- Guarda davvero ogni screenshot che prendi.

7. Risultato
Restituisci il formato del contratto con l'area "Grafica". Ogni caso indica pagina, stato e larghezza. Aggiungi due elenchi brevi: differenze volute verificate, differenze non volute trovate (con pagina, larghezza e misure base e branch).
