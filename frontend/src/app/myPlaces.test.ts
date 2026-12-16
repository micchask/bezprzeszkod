import { describe, expect, it } from 'vitest'
import { MY_PLACES } from './myPlaces'
import { placeCard } from './selectedPlace'

describe('Moje Miejsca', () => {
  it('każdy punkt ma kartę z informacjami', () => {
    for (const p of MY_PLACES) {
      const card = placeCard({ kind: 'mine', id: p.id }, [])
      expect(card?.title).toBe(p.name)
      expect(card?.attributes.length).toBeGreaterThan(0)
    }
  })
})
