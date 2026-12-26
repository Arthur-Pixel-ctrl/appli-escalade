import { useRef, useState } from 'react'
import { COTATIONS_BLOC, COTATIONS_VOIE, ZONES, depuisReponse3, poutreEffective, versReponse3, type JourSemaine, type LieuEntrainement, type Profil, type Reponse3, type ZoneDouleur } from '../donnees/profil.ts'
import { SALLES } from '../donnees/salles.ts'
import { POURQUOI_POUTRE } from './poutreChoix.ts'

interface Props {
  initial: Profil
  titre?: string // sans titre, le formulaire est une section d'un écran qui a déjà le sien (Profil)
  libelleValider: string
  // Les zones cochées à « Une douleur en ce moment ? » (premier lancement seulement) : l'écran qui reçoit en fait des douleurs déclarées.
  onValider: (p: Profil, zonesDouleur: ZoneDouleur[]) => void
  // Premier lancement : seulement l'essentiel (H2), avec la question des douleurs. Ensuite, tous les champs, à toutes les largeurs ;
  // dans Profil, une douleur se déclare dans la section « Douleurs déclarées ».
  premierLancement?: boolean
  modifieLe?: string // date de modification du profil, affichée dans la fiche des prérequis
}

// Nom court à l'écran pour tenir sur un écran étroit ; le nom complet est lu par le lecteur d'écran.
const JOURS: { valeur: JourSemaine; nom: string; complet: string }[] = [
  { valeur: 'lundi', nom: 'Lun.', complet: 'Lundi' }, { valeur: 'mardi', nom: 'Mar.', complet: 'Mardi' },
  { valeur: 'mercredi', nom: 'Mer.', complet: 'Mercredi' }, { valeur: 'jeudi', nom: 'Jeu.', complet: 'Jeudi' },
  { valeur: 'vendredi', nom: 'Ven.', complet: 'Vendredi' }, { valeur: 'samedi', nom: 'Sam.', complet: 'Samedi' },
  { valeur: 'dimanche', nom: 'Dim.', complet: 'Dimanche' },
]
const LIEUX: { valeur: LieuEntrainement; nom: string }[] = [
  { valeur: 'salle_bloc', nom: 'Salle de bloc' },
  { valeur: 'salle_voie', nom: 'Salle avec des voies (corde et assureur)' },
  { valeur: 'maison', nom: 'À la maison (poutre ou barre)' },
]
const REPERES: { valeur: Profil['repereTraction']; nom: string }[] = [
  { valeur: 'aucun', nom: 'Aucun' },
  { valeur: 'hommes', nom: 'Repère hommes (165 % du poids du corps)' },
  { valeur: 'femmes', nom: 'Repère femmes (135 %)' },
]

// Un groupe de boutons où l'on choisit une seule valeur.
function Choix<T extends string | number | boolean>({ legende, options, valeur, onChange, colonnes, aide, pleine }: {
  legende: string; options: { valeur: T; nom: string }[]; valeur: T; onChange: (v: T) => void; colonnes: 'deux' | 'trois' | 'cinq'
  aide?: string // une phrase sous les boutons (le pourquoi de la question)
  pleine?: boolean // occupe toute la largeur de la grille
}) {
  return (
    <fieldset className={pleine ? 'question pleine' : 'question'}>
      <legend>{legende}</legend>
      <div className={`choix ${colonnes}`}>
        {options.map((o) => (
          <button type="button" key={String(o.valeur)} aria-pressed={o.valeur === valeur} onClick={() => onChange(o.valeur)}>{o.nom}</button>
        ))}
      </div>
      {aide && <p className="texte-3">{aide}</p>}
    </fieldset>
  )
}

