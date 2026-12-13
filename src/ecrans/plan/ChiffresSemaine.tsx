import { formaterDuree } from '../Aujourdhui.outils.ts'

// Des chiffres encadrés côte à côte : la valeur en gros, son libellé dessous (en-tête de la semaine, résumé d'une séance).
export function ChiffresEncadres({ chiffres }: { chiffres: { valeur: string; libelle: string }[] }) {
  return (
    <ul className="chiffres-encadres">
      {chiffres.map((c) => <li key={c.libelle}><b>{c.valeur}</b><span>{c.libelle}</span></li>)}
    </ul>
  )
}

// Les trois chiffres de la semaine : séances, durée totale, séances faites.
// `faites` est absent tant que les séances faites ne sont pas lues : « — » plutôt qu'un faux « 0 ».
export function ChiffresSemaine({ nb, minutes, faites }: { nb: number; minutes: number; faites?: number }) {
  return (
    <ChiffresEncadres chiffres={[
      { valeur: String(nb), libelle: nb > 1 ? 'séances' : 'séance' },
      { valeur: formaterDuree(minutes), libelle: 'au total' },
      { valeur: faites === undefined || nb === 0 ? '—' : `${faites}/${nb}`, libelle: 'faites' },
    ]} />
  )
}
