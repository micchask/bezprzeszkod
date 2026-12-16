import { describe, expect, it } from 'vitest'
import type { Institution } from '../api/client'
import { officeAccess, showsOfficeAccess } from './officeAccess'

const office = (value: string) =>
  ({ attributes: [{ category: 'opis_dostepnosci', value }] }) as Institution

describe('officeAccess', () => {
  it('ocena z deklaracji', () => {
    expect(officeAccess(office('podjazd; winda; WC przystosowane'))).toBe('yes')
    expect(officeAccess(office('winda JEST; WC NIEPRZYSTOSOWANE'))).toBe('yes')
    expect(officeAccess(office('winda; wejście do budynku NIEPRZYSTOSOWANE'))).toBe('limited')
    expect(officeAccess(office('wiele ciągów schodowych; BRAK dostosowania'))).toBe('no')
    expect(officeAccess(office('schodołaz; WC przystosowane'))).toBe('limited')
    expect(officeAccess(office('WC przystosowane; pętle indukcyjne'))).toBe('unknown')
  })

  it('ocena tylko dla trzech trybów', () => {
    expect(['wheelchair', 'senior', 'stroller'].every((p) => showsOfficeAccess(p as never))).toBe(
      true,
    )
    expect(showsOfficeAccess('tourist')).toBe(false)
    expect(showsOfficeAccess('guest')).toBe(false)
  })
})