// Formulaire du profil, utilisé au premier lancement puis dans l'espace Profil.
// La question des douleurs n'existe qu'au premier lancement ; elle ne fait pas partie du profil (décision G2).
export function ProfilFormulaire({ initial, titre, libelleValider, onValider, premierLancement = false, modifieLe }: Props) {
  const [p, setP] = useState<Profil>(initial)
  const [enregistre, setEnregistre] = useState(false)
  const [prenomManquant, setPrenomManquant] = useState(false)
  const champPrenom = useRef<HTMLInputElement>(null)
  const modifier = <C extends keyof Profil>(champ: C, valeur: Profil[C]) => { setP((avant) => ({ ...avant, [champ]: valeur })); setEnregistre(false) }
  const [zonesDouleur, setZonesDouleur] = useState<ZoneDouleur[]>([])
  const basculerDouleur = (zone: ZoneDouleur) => {
    setZonesDouleur((avant) => (avant.includes(zone) ? avant.filter((z) => z !== zone) : [...avant, zone]))
    setEnregistre(false)
  }

  const basculer = <V extends string>(liste: V[], valeur: V): V[] => (liste.includes(valeur) ? liste.filter((v) => v !== valeur) : [...liste, valeur])
  // (UX-01, retour d'Arthur du 13/12) Le facultatif n'apparaît pas d'office : ouvert seulement s'il est déjà rempli.
  const [precisions, setPrecisions] = useState(() => initial.poidsCorpsKg !== null || initial.pointsFaibles.trim() !== '' || initial.objectif.trim() !== '')
  // Les prérequis des exercices exigeants : le bilan de départ mesure les tractions, le reste se règle à la demande.
  const [exigeants, setExigeants] = useState(false)

  return (
    <form className="pile-large profil-formulaire" noValidate onSubmit={(e) => {
      e.preventDefault()
      // Sans prénom, on ne valide pas : message sous le champ et focus dessus.
      if (p.prenom.trim() === '') { setPrenomManquant(true); champPrenom.current?.focus(); return }
      onValider(p, zonesDouleur); setEnregistre(true)
    }}>
      {titre && <h1 className="titre moyen pleine">{titre}</h1>}

      <label className={prenomManquant ? 'champ erreur' : 'champ'}>Prénom
        <input ref={champPrenom} name="prenom" autoComplete="off" aria-invalid={prenomManquant} aria-describedby={prenomManquant ? 'erreur-prenom' : undefined} value={p.prenom}
          onChange={(e) => { modifier('prenom', e.target.value); if (e.target.value.trim() !== '') setPrenomManquant(false) }} />
        {prenomManquant && <span id="erreur-prenom" className="message-erreur" role="alert">Écris ton prénom pour continuer.</span>}
      </label>

      <Choix legende="Tu grimpes surtout" colonnes="deux" valeur={p.disciplinePrincipale} onChange={(v) => modifier('disciplinePrincipale', v)}
        options={[{ valeur: 'bloc', nom: 'En bloc' }, { valeur: 'voie', nom: 'En voie' }]} />

      <div className="deux-champs">
        <label className="champ">Niveau max en bloc
          <select name="niveauBloc" value={p.niveauBloc} onChange={(e) => modifier('niveauBloc', e.target.value)}>
            {COTATIONS_BLOC.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="champ">Niveau max en voie
          <select name="niveauVoie" value={p.niveauVoie} onChange={(e) => modifier('niveauVoie', e.target.value)}>
            {COTATIONS_VOIE.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>

      <div className="entete">
        <p className="libelle">Années de pratique</p>
        <div className="compteur">
          <button type="button" aria-label="Une année de moins" disabled={p.anneesPratique <= 0} onClick={() => modifier('anneesPratique', Math.max(0, p.anneesPratique - 1))}>−</button>
          <p className="chiffres" aria-live="polite">{p.anneesPratique}</p>
          <button type="button" aria-label="Une année de plus" onClick={() => modifier('anneesPratique', p.anneesPratique + 1)}>+</button>
        </div>
      </div>

      <Choix legende="La poutre, tu en fais" colonnes="trois" valeur={p.experiencePoutre} onChange={(v) => modifier('experiencePoutre', v)}
        options={[{ valeur: 'aucune', nom: 'Jamais' }, { valeur: 'occasionnelle', nom: 'Parfois' }, { valeur: 'reguliere', nom: 'Souvent' }]} />

      {/* (H11) La poutre est un choix. Sans réponse écrite, on montre la valeur par défaut : oui seulement avec une expérience « Souvent ». */}
      <Choix legende="Tu veux de la poutre dans tes cycles ?" colonnes="deux" pleine aide={POURQUOI_POUTRE} valeur={poutreEffective(p)} onChange={(v) => modifier('poutreChoisie', v)}
        options={[{ valeur: true, nom: 'Oui' }, { valeur: false, nom: 'Non' }]} />

      <Choix legende="Séances par semaine" colonnes="cinq" valeur={p.seancesParSemaine} onChange={(v) => modifier('seancesParSemaine', v)}
        options={[1, 2, 3, 4, 5].map((n) => ({ valeur: n, nom: String(n) }))} />

      <Choix legende="Tu grimpes souvent avec d’autres ?" colonnes="deux" valeur={p.grimpeSouventEnGroupe} onChange={(v) => modifier('grimpeSouventEnGroupe', v)}
        options={[{ valeur: true, nom: 'Oui' }, { valeur: false, nom: 'Non' }]} />

      {premierLancement && (
        <fieldset className="question pleine">
          <legend>Une douleur en ce moment ?</legend>
          <div className="choix trois">
            {ZONES.map((z) => (
              <button type="button" key={z.valeur} aria-pressed={zonesDouleur.includes(z.valeur)} onClick={() => basculerDouleur(z.valeur)}>{z.nom}</button>
            ))}
          </div>
          <p className="texte-3">Ne touche rien si tout va bien. Une zone cochée devient une douleur déclarée aujourd’hui : l’app te prévient quand un exercice la sollicite. Tu la marqueras comme résolue dans Profil.</p>
        </fieldset>
      )}

      <label className="champ">Ta salle
        <select name="salle" value={p.salleHabituelleId} onChange={(e) => modifier('salleHabituelleId', e.target.value)}>
          {SALLES.map((s) => <option key={s.id} value={s.id}>{s.nom}</option>)}
        </select>
      </label>

      {!premierLancement && (
        <>
          <fieldset className="question pleine">
            <legend>Jours disponibles</legend>
            <div className="choix sept">
              {JOURS.map((j) => (
                <button type="button" key={j.valeur} aria-pressed={p.joursDisponibles.includes(j.valeur)}
                  aria-label={j.complet}
                  onClick={() => modifier('joursDisponibles', basculer(p.joursDisponibles, j.valeur))}>{j.nom}</button>
              ))}
            </div>
            <p className="texte-3">Rien de coché : tous les jours sont possibles.</p>
          </fieldset>

          <fieldset className="question pleine">
            <legend>Où tu t’entraînes</legend>
            <div className="choix lieux">
              {LIEUX.map((l) => (
                <button type="button" key={l.valeur} aria-pressed={p.lieux.includes(l.valeur)}
                  onClick={() => modifier('lieux', basculer(p.lieux, l.valeur))}>{l.nom}</button>
              ))}
            </div>
            <p className="texte-3">L’app et l’entraîneur ne te proposent que des exercices faisables là. Rien de coché : salle de bloc.</p>
          </fieldset>
        </>
      )}

      {!precisions && (
        <button type="button" className="bouton-texte bouton-aligne pleine" onClick={() => setPrecisions(true)}>Ajouter des précisions (facultatif)</button>
      )}
      {precisions && <>
      <label className="champ">Poids du corps en kg (facultatif)
        <input name="poids" inputMode="decimal" autoComplete="off" placeholder="Par exemple 68…" value={p.poidsCorpsKg ?? ''}
          onChange={(e) => { const n = Number(e.target.value.replace(',', '.')); modifier('poidsCorpsKg', e.target.value.trim() === '' || Number.isNaN(n) ? null : n) }} />
        <span className="texte-3">Sert seulement à comparer tes tests de force. Aucun objectif de poids dans l’app.</span>
      </label>

      <label className="champ">Ton point faible (facultatif)
        <input name="pointsFaibles" autoComplete="off" placeholder="Par exemple les bidoigts…" value={p.pointsFaibles} onChange={(e) => modifier('pointsFaibles', e.target.value)} />
      </label>

      <label className="champ">Ton objectif (facultatif)
        <input name="objectif" autoComplete="off" placeholder="Par exemple 7B en bloc…" value={p.objectif} onChange={(e) => modifier('objectif', e.target.value)} />
      </label>
      </>}

      {/* Prérequis (F2-05). (UX-01, 13/12) Plus au premier lancement : le bilan de départ, fait avant la première séance,
          mesure les tractions. Dans Profil, ils se règlent à la demande, sur une fiche à part. Non renseigné = prudence. */}
      {!premierLancement && !exigeants && (
        <button type="button" className="bouton-texte bouton-aligne pleine" aria-expanded={false} onClick={() => setExigeants(true)}>Exercices exigeants : ce que tu sais faire</button>
      )}
      {!premierLancement && exigeants && (
      <section className="fiche pile-large pleine" aria-labelledby="titre-prerequis">
      <h3 className="sous-titre" id="titre-prerequis">Exercices exigeants</h3>
      <p className="texte-3">Ton bilan de départ remplit tes tractions. Pour le reste, laisse “Je ne sais pas” si tu n’es pas sûr : par prudence, les exercices concernés ne te seront pas proposés.</p>
      {modifieLe && (
        <p className="texte-3">Profil mis à jour le {new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(new Date(modifieLe))}.</p>
      )}

      <div className="entete">
        <p className="libelle" id="libelle-tractions">Tractions strictes d’affilée, bras tendus en bas</p>
        <div className="compteur">
          <button type="button" aria-label="Une traction de moins" disabled={p.tractionsStrictes === null || p.tractionsStrictes <= 0} onClick={() => modifier('tractionsStrictes', Math.max(0, (p.tractionsStrictes ?? 0) - 1))}>−</button>
          <p className="chiffres" aria-live="polite" aria-labelledby="libelle-tractions">{p.tractionsStrictes ?? '?'}</p>
          <button type="button" aria-label="Une traction de plus" disabled={(p.tractionsStrictes ?? 0) >= 40} onClick={() => modifier('tractionsStrictes', Math.min(40, (p.tractionsStrictes ?? 0) + 1))}>+</button>
        </div>
      </div>
      <button type="button" className="bouton-texte" disabled={p.tractionsStrictes === null} onClick={() => modifier('tractionsStrictes', null)}>Je ne sais pas</button>

      <Choix<Reponse3> legende="Tu tiens 15 s sur une réglette de 25 mm, poids du corps ?" colonnes="trois" valeur={versReponse3(p.tient15sSur25mm)} onChange={(v) => modifier('tient15sSur25mm', depuisReponse3(v))}
        options={[{ valeur: 'oui', nom: 'Oui' }, { valeur: 'non', nom: 'Non' }, { valeur: 'inconnu', nom: 'Pas testé' }]} />

      <Choix<Reponse3> legende="Tu as 18 ans ou plus ?" colonnes="trois" valeur={versReponse3(p.majeur)} onChange={(v) => modifier('majeur', depuisReponse3(v))}
        options={[{ valeur: 'oui', nom: 'Oui' }, { valeur: 'non', nom: 'Non' }, { valeur: 'inconnu', nom: 'Je préfère ne pas dire' }]} />

      <Choix<Reponse3> legende="Tu sais grimper et chuter en tête ?" colonnes="trois" valeur={versReponse3(p.grimpeEnTete)} onChange={(v) => modifier('grimpeEnTete', depuisReponse3(v))}
        options={[{ valeur: 'oui', nom: 'Oui' }, { valeur: 'non', nom: 'Non' }, { valeur: 'inconnu', nom: 'Je ne sais pas' }]} />

      <fieldset className="question">
        <legend>Repère de traction dans tes bilans</legend>
        <div className="choix trois">
          {REPERES.map((r) => (
            <button type="button" key={r.valeur} aria-pressed={p.repereTraction === r.valeur} onClick={() => modifier('repereTraction', r.valeur)}>{r.nom}</button>
          ))}
        </div>
        <p className="texte-3">Facultatif. C’est une moyenne de population, pas un objectif.</p>
      </fieldset>
      <button type="button" className="bouton-texte bouton-aligne" onClick={() => setExigeants(false)}>Fermer</button>
      </section>
      )}

      <button className="bouton principal centre pleine" type="submit"><strong>{libelleValider}</strong></button>
      <p className="texte-3 pleine" role="status" aria-live="polite">{enregistre ? 'Profil enregistré.' : ''}</p>
    </form>
  )
}
