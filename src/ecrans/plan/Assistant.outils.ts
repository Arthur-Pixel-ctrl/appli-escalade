// Logique pure du panneau de l’entraîneur virtuel (D-23, O-10) : la machine d’états de la conversation,
// les phrases affichées et quelques calculs (compteur, sources, avertissements d’un élément, élément qui ne s’applique plus).
// Rien ici ne lit la base, le réseau ni l’horloge : `Assistant.donnees.ts` et `Assistant.tsx` font ce travail.
// Spécification : docs/specs/design/parcours-et-ecrans.md (P4, O-10) ; docs/specs/entrainement/assistant-ia.md (D.5, D.8, D.11).
import type { DemandeEnAttente } from '../../assistant/demandeEnAttente.ts'
import { appliquerElement, type Application, type EnvApplication, type PlanActuel } from '../../assistant/appliquer.ts'
import type { ElementReponse } from '../../assistant/elements.ts'
import type { ReponseAssistant, SourceCitee } from '../../assistant/format.ts'
import { estimerCout, formaterCout } from '../../assistant/cout.ts'
import { protocoleParId } from '../../donnees/bibliotheque/index.ts'
import type { NiveauDetail, PhilosophieCycle } from '../../donnees/modele.ts'
import { ETIQUETTES_NIVEAU } from '../../donnees/niveaux.ts'
import type { Avertissement } from '../../regles/types.ts'
import { MODELE_SONNET } from '../Reglages.outils.ts'

// ——— Les demandes toutes faites ———

export type TypeDemande = 'cycle' | 'bloc' | 'semaine' | 'libre'

export const DEMANDES_TOUTES_FAITES: { type: Exclude<TypeDemande, 'libre'>; libelle: string; texte: string }[] = [
  { type: 'cycle', libelle: 'Brouillon de cycle', texte: 'Fais-moi un cycle de 12 semaines.' },
  { type: 'bloc', libelle: 'Brouillon de cette phase', texte: 'Prépare ma prochaine phase de 4 semaines.' },
  { type: 'semaine', libelle: 'Ajuster cette semaine', texte: 'Ajuste ma semaine en cours : propose les changements utiles sur mes séances à venir.' },
]

/** Le type d’une demande d’après son texte : un texte toujours fait garde son type, un texte modifié devient libre. */
export function typeDeLaDemande(texte: string): TypeDemande {
  return DEMANDES_TOUTES_FAITES.find((d) => d.texte === texte.trim())?.type ?? 'libre'
}

// ——— Les messages de la conversation ———

/** Un élément de la proposition, avec ce que l’écran retient de son tri. */
export interface ElementEtat extends ElementReponse {
  /** « GARDÉ, MODIFIÉ » : l’élément a été appliqué puis ouvert dans le plan. */
  modifie?: boolean
  /** Ce qu’il faut pour l’annuler (documents d’avant et documents créés). */
  application?: Application
  /** Pourquoi l’élément n’a pas pu être appliqué (phrase française de `appliquerElement`). */
  erreur?: string
  /** Vrai quand le plan a changé depuis la réponse : l’élément est grisé, « Ne s’applique plus ». */
  perime?: boolean
}

export interface MessageUtilisateur { genre: 'utilisateur'; id: string; texte: string }

export interface MessageEntraineur {
  genre: 'entraineur'
  id: string
  reponse: ReponseAssistant
  elements: ElementEtat[]
  /** Tous ceux du moteur ; chaque élément retrouve les siens avec `avertissementsDeLElement`. */
  avertissements: Avertissement[]
  informations: string[]
  /** Réponse de type cycle seulement : le niveau choisi (F6), présélectionné par `niveauPropose`. L’entraîneur ne le choisit jamais. */
  niveau?: { choisi: NiveauDetail; pourquoi: string }
  /** L’organisation envoyée dans le contexte : elle est écrite sur le cycle créé. */
  philosophie?: PhilosophieCycle
  /** Ce que garde le cycle créé (affiché, jamais exécuté). */
  trace: { modele: string; demande: string; demandeLe: string }
}

export type Message = MessageUtilisateur | MessageEntraineur

// ——— La machine d’états ———

