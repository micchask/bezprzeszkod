import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import type { Barrier } from '../api/client'
import { BarrierPopup } from './BarrierPopup'

test('okienko bariery pokazuje typ, opis i długość', () => {
  const barrier = {
    id: 'segment:1',
    type: 'stairs',
    description: 'Schody bez rampy',
    length_m: 4.4,
    source: 'osm',
  } as Barrier
  render(<BarrierPopup barrier={barrier} />)
  expect(screen.getByText('Schody')).toBeTruthy()
  expect(screen.getByRole('heading', { name: 'Schody bez rampy' })).toBeTruthy()
  expect(screen.getByText('Długość odcinka: 4 m')).toBeTruthy()
})
