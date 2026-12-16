// Opis dostępności urzędu z deklaracji (fragmenty rozdzielone średnikami) -> czytelne listy.
// Nieznany fragment pokazujemy dosłownie - niczego nie zgadujemy ani nie ulepszamy.

export interface OfficeSummary {
  available: string[]
  missing: string[]
}

type Rule = [RegExp, keyof OfficeSummary, string]

const RULES: Rule[] = [
  [/^platforma przyschodowa w klatce F$/i, 'available', 'Platforma przyschodowa (klatka F)'],
  [/^platforma przyschodowa$/i, 'available', 'Platforma przyschodowa'],
  [/^podnośnik pionowy przed wejściem$/i, 'available', 'Podnośnik pionowy przed wejściem'],
  [/^podjazd$/i, 'available', 'Podjazd dla wózków'],
  [/^dwa podjazdy$/i, 'available', 'Dwa podjazdy dla wózków'],
  [/^podjazd (od .+)$/i, 'available', 'Podjazd dla wózków $1'],
  [/^(dostępny )?schodołaz$/i, 'available', 'Schodołaz (urządzenie do pokonywania schodów)'],
  [/^winda( JEST)?$/i, 'available', 'Dostępna winda'],
  [/^szeroka winda$/i, 'available', 'Szeroka winda'],
  [/^winda bezpośrednio z podwórka$/i, 'available', 'Winda bezpośrednio z podwórka'],
  [/^WC przystosowane$/i, 'available', 'Dostępne WC'],
  [/^WC przystosowane na parterze$/i, 'available', 'Dostępne WC na parterze'],
  [/^obsługa w języku migowym$/i, 'available', 'Obsługa w języku migowym'],
  [/^możliwość zejścia urzędnika.*$/i, 'available', 'Pomoc urzędnika na miejscu'],
  [/^wideodomofon$/i, 'available', 'Wideodomofon'],
  [/^pętle indukcyjne$/i, 'available', 'Pętle indukcyjne'],
  [/^dostępny \(bez dalszych szczegółów.*\)$/i, 'available', 'Obiekt opisany jako dostępny'],
  [/^WC NIEPRZYSTOSOWANE$/i, 'missing', 'Brak przystosowanego WC'],
  [/^wejście do budynku NIEPRZYSTOSOWANE.*$/i, 'missing', 'Wejście do budynku nieprzystosowane'],
  [/^budynek architektonicznie bardzo trudny$/i, 'missing', 'Budynek bardzo trudno dostępny'],
  [/^wiele ciągów schodowych$/i, 'missing', 'Wiele ciągów schodowych'],
  [/^BRAK dostosowania$/i, 'missing', 'Budynek nieprzystosowany'],
  [
    /^BRAK dostosowania na miejscu — kontakt telefoniczny i spotkanie w Magistracie \((.+)\)$/i,
    'missing',
    'Brak dostosowania na miejscu – po kontakcie telefonicznym spotkanie w Magistracie ($1)',
  ],
]

export function officeSummary(text: string): OfficeSummary {
  const result: OfficeSummary = { available: [], missing: [] }
  for (const part of text.split(';').map((p) => p.trim())) {
    // brak szczegółów w deklaracji = brak danych, nie udogodnienie ani bariera
    if (!part || /^BRAK SZCZEGÓŁÓW/i.test(part)) continue
    const rule = RULES.find(([pattern]) => pattern.test(part))
    if (rule) result[rule[1]].push(part.replace(rule[0], rule[2]))
    else result.available.push(part)
  }
  return result
}
