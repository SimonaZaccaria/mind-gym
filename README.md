# Mind Gym — PWA

Web app installabile (PWA) per il percorso di allenamento cognitivo.

## Avvio locale
Apri un terminale nella cartella e avvia un server statico, per esempio:

```bash
python -m http.server 8000
```

Apri `http://localhost:8000` nel browser. Per testare l'installazione PWA su un telefono è necessario pubblicare il sito su HTTPS (oppure usare localhost sul dispositivo).

## Pubblicazione gratuita
1. Crea un repository GitHub e carica tutti i file di questa cartella.
2. In GitHub apri Settings → Pages.
3. Seleziona Deploy from a branch, branch `main`, folder `/ (root)` e salva.
4. Apri l'URL HTTPS che GitHub Pages ti assegna dal telefono Android con Chrome.
5. Menu ⋮ → Aggiungi a schermata Home / Installa app.

I progressi sono salvati in `localStorage` sul dispositivo e non vengono sincronizzati automaticamente tra dispositivi. Esporta periodicamente un backup dalla schermata Progressi.

## Funzioni
- 8 livelli progressivi (20–55 minuti per blocco principale).
- Programma settimanale con attività per QuLTRA, corso quantum hardware, lettura e scacchi.
- Timer di concentrazione configurabile.
- Diario con check-in giornaliero.
- Statistiche e avanzamento/ripetizione del livello.
- Cache offline dopo la prima visita.
