import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// La démo : l'app avec un faux profil. `npm run demo` l'ouvre, `npm run demo:page` en fait une seule page à partager.
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './',
  define: { __VERSION__: JSON.stringify(new Date().toISOString()) },
  resolve: { alias: { 'virtual:pwa-register': fileURLToPath(new URL('./sansMiseAJour.ts', import.meta.url)) } },
  plugins: [
    react(),
    {
      // Tout dans la page : le script et le style, pour qu'un seul fichier suffise.
      name: 'une-seule-page',
      enforce: 'post',
      generateBundle(_options, fichiers) {
        const page = fichiers['index.html']
        if (page?.type !== 'asset') return
        let html = String(page.source).replace(/<script[^>]*src=[^>]*><\/script>|<link rel="stylesheet"[^>]*>/g, '')
        for (const [nom, f] of Object.entries(fichiers)) {
          if (f.type === 'asset' && nom.endsWith('.css')) html = html.replace('</head>', () => `<style>${f.source}</style></head>`)
          if (f.type === 'chunk') html = html.replace('</body>', () => `<script type="module">${f.code.replaceAll('</script', '<\\/script')}</script></body>`)
          if (nom !== 'index.html') delete fichiers[nom]
        }
        page.source = html
      },
    },
  ],
  build: {
    outDir: fileURLToPath(new URL('../dist-demo', import.meta.url)), emptyOutDir: true, assetsInlineLimit: 10_000_000, cssCodeSplit: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
})
