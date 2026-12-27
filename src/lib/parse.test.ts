import { describe, expect, it } from 'vitest'
import { parseLocaleNumber } from './parse'
import { searchFormularium } from './formularium'

describe('invoer en formularium', () => {
  it('leest komma- en puntnotatie', () => {
    expect(parseLocaleNumber('230,5')).toBe(230.5)
    expect(parseLocaleNumber('0.02')).toBe(0.02)
    expect(parseLocaleNumber('abc')).toBeNull()
  })

  it('zoekt formules op symbool en categorie', () => {
    const hits = searchFormularium('impedantie', 'Serieschakeling')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits.every((entry) => entry.category === 'Serieschakeling')).toBe(true)
    expect(searchFormularium('f0').some((entry) => entry.id === 'f0')).toBe(true)
  })
})
