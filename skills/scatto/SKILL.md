---
name: scatto
description: SCATTO (Simulator Capture of All Touched Targets & Outcomes) fotografa ogni schermata e funzionalità toccata da una versione o da un diff, per una revisione grafica molto rapida. Su un'app mobile usa il simulatore iOS, su iPhone e iPad, in tema chiaro e scuro; su un progetto solo web usa il browser a larghezza desktop, laptop, tablet e mobile. Raccoglie gli scatti in un artefatto da scorrere in un colpo d'occhio. Prima chiede sempre conferma dell'elenco e se affiancare la versione precedente, poi fa le foto in una sessione separata. Caricala quando l'utente la chiede (/scatto 1.1.7, fai gli scatti della 1.1.7, screenshot delle schermate cambiate nella versione). Non caricarla di tua iniziativa.
---

# SCATTO
**S**imulator **C**apture of **A**ll **T**ouched **T**argets & **O**utcomes.

Obiettivo: un foglio di provini con tutte le schermate che una versione ha toccato, per guardarle in pochi minuti e trovare a occhio quello che stona (allineamenti, testi tagliati, colori, tema scuro, iPad). Non è un collaudo: SCATTO non giudica il funzionamento e non corregge niente, fotografa fedelmente. Per il collaudo c'è `minchiate:qa-test`.

La skill ha due parti: la parte A si fa nella sessione dove l'utente l'ha chiesta (preparare e chiedere), la parte B nella sessione separata che fa le foto.

Regole per entrambe le parti:
- Non modificare il codice dell'app e non fare commit.
- Non cambiare branch nella cartella dell'utente: per compilare una versione diversa da quella aperta usa `git worktree` in una cartella temporanea, e alla fine rimuovilo.
- Account e dati: solo di test, come dice la sezione "Sicurezza dei test" di `../qa-test/references/contract.md` (relativo alla cartella di questa skill). Mai azioni distruttive o con effetti fuori dall'app.
- Una schermata che non riesci a raggiungere si segnala con il motivo, non si sostituisce con un'altra.

## Parte A: preparare (nella sessione dell'utente)

1. La versione e il diff
Ricava l'intervallo di commit dall'argomento, in quest'ordine:
- un tag (`1.1.7` o `v1.1.7`): dal tag precedente (`git describe --tags --abbrev=0 <tag>^`) al tag;
- nessun tag, ma un file di versione (`pubspec.yaml`, `package.json`, `MARKETING_VERSION` nel progetto Xcode, `app.json`): dal commit che ha messo la versione precedente a quello che ha messo la 1.1.7 (`git log -S`);
- un branch (`release/1.1.7`): `git diff main...<branch>`;
- un intervallo esplicito (`a..b`): quello;
- nessun argomento: il branch corrente rispetto a `main`, modifiche non committate comprese.
Se più strade danno risultati diversi o nessuna funziona, chiedi quale intervallo usare. Scrivi l'intervallo scelto.

2. La piattaforma
- App mobile (cartella `ios/`, progetto Xcode, `Podfile`, `app.json` di Expo): simulatore iOS, anche se il progetto ha anche una versione web.
- Progetto solo web: browser.

3. Le schermate toccate
Dai file cambiati ricava cosa l'utente vede:
- pagine e schermate cambiate (in Flutter `*_page.dart` e `*_screen.dart`, in SwiftUI le `View`, in React Native ed Expo le schermate e le route, nel web le pagine e le route);
- componenti condivisi cambiati: le schermate che li usano, al massimo le 3 più visibili per componente;
- funzionalità e stati: finestre, pannelli dal basso, menu, messaggi, stati vuoto, errore e caricamento, pulsanti nuovi.
Per ognuna scrivi: nome, file che la giustificano, come arrivarci (link diretto se l'app ne ha, altrimenti i tocchi), stato che serve (accesso fatto, dati presenti).

4. Chiedi sempre prima di partire
Con una sola domanda a scelta (`AskUserQuestion`), due quesiti:
- l'elenco delle schermate con le varianti e la stima. Varianti: su mobile, iPhone e iPad in chiaro e scuro; sul web, desktop 1440 px, laptop 1280, tablet 768 e mobile 375, in chiaro e scuro se il sito ha il tema scuro. Stima: schermate × varianti = scatti, circa 20-30 secondi a scatto più la compilazione. Opzioni: parti così, oppure scrivi nella nota cosa togliere o aggiungere;
- prima e dopo: solo la versione nuova, oppure le stesse schermate della versione precedente affiancate (nomina il riferimento della versione precedente).
Senza risposta non partire.

5. Avvia la sessione degli scatti
- Nell'app desktop di Claude, avvia una sessione separata con lo strumento per le sessioni (`start_session`, avviata su richiesta dell'utente, contesto nuovo, senza worktree proprio: i worktree li crea lei). Il titolo è `SCATTO <app> <versione>`.
- Senza quello strumento, usa un subagente in background con lo stesso messaggio. Senza neanche quello, fai tu la parte B.
- Il messaggio per la sessione contiene tutto, perché non sa niente di questa conversazione:

```
Carica la skill minchiate:scatto e segui la sua parte B.
Progetto: <percorso assoluto>
Versione: <nome>, intervallo <da>..<a>, riferimento da compilare <ref>
Prima e dopo: <no | sì, versione precedente <ref>>
Piattaforma: <iOS su iPhone e iPad | web a 1440, 1280, 768, 375>; temi: <chiaro e scuro | solo chiaro>
Account di test: <dove trovarlo, mai il valore>
Schermate (in quest'ordine):
1. <nome> | file: <…> | come arrivarci: <…> | stato: <…>
…
Quando hai finito, rispondi con: link dell'artefatto, numero di scatti, schermate non raggiunte con il motivo.
```

6. Quando la sessione ha finito
Apri il link e controlla che l'artefatto ci sia e che i conti tornino. Poi dai all'utente il link, il numero di scatti e le schermate non raggiunte.

## Parte B: fare le foto (nella sessione separata)

1. Il codice
Crea un worktree del riferimento da compilare in una cartella temporanea; se serve il prima e dopo, un secondo worktree della versione precedente. Se il lockfile è uguale a quello della cartella dell'utente, collega le dipendenze già installate invece di reinstallarle.

2. I dispositivi (mobile)
- Collega il simulatore con lo strumento del simulatore iOS (`attach`) prima di compilare. Usa un iPhone di dimensione standard e un iPad tra quelli disponibili (`xcrun simctl list devices available`), lo stesso modello per tutte le versioni.
- Barra di stato uguale in tutte le foto: `xcrun simctl status_bar <udid> override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4`.
- Compila per il simulatore con gli strumenti del progetto: Xcode con lo strumento di build del simulatore se c'è, altrimenti `xcodebuild` con destinazione simulatore; Flutter con `flutter build ios --simulator --debug` (l'app è in `build/ios/iphonesimulator/Runner.app`); Expo e React Native con `npx expo run:ios` o `xcodebuild` sulla cartella `ios/`. Poi installa e avvia con `launch`.

3. Il browser (solo web)
Avvia il server di sviluppo del progetto. Per salvare gli scatti come file usa Playwright se il progetto lo ha già: stessa pagina a 1440, 1280, 768 e 375 px, con `colorScheme: 'dark'` per il tema scuro. Il browser integrato serve a navigare e controllare, ma non salva file. Se Playwright non c'è, chiedi all'utente se installarlo prima di scaricare qualcosa.

4. Le foto, schermata per schermata
Sul web i passi sono gli stessi, con Playwright alle quattro larghezze al posto di iPhone e iPad.
- Arriva alla schermata (link diretto con `open_url` se c'è, altrimenti tocchi), aspetta che sia ferma, e controlla con uno screenshot dello strumento che sia quella giusta e completa.
- Salva il file con `xcrun simctl io <udid> screenshot <cartella>/shots/<nn>-<nome>-<iphone|ipad>-<chiaro|scuro>.png`.
- Cambia tema con `set_appearance` e scatta di nuovo, senza rinavigare. Poi passa alla schermata successiva. Finito l'iPhone, rifai l'elenco sull'iPad.
- Per il prima e dopo: stesse schermate, stessi dati, stesso stato sulla versione precedente, con `-prima` nel nome.
- Non raggiunta (dati mancanti, permesso, stato che non si riproduce): annota il motivo e vai avanti.

5. L'artefatto
- Riduci gli scatti per una pagina veloce: `sips -Z 1600 -s format jpeg -s formatOptions 85`.
- Costruisci un foglio di provini:
  - in alto app, versione, intervallo di commit, data, dispositivi o larghezze;
  - una sezione per funzionalità, con titolo e file che la toccano;
  - le varianti affiancate sulla stessa riga (iPhone chiaro, iPhone scuro, iPad chiaro, iPad scuro);
  - con il prima e dopo, ogni scatto nuovo accanto al suo "prima";
  - clic su uno scatto per vederlo grande;
  - una sezione "Non raggiunte", sempre presente.
- Pubblicalo con lo strumento degli artefatti, seguendo le sue istruzioni (`guide`), con la pagina e la cartella degli scatti. Titolo: `SCATTO <app> <versione>`. Se lo strumento non c'è, salva la pagina in `scatto/<versione>/index.html` nella cartella del progetto e indicala.

6. Pulizia e risultato
- Chiudi l'app, ripristina la barra di stato (`xcrun simctl status_bar <udid> clear`) e il tema di partenza, ferma i server avviati, rimuovi i worktree.
- Rispondi con il link dell'artefatto, il numero di scatti, le schermate non raggiunte con il motivo.
