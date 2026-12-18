# quota-tracker

Mod per Claude Code che mostra la quota settimanale rimasta e quanta ne consuma ogni turno. Tutto resta sul tuo computer.

- Barra sopra il prompt: `65.5% rimasta · ultimo prompt +2.5% · sessione +6.1% · 18.4k token (misurato)`, con il pulsante Dettagli.
- `/quota` apre il pannello: rimasta, data di azzeramento, ultimo aggiornamento, stato dei dati (validi, non aggiornati, non disponibili) e cronologia per turno.
- `/quota-clear` cancella la cronologia salvata.

## Come misura

Il valore settimanale viene dai dati sui limiti della sessione (`$.session.usage()`, finestra `seven_day`). Si aggiorna solo quando Claude risponde, quindi può restare indietro. Ogni turno confronta il valore prima e dopo:

| Affidabilità | Significato |
|---|---|
| misurato | nessun'altra sessione vista attiva nell'intervallo |
| ambiguo | un'altra sessione era in esecuzione, o lo è stata dopo il turno precedente di questa sessione |
| non disponibile | manca un valore, c'è stato un azzeramento o il consumo è sceso |

I token del turno sono input + output + scritture in cache; le letture dalla cache sono escluse (ipotesi: pesano poco sulla quota), ma vengono salvate. Il totale di sessione somma i delta di questa sessione, quelli ambigui compresi, e riparte da 0 se il mod si ricarica. Il delta è in punti percentuali della quota settimanale (mostrato come `+2.5%`) ed è una differenza osservata, non un costo esatto. Un turno non è un'attività: la cronologia ha una riga per turno. I turni dei subagent contano dentro il turno che li ha avviati.

## Privacy

Nello store locale del plugin (fino a 200 turni) restano id, orari, valori della quota, conteggi di token e affidabilità. Mai prompt o testo delle conversazioni. Non viene inviato nulla all'esterno.

## Installazione e test

```bash
claude --plugin-dir <questa cartella>
claude plugin test <questa cartella>
```

Limiti noti: il motore riporta la quota con una sola cifra decimale, quindi 0,1% è la risoluzione minima.  la quota è condivisa da tutte le tue sessioni e dispositivi. Gli altri dispositivi non si vedono, quindi il loro consumo può comparire in un delta "misurato". Se l'account non riporta ancora un valore, il primo turno non ha un dato precedente.
