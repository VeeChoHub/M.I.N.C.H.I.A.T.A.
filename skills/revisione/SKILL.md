---
name: revisione
description: Revisione prima della consegna, fatta come la fa il cliente. Verifica il lavoro contro quello che il cliente ha chiesto e contro i comportamenti attesi dalla logica (il resto dell'app, i dati veri, le regole di dominio come quelle fiscali), mai contro quello che il codice fa oggi. Funziona anche con poco materiale. Le fonti possono essere una specifica, le sole comunicazioni del cliente (email, messaggi, riunioni) o un'analisi funzionale scritta da noi; ogni requisito dice da dove viene, e i dubbi diventano domande per il cliente. Senza argomento rivede il lavoro della sessione o il diff del branch con main; con un argomento rivede un branch, una versione, un intervallo o una specifica. Un revisore indipendente per area (numeri, grafica e testi, rete e concorrenza, rilascio e permessi, flussi e riconoscimento) lavora in un subagente, e una sessione separata a contesto vuoto coordina. Usa le lenti A-H, la prova dal vivo se l'utente la sceglie e il documento sul metodo del cliente del progetto, se c'è (LOGICA_REVISIONE_CLIENTE.md). Non corregge niente, pubblica il rapporto con il verdetto in un artefatto e chiede cosa fare. Caricala quando l'utente la chiede (/revisione, rivedi come il cliente, revisione prima della consegna, /revisione 1.1.7). Non caricarla di tua iniziativa.
---

# revisione
Obiettivo: trovare da soli, prima che la build arrivi sullo staging o al cliente, quello che il cliente ci chiederebbe di sistemare. Si ragiona come il cliente: usa l'app, carica i suoi file, controlla i numeri e confronta ogni schermata con quello che aveva chiesto e con il resto dell'app. Non si ragiona come chi ha scritto il codice.

Differenza da `minchiate:qa-test`: il QA test prova che il branch funziona e non rompe il resto. La revisione giudica la consegna contro quello che il cliente ha chiesto. Ogni requisito ha uno stato e una fonte, ogni punto ha una prova, e i dubbi diventano domande per il cliente.

La skill ha due parti. La parte A si fa nella sessione dove l'utente l'ha chiesta: preparare e chiedere. La parte B si fa in una sessione separata a contesto vuoto: rivedere. Sono separate perché chi ha scritto il codice non può approvarlo.

## Il metro
L'atteso è la regola giusta, non quello che il codice fa oggi. Il codice sotto revisione non è mai una fonte: non può essere la prova di sé stesso.

Di solito dal cliente non arriva una specifica completa. Arrivano comunicazioni (email, messaggi, note e registrazioni di riunioni), oppure c'è solo un'analisi funzionale scritta da noi. La revisione si fa lo stesso: ogni fonte vale per quello che è, e ogni requisito dice da dove viene. Le fonti, dalla più forte:
1. **Cliente per iscritto.** Comprende specifiche, disegni, una nostra analisi che il cliente ha approvato e le decisioni scritte nei suoi messaggi. Se due messaggi dicono cose diverse sullo stesso punto, vale il più recente. I testi tra « » si copiano esatti; dove c'è un disegno, vale il disegno.
2. **Cliente a voce o in modo vago.** Comprende note e trascrizioni di riunioni e le richieste generiche («più semplice», «come l'altra schermata»). Diventano requisiti solo quando si può dire cosa deve succedere; altrimenti diventano domande per il cliente.
3. **Nostra analisi non approvata.** Vale come requisito, ma l'abbiamo scritta noi. Se contraddice il cliente vince il cliente, e la contraddizione diventa una domanda.
4. **Il resto dell'app.** Una cosa uguale ha sempre la stessa forma. Questa fonte non ha bisogno di specifiche: più di metà dei punti che un cliente trova (lenti A, C, F, H) escono dal solo confronto con l'app.
5. **I dati veri.** Entrate, spese, totali e saldi devono tornare al centesimo con il file da cui vengono.
6. **Le regole del dominio** (fiscali, contabili, legali). Valgono anche se nessuno le ha scritte.

Se le fonti dicono da sole quale vince (un `00-INIZIA-DA-QUI`, «dove il prototipo è diverso vale la specifica»), segui quelle. Dove tutte tacciono non inventare il requisito. Scrivi una domanda per il cliente oppure, se stai prevedendo cosa chiederà, un punto «nuovo».

Ogni punto dice da dove viene, con uno di questi segni:
- «cliente (<documento §> | <messaggio o riunione del gg/mm>)»;
- «nostra analisi (§<paragrafo><, non approvata>)»;
- «app (<schermata gemella>)», «dati» oppure «dominio (<regola>)»;
- «nuovo», se nessuna fonte lo chiede ma il cliente lo chiederebbe;
- «non determinabile».

## Regole
- Non modificare il codice dell'app, non fare commit e non correggere: la revisione produce solo il rapporto. Per provare un'altra versione, ad esempio per la controprova di un test, usa `git worktree` in una cartella temporanea e alla fine rimuovilo.
- Stati dei casi, forza delle prove, conferma di un difetto e sicurezza dei test: vale `../qa-test/references/contract.md` (relativo alla cartella di questa skill). Le gravità sono quelle sotto.
- Un punto senza prova non è un difetto: va tra i «Rischi da verificare». Niente punti vaghi come «sembra fragile» o «meglio controllare».
- Una richiesta nuova non è un difetto: il suo segno lo dice.
- Test verdi non bastano per dire che un requisito è soddisfatto, e non trovare difetti non prova niente. Anche i controlli senza esito vanno nella matrice.
- I dati personali restano fuori dal rapporto. Dal file vero di un cliente vanno nel rapporto solo numeri di riga, date e importi: mai nomi, IBAN, codici fiscali o descrizioni personali. Dalle comunicazioni vanno solo citazioni brevi, con la data e il ruolo di chi scrive (il cliente, il commercialista): mai messaggi interi, indirizzi email o numeri di telefono.
- Le copie delle comunicazioni e i file finti stanno in una cartella temporanea fuori dal repository e alla fine si cancellano.

## Le lenti
Ogni punto ha una lente. Il progetto può avere un documento sul metodo del cliente: `LOGICA_REVISIONE_CLIENTE.md` o simile, che trovi cercando «revisione» nei `.md` della radice e di `docs/`. Se c'è, leggilo per intero. Le sue lenti, la sua gerarchia e le sue liste di controllo si aggiungono a queste e, dove sono diverse, vincono.

Lenti della prova e del confronto:
- **A · Stessa cosa, stessa forma.** Ogni controllo nuovo si confronta con il suo gemello già presente nell'app: casella, pulsante, tendina, calendario, scheda di caricamento, carattere, colore preso dal tema. Ciò che si tocca deve sembrare un pulsante, ciò che spiega non deve sembrarlo.
- **B · I numeri tornano ovunque.** Lo stesso totale è uguale in ogni schermata che lo mostra. Ogni movimento è contato una volta sola, anche quando è collegato a un altro.
- **C · Il testo dice la verità.** Ogni numero ha la sua parola, con 1 il singolare, e ogni concetto una parola sola. Il messaggio dice cosa è successo davvero, quante righe e perché. Un pulsante compare solo quando ha senso.
- **D · Non far uscire dal flusso.** Dove la voce può mancare c'è «＋ Nuovo», e la voce creata è già scelta e compare ovunque. C'è una domanda sola per tutte le righe simili. Le azioni di gruppo hanno «Annulla» e alla fine azzerano la selezione. La ricerca trova anche gli importi.
- **E · Riconoscimento sui dati veri.** Le parole chiave valgono solo come parole intere e solo sul segno giusto («F24» mai su un'entrata). Prima si propongono le voci che l'utente ha già, poi quelle nuove. Nessuna regola vale per un caso solo.
- **F · Ai limiti.** 320 px di larghezza, testo ingrandito a 1,5, nomi lunghi, importi da milioni, descrizioni lunghe, tema scuro.
- **G · Rifare e tornare indietro.** Lo stesso file caricato due volte. Righe tolte e poi rimesse. Una modifica a mano e poi un nuovo import. «Elimina tutti i dati» e poi un nuovo import. «Riprova» dopo un tempo scaduto, con la rete lenta e non spenta.
- **H · Fedeltà ai disegni.** Vale solo se c'è un disegno: della specifica, del cliente, oppure una bozza approvata con `/bozza`. Posizione e grandezza devono essere come nel disegno.

Lenti del codice:
- **Rete e concorrenza.** Ogni attesa che blocca l'utente ha un tetto di tempo. Nessuna lettura per riga in un ciclo (600 righe sono 600 letture). Nessun dato vecchio in memoria decide una scrittura. Va considerato il cambio di azienda o di account a metà operazione, e due dispositivi che lavorano insieme. Nessun `catch` nasconde l'errore, compresi gli errori di un tipo non previsto.
- **Guardie uguali.** Se una funzione controlla tre casi speciali, la sua gemella controlla gli stessi.
- **Rilascio e permessi.** L'ordine è migrazioni, poi funzioni sul server, poi app. La versione precedente dell'app deve reggere sui dati nuovi. La versione minima è indicata. I permessi (RLS o regole) si provano con un utente in sola lettura, un ex membro e un utente anonimo. Le tabelle nuove entrano anche nelle procedure di pulizia e di cancellazione dei dati.
- **Test.** C'è un test per ogni caso di prova delle fonti o, se non ci sono casi di prova, per ogni requisito principale, con gli stessi numeri. Il test passa dal percorso vero, non da un finto messo proprio sul pezzo rotto. Controprova: senza la correzione il test fallisce.
- **Pulizia.** Cerca le funzioni testate ma mai chiamate, i commenti che dicono il contrario del codice e le tracce di debug. Lo staging deve girare sul commit pushato.

## Gravità
Al posto delle gravità del contratto vale la gerarchia del cliente:
- **bloccante**: un numero sbagliato, un movimento o un dato perso o contato due volte, una falla di sicurezza;
- **alto**: un problema di rilascio (ordine dei passi, versione precedente dell'app sui dati nuovi, versione minima, staging non allineato), una regola di dominio sbagliata, una richiesta del cliente che non funziona nel caso comune, una regressione;
- **medio**: un'incoerenza con il resto dell'app o con i disegni, un flusso interrotto, un testo che dice il falso, un problema ai limiti;
- **basso**: parole e plurali, rifiniture, commenti, codice morto, tracce di debug.

## Parte A: preparare (nella sessione dell'utente)

1. Cosa rivedere
Il soggetto si sceglie come al passo 1 di `../scatto/SKILL.md`. Senza argomento è il lavoro di questa sessione o, se non ce n'è, il diff del branch con `main`. Con un argomento è un branch, una versione o un intervallo. In più l'argomento può nominare una specifica, un'analisi o una nota del cliente (`/revisione 17`, `/revisione nota 27`). In quel caso i requisiti sono solo i suoi, e i commit sono quelli che la citano o, se non ce ne sono, il diff con main. Scrivi cosa hai scelto, con l'intervallo di commit.

2. Le fonti
Cerca nel progetto, nella conversazione e tra gli artefatti:
- il documento sul metodo del cliente, se c'è;
- specifiche, disegni, prototipi, casi di prova e file di prova con i risultati attesi, anche dentro i pacchetti di consegna;
- le nostre analisi funzionali, e se il cliente le ha approvate;
- le comunicazioni del cliente: email esportate, note e verbali di riunione nelle cartelle del progetto, testo incollato in questa conversazione;
- le bozze approvate con `/bozza`;
- le revisioni precedenti del cliente e le nostre risposte: i loro punti si ricontrollano, perché un punto chiuso che si riapre è una regressione;
- le regole già provate e bocciate, ad esempio in un `PROVE-E-PERCORSO`: non devono tornare;
- una nostra revisione precedente dello stesso lavoro (`list_artifacts` con la query `Revisione <app>`). Se c'è, si ricontrollano i suoi punti: è la controverifica.

Le comunicazioni che stanno fuori dal progetto (Notion, Google Drive, registrazioni delle riunioni, email) le indica l'utente al passo 3; leggile con i connettori che nomina. Copia quelle che servono, senza riassumerle e senza interpretarle, in una cartella temporanea fuori dal repository (`$TMPDIR/revisione-<data-ora>/comunicazioni/`), con un file per messaggio o riunione e la data nel nome. È la sessione di revisione a ricavarne i requisiti, non questa.

Scrivi l'inventario: per ogni fonte il tipo (cliente per iscritto, cliente a voce, nostra analisi approvata o no, revisione precedente) e la data.

3. Chiedi prima di partire
Leggi il limite settimanale del piano (nell'app desktop di Claude, `get_usage`) e annota la percentuale. Poi fai una sola domanda a scelta (`AskUserQuestion`) e scrivi nel testo il limite già usato. La domanda chiede:
- fonti: partire con l'inventario trovato (N del cliente, N nostre, N revisioni), oppure scrivere nella nota dove sono le comunicazioni che mancano. Se le fonti sono solo nostre o poche, dillo nel testo: la revisione si farà soprattutto contro il resto dell'app, i dati e il dominio, e produrrà più domande per il cliente;
- solo se c'è una nostra analisi e non si sa se il cliente l'ha approvata: approvata, non approvata, oppure in parte;
- revisori: solo le aree che il lavoro tocca (consigliato, con i loro nomi), oppure tutte e cinque;
- prova dal vivo: no, solo fonti e codice; sì, in locale; sì, sullo staging, con l'indirizzo se lo conosci. Mai produzione. Se il lavoro tocca numeri o riconoscimento (lenti B ed E), consiglia la prova dal vivo: quei difetti escono solo con dati veri.
Con la prova dal vivo servono anche, se il progetto non li indica già: dove trovare l'account di test, i file di prova e un file vero, se l'utente vuole darlo. Del file vero serve solo il percorso: resta sul suo computer. Se mancano i file di prova, li prepara la sessione di revisione.
Senza risposta non partire.

4. Avvia la sessione di revisione
- Prima, se al passo 3 l'utente ha indicato comunicazioni fuori dal progetto, copiale come dice il passo 2.
- Nell'app desktop di Claude, avvia una sessione separata con lo strumento per le sessioni (`start_session`). Impostala come avviata su richiesta dell'utente, con contesto nuovo e senza worktree proprio. Usa il modello predefinito, non uno economico, perché la revisione richiede giudizio. Il titolo è `Revisione <app> · <soggetto>`.
- Senza quello strumento, usa un subagente in background con lo stesso messaggio. Senza neanche quello, fai tu la parte B e scrivi nel rapporto, tra i limiti, che il coordinatore non è indipendente.
- Il messaggio per la sessione contiene tutto, perché la sessione non sa niente di questa conversazione:

```
Carica la skill minchiate:revisione e segui la sua parte B.
Progetto: <percorso assoluto>
Soggetto: <lavoro della sessione | diff con main | branch | versione | specifica>, commit <da>..<a><, più modifiche non committate>
Metodo del cliente: <percorso | nessuno>
Fonti (tipo, data, percorso o link):
- <cliente per iscritto | cliente a voce | nostra analisi approvata | nostra analisi non approvata | revisione precedente del cliente>, <gg/mm>, <percorso>
Comunicazioni copiate in: <cartella temporanea | nessuna>
Revisione nostra da ricontrollare: <link dell'artefatto | nessuna>
Revisori: <aree>
Prova dal vivo: <no | locale | staging <indirizzo>>
Account di test: <dove trovarlo, mai il valore> · File di prova: <percorsi | da preparare> · File vero: <percorso | nessuno>
Quando hai finito, rispondi con: link dell'artefatto, verdetto, base delle fonti, punti per gravità con i «Da chiudere per primi» in una riga ciascuno, domande per il cliente, copertura, non verificato.
```

5. Quando la sessione ha finito
- Apri il link e controlla che l'artefatto ci sia e che i conti tornino.
- Rileggi il limite settimanale e calcola quanto è salito dal passo 3. Se altre sessioni hanno lavorato nello stesso tempo, dillo: il numero comprende anche loro.
- All'utente dai il link, il verdetto e la base delle fonti. Poi i «Da chiudere per primi», uno per riga, e quanti sono gli altri punti. Poi le domande per il cliente: quante sono, con le più importanti in una riga ciascuna. Infine la copertura, cosa non è stato verificato e quanto limite è stato usato.
- Se ci sono punti o domande, l'ultima riga è una sola domanda a scelta numerata su cosa fare. Le scelte sono: correggere tutti i punti; correggere solo i «Da chiudere per primi»; preparare il testo con le domande per il cliente, che manderà l'utente; niente. Le correzioni seguono le skill di minchiate e il passo 7 di `../qa-test/SKILL.md`: prima un test che fallisce, poi la correzione più piccola, poi di nuovo il test. Una correzione che dipende da una domanda aperta aspetta la risposta del cliente, oppure segue la proposta scritta nella domanda, se l'utente la accetta. Dopo le correzioni proponi `/revisione` sul lavoro corretto: è la controverifica.

## Parte B: rivedere (nella sessione separata)

1. Prima l'atteso, poi il codice
- Leggi per intero il metodo del cliente e tutte le fonti, comunicazioni comprese, e guarda i disegni.
- Prima di aprire il codice, scrivi la matrice dei requisiti. Ha una riga per ogni richiesta trovata nelle fonti: un paragrafo di una specifica, un punto dell'analisi, una decisione in un messaggio o in una riunione, un caso di prova, un punto di una revisione precedente. Ogni riga ha:
  - un ID (`REQ-01`…);
  - cosa deve succedere;
  - il segno di origine, con il riferimento esatto;
  - la lente e l'area.
- Le richieste vaghe e quelle in contrasto tra loro non diventano righe: diventano domande per il cliente (`D-01`…).
- Poi completa la matrice con quello che il cliente controllerebbe anche se nessuno l'ha scritto:
  - per ogni schermata e ogni controllo toccati, le lenti A, C, D, F e G (origine «app»);
  - per ogni numero mostrato o calcolato, la lente B (origine «dati»);
  - le regole di dominio che si applicano (origine «dominio»).
  Con poche fonti, questa parte è la maggior parte della matrice.
- Se c'è una revisione nostra da ricontrollare, aggiungi alla matrice i suoi punti, ciascuno con il suo caso di prova.
- Solo dopo leggi i commit del soggetto (`git log`, `git diff`), le migrazioni, la versione, le dipendenze toccate e i test che esistono.

2. I revisori
- Avvia in parallelo un subagente per ogni area scelta. Ognuno parte a contesto vuoto: non vede il tuo ragionamento e non ha scritto il codice. A ciascuno passa:
  - le righe della matrice della sua area e le fonti;
  - i commit e i file;
  - le lenti, le gravità e il formato dei punti;
  - queste regole: l'atteso viene dalle fonti; conta anche il codice intorno ai commit, perché un commit può rompere funzioni che non tocca; ogni punto ha una prova; un dubbio sulle fonti diventa una domanda, non un punto.
- Le aree:
  - **Numeri e dominio** (lenti B, E, G e regole di dominio). Per ogni totale nuovo elenca tutte le schermate e tutti i calcoli che lo usano, e controlla che coincidano. Per ogni caso di prova o, se non ce ne sono, per ogni regola di calcolo trovata nelle fonti, prepara un esempio con numeri e rifai il conto a mano, non con il codice. Cerca i movimenti persi o contati due volte nei collegamenti.
  - **Grafica e testi** (lenti A, C, F, H). Per ogni controllo nuovo trova il gemello nel codice e segnala ogni differenza: componente, forma, carattere, colore del tema, parole. I testi che il cliente ha scritto tra « » devono essere identici. Cerca i plurali con il numero 1, le parole diverse per lo stesso concetto e i titoli generici («Attenzione», «Errore»).
  - **Rete e concorrenza**: la lente del codice con lo stesso nome.
  - **Rilascio e permessi**: la lente del codice con lo stesso nome. In più, se lo staging è raggiungibile, la sua configurazione reale: quale database usa e da quale commit viene la build, controllato dall'ora di compilazione.
  - **Flussi e riconoscimento** (lenti D, E, G sul codice): ogni flusso richiesto, seguito nel codice dall'ingresso fino all'ultima scrittura.
  Le lenti Guardie uguali, Test e Pulizia valgono per tutte le aree.
- Ogni revisore restituisce i suoi punti nel formato del passo 4, le domande per il cliente e lo stato delle sue righe della matrice.
- Intanto tu, o un altro subagente, lanci lint, analisi e suite di test del progetto, con le variabili che il metodo del cliente indica (ad esempio `TZ=Europe/Rome`). Per ogni correzione che ha un test, fai la controprova nel worktree del commit precedente: lì il test deve fallire.

3. La prova dal vivo (solo se scelta)
- Prima di scrivere qualsiasi dato, controlla l'ambiente: la build deve corrispondere al commit atteso e il database deve essere quello di test. Se lo staging usa il database di produzione, non scrivere niente: i casi che scrivono diventano `BLOCCATO`, con il motivo.
- Sul web usa il browser indicato dalle istruzioni dell'utente, altrimenti il browser integrato. Su mobile usa il simulatore iOS. Account e dati solo di test.
- Se mancano i file di prova, prepara nella cartella temporanea un piccolo file finto che copra le righe della matrice: segni, doppioni, collegamenti, limiti. Accanto scrivi il risultato atteso calcolato a mano: va nel rapporto come prova. Per un file vero, l'atteso viene dai suoi stessi totali (saldo iniziale e finale, somme), non dall'app.
- Percorri i flussi richiesti, dall'inizio alla fine.
- Per ogni numero scrivi una riga con: elemento, input, atteso, valore dell'app, differenza, esito. Controlla lo stesso numero in tutte le schermate che lo mostrano.
- Lenti A, F e H: se c'è un artefatto SCATTO della stessa versione, usa quello. Altrimenti fai pochi scatti mirati del controllo nuovo accanto al suo gemello, nelle varianti della lente F.
- Lente G: rifai gli import e le operazioni come indica la lente.
- Quello che non puoi provare (un telefono vero, due dispositivi, la versione precedente dell'app) va in «Non provato da noi».

4. Il coordinamento
Non riassumere: giudica.
- Togli i doppioni: la stessa causa vista da due revisori è un punto solo. Un problema che compare in più posti è un punto solo, con l'elenco dei posti.
- Se due revisori si contraddicono, torna alla fonte per decidere.
- Ogni punto bloccante o alto va riletto alla fonte e nel codice, e riprodotto come dice il contratto. Se non regge, va tra i rischi da verificare.
- Controlla il segno di origine di ogni punto: il riferimento deve esistere. Un punto che poggia solo sulla nostra analisi e contraddice una comunicazione del cliente diventa una domanda.
- Raccogli le domande per il cliente: richieste vaghe, fonti in contrasto, punti «nuovo» dove la scelta cambia il lavoro. Togli i doppioni e numerale `D-01`, `D-02`…, prima quelle che riguardano numeri e dati. Ognuna ha:
  - la domanda, scritta per il cliente, senza termini tecnici;
  - il perché, con le fonti che non bastano o si contraddicono;
  - la nostra proposta, cioè cosa facciamo se il cliente non risponde;
  - i requisiti e i punti che dipendono dalla risposta.
- Ogni riga della matrice deve avere uno stato, sia nel giro sul codice sia nella prova dal vivo. Gli stati sono `PASSATO`, `FALLITO R-xx`, `BLOCCATO`, `NON VERIFICATO`, «in attesa D-xx» oppure «non applicabile» con il motivo. Un `NON VERIFICATO` non diventa mai `PASSATO`.
- Numera i punti `R-01`, `R-02`… dal più grave.

Formato di un punto:
```
R-01 [bloccante] <titolo> · lente B · <segno di origine con il riferimento>
- Dove: `file:riga`, oppure schermata e passo
- Esempio: <con numeri veri, presi dal caso di prova, dal file o dal file finto>
- Oggi: <cosa fa> · Deve: <cosa deve fare> (<fonte>)< · Disegno: <immagine o bozza>>
- Caso di prova: 1. … 2. … 3. …
- Prova: <comando con esito, valore letto, riga di console o di database, scatto>
- Test che manca: <nome e cosa controlla | nessuno>
- Commit: <dove è entrato, se si sa>
```

5. Il verdetto
- «Da non consegnare»: c'è almeno un punto bloccante o alto, oppure un requisito principale è `FALLITO`.
- «Consegnabile con riserve»: ci sono solo punti medi o bassi, requisiti secondari non verificati, oppure requisiti principali che poggiano solo sulla nostra analisi non approvata o aspettano una domanda. Ogni riserva è elencata.
- «Consegnabile»: ogni requisito è verificato con una prova, non c'è nessun punto sopra il basso e nessuna domanda aperta su un requisito principale. Mai solo perché i test passano.
- «Non valutabile»: non si sa cosa il lavoro doveva fare (nessuna richiesta, comunicazione o analisi), oppure manca l'accesso al codice o all'app. Le sole fonti scarse non bastano per questo verdetto: decidono la base delle fonti e le riserve.

6. Il rapporto
Il rapporto è un artefatto: chiama lo strumento degli artefatti (`guide` con intent `other`) e segui le sue istruzioni. Il titolo è `Revisione <app> · <soggetto>`. Le sezioni, in quest'ordine:
- intestazione: app, soggetto e commit, data, aree dei revisori, prova dal vivo (dove, oppure no) e verdetto;
- «Base delle fonti»: le fonti usate, con tipo e data, e quanti requisiti vengono da ogni origine (cliente per iscritto, cliente a voce, nostra analisi approvata o no, app, dati, dominio). Così si vede subito quanto della revisione poggia sul cliente;
- «Da chiudere per primi»: i punti bloccanti e alti;
- «Domande per il cliente»;
- «Altri punti»: i medi e i bassi;
- «Test che mancano»;
- «Copertura»: la matrice e i conteggi dei requisiti (totali, passati, falliti, bloccati, non verificati, in attesa di una domanda, non applicabili); con la prova dal vivo, anche le tabelle dei numeri;
- «Controverifica», solo se c'era una revisione nostra da ricontrollare: per ognuno dei suoi punti, se è risolto e verificato, risolto ma non verificato, ancora aperto o non riproducibile;
- «Rischi da verificare»;
- «Non provato da noi», sempre presente;
- «Limiti della revisione»: fonti mancanti o solo nostre, accessi mancanti, indipendenza non garantita.
Senza lo strumento degli artefatti, scrivi lo stesso contenuto in `revisione/<data-ora>.md` nella cartella del progetto e indica il percorso.

7. Pulizia e risultato
- Ferma i server che hai avviato e rimuovi i worktree. Riporta browser e simulatore com'erano. Cancella la cartella temporanea con le comunicazioni e i file finti. Elenca i dati di test che hai creato.
- Rispondi con il link dell'artefatto, il verdetto e la base delle fonti. Poi i punti per gravità, con i «Da chiudere per primi» in una riga ciascuno. Poi le domande per il cliente, la copertura e cosa non è stato verificato.
