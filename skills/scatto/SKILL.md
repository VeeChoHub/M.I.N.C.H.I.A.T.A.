---
name: scatto
description: SCATTO (Simulator Capture of All Touched Targets & Outcomes) fotografa ogni schermata e funzionalità toccata dal lavoro, per una revisione grafica molto rapida. Senza argomento fotografa il lavoro fatto nella sessione corrente o, se non ce n'è, il diff del branch con main; con un argomento, un branch, un intervallo o una versione. Su un'app mobile usa il simulatore iOS (iPhone e iPad, chiaro e scuro), su un progetto solo web il browser a larghezza desktop, laptop, tablet e mobile. Raccoglie gli scatti in un artefatto da scorrere in un colpo d'occhio, con i difetti grafici trovati segnati sopra gli scatti. Prima chiede sempre conferma dell'elenco, delle varianti e del confronto con la versione precedente, poi fa le foto in una sessione separata su un modello economico, a blocchi, e alla fine dice quanto limite settimanale ha usato. Caricala quando l'utente la chiede (/scatto, fai gli scatti di quello che hai fatto, fotografa le schermate cambiate rispetto a main, /scatto 1.1.7). Non caricarla di tua iniziativa.
---

# SCATTO
**S**imulator **C**apture of **A**ll **T**ouched **T**argets & **O**utcomes.

Obiettivo: un foglio di provini con tutte le schermate che il lavoro ha toccato (quello di questa sessione, il diff con main o una versione), per guardarle in pochi minuti e trovare a occhio quello che stona (allineamenti, testi tagliati, colori, tema scuro, iPad). Non è un collaudo funzionale e non corregge niente: fotografa fedelmente e segnala i difetti grafici che si vedono negli scatti, così arrivi subito ai punti da sistemare. Per il collaudo c'è `minchiate:qa-test`.

La skill ha due parti: la parte A si fa nella sessione dove l'utente l'ha chiesta (preparare e chiedere), la parte B nella sessione separata che fa le foto.

## Costo
Una corsa completa su Opus, in una sola sessione, è costata circa il 5% del limite settimanale di un piano Ultra: 517 richieste e 296 milioni di token, quasi tutti riletti dalla cache. Il costo viene dal contesto che cresce: ogni immagine guardata resta nella sessione e viene riletta a ogni passo successivo. Per questo SCATTO lavora così:
- la sessione delle foto usa il modello Sonnet con effort medio, perché navigare e fotografare non richiede Opus;
- le foto si fanno a blocchi di 5-6 schermate, ognuno in un subagente che parte con il contesto vuoto;
- le immagini si salvano come file senza aprirle, e si guarda solo il minimo indispensabile, in piccolo;
- la revisione dei difetti guarda ogni scatto una volta sola, ridotto a 800 px, in subagenti con il contesto vuoto, così le immagini non si accumulano;
- le varianti sono mirate: iPad e tema scuro solo dove servono, se l'utente non chiede quelle complete.

Regole per entrambe le parti:
- Non modificare il codice dell'app e non fare commit.
- Non cambiare branch nella cartella dell'utente: per compilare una versione diversa da quella aperta usa `git worktree` in una cartella temporanea, e alla fine rimuovilo.
- Account e dati: solo di test, come dice la sezione "Sicurezza dei test" di `../qa-test/references/contract.md` (relativo alla cartella di questa skill). Mai azioni distruttive o con effetti fuori dall'app.
- Una schermata che non riesci a raggiungere si segnala con il motivo, non si sostituisce con un'altra.

## Parte A: preparare (nella sessione dell'utente)

