import { describe, expect, it } from 'vitest'
import { financialAccessError } from './financialAccessApi'

describe('financial access HTTP errors', () => {
  it.each([
    [401, 'Tu sesión terminó'],
    [403, 'falta de permisos'],
    [404, 'ya no existe'],
    [409, 'El estado cambió'],
    [422, 'Revisa los datos'],
    [429, 'límite de solicitudes'],
    [500, 'no pudo completar'],
    [503, 'todavía no está disponible'],
  ])('maps HTTP %i to a controlled message', (status, expected) => {
    expect(financialAccessError(Object.assign(new Error(''), { status }))).toContain(expected)
  })

  it('reports connection errors without treating them as permission grants', () => {
    expect(financialAccessError(new Error('offline'))).toContain('No fue posible conectar')
  })
})
