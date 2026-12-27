import type { ResultatTest } from '../../donnees/modele.ts'
import type { TestRepere } from '../Bilan.outils.ts'
import { apresAppui, ecartAvec, enTexte, GRILLE, pointsDeLaGrille, reperePasse, valeurSaisie, type Saisie } from './tableau.outils.ts'

/** Le champ d'un test : le nombre se tape ou s'ajuste, et se compare tout de suite au bilan d'avant. */
export function SaisieTest({ test, saisie, avant, aujourdhui, erreur, onSaisir, onChrono }: {
  test: TestRepere
  saisie: Saisie
  avant?: ResultatTest
  aujourdhui: string
  erreur: boolean
  onSaisir: (s: Saisie) => void
  onChrono: () => void
}) {
  const valeur = valeurSaisie(test, saisie)
  const pas = enTexte(test.pas ?? 1)
  const bloc = test.ficheId === 'test-blocs-reperes'
  const quand = avant && reperePasse(avant.date, aujourdhui)
  const ecart = valeur === null ? null : ecartAvec(test, avant, { valeur, date: aujourdhui, note: saisie.bloc })

  // Rien de saisi : le résultat d'avant, nommé comme tel. Il ne remplit jamais le champ tout seul.
  const retour = () => {
    if (erreur) return <p className="message-erreur" role="alert">{test.id === GRILLE ? 'Note chacun des 10 points pour avoir ton total.' : `Écris ton résultat, en ${test.unite}.`}</p>
    if (valeur === null) {
      if (test.id === GRILLE) return <p className="texte-3">{(saisie.notes ?? []).filter((n) => n !== undefined).length} sur {pointsDeLaGrille().length} points notés</p>
      if (!avant) return null
      return (
        <button type="button" className="bouton-texte" onClick={() => onSaisir({ ...saisie, texte: enTexte(avant.valeur) })}>
          Même résultat qu’{/^le/.test(quand!) ? 'avant' : `en ${quand}`} : {enTexte(avant.valeur)}
        </button>
      )
    }
    if (avant && !ecart) return <p className="texte-3">Ce n’est pas le même bloc qu’avant : les deux nombres ne se comparent pas.</p>
    const total = test.id === GRILLE ? `Total : ${valeur} sur ${pointsDeLaGrille().length * 5}` : ''
    if (!total && !ecart) return null
    return <p className="donnee">{[total, ecart && `${ecart.texte}${ecart.progres ? ', en progrès' : ''}`].filter(Boolean).join(' · ')}</p>
  }

  return (
    <div className="pile saisie-test">
      {bloc && (
        <label className="champ"><span>Quel bloc ? <span className="texte-3">(couleur et secteur, ou planche)</span></span>
          <input type="text" autoComplete="off" value={saisie.bloc ?? ''} onChange={(e) => onSaisir({ ...saisie, bloc: e.target.value })} />
        </label>
      )}
      {test.id === GRILLE ? (
        <>
          <p className="texte-3">1 = souvent raté · 3 = selon les jours · 5 = automatique</p>
          <ol className="grille-points">
            {pointsDeLaGrille().map((point, i) => (
              <li key={point}>
                <fieldset className="question">
                  <legend>{point}</legend>
                  <div className="choix cinq">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" className="chiffres" aria-pressed={saisie.notes?.[i] === n}
                        onClick={() => { const notes = [...(saisie.notes ?? [])]; notes[i] = n; onSaisir({ ...saisie, notes }) }}>{n}</button>
                    ))}
                  </div>
                </fieldset>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <>
          {test.chrono && <button type="button" className="bouton-second lancer-chrono" onClick={onChrono}>{valeur === null ? 'Lancer le chrono' : 'Refaire le chrono'}</button>}
          <div className="saisie-nombre">
            <button type="button" className="bouton-second" aria-label={`Enlever ${pas}`} onClick={() => onSaisir({ ...saisie, texte: apresAppui(test, saisie.texte, -1, avant?.valeur) })}>−</button>
            <label>
              <input
                type="text" inputMode={test.decimales ? 'decimal' : 'numeric'} autoComplete="off" value={saisie.texte}
                aria-label={bloc ? 'Mouvements réussis d’affilée' : `Résultat, en ${test.unite}`} aria-invalid={erreur || undefined}
                onChange={(e) => onSaisir({ ...saisie, texte: e.target.value })}
              />
              <span aria-hidden="true">{test.unite}</span>
            </label>
            <button type="button" className="bouton-second" aria-label={`Ajouter ${pas}`} onClick={() => onSaisir({ ...saisie, texte: apresAppui(test, saisie.texte, 1, avant?.valeur) })}>+</button>
          </div>
        </>
      )}
      <div className="saisie-retour" aria-live="polite">{retour()}</div>
    </div>
  )
}
