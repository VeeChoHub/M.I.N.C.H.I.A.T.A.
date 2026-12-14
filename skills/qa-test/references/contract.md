# Contratto comune delle skill QA
Vale per `qa-test`, `qa-code-tests`, `qa-functional`, `qa-visual` e `qa-accessibility`. Tiene uguali stati, prove e formato dei risultati, così il report finale li unisce senza tradurli.

## Stati di un caso
- `PASSATO`: c'è una prova di questa esecuzione (vedi sotto). Niente "passato con riserve": se c'è una riserva, il caso è `FALLITO` o `NON VERIFICATO`.
- `FALLITO`: la prova mostra un comportamento diverso dall'atteso. Collega il bug (`B-01`).
- `BLOCCATO`: non si è potuto eseguire per un motivo esterno al codice (server che non parte, account mancante, servizio esterno). Scrivi cosa serve per sbloccarlo.
- `NON VERIFICATO`: non provato, con il motivo. Non diventa mai `PASSATO` per deduzione.
Ogni caso finisce in uno di questi stati: la lista è un conteggio, non un copione.

## Forza delle prove (dalla più forte)
1. Deterministica: uscita di un comando con il codice di uscita, valore letto dalla pagina (testo, valore di un campo, URL, stile calcolato, misura), stato HTTP e corpo di una risposta, riga di database.
2. Confronto prima/dopo: albero di accessibilità o DOM prima e dopo l'azione, o base contro branch.
3. Giudizio su screenshot: solo per quello che si vede e non si misura (allineamento, sovrapposizioni, gerarchia visiva). Descrivi prima cosa osservi, poi giudica.
Regole:
- `PASSATO` richiede una prova di livello 1 o 2. Uno screenshot da solo non prova uno stato: affiancalo a un valore letto.
- Leggere il codice, l'uscita "0 errori" di un comando che non ha girato davvero, un'esecuzione precedente o "dovrebbe funzionare" non sono prove.
- Il comportamento atteso viene dai criteri (richiesta dell'utente, issue, PR, documenti, comportamento della base), mai dal codice che stai provando. Un valore atteso calcolato dal codice sotto test non prova niente.
- Diverso dalla base non vuol dire giusto, e uguale alla base non vuol dire giusto se il cambiamento doveva cambiarlo.

## Conferma di un bug
- Riproducilo una seconda volta dallo stesso stato iniziale prima di segnalarlo. Se non si ripete, è un "sospetto": va in una lista a parte, non tra i bug.
- Riduci i passi al minimo che lo fa comparire.
- Distingui i problemi dell'ambiente (chiave locale mancante, servizio spento, dati vecchi) dai bug del branch: vanno nella sezione "Ambiente", non tra i bug.
- Se lo stesso problema compare in più punti, è un bug solo, con l'elenco dei punti.

## Gravità
- bloccante: perdita o corruzione di dati, falla di sicurezza, flusso principale rotto;
- alto: la funzione nuova non funziona in un caso comune, o una funzione esistente si è rotta (regressione);
- medio: caso limite, messaggio sbagliato, problema di accessibilità che non blocca;
- basso: estetica, intoppi d'uso minori.

## Formato dei risultati di una skill
Ogni skill restituisce, nell'ordine:
```
### <Nome dell'area>: <N passati, N falliti, N bloccati, N non verificati>
| ID | Caso | Stato | Prova |
|----|------|-------|-------|
| TC-01 | … | PASSATO / FALLITO B-01 / BLOCCATO / NON VERIFICATO | comando, valore letto o riga di console |

B-01 [gravità] <titolo>
- Dove: `file:riga` oppure pagina e passo
- Per riprodurlo: 1. … 2. … 3.
- Atteso (fonte: <criterio>) / Ottenuto: …
- Prova: …
- Correzione proposta: <una riga>

Sospetti: …
Ambiente: …
Dati di test creati: …
```

## Browser
- Usa il browser indicato dalle istruzioni dell'utente; se non ne indicano uno, il browser integrato dell'app, altrimenti Playwright.
- Strumenti del browser integrato:
  - leggere: `read_page` (albero di accessibilità), `get_page_text`, `find`;
  - agire: `computer` (clic, testo, tasti), `form_input`;
  - misurare: `javascript_tool`, solo in lettura (`getBoundingClientRect`, `getComputedStyle`, `document.fonts`, `scrollWidth`);
  - console e rete: `read_console_messages`, `read_network_requests`;
  - larghezza e tema: `resize_window` (375, 768, 1440 px; `colorScheme: dark`);
  - base e branch affiancati: `tabs_create`.
- Usa lo screenshot per quello che solo la vista mostra; per il resto leggi la pagina, che costa meno contesto.
- Alla fine riporta il browser alla dimensione normale e chiudi le schede che hai aperto.

## Sicurezza dei test
- Solo in locale o sull'ambiente di test che l'utente indica, con account e dati di test (seed, fixture, `.env.example`, o scritti dall'utente in chat). Mai produzione, mai credenziali reali, mai pagamenti veri: solo la modalità test del provider.
- Segna i dati che crei con un marcatore della corsa (`qa-<data-ora>`) e alla fine elenca cosa hai creato.
- Prima di un'azione distruttiva o con effetti fuori dall'app (cancellare, inviare email, pagare, pubblicare) su dati condivisi, chiedi.
