# Live zetten op GitHub Pages (gratis)

De website wordt automatisch gebouwd, getest en gepubliceerd via [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml).

## Stap 1 — Repository aanmaken & pushen

1. Maak een nieuwe GitHub-repository aan (bijv. `princenbosch-regelsituaties`).
   - *Let op:* Op een gratis GitHub-account is **GitHub Pages** beschikbaar voor **Public** repositories. Je data staat veilig in je eigen Google Sheet/Drive (niet in GitHub).
2. Push deze map (`C:\dev\Rule_Website`) naar branch `main`:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Lastige Regelsituaties Princenbosch"
   git branch -M main
   git remote add origin https://github.com/<jouw-gebruikersnaam>/<repo-naam>.git
   git push -u origin main
   ```

## Stap 2 — GitHub Pages inschakelen

1. Open je repository op GitHub en ga naar **Settings → Pages**.
2. Kies onder **Build and deployment → Source** voor **GitHub Actions**.

## Stap 3 — Google Apps Script URL koppelen

1. Ga op GitHub naar **Settings → Secrets and variables → Actions**.
2. Open het tabblad **Variables** (niet Secrets) en klik op **New repository variable**.
3. Vul in:
   - **Name:** `VITE_API_URL`
   - **Value:** de `/exec` URL uit [Stap 4 van `GOOGLE_SETUP.md`](GOOGLE_SETUP.md)
4. Ga naar het tabblad **Actions** → **Deploy to GitHub Pages** → **Run workflow** (of push een nieuwe commit).

Na ongeveer 1 minuut staat je website live op:
`https://<jouw-gebruikersnaam>.github.io/<repo-naam>/`
