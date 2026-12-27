// L'app réelle, ouverte avec un faux profil (`profil.ts`), pour essayer les écrans avec des mois de données.
// `fake-indexeddb` passe en premier : la base vit en mémoire, rien n'est écrit sur l'appareil, et tout repart à zéro
// à chaque ouverture. Les vraies données de l'app ne sont jamais lues ni touchées.
import 'fake-indexeddb/auto'
import '@fontsource-variable/big-shoulders-display/wght'
import '@fontsource-variable/atkinson-hyperlegible-next/wght'
import '@fontsource-variable/atkinson-hyperlegible-mono/wght'
import '@fontsource/gochi-hand/400.css'
import { createRoot } from 'react-dom/client'
import '../src/index.css'
import App from '../src/App.tsx'
import { remplirProfilDEssai } from './profil.ts'

void remplirProfilDEssai().then(() => createRoot(document.getElementById('root')!).render(<App />))
