# Lastige Regelsituaties — Princenbosch

Een lichtgewicht, gratis te hosten Nederlandse webapplicatie voor het vastleggen en raadplegen van **lastige regelsituaties** per lus (**Lus A**, **Lus B**, **Lus C** en **Par 3**) en per hole (of algemeen voor een hele lus) bij **Golfclub Princenbosch**.

*(Interne applicatie — zelfde huisstijl en opzet als `Referee_Program`.)*

## Functionaliteiten

- **Overzicht per lus en per hole:** Filter snel op **Lus A**, **Lus B**, **Lus C**, **Par 3**, op **Algemeen (hele lus)** of **Hole 1 t/m 9**, en zoek op regelnummer of trefwoord.
- **Nieuwe situaties melden:** Voeg meerdere situaties per hole of per lus toe met:
  - **De situatie**
  - **Toe te passen regel**
  - **Notities / aandachtspunten**
  - **Foto’s** (tot 5 foto’s per situatie, automatisch verkleind in de browser voor snelle uploads op mobiel en klikbaar in een full-screen viewer).
- **Duidelijke laad- en opslagfeedback:** Skeleton-laadscherm bij het openen, draaiende verversknop met tijdstip, laadplaceholders voor foto’s, en een blokkerend voortgangsscherm (met voortgangsbalk bij foto-uploads) tijdens het opslaan.
- **Beheerpaneel (wachtwoordbeveiligd):** Bereikbaar via het slotje rechtsboven, onderaan in de footer of via `#beheer`. Hiermee kunnen situaties en foto’s worden bewerkt, verwijderd of als JSON-backup worden geëxporteerd.
- **100% gratis te hosten:** Frontend op **GitHub Pages**, database in **Google Sheets** en foto’s in **Google Drive** (15 GB gratis) via **Google Apps Script**.

---

## Snel starten (lokaal testen zonder Google-koppeling)

Zolang `VITE_API_URL` niet is ingesteld, start de app automatisch in **lokale Testmodus** (`localStorage`):

```bash
npm install
npm run dev
```

Open daarna `http://localhost:5173`.
- Beheerwachtwoord in Testmodus: **`demo123`**
- Gebruik **Reset testdata** in de bovenste balk om terug te gaan naar de voorbeeldsituaties.

### Commando's

| Commando | Doel |
| :--- | :--- |
| `npm run dev` | Start lokale ontwikkelserver (`http://localhost:5173`) |
| `npm test` | Draait alle Vitest unit tests |
| `npm run build` | Controleert TypeScript en bouwt de productiebestanden in `dist/` |
| `npm run preview` | Bekijkt de gebouwde productie-versie lokaal |

---

## Documentatie

- [**Gebruikershandleiding (PDF, 2 pagina's)**](docs/Handleiding_Regelsituaties_Princenbosch.pdf) — Korte handleiding met schermafbeeldingen om met referees en leden te delen.
- [**Google Sheets, Drive & Apps Script instellen**](docs/GOOGLE_SETUP.md) — Stap-voor-stap handleiding voor je database, foto-map en wachtwoordbeveiliging.
- [**Live zetten op GitHub Pages**](docs/DEPLOYMENT.md) — Hoe je de website gratis publiceert via GitHub Pages.
