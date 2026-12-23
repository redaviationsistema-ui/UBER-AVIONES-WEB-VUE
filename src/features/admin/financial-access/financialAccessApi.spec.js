import { describe, expect, it, vi } from 'vitest'
import { financialAccessApi, financialAccessError } from './financialAccessApi'

const get = vi.hoisted(() => vi.fn())
vi.mock('../../../lib/api', () => ({ api: { get } }))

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

describe('TEST provider directory request', () => {
  it('uses the protected test-access endpoint and forwards pagination', async () => {
    get.mockResolvedValueOnce({ providers: { data: [], current_page: 3, last_page: 3 } })
    await financialAccessApi.testProviders(3)
    expect(get).toHaveBeenCalledWith('/admin/empty-legs/test-access/providers', { query: { page: 3 } })
  })
})
