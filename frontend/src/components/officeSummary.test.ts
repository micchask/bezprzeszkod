import { describe, expect, it } from 'vitest'
import { officeSummary } from './officeSummary'

describe('officeSummary', () => {
  it('rozdziela udogodnienia od braków', () => {
    expect(
      officeSummary(
        'winda JEST; WC NIEPRZYSTOSOWANE; wejście do budynku NIEPRZYSTOSOWANE — dostępność częściowa',
      ),
    ).toEqual({
      available: ['Dostępna winda'],
      missing: ['Brak przystosowanego WC', 'Wejście do budynku nieprzystosowane'],
    })
  })

  it('schodołaz nie staje się podjazdem', () => {
    expect(officeSummary('dostępny schodołaz; podjazd').available).toEqual([
      'Schodołaz (urządzenie do pokonywania schodów)',
      'Podjazd dla wózków',
    ])
  })

  it('brak szczegółów to puste listy', () => {
    expect(officeSummary('BRAK SZCZEGÓŁÓW w tym dokumencie — odsyła do strony')).toEqual({
      available: [],
      missing: [],
    })
  })
})
