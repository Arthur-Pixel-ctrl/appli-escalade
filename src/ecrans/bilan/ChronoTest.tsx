import { useEffect, useRef, useState } from 'react'
import { PREPARATION_S } from '../../chrono/sequence.ts'
import { garderEcranAllume, signal } from '../../chrono/signaux.ts'

/**
 * Le chronomètre d'un test, en plein écran : un compte à rebours pour se mettre en place, puis les secondes montent.
 * On l'arrête quand on lâche ; le temps arrive dans le champ, où il se corrige.
 * L'heure de départ fait foi, pas le nombre de tours de la minuterie : le temps reste juste si l'écran se fige.
 */
export function ChronoTest({ titre, onArret, onAnnuler, onStop }: {
  titre: string
  onArret: (secondes: number) => void
  onAnnuler: () => void
  onStop: () => void
}) {
  const volet = useRef<HTMLDivElement>(null)
  const [departMs] = useState(() => Date.now() + PREPARATION_S * 1000)
  const [maintenant, setMaintenant] = useState(() => Date.now())
  const enEffort = maintenant >= departMs
  const secondes = enEffort ? Math.floor((maintenant - departMs) / 1000) : Math.ceil((departMs - maintenant) / 1000)

  useEffect(() => {
    volet.current?.querySelector('button')?.focus()
    const relacherEcran = garderEcranAllume()
    const minuterie = window.setInterval(() => setMaintenant(Date.now()), 100)
    return () => { window.clearInterval(minuterie); relacherEcran() }
  }, [])
  // Trois bips, puis le départ : on n'a pas à regarder l'écran.
  useEffect(() => { if (!enEffort && secondes <= 3) signal.decompte() }, [enEffort, secondes])
  useEffect(() => { if (enEffort) signal.debutEffort() }, [enEffort])

  const texte = secondes >= 60 ? `${Math.floor(secondes / 60)}:${String(secondes % 60).padStart(2, '0')}` : String(secondes)
  return (
    <div ref={volet} className="apercu-chrono chrono-test" role="dialog" aria-modal="true" aria-label={`Chronomètre : ${titre}`}>
      <div className={`chrono ${enEffort ? 'effort' : 'preparation'}`}>
        <p className="pour-lecteur" aria-live="assertive">{enEffort ? 'C’est parti' : 'Mets-toi en place'}</p>
        <div className="chrono-tete"><span>{titre}</span></div>
        <div className="chrono-centre" aria-live="off">
          <p className="chrono-consigne">{enEffort ? 'Tiens bon' : 'En place'}</p>
          <p className={`chrono-nombre ${texte.length >= 5 ? 'tres-long' : texte.length >= 3 ? 'long' : ''}`} role="timer">
            {[...texte].map((c, i) => <span key={i} className={c === ':' ? 'dp' : 'c'}>{c}</span>)}
          </p>
          <p className="chrono-sous">{enEffort ? 'Tu pourras corriger le temps après' : 'Le temps part à zéro'}</p>
        </div>
        <div className="chrono-actions">
          {/* L'heure se lit à l'appui, pas au dernier affichage. */}
          {enEffort
            ? <button type="button" className="bouton-chrono" onClick={() => onArret(Math.floor((Date.now() - departMs) / 1000))}>Arrêter</button>
            : <button type="button" className="bouton-chrono" onClick={onAnnuler}>Annuler</button>}
        </div>
        <button type="button" className="bouton-second stop-discret" onClick={onStop}>Stop, ça fait mal</button>
      </div>
    </div>
  )
}
