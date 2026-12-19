export const APP_CONFIG = {
  appName: 'Lastige Regelsituaties',
  clubName: 'Princenbosch',
  locationName: 'Golfclub Princenbosch',
  // Optioneel: vul VITE_API_URL in via .env.local of GitHub Actions Variables.
  // Als deze leeg is, start de app automatisch in lokale Testmodus.
  apiUrl: (import.meta.env.VITE_API_URL as string | undefined)?.trim() || '',
  demoAdminPassword: 'demo123',
  maxPhotosPerSituation: 5,
  maxPhotoDimensionPx: 1600,
  photoJpegQuality: 0.82,
};

export const IS_DEMO_MODE = !APP_CONFIG.apiUrl;