1. Cosa fotografare
Senza argomento, che è l'uso più comune, non chiedere una versione:
- se in questa sessione hai creato o modificato file dell'app (li vedi nella conversazione, anche se nel frattempo sono stati committati), fotografa il lavoro della sessione: quei file. Si compila la cartella com'è adesso, modifiche non committate comprese. Il "prima" è l'ultimo commit precedente alle modifiche della sessione (`HEAD`, se sono tutte ancora da committare);
- altrimenti fotografa il diff del branch corrente con `main` (`git diff <base>...HEAD`, con `origin/main` aggiornato se c'è un remote), modifiche non committate comprese. Si compila la cartella com'è adesso; il "prima" è `main`.
Se ci sono sia il lavoro della sessione sia un diff con main più ampio, parti dal lavoro della sessione e al passo 4 offri anche il diff completo.
Con un argomento:
- `main` o `diff`: il diff con main, come sopra;
- un branch: `git diff main...<branch>`, compilando quel branch;
- un tag o una versione (`1.1.7` o `v1.1.7`): dal tag precedente (`git describe --tags --abbrev=0 <tag>^`) al tag. Senza tag, dal commit che ha messo la versione precedente nel file di versione (`pubspec.yaml`, `package.json`, `MARKETING_VERSION` di Xcode, `app.json`) a quello che ha messo questa (`git log -S`);
- un intervallo esplicito (`a..b`): quello.
Chiedi solo se l'argomento non porta a niente o porta a risultati diversi. Scrivi cosa hai scelto, ad esempio "lavoro di questa sessione: 7 file" o "diff con main: 23 file".

2. La piattaforma
- App mobile (cartella `ios/`, progetto Xcode, `Podfile`, `app.json` di Expo): simulatore iOS, anche se il progetto ha anche una versione web.
- Progetto solo web: browser.

3. Le schermate toccate
Dai file cambiati ricava cosa l'utente vede:
- pagine e schermate cambiate (in Flutter `*_page.dart` e `*_screen.dart`, in SwiftUI le `View`, in React Native ed Expo le schermate e le route, nel web le pagine e le route);
- componenti condivisi cambiati: le schermate che li usano, al massimo le 3 più visibili per componente;
- funzionalità e stati: finestre, pannelli dal basso, menu, messaggi, stati vuoto, errore e caricamento, pulsanti nuovi.
Per ognuna scrivi: nome, file che la giustificano, come arrivarci (link diretto se l'app ne ha, altrimenti i tocchi), stato che serve, e cosa cambia (layout, colori, testi, componenti nuovi), che decide le varianti.

4. Chiedi sempre prima di partire
Leggi prima il limite settimanale del piano (nell'app desktop di Claude, lo strumento dei limiti di utilizzo, `get_usage`) e annota la percentuale: serve al passo 6. Poi una sola domanda a scelta (`AskUserQuestion`) con tre quesiti, quattro se al passo 1 c'è anche un diff con main più ampio, scrivendo nel testo il limite già usato e quando si azzera:
- cosa fotografare, solo in quel caso: il lavoro di questa sessione (N schermate, consigliato) oppure tutto il diff con main (M schermate);
- l'elenco delle schermate: parti così, oppure scrivi nella nota cosa togliere o aggiungere;
- le varianti, con il numero di scatti di ciascuna opzione:
  - mirate (consigliato). Su mobile: iPhone chiaro per tutte; iPhone scuro dove cambiano colori, immagini o componenti; iPad dove cambia il layout o la schermata è nuova. Sul web: mobile 375 e desktop 1440 per tutte; laptop 1280 e tablet 768 dove cambia il layout; scuro dove cambiano colori, se il sito ha il tema scuro;
  - complete: su mobile iPhone e iPad, chiaro e scuro per tutte; sul web le quattro larghezze, chiaro e scuro se c'è;
- prima e dopo: solo lo stato nuovo, oppure le stesse schermate com'erano prima, affiancate (nomina il riferimento del prima: l'ultimo commit prima della sessione, `main` o la versione precedente).
Senza risposta non partire.

5. Avvia la sessione degli scatti
- Nell'app desktop di Claude, avvia una sessione separata con lo strumento per le sessioni (`start_session`): avviata su richiesta dell'utente, contesto nuovo, senza worktree proprio (i worktree li crea lei), modello Sonnet (l'id più recente, ad esempio `claude-sonnet-5-5`), effort `medium`. Il titolo è `SCATTO <app> · <soggetto>` (ad esempio `SCATTO SimpleBudget · lavoro della sessione`).
- Senza quello strumento, usa un subagente in background con lo stesso messaggio, modello Sonnet ed effort `medium`. Senza neanche quello, fai tu la parte B.
- Il messaggio per la sessione contiene tutto, perché non sa niente di questa conversazione:

```
Carica la skill minchiate:scatto e segui la sua parte B.
Progetto: <percorso assoluto>
Cosa: <lavoro della sessione | diff con main | branch <nome> | versione <nome>>, <file o intervallo di commit>
Da compilare: <la cartella com'è adesso, modifiche non committate comprese | <ref>>
Prima e dopo: <no | sì, prima = <ref>>
Piattaforma: <iOS | web>
Account di test: <dove trovarlo, mai il valore>
Schermate (in quest'ordine), con le varianti scelte:
1. <nome> | file: <…> | come arrivarci: <…> | stato: <…> | varianti: <iphone-chiaro, iphone-scuro, ipad-chiaro, …>
…
Quando hai finito, rispondi con: link dell'artefatto, numero di scatti, difetti per gravità con l'elenco dei più gravi, sospetti, schermate non raggiunte con il motivo.
```

6. Quando la sessione ha finito
- Apri il link e controlla che l'artefatto ci sia e che i conti tornino.
- Rileggi il limite settimanale e calcola quanto è salito dal passo 4.
- Dai all'utente il link, il numero di scatti, i difetti per gravità (i più gravi in una riga ciascuno), i sospetti, le schermate non raggiunte e il limite usato: "circa N punti del limite settimanale (da A% a B%)". Se altre sessioni hanno lavorato nello stesso tempo, dillo: il numero comprende anche loro.
- Se ci sono difetti, l'ultima riga è una sola domanda a scelta numerata su quali correggere (tutti; solo gli alti; nessuno). Le correzioni seguono le skill di minchiate; dopo, `/scatto` rifotografa le schermate corrette.

## Parte B: fare le foto (nella sessione separata)

1. Il codice
- Da compilare "la cartella com'è adesso" (lavoro della sessione, diff con main): compila direttamente nella cartella dell'utente, senza cambiare branch e senza toccare file che non siano prodotti della compilazione.
- Da compilare un altro riferimento (un branch, un tag): crea un worktree in una cartella temporanea.
- Per il prima e dopo: un worktree del riferimento del prima.
- Nei worktree, se il lockfile è uguale a quello della cartella dell'utente, collega le dipendenze già installate invece di reinstallarle.

2. I dispositivi (mobile)
- Collega il simulatore con lo strumento del simulatore iOS (`attach`) prima di compilare. Usa un iPhone di dimensione standard e, se qualche schermata ha varianti iPad, un iPad tra quelli disponibili (`xcrun simctl list devices available`); lo stesso modello per tutte le versioni.
- Barra di stato uguale in tutte le foto: `xcrun simctl status_bar <udid> override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4`.
- Compila per il simulatore con gli strumenti del progetto: Xcode con lo strumento di build del simulatore se c'è, altrimenti `xcodebuild` con destinazione simulatore; Flutter con `flutter build ios --simulator --debug` (l'app è in `build/ios/iphonesimulator/Runner.app`); Expo e React Native con `npx expo run:ios` o `xcodebuild` sulla cartella `ios/`. Poi installa e avvia con `launch`.

3. Il browser (solo web)
Avvia il server di sviluppo del progetto. Per salvare gli scatti come file usa Playwright se il progetto lo ha già, con `colorScheme: 'dark'` per il tema scuro. Il browser integrato serve a navigare e controllare, ma non salva file. Se Playwright non c'è, chiedi all'utente se installarlo prima di scaricare qualcosa.

4. Le foto, a blocchi
- Dividi l'elenco in blocchi di 5-6 schermate. Per ogni blocco avvia un subagente (modello Sonnet, effort `medium`) con: dispositivo e UDID, app già installata e avviata, dove trovare l'account di test, le schermate del blocco con come arrivarci e le varianti, la cartella degli scatti e le regole qui sotto. Il subagente risponde solo con testo: file salvati e schermate non raggiunte con il motivo.
- Un subagente alla volta per simulatore: due sullo stesso simulatore si pestano i piedi. iPhone e iPad sono simulatori diversi e possono andare in parallelo.
- Senza subagenti, fai tu i blocchi con le stesse regole.

Regole per chi scatta:
- Ogni immagine guardata resta nel contesto e si rilegge a ogni passo: guardane il meno possibile.
- Arriva alle schermate con un link diretto (`open_url`) quando l'app ne ha: non serve guardare niente per navigare. Lo screenshot dello strumento del simulatore serve solo prima di toccare per coordinate.
- Salva gli scatti come file, senza aprirli: `xcrun simctl io <udid> screenshot <cartella>/shots/<nn>-<nome>-<iphone|ipad>-<chiaro|scuro>.png`; sul web, con Playwright alle larghezze scelte.
- Controlla che sia la schermata giusta una volta per schermata, sul primo scatto, aprendo una miniatura da 400 px invece dell'immagine intera: `sips -Z 400 <scatto> --out <miniatura>`. Le altre varianti della stessa schermata non si aprono.
- Cambia tema con `set_appearance` e scatta di nuovo, senza rinavigare.
- Per il prima e dopo: stesse schermate, stessi dati, stesso stato sulla compilazione del prima, con `-prima` nel nome.
- Non raggiunta (dati mancanti, permesso, stato che non si riproduce): annota il motivo e vai avanti.

5. La revisione grafica
- Prepara una copia da 800 px di ogni scatto, solo per la revisione: `sips -Z 800 -s format jpeg -s formatOptions 80 <scatto> --out <cartella>/revisione/<stesso nome>.jpg`.
- Per ogni blocco avvia un subagente di revisione (modello Sonnet, effort `high`). Non usa il simulatore, quindi può lavorare mentre si scatta il blocco successivo. Gli passi, per ogni schermata: il nome, cosa cambia nel lavoro, le copie da 800 px di tutte le sue varianti e, con il prima e dopo, quelle del prima.
- Il subagente apre ogni immagine una volta sola. Per ogni schermata descrive prima cosa vede, poi cerca i difetti di questa lista:
  - testo tagliato, troncato senza puntini, a capo che spezza male, testo sovrapposto ad altri elementi;
  - elementi fuori dallo schermo, sotto la tacca, l'isola o l'indicatore home, coperti dalla tastiera, sovrapposti tra loro;
  - margini e spaziature diversi tra elementi uguali, allineamenti storti, elementi non centrati quando dovrebbero esserlo;
  - testo poco leggibile per contrasto; nel tema scuro testo scuro su fondo scuro, fondi bianchi rimasti, bordi o icone spariti;
  - immagini deformate, sgranate, mancanti o segnaposto rimasti; icone sbagliate o di stile diverso;
  - colori, font o componenti diversi dal resto dell'app;
  - su iPad: il layout dell'iPhone solo allargato, spazi vuoti enormi, righe di testo lunghissime;
  - nei testi: chiavi di traduzione visibili, lingua sbagliata, segnaposto o testi di prova;
  - nel prima e dopo: differenze che il lavoro non doveva introdurre.
- Segnala solo quello che si vede davvero nello scatto, niente gusti personali. Quello di cui non è sicuro va tra i "sospetti". Lo stesso difetto in più varianti è un difetto solo, con l'elenco delle varianti.
- Per ogni difetto risponde con: schermata, varianti, gravità (alto se illeggibile, coperto o rotto; medio se evidente ma non blocca; basso se è una rifinitura), cosa si vede, perché è un difetto, area dello scatto in percentuale (x, y, larghezza e altezza rispetto all'immagine, indicativa), correzione proposta in una riga.
- Senza subagenti, fai tu la revisione alla fine degli scatti, un blocco alla volta, con le stesse regole.
- Raccogli le risposte dei blocchi in `difetti.json` nella cartella degli scatti, numerando i difetti `D-01`, `D-02`… dal più grave e i sospetti `S-01`, `S-02`….

6. L'artefatto
- Riduci gli scatti per una pagina veloce: `sips -Z 1600 -s format jpeg -s formatOptions 85`.
- Costruisci la pagina dai nomi dei file e da `difetti.json`, senza aprire gli scatti:
  - in alto app, cosa è stato fotografato (lavoro della sessione, diff con main, versione) con file o intervallo di commit, data, dispositivi o larghezze;
  - subito sotto, il riepilogo dei difetti per gravità e la tabella dei difetti (ID, gravità, schermata, varianti, cosa si vede, correzione proposta), dove ogni riga porta al suo scatto; poi i sospetti;
  - su ogni scatto, un riquadro numerato sopra l'area di ogni difetto, disegnato con le percentuali di `difetti.json` e colorato per gravità, e il numero di difetti nell'angolo; i sospetti con un riquadro tratteggiato;
  - un interruttore "Solo schermate con difetti";
  - una sezione per funzionalità, con titolo e file che la toccano;
  - le varianti affiancate sulla stessa riga (iPhone chiaro, iPhone scuro, iPad chiaro, iPad scuro);
  - con il prima e dopo, ogni scatto nuovo accanto al suo "prima";
  - clic su uno scatto per vederlo grande;
  - una sezione "Non raggiunte", sempre presente.
- Pubblicala con lo strumento degli artefatti, seguendo le sue istruzioni (`guide`), con la pagina e la cartella degli scatti. Titolo: lo stesso della sessione, `SCATTO <app> · <soggetto>`. Se lo strumento non c'è, salva la pagina in `scatto/<data-ora>/index.html` nella cartella del progetto e indicala.

7. Pulizia e risultato
- Chiudi l'app, ripristina la barra di stato (`xcrun simctl status_bar <udid> clear`) e il tema di partenza, ferma i server avviati, rimuovi i worktree, le miniature e le copie per la revisione.
- Rispondi con il link dell'artefatto, il numero di scatti, i difetti per gravità con i più gravi in una riga ciascuno, i sospetti, le schermate non raggiunte con il motivo.
