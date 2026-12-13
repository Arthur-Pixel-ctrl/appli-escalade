import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig, type Plugin } from 'vitest/config'

// En développement, Vite et React injectent des scripts en ligne que la politique de sécurité de index.html bloquerait.
// On retire donc la balise `Content-Security-Policy` en développement ; la version construite la garde.
const sansCspEnDeveloppement: Plugin = {
  name: 'sans-csp-en-developpement',
  apply: 'serve',
  transformIndexHtml: (html) => html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, ''),
}

// Configuration de l'outil de construction (Vite).
export default defineConfig({
  // Chemins relatifs : l'app fonctionne quel que soit l'hébergement choisi.
  base: './',
  // Date de construction, affichée dans le profil pour savoir quelle version tourne.
  define: { __VERSION__: JSON.stringify(new Date().toISOString()) },
  plugins: [
    sansCspEnDeveloppement,
    react(),
    // Rend l'app installable sur téléphone et utilisable hors ligne.
    VitePWA({
      // « prompt » : une nouvelle version n'est appliquée que lorsque l'utilisateur le demande,
      // pour ne jamais recharger l'app au milieu d'une séance.
      registerType: 'prompt',
      includeAssets: ['favicon.svg'],
      // Les polices (woff2) sont mises en cache pour fonctionner hors ligne.
      workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2}'] },
      manifest: {
        name: 'Get me to 9a',
        short_name: 'Get me to 9a',
        description: "Get me to 9a : ton carnet d'entraînement d'escalade. Séances guidées, chrono, plan.",
        lang: 'fr',
        display: 'standalone',
        orientation: 'portrait',
        // = --fond dans index.css (le manifeste ne lit pas les variables)
        background_color: '#F1EFE9',
        theme_color: '#F1EFE9',
        icons: [{ src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
    }),
  ],
  test: { environment: 'node' },
})
