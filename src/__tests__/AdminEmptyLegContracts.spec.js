/* @vitest-environment jsdom */

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

const api = vi.hoisted(() => ({
  createDraft: vi.fn(),
  submit: vi.fn(),
  approve: vi.fn(),
  activate: vi.fn(),
  retire: vi.fn(),
  templates: vi.fn(),
  template: vi.fn(),
  templateEvents: vi.fn(),
  summary: vi.fn(),
  contracts: vi.fn(),
  contract: vi.fn(),
  contractEvents: vi.fn(),
  downloadPdf: vi.fn(),
}))

vi.mock('../features/admin/empty-legs/emptyLegContractsApi', () => ({
  emptyLegContractsApi: api,
  emptyLegContractError: (error) => {
    if (!Number(error?.status)) return 'No se pudo conectar con el servidor. La acción puede no haberse completado.'
    if (error.status === 403) return 'Laravel rechazó esta acción por permisos o separación de responsabilidades.'
    if (error.status === 404) return 'El registro o documento ya no está disponible o no tienes acceso.'
    return 'El servidor no pudo completar la operación contractual.'
  },
}))

import AdminEmptyLegContracts from '../features/admin/empty-legs/AdminEmptyLegContracts.vue'

const paginator = (data = [], page = 1, last = 1, total = data.length) => ({
  data,
  current_page: page,
  last_page: last,
  per_page: 12,
  total,
})
const baseSummary = {
  eligible_reservations_without_contract: 5,
  reservations_pending_settlement: 2,
  contracts_pending_generation: 1,
  documents_available: 8,
  contracts_pending_signature: 3,
  contracts_signed: 4,
  contracts_cancelled: 1,
  contracts_with_errors: 0,
  templates_pending_approval: 2,
}
const templateRow = {
  id: 7,
  version: 'v7.1',
  status: 'pending_approval',
  created_at: '2026-12-21T10:00:00Z',
  responsible: { created_by: 'Admin sintético', submitted_by: 'Admin sintético' },
  actions: { view: true, view_content: true, view_history: true, submit: false, approve: true, activate: false, retire: false, edit: false },
}
const templateDetail = {
  ...templateRow,
  company_snapshot: { legal_name: 'Empresa sintética', identification: 'TEST-7', contact: 'legal@example.test' },
  legal_sections: [{ title: 'Términos sintéticos', body: 'Contenido legal sintético utilizado únicamente por la prueba.' }],
}
const contractRow = {
  id: 31,
  folio: 'EL-SYNTHETIC-31',
  booking_id: 216,
  booking: { id: 216, folio: 'BOOK-216', status: 'confirmed', financial_status: 'paid' },
  client: { id: 44, name: 'Cliente sintético' },
  provider: { id: 7, name: 'Proveedor sintético' },
  route: { origin: { city: 'Ciudad origen' }, destination: { city: 'Ciudad destino' } },
  flight: { departure_at: '2026-12-23T11:00:00Z' },
  status: 'document_available',
  signature_status: 'not_started',
  template_version: 'v7.1',
  document_version: 1,
  generated_at: '2026-12-21T12:00:00Z',
  actions: { view: true, view_history: true, generate: false, view_document: true, download_signed_document: false, sign: false },
  reasons: [],
  documents: [{ version: 1, signature_status: 'not_started', document_available: true, signed_document_available: false, actions: { download_document: true, download_signed_document: false } }],
}

const wrappers = []

async function mountPage(path = '/admin/empty-legs/contratos') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/admin/empty-legs/contratos', name: 'admin-empty-leg-contracts', component: AdminEmptyLegContracts },
      { path: '/admin/empty-legs/publicaciones/:id?', name: 'admin-empty-legs', component: { template: '<div />' } },
      { path: '/admin/empty-legs/reservaciones', name: 'admin-empty-leg-bookings', component: { template: '<div />' } },
      { path: '/admin/empty-legs/finanzas', name: 'admin-empty-leg-finances', component: { template: '<div />' } },
      { path: '/admin/empty-legs/operacion', component: { template: '<div />' } },
    ],
  })
  await router.push(path)
  await router.isReady()
  const wrapper = mount(AdminEmptyLegContracts, {
    global: { plugins: [router], stubs: { RouterLink: true } },
  })
  wrappers.push(wrapper)
  return { wrapper, router }
}

