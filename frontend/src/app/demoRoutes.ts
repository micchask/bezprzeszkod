import type { NamedPoint, Preset } from '../components/RoutePoints'

// Punkty ze scenariusza demo (docs/demo-scenario.md)
const RYNEK: NamedPoint = {
  label: 'Rynek Główny (Sukiennice)',
  point: { lat: 50.0617, lon: 19.9373 },
}
const WAWEL: NamedPoint = {
  label: 'Wawel (Dziedziniec Arkadowy)',
  point: { lat: 50.0541, lon: 19.9355 },
}
// Punkty w rejonie AGH (współrzędne przybliżone - to nie są dokładne wejścia)
const AGH_A0: NamedPoint = {
  label: 'AGH, pawilon A-0',
  point: { lat: 50.0645, lon: 19.9233 },
}
const AGH_C4: NamedPoint = {
  label: 'AGH, pawilon C-4',
  point: { lat: 50.0658, lon: 19.9202 },
}
const MIASTECZKO: NamedPoint = {
  label: 'Miasteczko Studenckie AGH',
  point: { lat: 50.0689, lon: 19.9056 },
}

export const DEMO_ROUTES: Preset[] = [
  { label: 'AGH A-0 → C-4', origin: AGH_A0, destination: AGH_C4 },
  { label: 'Miasteczko → A-0', origin: MIASTECZKO, destination: AGH_A0 },
  { label: 'AGH → Rynek', origin: AGH_A0, destination: RYNEK },
  { label: 'Rynek → Wawel', origin: RYNEK, destination: WAWEL },
]