export type Etape =
  /** Rien en cours, le champ est vide. */
  | { nom: 'vide' }
  /** Le champ contient une demande, prête à partir. */
  | { nom: 'demande_prete' }
  /**
   * Copier-coller : la demande est copiée, l’utilisateur est dans Claude. La zone de collage est prête.
   * `correction` : la réponse avait un problème, ce message est à copier dans la même conversation (tentative 2).
   * `presseRefuse` : le presse-papiers a refusé, le texte est montré dans une zone à sélectionner.
   */
  | { nom: 'attente_collage'; demande: DemandeEnAttente; presseRefuse: boolean; texteAffiche?: string; correction?: { message: string; presseRefuse: boolean } }
  /** Mode clé : l’appel est parti. `tentative` 2 = la relance automatique. */
  | { nom: 'reflexion'; tentative: 1 | 2 }
  /** Une réponse est affichée et se trie ; la saisie est de nouveau libre. */
  | { nom: 'a_trier' }
  /** La demande a échoué : clé refusée, limite, réponse illisible… `texteDemande` revient dans le champ avec « Réessayer ». */
  | { nom: 'echec'; message: string; texteDemande: string; reessayable: boolean }

export interface EtatAssistant {
  saisie: string
  typeDemande: TypeDemande
  /** L’organisation d’un brouillon de cycle ; `null` tant que le panneau ne l’a pas présélectionnée. */
  philosophie: PhilosophieCycle | null
  messages: Message[]
  etape: Etape
}

export const ETAT_INITIAL: EtatAssistant = { saisie: '', typeDemande: 'libre', philosophie: null, messages: [], etape: { nom: 'vide' } }

export type ActionAssistant =
  | { type: 'saisir'; texte: string }
  | { type: 'choisir_demande'; demande: Exclude<TypeDemande, 'libre'> }
  | { type: 'presélectionner_philosophie'; philosophie: PhilosophieCycle }
  | { type: 'choisir_philosophie'; philosophie: PhilosophieCycle }
  | { type: 'demande_copiee'; demande: DemandeEnAttente; presseRefuse: boolean; texteAffiche?: string }
  | { type: 'demande_retrouvee'; demande: DemandeEnAttente }
  | { type: 'abandonner' }
  | { type: 'correction'; demande: DemandeEnAttente; message: string; presseRefuse: boolean }
  | { type: 'reflechir'; id: string; texte: string }
  | { type: 'relancer_automatiquement' }
  | { type: 'reponse'; message: MessageEntraineur }
  | { type: 'echec'; message: string; texteDemande: string; reessayable: boolean }
  | { type: 'arreter' }
  | { type: 'reessayer' }
  | { type: 'garder'; messageId: string; elementId: string; application: Application; modifie?: boolean }
  | { type: 'rejeter'; messageId: string; elementId: string }
  | { type: 'annuler'; messageId: string; elementId: string }
  /** Les éléments en attente qui ne s’appliquent plus au plan d’aujourd’hui ; les autres redeviennent gardables. */
  | { type: 'ne_s_applique_plus'; messageId: string; perimes: { id: string; erreur: string }[] }
  | { type: 'choisir_niveau'; messageId: string; niveau: NiveauDetail }

function changerElement(
  etat: EtatAssistant, messageId: string, elementId: string, f: (e: ElementEtat) => ElementEtat,
): EtatAssistant {
  return {
    ...etat,
    messages: etat.messages.map((m) => (m.genre === 'entraineur' && m.id === messageId
      ? { ...m, elements: m.elements.map((e) => (e.id === elementId ? f(e) : e)) } : m)),
  }
}

/** Ce que devient l’étape quand le champ change : « demande prête » dès qu’il y a du texte. */
function etapeApresSaisie(etape: Etape, texte: string): Etape {
  if (etape.nom === 'vide' || etape.nom === 'demande_prete' || etape.nom === 'a_trier' || etape.nom === 'echec') {
    if (etape.nom === 'a_trier' || etape.nom === 'echec') return etape
    return texte.trim() === '' ? { nom: 'vide' } : { nom: 'demande_prete' }
  }
  return etape
}

