// La file des changements à enregistrer. Elle vit hors des écrans : un changement pas encore enregistré survit
// à un changement d’onglet et reste réessayé. Un seul vidage à la fois, sinon une vieille copie peut être réécrite
// par-dessus une plus récente.

export interface ChangementEnAttente<D> {
  ecrire: () => Promise<void>
  /** Rejoue le changement sur des données relues : ce qui n’est pas encore enregistré reste à l’écran. */
  appliquer?: (donnees: D) => D
  /** Le cycle concerné : supprimer un brouillon retire ses changements. */
  cycleId?: string
}

export function creerFileEcritures<D>(delaiNouvelEssaiMs = 5000) {
  // Un changement par document : le dernier remplace le précédent.
  const attente = new Map<string, ChangementEnAttente<D>>()
  const abonnes = new Set<() => void>()
  let vidage: Promise<void> | null = null
  let minuteur: ReturnType<typeof setTimeout> | undefined
  let echec = false
  let version = 0

  const prevenir = () => { for (const rappel of [...abonnes]) rappel() }

  async function derouler() {
    let rate = false
    while (attente.size > 0 && !rate) {
      for (const [cle, changement] of [...attente]) {
        // Remplacé ou retiré entre-temps : le tour suivant prendra le bon.
        if (attente.get(cle) !== changement) continue
        try {
          await changement.ecrire()
          if (attente.get(cle) === changement) { attente.delete(cle); version++ }
        } catch { rate = true }
      }
    }
    echec = attente.size > 0
    if (echec) minuteur = setTimeout(() => { void vider() }, delaiNouvelEssaiMs)
  }

  function vider(): Promise<void> {
    if (vidage) return vidage
    clearTimeout(minuteur)
    vidage = derouler().finally(() => { vidage = null; prevenir() })
    return vidage
  }

  return {
    ajouter(cle: string, changement: ChangementEnAttente<D>) {
      attente.set(cle, changement)
      version++
      void vider()
    },
    retirerCycle(cycleId: string) {
      for (const [cle, c] of attente) if (c.cycleId === cycleId) { attente.delete(cle); version++ }
      if (attente.size === 0) { echec = false; clearTimeout(minuteur) }
      prevenir()
    },
    /** Résolu quand le vidage en cours, s’il y en a un, est fini. */
    finDuVidage: (): Promise<void> => vidage ?? Promise.resolve(),
    /** Résolu quand on peut relire : file vide, ou bloquée par un échec (on ne reste pas coincé). */
    async quandCalme(): Promise<void> {
      while (vidage) await vidage
    },
    appliquer: (donnees: D): D => [...attente.values()].reduce((d, c) => (c.appliquer ? c.appliquer(d) : d), donnees),
    enEchec: () => echec,
    taille: () => attente.size,
    /** Change à chaque ajout, retrait ou enregistrement : une lecture faite pendant ce temps est à refaire. */
    version: () => version,
    surChangement(rappel: () => void) {
      abonnes.add(rappel)
      return () => { abonnes.delete(rappel) }
    },
  }
}