function defaults() {
  api.summary.mockResolvedValue({ summary: baseSummary })
  api.templates.mockResolvedValue({ templates: paginator([]) })
  api.contracts.mockResolvedValue({ contracts: paginator([]) })
}

beforeEach(() => {
  vi.clearAllMocks()
  defaults()
})
afterEach(() => {
  for (const wrapper of wrappers.splice(0)) wrapper.unmount()
  vi.restoreAllMocks()
})

describe('AdminEmptyLegContracts', () => {
  it('loads and renders only the global metrics returned by Laravel', async () => {
    api.summary.mockResolvedValue({ summary: { ...baseSummary, templates_pending_approval: undefined } })
    const { wrapper } = await mountPage()
    await flushPromises()

    expect(api.summary).toHaveBeenCalledOnce()
    expect(wrapper.text()).toContain('Elegibles sin contrato')
    expect(wrapper.text()).toContain('Pendientes de liquidación')
    expect(wrapper.text()).toContain('Documentos disponibles')
    expect(wrapper.text()).not.toContain('Plantillas por aprobar')
    expect(wrapper.findAll('.ael-contract-metric')).toHaveLength(8)
  })

  it('filters and paginates templates without asking for an ID', async () => {
    api.templates
      .mockResolvedValueOnce({ templates: paginator([templateRow], 1, 2, 13) })
      .mockResolvedValueOnce({ templates: paginator([templateRow], 2, 2, 13) })
      .mockResolvedValueOnce({ templates: paginator([templateRow], 1, 1, 1) })
    const { wrapper } = await mountPage()
    await flushPromises()
    await wrapper.get('.ael-contract-tabs button:nth-child(2)').trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('v7.1')
    expect(wrapper.text()).toContain('Pendiente de aprobación')
    await wrapper.findAll('.ael-contract-pager button').at(-1).trigger('click')
    await flushPromises()
    expect(api.templates).toHaveBeenLastCalledWith({ page: 2, per_page: 12 }, undefined)

    await wrapper.get('.ael-contract-filters input').setValue('v7.1')
    await wrapper.get('.ael-contract-filters').trigger('submit')
    await flushPromises()
    expect(api.templates).toHaveBeenLastCalledWith({ version: 'v7.1', page: 1, per_page: 12 }, undefined)
    await wrapper.get('.ael-contract-record button').trigger('click')
    expect(wrapper.text()).not.toContain('ID de versión')
  })

  it('shows template content and only the actions Laravel authorizes', async () => {
    api.templates.mockResolvedValue({ templates: paginator([templateRow]) })
    api.template.mockResolvedValue({ template: templateDetail })
    const { wrapper } = await mountPage()
    await flushPromises()
    await wrapper.get('.ael-contract-tabs button:nth-child(2)').trigger('click')
    await wrapper.get('.ael-contract-record button').trigger('click')
    await flushPromises()

    expect(api.template).toHaveBeenCalledWith(7)
    expect(wrapper.text()).toContain('Empresa sintética')
    expect(wrapper.text()).toContain('Contenido legal sintético')
    expect(wrapper.findAll('button').some((button) => button.text().includes('Enviar a revisión'))).toBe(false)
    expect(wrapper.findAll('button').some((button) => button.text().includes('Aprobar versión'))).toBe(true)
    expect(wrapper.findAll('button').some((button) => button.text().includes('Activar versión'))).toBe(false)
  })

  it('submits a template only when Laravel exposes the action and refreshes the server state', async () => {
    const submitted = { ...templateDetail, status: 'pending_approval', actions: { ...templateRow.actions, submit: false } }
    api.templates.mockResolvedValue({ templates: paginator([{ ...templateRow, actions: { ...templateRow.actions, submit: true, approve: false } }]) })
    api.template.mockResolvedValueOnce({ template: { ...templateDetail, actions: { ...templateRow.actions, submit: true, approve: false } } }).mockResolvedValueOnce({ template: submitted })
    api.submit.mockResolvedValue({ template: submitted })
    const { wrapper } = await mountPage()
    await flushPromises()
    await wrapper.get('.ael-contract-tabs button:nth-child(2)').trigger('click')
    await wrapper.get('.ael-contract-record button').trigger('click')
    await flushPromises()
    const actionButton = wrapper.findAll('.ael-contract-actions button').find((button) => button.text().includes('Enviar a revisión'))
    await actionButton.trigger('click')
    await flushPromises()

    expect(api.submit).toHaveBeenCalledWith(7)
    expect(api.summary).toHaveBeenCalledTimes(2)
    expect(api.templates).toHaveBeenCalledTimes(2)
    expect(wrapper.text()).toContain('La versión se envió a revisión.')
  })

  it('confirms approval and activates only authorized actions', async () => {
    const confirmed = vi.spyOn(window, 'confirm').mockReturnValue(true)
    api.templates.mockResolvedValue({ templates: paginator([{ ...templateRow, actions: { ...templateRow.actions, activate: true, approve: false } }]) })
    api.template.mockResolvedValue({ template: { ...templateDetail, status: 'approved', actions: { ...templateRow.actions, activate: true, approve: false } } })
    api.activate.mockResolvedValue({ template: { ...templateDetail, status: 'active', actions: { ...templateRow.actions, retire: true } } })
    const { wrapper } = await mountPage()
    await flushPromises()
    await wrapper.get('.ael-contract-tabs button:nth-child(2)').trigger('click')
    await wrapper.get('.ael-contract-record button').trigger('click')
    await flushPromises()
    const activate = wrapper.findAll('button').find((button) => button.text().includes('Activar versión'))
    expect(activate).toBeTruthy()
    await activate.trigger('click')
    await flushPromises()
    expect(confirmed).toHaveBeenCalledOnce()
    expect(api.activate).toHaveBeenCalledWith(7)
    expect(wrapper.text()).toContain('Laravel confirmó la activación.')
  })

  it('lists contracts, opens a detail, previews an authorized private PDF and loads audit events', async () => {
    api.contracts.mockResolvedValue({ contracts: paginator([contractRow]) })
    api.contract.mockResolvedValue({ contract: contractRow })
    api.contractEvents.mockResolvedValue({ events: paginator([{ id: 1, event: 'empty_leg_contract_generated', date: '2026-12-21T12:00:00Z', responsible: 'Sistema', result: 'success', to_status: 'document_available' }]) })
    api.downloadPdf.mockResolvedValue({ blob: new Blob(['synthetic pdf'], { type: 'application/pdf' }), fileName: 'contract.pdf' })
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:synthetic-private-pdf')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const { wrapper } = await mountPage()
    await flushPromises()
    expect(wrapper.text()).toContain('Ciudad origen → Ciudad destino')
    await wrapper.get('.ael-contract-record button').trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('Cliente sintético')
    expect(wrapper.text()).toContain('Liquidado')
    await wrapper.findAll('button').find((button) => button.text().includes('Ver PDF')).trigger('click')
    await flushPromises()
    expect(api.downloadPdf).toHaveBeenCalledWith(31, false)
    expect(wrapper.get('iframe').attributes('src')).toBe('blob:synthetic-private-pdf')
    await wrapper.get('.ael-contract-preview header button').trigger('click')
    await wrapper.get('.ael-contract-tabs button:last-child').trigger('click')
    await flushPromises()
    expect(api.contractEvents).toHaveBeenCalledWith(31, { per_page: 20, page: 1 })
    expect(wrapper.text()).toContain('Actualización contractual')
    expect(wrapper.text()).toContain('Correcto')
  })

  it('opens the contract selected from an authorized booking link query', async () => {
    api.contract.mockResolvedValue({ contract: contractRow })
    const { wrapper } = await mountPage('/admin/empty-legs/contratos?contract_id=31')
    await flushPromises()
    expect(api.contract).toHaveBeenCalledWith('31')
    expect(wrapper.text()).toContain('EL-SYNTHETIC-31')
  })

  it('shows connection and authorization errors without faking a successful transition', async () => {
    api.summary.mockRejectedValueOnce(new Error('offline'))
    api.templates.mockResolvedValue({ templates: paginator([templateRow]) })
    api.template.mockResolvedValue({ template: { ...templateDetail, actions: { ...templateRow.actions, submit: true, approve: false } } })
    api.submit.mockRejectedValueOnce(Object.assign(new Error('denied'), { status: 403 }))
    const { wrapper } = await mountPage()
    await flushPromises()
    expect(wrapper.text()).toContain('No se pudo conectar con el servidor')
    await wrapper.get('.ael-contract-tabs button:nth-child(2)').trigger('click')
    await wrapper.get('.ael-contract-record button').trigger('click')
    await flushPromises()
    await wrapper.get('.ael-contract-detail .ael-contract-actions button').trigger('click')
    await flushPromises()
    expect(wrapper.findAll('[role=alert]').at(-1).text()).toContain('Laravel rechazó esta acción')
    expect(wrapper.text()).not.toContain('La versión se envió a revisión.')
  })

  it('distinguishes a paid booking from a missing legal template in the admin detail', async () => {
    const BookingDetail = (await import('../features/empty-legs/bookings/BookingDetail.vue')).default
    const detail = mount(BookingDetail, {
      props: {
        booking: {
          id: 216,
          financial_status: 'paid',
          empty_leg: {},
          contract_state: {
            status: 'template_pending',
            eligible: false,
            signature_status: 'not_started',
            document_available: false,
            reasons: ['approved_template_unavailable'],
            actions: { view: true, view_document: false },
          },
        },
        now: Date.now(),
        admin: true,
      },
      global: { stubs: { RouterLink: true, BookingStatus: true, BookingFinancialDetail: true, BookingRescheduleProposals: true } },
    })
    wrappers.push(detail)
    expect(detail.text()).toContain('El viaje está liquidado. La documentación contractual todavía no está disponible.')
    expect(detail.text()).not.toContain('Error financiero')
  })

  it('creates a draft using the existing reviewed legal content form', async () => {
    api.createDraft.mockResolvedValue({ template: { id: 21, version: 'v21', status: 'draft' } })
    api.templates.mockResolvedValue({ templates: paginator([]) })
    api.template.mockResolvedValue({ template: { ...templateDetail, id: 21, version: 'v21', status: 'draft', actions: { ...templateRow.actions, submit: true, approve: false } } })
    const { wrapper } = await mountPage()
    await flushPromises()
    await wrapper.get('.ael-contract-tabs button:nth-child(2)').trigger('click')
    const values = ['v21', 'Empresa sintética', 'SYN-21', 'legal@example.test']
    const inputs = wrapper.findAll('.ael-contract-create-form > label input')
    for (const [index, value] of values.entries()) await inputs[index].setValue(value)
    await wrapper.find('.ael-contract-create-form fieldset input').setValue('Cláusula de prueba')
    await wrapper.find('.ael-contract-create-form textarea').setValue('Contenido sintético con longitud suficiente para crear la plantilla.')
    await wrapper.find('.ael-contract-create-form').trigger('submit')
    await flushPromises()
    expect(api.createDraft).toHaveBeenCalledWith(expect.objectContaining({ version: 'v21' }))
    expect(wrapper.text()).toContain('Se creó el borrador.')
  })
})
