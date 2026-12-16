// Ocena dostępności urzędu wprost z jego deklaracji. Bez informacji o wejściu: „brak danych”.
import type { Institution } from '../api/client'
import type { ProfileId } from '../app/state'
import { officeSummary } from './officeSummary'
import type { Access } from './placeCategories'

const STEP_FREE =
  /^(podjazd|dwa podjazdy|dostępna winda|szeroka winda|winda|platforma|podnośnik|obiekt opisany jako dostępny)/i

export function officeAccess(inst: Pick<Institution, 'attributes'>): Access {
  const attributes = inst.attributes ?? []
  const text = attributes.find((a) => a.category === 'opis_dostepnosci')?.value
  if (text) {
    const { available, missing } = officeSummary(text)
    const lift = available.some((item) => /winda/i.test(item))
    // winda = obiekt dostosowany, chyba że deklaracja mówi, że nie da się wejść do budynku
    if (lift && !missing.some((item) => /^(Wejście|Budynek)/.test(item))) return 'yes'
    if (missing.length) return available.length ? 'limited' : 'no'
    if (available.some((item) => STEP_FREE.test(item))) return 'yes'
    return available.some((item) => item.startsWith('Schodołaz')) ? 'limited' : 'unknown'
  }
  const entrances = attributes
    .filter((a) => a.category.startsWith('wejscie'))
    .map((a) => a.value ?? '')
  const lift = attributes.some((a) => /^(\d+ )?wind[ay]\b/i.test(a.value ?? ''))
  if (lift) return 'yes'
  const good = entrances.some((v) => /dostosowan|bez barier|z poziomu/i.test(v))
  const stairs = entrances.some((v) => /schod|stopni/i.test(v))
  if (good) return stairs ? 'limited' : 'yes'
  return stairs ? 'no' : 'unknown'
}

export const OFFICE_ACCESS_LABEL: Record<Access, string> = {
  yes: 'dostępne dla Ciebie',
  limited: 'częściowo dostępne',
  no: 'brak dostosowania – zadzwoń przed wizytą',
  unknown: 'brak danych o dostępności',
}

/** Turysta i gość nie dostają oceny dostępności urzędów. */
export function showsOfficeAccess(profile: ProfileId | null): boolean {
  return profile === 'wheelchair' || profile === 'senior' || profile === 'stroller'
}
