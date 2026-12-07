import '@fontsource-variable/big-shoulders-display/wght'
import '@fontsource-variable/atkinson-hyperlegible-next/wght'
import '@fontsource-variable/atkinson-hyperlegible-mono/wght'
import '@fontsource/gochi-hand/400.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Le thème d'abord : le CSS d'un écran (dossier src/styles/), importé par son composant, vient après et peut le préciser (R-10).
import './index.css'
import App from './App.tsx'
import { FiletDeSecurite } from './FiletDeSecurite.tsx'
import { preparerRetour } from './miseEnPage/retour.ts'

// Défait au démarrage les entrées d'historique d'avant un rechargement (RU-09, M-6).
preparerRetour()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FiletDeSecurite>
      <App />
    </FiletDeSecurite>
  </StrictMode>,
)
