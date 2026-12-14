---
name: qa-test
description: Collaudo QA del lavoro fatto in un branch. Coordina il collaudo del diff tra il branch corrente e main (modifiche non committate comprese). Trova il comportamento atteso, classifica le modifiche, scrive il piano e richiama le skill mirate (qa-code-tests per lint, tipi e test, qa-functional per i percorsi nel browser e le API, qa-visual per il confronto grafico con main, qa-accessibility per l'accessibilità). Poi unisce i risultati in un report con esito, bug e prove, e chiede prima di correggere. Caricala solo quando l'utente accetta la proposta di QA test fatta a fine lavoro (risponde sì, ok, vai, o sceglie quell'opzione) o quando la chiede esplicitamente (QA test, collaudo del branch, verifica che non ci siano bug prima del merge). Non caricarla di tua iniziativa alla fine di un task, perché prima la skill clean-architecture chiede all'utente se vuole il QA test.
---

# QA test del branch: coordinamento
Obiettivo: dimostrare, prima del merge, che quello che il branch aggiunge funziona e non rompe il resto. Lint e test verdi provano che il codice compila e che le parti testate fanno quello che il test si aspetta; non provano che la funzione nuova funzioni per l'utente, né che la pagina sia ancora in ordine. Questa skill decide cosa provare e come; il lavoro di dettaglio lo fanno quattro skill mirate.

Prima di tutto leggi `references/contract.md` (nella cartella di questa skill): stati dei casi, forza delle prove, formato dei bug, uso del browser e regole di sicurezza valgono per tutte le skill QA.

Regole:
- I bug si segnalano, non si correggono: prima il report, le correzioni solo dopo il sì dell'utente. Le uniche modifiche che fai senza chiedere sono i test nuovi.
- Non fare commit: i test scritti restano come modifiche da rivedere.
- Il comportamento atteso non si prende dal diff: il codice nuovo non può essere la prova di sé stesso.

1. Il diff
- Base: `main`; se non esiste, il branch di default (`git symbolic-ref --short refs/remotes/origin/HEAD`). Se c'è un remote, aggiorna prima la base (`git fetch origin main`) e usa `origin/main`.
- Modifiche: `git diff <base>...HEAD` (tre punti: solo quello che è cambiato da quando il branch è partito), più le modifiche non committate (`git diff HEAD`) e i file nuovi non tracciati (`git status --porcelain`). Se il diff è vuoto, fermati e dillo.
- Leggi ogni modifica con il contesto che serve. Salta i file generati (lockfile, build, snapshot), a meno che non siano l'unico cambiamento.
- Classifica i file e scegli le skill:

| Cosa cambia | Skill |
|---|---|
| sempre, se c'è codice | `qa-code-tests` |
| pagine, route, componenti, form | `qa-functional`, `qa-visual`, `qa-accessibility` |
| solo stili, token del tema, layout | `qa-visual`, `qa-accessibility` |
| endpoint, server action, API | `qa-functional` (richieste HTTP), più la UI che li chiama |
| dominio, casi d'uso, logica | `qa-code-tests`, più `qa-functional` sulla pagina o sull'API che la usa |
| database, migrazioni | `qa-code-tests`, più `qa-functional` con il controllo di persistenza |
| solo documentazione | nessuna: niente da collaudare, dillo e fermati |

- Mappa i file cambiati alle superfici dove l'utente li incontra: pagine e URL, endpoint, comandi. Una modifica interna si prova dalla superficie che la chiama.
- Se il diff tocca accessi, permessi, query con input esterni, upload, segreti, pagamenti o dati personali, carica `clean-architecture-guard:security-basics` e aggiungi i suoi casi al piano.

2. Il comportamento atteso
Cerca i criteri in quest'ordine e fermati alla prima fonte che li dà:
1. la richiesta dell'utente e il piano di questo task nella conversazione;
2. issue o descrizione della pull request (`gh pr view` se esiste);
3. documenti del progetto: specifiche, `docs/`, CLAUDE.md, README;
4. il comportamento della base per tutto quello che il branch non doveva cambiare;
5. solo se non c'è altro, il diff: scrivi accanto ai criteri "dedotto dal codice", perché sono i meno affidabili.
Scrivi la fonte di ogni criterio. Se il diff fa qualcosa che i criteri non chiedono, o non fa qualcosa che chiedono, è già un risultato da riportare.

3. Il piano
Scrivi i casi in tre giri, perché il primo trova solo i casi che chi ha scritto il codice aveva già in mente:
- giro 1, funzionale: per ogni criterio, il percorso normale. `TC-01 Given <stato>, when <azione>, then <risultato visibile> (fonte: …)`;
- giro 2, ostile: rileggi il giro 1 e cerca come romperlo (le liste sono nelle skill mirate);
- giro 3, buchi: regressioni nelle funzioni vicine che usano lo stesso codice, grafica rispetto alla base, accessibilità, larghezza da telefono, errori in console.
Unisci, togli i doppioni, assegna ogni caso a una skill. Mostra il piano in poche righe e vai avanti senza aspettare.
Diff grande (più di circa 40 file di codice): ordina per rischio, prima dati, sicurezza e flussi principali, e dichiara cosa resta fuori.

4. L'ambiente, preparato una volta per tutte le skill
- Avvio dell'app: se il progetto ha una skill per avviarla (`.claude/skills/run-*`) o c'è la skill `run` di Claude Code, usala; altrimenti il comando del progetto (`package.json`, `Makefile`, README), in background. Controlla che la pagina mostri contenuto vero e non una schermata di errore della build.
- Accesso: account di test dal seed, dalle fixture o da `.env.example`; se non c'è, chiedilo all'utente invece di crearne uno su un servizio esterno.
- Base per i confronti, se servono `qa-visual` o `qa-accessibility` o un test da provare sulla base: `git worktree add <cartella temporanea> <base>`. Se il lockfile è uguale tra base e branch, collega le dipendenze già installate invece di reinstallarle. Avvia la base su un'altra porta. Se la base non parte o l'installazione supera circa 5 minuti, salta i confronti e scrivilo nel report.
- Marcatore della corsa per i dati che crei: `qa-<data-ora>`.

5. L'esecuzione
- Carica con lo strumento Skill solo le skill scelte al passo 1, in quest'ordine: `clean-architecture-guard:qa-code-tests`, `clean-architecture-guard:qa-functional`, `clean-architecture-guard:qa-visual`, `clean-architecture-guard:qa-accessibility`. Passa a ciascuna i casi assegnati, i criteri con la fonte e l'ambiente già pronto, così non rifà i passi 1-4.
- I test di codice non usano il browser: se puoi, affidali a un subagente che lavora mentre tu fai le prove nel browser.
- Se una skill trova un bug che blocca le altre (la pagina non si carica), segna come `BLOCCATO` i casi che dipendono da lì e vai avanti con il resto.

6. Il report
Unisci i risultati delle skill, togli i doppioni (stessa causa vista da due skill), rinumera i bug in un'unica sequenza `B-01`, `B-02`… dal più grave, poi scrivi:

```
## QA test: <branch> rispetto a <base>: <Pronto | Pronto con riserve | Non pronto>
Diff: <N> file, +<righe> −<righe>, <N> commit<, più modifiche non committate>
Criteri: <N>, fonte principale: <richiesta | issue | PR | documenti | dedotti dal codice>
Casi: <N passati, N falliti, N bloccati, N non verificati>

### Bug (i più gravi prima)
<B-01 … nel formato del contratto>

### Risultati per area
<tabelle delle skill mirate: codice, funzionali, grafica, accessibilità>

### Non verificato
<sempre presente: cosa non è stato provato e perché; "nessuno" se è tutto provato>

### Sospetti, ambiente, dati di test creati
```

- Esito: "Non pronto" con almeno un bug bloccante o alto, o con un criterio principale non verificato; "Pronto con riserve" con soli bug medi o bassi, o con parti secondarie non verificate; "Pronto" altrimenti.
- Alla fine ferma i server avviati, rimuovi il worktree della base (`git worktree remove`) e riporta il browser alla dimensione normale.
- Ultima riga: se ci sono bug, una sola domanda a scelta numerata su quali correggere (tutti; solo bloccanti e alti; nessuno). Senza bug, nessuna domanda.

7. Dopo il sì
- Correggi seguendo le skill di clean-architecture-guard; caricale se in questo task non l'hai ancora fatto.
- Per ogni bug: se non c'è già un test che lo riproduce, scrivilo prima e controlla che fallisca; poi la correzione più piccola che lo risolve; poi riesegui il test e il caso nel browser.
- Al massimo due tentativi per bug: se non basta, fermati e descrivi cosa hai provato.
- Se la correzione richiede di cambiare schema dei dati, architettura o design, non farla: chiedi.
- Alla fine riesegui solo le skill che coprivano i bug corretti e aggiorna il report. Non riproporre il QA test: l'hai appena fatto.
