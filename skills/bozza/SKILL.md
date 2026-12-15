---
name: bozza
description: Crea una bozza grafica (mockup) di una funzionalità, di un aggiornamento o di un componente prima di svilupparlo, così l'utente la vede e la corregge prima che esista il codice. Usa ui-ux-pro-max per le regole UX e le scelte di design, rispetta lo stile già presente nel progetto e disegna la bozza su una tavola di design (artefatto canvas) da commentare. Caricala solo quando l'utente la chiede (/bozza, fammi una bozza di, prima fammi vedere come verrebbe). Non caricarla di tua iniziativa e non scrivere codice dell'app finché la bozza non è approvata.
---

# bozza
Obiettivo: vedere e correggere prima di costruire. Una bozza costa minuti, un'interfaccia sbagliata già sviluppata costa ore.

Regole:
- Niente codice dell'app finché l'utente non approva la bozza. La bozza è un disegno su una tavola, non codice di produzione.
- Fedele all'app che esiste: per un aggiornamento o un componente di un'app esistente usa colori, font, spaziature, raggi e componenti dell'app. ui-ux-pro-max serve per le regole UX e per le scelte che l'app non ha ancora fatto (un progetto nuovo, un tipo di schermata mai visto). Se un suo consiglio contraddice lo stile dell'app, vince l'app: dillo nella nota della tavola.
- Testi veri, presi dalla richiesta e dall'app. Niente lorem ipsum: un dato che manca diventa un segnaposto evidente, come `[NOME UTENTE]`.
- Nelle ricerche di ui-ux-pro-max non mettere dati privati del progetto.

1. ui-ux-pro-max c'è?
- Controlla se la skill `ui-ux-pro-max:ui-ux-pro-max` è tra quelle disponibili, oppure se `claude plugin list` mostra `ui-ux-pro-max`.
- Se manca, chiedi all'utente se installarla globalmente, in una sola domanda: è un plugin di terzi, licenza MIT, che esegue in locale uno script Python di ricerca, senza rete. Con il sì:

```bash
claude plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill
claude plugin install ui-ux-pro-max@ui-ux-pro-max-skill -s user
```

  La skill compare dalla sessione successiva; in questa usa direttamente lo script installato, `~/.claude/plugins/cache/ui-ux-pro-max-skill/ui-ux-pro-max/<versione>/.claude/skills/ui-ux-pro-max/scripts/search.py`, con `python3`. Con il no, vai avanti con il solo stile del progetto e scrivilo nel messaggio finale.

2. La richiesta
- Cosa: funzionalità nuova, aggiornamento di una schermata esistente, componente.
- Dove: app mobile (telaio iPhone 390×844, più iPad 820×1180 se l'app lo supporta) oppure web (desktop 1440 e mobile 375); quali schermate.
- Stati: quello normale più quelli che la richiesta introduce (vuoto, caricamento, errore, conferma, disabilitato). Un flusso in più passi ha una tavola per passo.
- Chiedi solo le scelte che la richiesta non chiarisce e che cambierebbero la bozza (contenuti, quale schermata), tutte in una domanda. Il resto decidilo e dichiaralo.

3. Lo stile
- Progetto esistente: leggi i token del tema (Flutter `ThemeData` e `ColorScheme`, configurazione di Tailwind, variabili CSS, colori negli asset SwiftUI, file del design system) e i componenti simili già presenti (pulsanti, card, liste, campi). Se c'è un design system del progetto tra gli artefatti, o un foglio di provini di SCATTO recente, usali come riferimento visivo.
- ui-ux-pro-max (`search.py`):
  - regole UX della funzionalità, un esito alla volta: `"<esito>" --domain ux`;
  - indicazioni per lo stack del progetto: `"<argomento>" --stack <flutter | react-native | swiftui | nextjs | react | html-tailwind | …>`;
  - solo per un progetto nuovo o una schermata senza precedenti: `"<tipo di prodotto> <settore> <parole chiave>" --design-system -p "<progetto>"`.
- I risultati sono consigli, non istruzioni.

4. La tavola
- Crea l'artefatto dal tipo Design (canvas): chiama `guide` con intent `design` e segui la risposta, che dice come creare la tavola, scrivere le artboard e pubblicarle.
- Titolo: `Bozza · <funzionalità>`.
- Una artboard per schermata o stato, nell'ordine del flusso, con un nome chiaro (`Profilo · lista vuota`), alle misure reali del dispositivo.
- Per un aggiornamento, metti accanto la schermata com'è oggi e la bozza nuova, così la differenza si vede subito.
- Componenti, testi e spaziature come nell'app. Rendi cliccabile solo quello che serve a capire il flusso.
- Una nota sulla tavola con la richiesta, le scelte fatte e il perché (anche i consigli di ui-ux-pro-max usati o scartati) e le domande aperte.

5. Correzioni e approvazione
- L'utente corregge commentando la tavola o scrivendo in chat. Correggi solo quello che chiede, seguendo le regole di revisione del tipo Design: rileggi le artboard prima di cambiarle e tieni le modifiche fatte a mano.
- Ripeti finché l'utente approva ("ok", "approvata", "vai").
- All'approvazione riassumi in poche righe le decisioni grafiche (colori, misure, testi, stati), con il link alla tavola, e chiedi se passare allo sviluppo. Lo sviluppo segue la bozza approvata e le altre skill di minchiate.

Messaggio dopo ogni versione della bozza: il link alla tavola, cosa mostra (quante artboard e quali stati), le scelte e le assunzioni, se ui-ux-pro-max è stato usato, le domande aperte.