export function reduire(etat: EtatAssistant, action: ActionAssistant): EtatAssistant {
  switch (action.type) {
    case 'saisir':
      return { ...etat, saisie: action.texte, typeDemande: typeDeLaDemande(action.texte), etape: etapeApresSaisie(etat.etape, action.texte) }
    case 'choisir_demande': {
      const d = DEMANDES_TOUTES_FAITES.find((x) => x.type === action.demande)
      if (!d) return etat
      return { ...etat, saisie: d.texte, typeDemande: d.type, etape: { nom: 'demande_prete' } }
    }
    case 'presélectionner_philosophie':
      return etat.philosophie === null ? { ...etat, philosophie: action.philosophie } : etat
    case 'choisir_philosophie':
      return { ...etat, philosophie: action.philosophie }
    case 'demande_copiee':
      return {
        ...etat, saisie: '', typeDemande: 'libre',
        messages: [...etat.messages.filter((m) => m.id !== action.demande.id), { genre: 'utilisateur', id: action.demande.id, texte: action.demande.texteDemande }],
        etape: { nom: 'attente_collage', demande: action.demande, presseRefuse: action.presseRefuse, ...(action.texteAffiche !== undefined ? { texteAffiche: action.texteAffiche } : {}) },
      }
    case 'demande_retrouvee': {
      // La demande en attente relue à l’ouverture (elle survit à la fermeture de l’app) : seulement si rien n’est en cours.
      if (etat.etape.nom !== 'vide' && etat.etape.nom !== 'demande_prete') return etat
      const d = action.demande
      return {
        ...etat, saisie: '', typeDemande: 'libre',
        messages: etat.messages.some((m) => m.id === d.id) ? etat.messages : [...etat.messages, { genre: 'utilisateur', id: d.id, texte: d.texteDemande }],
        etape: { nom: 'attente_collage', demande: d, presseRefuse: false },
      }
    }
    case 'abandonner': {
      if (etat.etape.nom !== 'attente_collage') return etat
      const { demande } = etat.etape
      return {
        ...etat, saisie: demande.texteDemande, typeDemande: typeDeLaDemande(demande.texteDemande),
        messages: etat.messages.filter((m) => m.id !== demande.id), etape: { nom: 'demande_prete' },
      }
    }
    case 'correction':
      return { ...etat, etape: { nom: 'attente_collage', demande: action.demande, presseRefuse: false, correction: { message: action.message, presseRefuse: action.presseRefuse } } }
    case 'reflechir':
      return {
        ...etat, saisie: '', typeDemande: 'libre',
        messages: [...etat.messages, { genre: 'utilisateur', id: action.id, texte: action.texte }],
        etape: { nom: 'reflexion', tentative: 1 },
      }
    case 'relancer_automatiquement':
      return { ...etat, etape: { nom: 'reflexion', tentative: 2 } }
    case 'reponse':
      return { ...etat, messages: [...etat.messages, action.message], etape: { nom: 'a_trier' } }
    case 'echec':
      return { ...etat, etape: { nom: 'echec', message: action.message, texteDemande: action.texteDemande, reessayable: action.reessayable } }
    case 'arreter': {
      // Le dernier message de l’utilisateur revient dans le champ : rien n’est perdu.
      const dernier = [...etat.messages].reverse().find((m) => m.genre === 'utilisateur')
      return {
        ...etat, saisie: dernier?.texte ?? etat.saisie, typeDemande: typeDeLaDemande(dernier?.texte ?? etat.saisie),
        messages: dernier ? etat.messages.filter((m) => m.id !== dernier.id) : etat.messages, etape: { nom: 'demande_prete' },
      }
    }
    case 'reessayer': {
      if (etat.etape.nom !== 'echec') return etat
      const { texteDemande } = etat.etape
      const dernier = [...etat.messages].reverse().find((m) => m.genre === 'utilisateur' && m.texte === texteDemande)
      return {
        ...etat, saisie: texteDemande, typeDemande: typeDeLaDemande(texteDemande),
        messages: dernier ? etat.messages.filter((m) => m.id !== dernier.id) : etat.messages, etape: { nom: 'demande_prete' },
      }
    }
    case 'garder':
      return changerElement(etat, action.messageId, action.elementId, (e) => {
        const { erreur: _erreur, ...reste } = e
        return { ...reste, statut: 'garde', application: action.application, perime: false, ...(action.modifie ? { modifie: true } : {}) }
      })
    case 'rejeter':
      return changerElement(etat, action.messageId, action.elementId, (e) => ({ ...e, statut: 'rejete' }))
    case 'annuler':
      return changerElement(etat, action.messageId, action.elementId, (e) => {
        const { application: _application, modifie: _modifie, ...reste } = e
        return { ...reste, statut: 'en_attente' }
      })
    case 'ne_s_applique_plus':
      return {
        ...etat,
        messages: etat.messages.map((m) => {
          if (m.genre !== 'entraineur' || m.id !== action.messageId) return m
          return {
            ...m,
            elements: m.elements.map((e) => {
              if (e.statut !== 'en_attente') return e
              const p = action.perimes.find((x) => x.id === e.id)
              const { erreur: _erreur, perime: _perime, ...reste } = e
              return p ? { ...reste, perime: true, erreur: p.erreur } : reste
            }),
          }
        }),
      }
    case 'choisir_niveau':
      return {
        ...etat,
        messages: etat.messages.map((m) => (m.genre === 'entraineur' && m.id === action.messageId && m.niveau
          ? { ...m, niveau: { ...m.niveau, choisi: action.niveau } } : m)),
      }
  }
}

