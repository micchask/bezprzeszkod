// Godziny obsługi urzędów UMK wg BIP Krakowa (sprawdzone 4.12.2026):
// godziny ogólne: https://www.bip.krakow.pl/?dok_id=123227
// godziny szczególne: załącznik do zarządzenia 1519/2026 z 17.07.2026.
// Brak wpisu = brak danych (ZDMK, MOPS, Punkt NPP, USC przy Lubelskiej).

const GENERAL = ['Godziny ogólne urzędu: pon.–śr. i pt. 7:40–15:30, czw. 8:00–15:30']
const EXTENDED = 'pon.–śr. i pt. 7:40–18:00, czw. 8:00–18:00'
const MALL = ['pon.–sob. 10:00–18:00']
const COUNTERS = [`Pojazdy, kierowcy, dowody, meldunki: ${EXTENDED}`, ...GENERAL]

const HOURS: Record<string, string[]> = {
  'umk-magistrat': ['Profil Zaufany: pon.–pt. 8:00–15:00', ...GENERAL],
  'umk-geodezja': ['Kasa: pon.–śr. i pt. 7:40–15:00, czw. 8:00–15:00', ...GENERAL],
  'umk-skarb': GENERAL,
  'umk-stachowicza': [`Krakowskie Centrum Świadczeń: ${EXTENDED}`, ...GENERAL],
  'umk-rynek-podgorski-1': GENERAL,
  'umk-rynek-podgorski-2': GENERAL,
  'umk-wielicka-28a': COUNTERS,
  'umk-zgody-2': COUNTERS,
  'umk-powstania-warszawskiego-10': COUNTERS,
  'umk-wielopole-17a': GENERAL,
  'umk-wielopole-1': GENERAL,
  'umk-sarego-4': GENERAL,
  'umk-dekerta-24': GENERAL,
  'umk-mogilska-41': GENERAL,
  'umk-bracka-10': GENERAL,
  'umk-slawka-10': GENERAL,
  'umk-nowohucka-1': ['Obsługa klientów: pon.–pt. 7:00–15:00', 'Kasa: pon.–pt. 7:10–13:00'],
  'umk-zablocie-22': [`CEIDG i Profil Zaufany: ${EXTENDED}`, ...GENERAL],
  'umk-wadowicka-8w': [`Urząd Stanu Cywilnego: ${EXTENDED}`],
  'umk-bora-komorowskiego-41': MALL,
  'umk-kamienskiego-11': MALL,
  'umk-stawowa-61': MALL,
}

export function officeHours(cardId: string): string[] {
  return HOURS[cardId.replace(/^institution:/, '')] ?? []
}
