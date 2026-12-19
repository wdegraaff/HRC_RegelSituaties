# Google Sheets, Drive & Apps Script instellen

Deze applicatie gebruikt een privé **Google Sheet** als database en een **Google Drive-map** voor geüploade foto's (15 GB gratis), gekoppeld via **Google Apps Script**.

---

## Stap 1 — Google Sheet aanmaken

1. Ga naar [Google Sheets](https://sheets.google.com) en maak een nieuwe spreadsheet aan, bijv. **`Princenbosch Regelsituaties`**.
2. Je hoeft geen tabbladen of kolommen zelf aan te maken — het script maakt het tabblad `Situaties` en alle kolommen automatisch aan bij het eerste gebruik.

## Stap 2 — Google Apps Script toevoegen

1. Klik in de Google Sheet bovenin op **Extensies → Apps Script**.
2. Verwijder de standaard inhoud van `Code.gs`.
3. Kopieer de volledige inhoud van [`google-apps-script/Code.gs`](../google-apps-script/Code.gs) uit dit project en plak deze in `Code.gs`.
4. Klik op het **Opslaan**-icoon (of `Ctrl+S`).

## Stap 3 — Wachtwoord & instellingen configureren

Ga in Apps Script links naar **Projectinstellingen** (tandwiel) → **Scripteigenschappen** → **Scripteigenschap toevoegen**:

| Eigenschap | Verplicht? | Uitleg |
| :--- | :--- | :--- |
| `ADMIN_PASSWORD` | **Ja** | Wachtwoord voor het Beheerpaneel (verwijderen van situaties, beheren & JSON-backup). |
| `CLUB_CODE` | Optioneel | Gedeelde code die gebruikers moeten invullen om een situatie te plaatsen of aan te vullen/bewerken. Laat leeg als iedereen zonder code mag plaatsen en bewerken. |
| `REQUIRE_CODE_FOR_READ` | Optioneel | Zet op `true` als ook het **bekijken** van situaties achter de `CLUB_CODE` moet. Laat leeg als iedereen mag lezen. |
| `DRIVE_FOLDER_ID` | Optioneel | ID van een specifieke Google Drive-map voor foto's. Als je dit leeg laat, maakt het script automatisch een map `RegelSituaties_Fotos` aan in je Google Drive. |

## Stap 4 — Uitrollen als Web-app

1. Klik rechtsboven in Apps Script op **Implementeren → Nieuwe implementatie**.
2. Kies als type **Web-app**.
3. Stel in:
   - **Uitvoeren als:** `Ik` (jouw Google-account)
   - **Wie heeft toegang:** `Iedereen` *(nodig zodat de GitHub Pages website met het script kan praten; de echte beveiliging gebeurt via `ADMIN_PASSWORD` en optioneel `CLUB_CODE`)*
4. Klik op **Implementeren** en geef eenmalig toestemming aan je eigen Google-account (Sheets + Drive).
5. Kopieer de **Web-app-URL** (eindigt op `/exec`).

## Stap 5 — Koppelen aan de website

- **Lokaal testen:** Maak een bestand `.env.local` in de hoofdmap van dit project met:
  ```env
  VITE_API_URL=https://script.google.com/macros/s/JOUW_SCRIPT_ID/exec
  ```
- **Live op GitHub Pages:** Voeg `VITE_API_URL` toe als **Repository Variable** in GitHub (zie [`DEPLOYMENT.md`](DEPLOYMENT.md)).

> **Tip bij latere wijzigingen in `Code.gs`:** Klik in Apps Script op **Implementeren → Implementaties beheren → Bewerken (potlood) → Versie: Nieuwe versie → Implementeren**. De URL blijft dan hetzelfde.