// ——— Le tri ———

/** « 2 sur 3 traités » : un élément gardé ou rejeté est traité. */
export function compteTraites(elements: ElementReponse[]): { traites: number; total: number } {
  return { traites: elements.filter((e) => e.statut !== 'en_attente').length, total: elements.length }
}

export function phraseCompteur(elements: ElementReponse[]): string {
  const { traites, total } = compteTraites(elements)
  return `${traites} sur ${total} traité${traites > 1 ? 's' : ''}`
}

/** Les éléments que « Garder tout ce qui reste » applique : ceux qui attendent un choix et s’appliquent encore. */
export function elementsRestants(elements: ElementEtat[]): ElementEtat[] {
  return elements.filter((e) => e.statut === 'en_attente' && !e.perime)
}

/** Un cycle créé par un élément ne s’annule pas tant que d’autres éléments gardés s’y rattachent : on les annule d’abord. */
export function annulationBloquee(elements: ElementEtat[], elementId: string): boolean {
  const e = elements.find((x) => x.id === elementId)
  const application = e?.application
  if (!e || !application) return false
  const creeLeCycle = application.aEcrire.cycles.some((c) => !application.avant.cycles.some((a) => a.id === c.id))
  if (!creeLeCycle) return false
  const cycleIds = new Set(application.aEcrire.cycles.map((c) => c.id))
  return elements.some((x) => x.id !== e.id && x.statut === 'garde' && x.application?.aEcrire.phases.some((p) => cycleIds.has(p.cycleId)))
}

/**
 * Parmi les éléments qui attendent un choix, ceux qui ne s’appliquent plus au plan tel qu’il est (séance disparue, phase absente) :
 * on essaie, sans rien écrire, ce que « Garder » ferait. Rend les identifiants et la phrase de l’erreur.
 */
export function elementsInapplicables(
  elements: ElementEtat[], plan: PlanActuel, env: EnvApplication, philosophie?: PhilosophieCycle,
): { id: string; erreur: string }[] {
  const perimes: { id: string; erreur: string }[] = []
  for (const e of elements) {
    if (e.statut !== 'en_attente') continue
    try {
      appliquerElement(e, plan, env, undefined, philosophie)
    } catch (erreur) {
      perimes.push({ id: e.id, erreur: erreur instanceof Error ? erreur.message : 'Cet élément ne s’applique plus.' })
    }
  }
  return perimes
}

// ——— Avertissements du moteur dans l’élément ———

/**
 * Ceux que le moteur rattache à l’élément : ses séances, les semaines qu’il touche, sa phase.
 * Les autres (portée « plan » sans phase) sont rendus par `avertissementsDuBrouillon`, pour que rien ne se perde.
 */
export function avertissementsDeLElement(element: ElementReponse, avertissements: Avertissement[]): Avertissement[] {
  return avertissements.filter((a) => rattache(element, a))
}

function rattache(e: ElementReponse, a: Avertissement): boolean {
  if (a.seanceId !== undefined && e.seanceIds.includes(a.seanceId)) return true
  if (a.seanceId === undefined && a.lundi !== undefined && e.cible.lundi !== undefined && a.lundi === e.cible.lundi) return true
  if (a.seanceId === undefined && a.mesocycleOrdre !== undefined && e.cible.ordrePhase !== undefined && a.mesocycleOrdre === e.cible.ordrePhase) return true
  return false
}

/** Les avertissements qu’aucun élément ne porte : montrés sous la liste, jamais perdus. */
export function avertissementsDuBrouillon(elements: ElementReponse[], avertissements: Avertissement[]): Avertissement[] {
  return avertissements.filter((a) => !elements.some((e) => rattache(e, a)))
}

