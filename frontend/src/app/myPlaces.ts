// „Moje Miejsca”: przykładowe punkty AGH. Informacje przepisane z deklaracji dostępności
// (odczyt 4.12.2026) - nie są sprawdzone w terenie.
import type { LatLon, SearchResult } from '../api/client'

export interface MyPlace {
  id: string
  name: string
  address: string
  point: LatLon
  /** Którędy wejść - pokazywane przy ocenie dostępności */
  entry: string
  source: string
  /** ISO - data przeglądu deklaracji; null = nie znamy */
  date: string | null
  info: [label: string, value: string][]
}

export const MY_PLACES: MyPlace[] = [
  {
    id: 'mine:agh-a0',
    name: 'AGH pawilon A-0 (Gmach Główny)',
    address: 'al. Mickiewicza 30',
    point: { lat: 50.0645, lon: 19.9233 },
    entry: 'Wejście dla wózków z tyłu budynku, od północnego dziedzińca (winda).',
    source: 'Deklaracja dostępności AGH (agh.edu.pl)',
    date: '2026-01-08',
    info: [
      ['Wejście główne', '7 stopni – korzystaj z wejścia od północnego dziedzińca'],
      ['Windy', '3 windy: zewnętrzna dostosowana, dwie wewnętrzne dostosowane częściowo'],
      ['Toalety', 'dostępne na 1. i 3. piętrze'],
      ['Parking', 'miejsce dla osób z niepełnosprawnością przy windzie, wjazd od ul. Reymonta 7'],
      ['Portiernia', 'prowadzą do niej schody'],
    ],
  },
  {
    id: 'mine:agh-c4',
    name: 'AGH pawilon C-4 (WGGiIŚ)',
    address: 'al. Mickiewicza 30',
    point: { lat: 50.0658, lon: 19.9202 },
    entry: 'Wejście dla wózków od północy, przez pawilon C-7 (korytarz na 1. piętrze).',
    source: 'Deklaracja dostępności WGGiIŚ AGH',
    date: null,
    info: [
      ['Wejście główne', 'od południa, 7 stopni – korzystaj z przejścia przez C-7'],
      ['Winda', '1 winda, poziomy od -1 do 5, komunikaty głosowe i alfabet Braille’a'],
      ['Toaleta', 'dostępna na 5. piętrze, przy windzie'],
      ['Pokoje 303–315', 'dojście od windy tylko przez sale 301 i 302'],
    ],
  },
  {
    id: 'mine:agh-bg',
    name: 'Biblioteka Główna AGH (U-1)',
    address: 'al. Mickiewicza 30',
    point: { lat: 50.0657, lon: 19.9215 },
    entry: 'Przed wejściem głównym jest podjazd.',
    source: 'Biblioteka Główna AGH (bg.agh.edu.pl)',
    date: null,
    info: [
      ['Wejście', 'podjazd przed wejściem głównym'],
      ['Winda', 'dostosowana; bibliotekarz może wskazać drogę'],
      ['Toalety', 'dostosowana toaleta na każdym piętrze'],
    ],
  },
]

export const MY_PLACE_PINS: SearchResult[] = MY_PLACES.map((p) => ({
  id: p.id,
  source: 'place',
  match: 'name',
  label: p.name,
  point: p.point,
}))