// ——— Sources (D.4, D.8) ———

export interface SourceAffichee {
  numero: number
  texte: string
  /** Une source `fiche` ouvre la fiche (O-07). */
  ficheId?: string
}

export interface SourcesPresentees {
  liste: SourceAffichee[]
  /** « Lecture conseillée » : le titre seul, jamais rattaché à une phrase du brouillon. */
  livres: string[]
  /** Le numéro affiché d’une source de la réponse (numéro d’origine, à partir de 1) ; `null` pour un livre. */
  numeroAffiche: (numeroOrigine: number) => number | null
}

export function presenterSources(sources: SourceCitee[], nomDeFiche: (id: string) => string = (id) => protocoleParId(id)?.nom ?? id): SourcesPresentees {
  const liste: SourceAffichee[] = []
  const livres: string[] = []
  const numeros = new Map<number, number>()
  sources.forEach((s, i) => {
    if (s.type === 'livre') { if (!livres.includes(s.titre)) livres.push(s.titre); return }
    const numero = liste.length + 1
    numeros.set(i + 1, numero)
    if (s.type === 'fiche') liste.push({ numero, texte: `Fiche « ${nomDeFiche(s.ficheId)} »`, ficheId: s.ficheId })
    else if (s.type === 'methode') liste.push({ numero, texte: `${s.auteur} : ${s.idee}` })
    else liste.push({ numero, texte: `Synthèse du projet : ${s.sujet}` })
  })
  return { liste, livres, numeroAffiche: (n) => numeros.get(n) ?? null }
}

// ——— Phrases ———

export function nomDuModele(modele: string): string {
  return modele === MODELE_SONNET ? 'Sonnet' : 'Haiku'
}

/** Le coût avant chaque demande (B6), avec une clé seulement : « Coût estimé : ≈ 0,01 $ avec Haiku (au plus 0,02 $ s’il faut une relance) ». */
export function phraseCout(texteEnvoye: string, modele: string): string {
  const { probable, auPlus } = estimerCout(texteEnvoye, modele)
  const nom = nomDuModele(modele)
  const relance = auPlus < 0.005 ? 'moins de 0,01 $ même avec une relance' : `au plus ${formaterCout(auPlus).replace('≈ ', '')} s’il faut une relance`
  return `Coût estimé : ${formaterCout(probable)} avec ${nom} (${relance})`
}

/** « Niveau : celui du cycle (grandes lignes) ». */
export function phraseNiveauDuCycle(niveau: NiveauDetail): string {
  return `Niveau : celui du cycle (${ETIQUETTES_NIVEAU[niveau].toLowerCase()})`
}

export const PHRASE_PREMIERE_DEMANDE =
  'Ta demande contient ton profil d’entraînement, ton plan, tes séances récentes et tes douleurs déclarées, mais ni ton prénom ni ton poids. Elle restera dans ton historique Claude.'

export const PHRASE_CORRECTION = 'La réponse a un problème. Copie ce message de correction et colle-le dans la même conversation Claude.'
export const PHRASE_PAS_DE_CLE = 'Pour utiliser l’entraîneur, ajoute ta clé API Claude. Elle reste enregistrée ici.'
export const PHRASE_HORS_LIGNE = 'L’entraîneur a besoin du réseau. Ton plan reste modifiable à la main.'
export const PHRASE_ILLISIBLE = 'La réponse n’a pas pu être lue. Rien n’a été changé dans ton plan.'
export const ADRESSE_CLAUDE = 'https://claude.ai/new'

/** Ce que montre le panneau en mode clé avant toute saisie : « pas de clé », « hors ligne » ou rien de particulier. */
export function etatDeLaSaisie(mode: 'copier_coller' | 'cle', aUneCle: boolean, enLigne: boolean): 'normal' | 'pas_de_cle' | 'hors_ligne' {
  if (mode === 'copier_coller') return 'normal' // l’app n’a pas besoin du réseau : la demande se prépare et la réponse se lit hors ligne
  if (!aUneCle) return 'pas_de_cle'
  return enLigne ? 'normal' : 'hors_ligne'
}

/** L’identifiant d’une demande : date et rang, sans hasard (l’appelant donne l’horodatage). */
export function idDeDemande(horodatage: string, rang: number): string {
  return `demande-${horodatage}-${rang}`
}
