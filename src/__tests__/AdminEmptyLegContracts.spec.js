/* @vitest-environment jsdom */

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

const api = vi.hoisted(() => ({
  createDraft: vi.fn(),
  cloneDraft: vi.fn(),
  testContractAuthorization: vi.fn(),
  authorizeTestContract: vi.fn(),
  revokeTestContract: vi.fn(),
  submit: vi.fn(),
  approve: vi.fn(),
  reject: vi.fn(),
  activate: vi.fn(),
  retire: vi.fn(),
  templates: vi.fn(),
  template: vi.fn(),
  representativeCandidates: vi.fn(),
  sendRepresentativeVerification: vi.fn(),
  templateEvents: vi.fn(),
  summary: vi.fn(),
  automationPolicy: vi.fn(),
  updateAutomationPolicy: vi.fn(),
  contracts: vi.fn(),
  testBookings: vi.fn(),
  contract: vi.fn(),
  contractEvents: vi.fn(),
  downloadPdf: vi.fn(),
  representativeSignature: vi.fn(),
  previewTemplate: vi.fn(),
  terms: vi.fn(),
  createTermsDraft: vi.fn(),
  submitTerms: vi.fn(),
  approveTerms: vi.fn(),
  activateTerms: vi.fn(),
  retireTerms: vi.fn(),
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
  api.automationPolicy.mockResolvedValue({ automation_policy: {
    test: { requested: false, enabled: false, environment: 'per_booking', deployment_gate: false, isolation: { verified: false, reasons: ['test_financial_scope_unverified'] } },
    live: { requested: false, enabled: false, environment: 'live', deployment_gate: false },
  } })
  api.templates.mockResolvedValue({ templates: paginator([]) })
  api.representativeCandidates.mockResolvedValue({ representative_candidates: [] })
  api.sendRepresentativeVerification.mockResolvedValue({ message: 'Enviamos un enlace de verificación al correo registrado de la cuenta.' })
  api.contracts.mockResolvedValue({ contracts: paginator([]) })
  api.testBookings.mockResolvedValue({ test_bookings: paginator([]) })
  api.terms.mockResolvedValue({ terms_versions: [] })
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
  it('renders every executive metric without turning missing API fields into zero', async () => {
    api.summary.mockResolvedValue({ summary: { ...baseSummary, templates_pending_approval: undefined } })
    const { wrapper } = await mountPage()
    await flushPromises()

    expect(api.summary).toHaveBeenCalledOnce()
    expect(wrapper.text()).toContain('Elegibles sin contrato')
    expect(wrapper.text()).toContain('Pendientes de liquidación')
    expect(wrapper.text()).toContain('Documentos disponibles')
    expect(wrapper.text()).toContain('Plantillas por aprobar')
    expect(wrapper.findAll('.ael-contract-metric')).toHaveLength(11)
    expect(wrapper.text()).toContain('No confirmado')
    expect(wrapper.findAll('.ael-contract-tabs button')).toHaveLength(6)
  })

  it('shows automatic generation policy with persisted-scope isolation and a locked LIVE scope', async () => {
    api.automationPolicy.mockResolvedValue({ automation_policy: {
      test: { requested: false, enabled: false, environment: 'per_booking', deployment_gate: true, isolation: { verified: true, reasons: [], checks: {} } },
      live: { requested: false, enabled: false, environment: 'live', deployment_gate: false },
    } })
    const { wrapper } = await mountPage()
    await flushPromises()

    expect(wrapper.text()).toContain('Generación automática TEST')
    expect(wrapper.text()).toContain('Generación automática LIVE')
    expect(wrapper.text()).toContain('Aislamiento de reservaciones TEST: verificado')
    const liveToggle = wrapper.findAll('.ael-contract-policy-toggle input').at(1)
    expect(liveToggle.element.disabled).toBe(true)
  })

  it('renders the API fields in a responsive table and marks unavailable scope and update fields unconfirmed', async () => {
    api.contracts.mockResolvedValue({ contracts: paginator([contractRow]) })
    const { wrapper } = await mountPage()
    await flushPromises()

    expect(wrapper.get('.ael-contract-table').text()).toContain('Cliente autorizado')
    expect(wrapper.get('.ael-contract-table').text()).toContain('Cliente sintético')
    expect(wrapper.get('.ael-contract-table').text()).toContain('No confirmado por API')
    expect(wrapper.get('.ael-contract-table').text()).toContain('No confirmada por API')
    expect(wrapper.find('.ael-contract-table-scroll').attributes('tabindex')).toBe('0')
    expect(wrapper.get('.ael-contract-table button').text()).toContain('Ver detalle')
  })

  it('shows the limitations of the terms and acceptance API without inventing acceptance records', async () => {
    api.terms.mockResolvedValue({ terms_versions: [{ id: 12, version: 'terms-1', status: 'active', activated_at: '2026-12-22T10:00:00Z' }] })
    const { wrapper } = await mountPage()
    await flushPromises()
    await wrapper.get('.ael-contract-tabs button:nth-child(3)').trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('terms-1')
    expect(wrapper.text()).toContain('Aceptaciones registradas: no confirmables')
    expect(wrapper.text()).toContain('Activada')
    expect(api.terms).toHaveBeenCalled()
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
    expect(wrapper.findAll('button').some((button) => button.text().includes('Aprobar plantilla'))).toBe(true)
    expect(wrapper.findAll('button').some((button) => button.text().includes('Activar versión'))).toBe(false)
  })

  it('offers a controlled immutable clone and submits the requested new version', async () => {
    const source = { ...templateDetail, version: '1.0.1', is_sky_group_draft: true, actions: { ...templateRow.actions } }
    const draft = { ...source, id: 8, version: '1.0.2', status: 'draft', actions: { ...templateRow.actions, submit: true, approve: false } }
    api.templates.mockResolvedValue({ templates: paginator([source]) })
    api.template.mockImplementation(async (id) => ({ template: id === 7 ? source : draft }))
    api.cloneDraft.mockResolvedValue({ template: draft })
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const { wrapper } = await mountPage()
    await flushPromises()
    await wrapper.get('.ael-contract-tabs button:nth-child(2)').trigger('click')
    await wrapper.get('.ael-contract-record button').trigger('click')
    await flushPromises()

    await wrapper.get('.ael-contract-clone input:not([type="checkbox"])').setValue('1.0.2')
    expect(wrapper.text()).toContain('Crear borrador 1.0.2')
    await wrapper.get('.ael-contract-clone-confirm input').setValue(true)
    await wrapper.get('.ael-contract-clone button').trigger('click')
    await flushPromises()
    expect(api.cloneDraft).toHaveBeenCalledWith(7, '1.0.2', true)
    expect(wrapper.text()).toContain('Se creó el borrador 1.0.2 con hashes nuevos.')
  })

  it('authorizes only an explicitly selected TEST booking through Laravel and reports the persisted result', async () => {
    const authorization = { id: 92, status: 'active', reason: 'Isolated signing test', expires_at: '2027-01-01T00:00:00Z' }
    api.testContractAuthorization.mockResolvedValue({ authorization: null })
    api.authorizeTestContract.mockResolvedValue({ authorization })
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const { wrapper } = await mountPage()
    await flushPromises()

    await wrapper.get('.ael-contract-test-auth-form input').setValue('314')
    await wrapper.findAll('.ael-contract-test-auth-form')[0].trigger('submit')
    await flushPromises()
    expect(api.testContractAuthorization).toHaveBeenCalledWith('314')

    const forms = wrapper.findAll('.ael-contract-test-auth-form')
    await forms[1].get('input').setValue('Isolated signing test reason')
    await forms[1].find('input[type="datetime-local"]').setValue('2027-01-01T00:00')
    await forms[1].trigger('submit')
    await flushPromises()
    expect(api.authorizeTestContract).toHaveBeenCalledWith('314', expect.objectContaining({
      reason: 'Isolated signing test reason',
      expires_at: expect.any(String),
    }))
    expect(wrapper.text()).toContain('Laravel registró la autorización contractual TEST.')
  })

  it('reports the exact TEST contract read permission when Laravel returns 403', async () => {
    api.testBookings.mockRejectedValueOnce(Object.assign(new Error('denied'), { status: 403 }))
    const { wrapper } = await mountPage()
    await flushPromises()
    expect(wrapper.text()).toContain('Laravel exige el permiso empty_legs.test_contracts.read')
    expect(wrapper.text()).toContain('Administradores y permisos')
  })

  it('loads synthetic TEST reservations from Laravel and selects one without exposing passenger data', async () => {
    api.testBookings.mockResolvedValue({ test_bookings: paginator([{
      id: 314, folio: 'EL-TEST-314', status: 'confirmed', financial_status: 'unpaid',
      route: { origin: { city: 'Toluca' }, destination: { city: 'Cancún' } },
      total_minor: 180000, paid_minor: 0, balance_minor: 180000, currency: 'USD',
      contract_status: 'pending_settlement', eligible: false, reasons: ['settlement_not_confirmed'],
    }]) })
    api.testContractAuthorization.mockResolvedValue({ authorization: null })
    const { wrapper } = await mountPage()
    await flushPromises()

    expect(api.testBookings).toHaveBeenCalledWith({ per_page: 20 }, undefined)
    expect(wrapper.text()).toContain('EL-TEST-314')
    expect(wrapper.text()).toContain('Toluca → Cancún')
    expect(wrapper.text()).toContain('Bloqueada según Laravel')
    expect(wrapper.text()).toContain('La liquidación no está confirmada.')
    await wrapper.get('.ael-contract-table button').trigger('click')
    await flushPromises()
    expect(api.testContractAuthorization).toHaveBeenCalledWith('314')
    expect(wrapper.text()).not.toContain('Passenger Name')
  })

  it('previews and downloads only the SKY GROUP DRAFT through Laravel', async () => {
    const draft = { ...templateDetail, version: 'sky-group-test-1', status: 'draft', is_sky_group_draft: true, actions: { ...templateRow.actions, submit: true, approve: false } }
    api.templates.mockResolvedValue({ templates: paginator([draft]) })
    api.template.mockResolvedValue({ template: draft })
    api.previewTemplate.mockResolvedValue({ blob: new Blob(['synthetic pdf'], { type: 'application/pdf' }), fileName: 'sky-draft.pdf' })
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:synthetic-sky-draft')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const { wrapper } = await mountPage()
    await flushPromises()
    await wrapper.get('.ael-contract-tabs button:nth-child(2)').trigger('click')
    await wrapper.get('.ael-contract-record button').trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('estado Borrador')
    const previewButton = wrapper.findAll('.ael-contract-actions button').find((button) => button.text().includes('Ver PDF de revisión'))
    expect(previewButton).toBeTruthy()
    await previewButton.trigger('click')
    await flushPromises()
    expect(api.previewTemplate).toHaveBeenCalledWith(7)
    expect(wrapper.get('iframe').attributes('src')).toBe('blob:synthetic-sky-draft')
    expect(wrapper.text()).toContain('Plantilla revisión')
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
    api.templates.mockResolvedValue({ templates: paginator([{ ...templateRow, status: 'approved', actions: { ...templateRow.actions, activation_scopes: { test: true, live: true }, approve: false } }]) })
    api.template.mockResolvedValue({ template: { ...templateDetail, status: 'approved', actions: { ...templateRow.actions, activation_scopes: { test: true, live: true }, approve: false } } })
    api.activate.mockResolvedValue({ template: { ...templateDetail, status: 'active', actions: { ...templateRow.actions, retire: true } } })
    const { wrapper } = await mountPage()
    await flushPromises()
    await wrapper.get('.ael-contract-tabs button:nth-child(2)').trigger('click')
    await wrapper.get('.ael-contract-record button').trigger('click')
    await flushPromises()
    const activate = wrapper.findAll('button').find((button) => button.text().includes('Activar en TEST'))
    expect(activate).toBeTruthy()
    await activate.trigger('click')
    await flushPromises()
    expect(confirmed).toHaveBeenCalledOnce()
    expect(api.activate).toHaveBeenCalledWith(7, 'test')
    expect(wrapper.text()).toContain('Laravel confirmó la activación.')
  })

  it('loads the server-backed approval queue and requires the approval reference', async () => {
    const confirmed = vi.spyOn(window, 'confirm').mockReturnValue(true)
    const pending = { ...templateRow, actions: { ...templateRow.actions, approve: true, reject: true } }
    const approved = { ...templateDetail, status: 'approved', actions: { ...templateRow.actions, approve: false, reject: false } }
    api.templates.mockResolvedValue({ templates: paginator([pending]) })
    api.template.mockResolvedValueOnce({ template: { ...templateDetail, actions: pending.actions } }).mockResolvedValueOnce({ template: approved })
    api.approve.mockResolvedValue({ template: approved })
    const { wrapper } = await mountPage()
    await flushPromises()
    await wrapper.findAll('.ael-contract-tabs button').find((button) => button.text().includes('Aprobaciones pendientes')).trigger('click')
    await flushPromises()

    expect(api.templates).toHaveBeenLastCalledWith({ status: 'pending_approval', page: 1, per_page: 12 }, undefined)
    await wrapper.get('.ael-contract-record button').trigger('click')
    await flushPromises()
    const approve = wrapper.findAll('button').find((button) => button.text().includes('Aprobar plantilla'))
    expect(approve.attributes('disabled')).toBeDefined()
    await wrapper.get('.ael-contract-approval-input input').setValue('legal-review-ref-2026')
    expect(wrapper.findAll('button').find((button) => button.text().includes('Aprobar plantilla')).attributes('disabled')).toBeUndefined()
    await wrapper.findAll('button').find((button) => button.text().includes('Aprobar plantilla')).trigger('click')
    await flushPromises()
    expect(api.approve).toHaveBeenCalledWith(7, 'legal-review-ref-2026')
    expect(confirmed).toHaveBeenCalledOnce()
  })

  it('requires a rejection reason and displays the rejected state returned by Laravel', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const pending = { ...templateRow, actions: { ...templateRow.actions, approve: false, reject: true } }
    const rejected = { ...templateDetail, status: 'rejected', rejection_reason: 'Actualizar identidad legal y firmante.' }
    api.templates.mockResolvedValue({ templates: paginator([pending]) })
    api.template.mockResolvedValueOnce({ template: { ...templateDetail, actions: pending.actions } }).mockResolvedValueOnce({ template: rejected })
    api.reject.mockResolvedValue({ template: rejected })
    const { wrapper } = await mountPage()
    await flushPromises()
    await wrapper.findAll('.ael-contract-tabs button').find((button) => button.text().includes('Aprobaciones pendientes')).trigger('click')
    await flushPromises()
    await wrapper.get('.ael-contract-record button').trigger('click')
    await flushPromises()
    const reject = wrapper.findAll('button').find((button) => button.text().includes('Rechazar versión'))
    expect(reject.attributes('disabled')).toBeDefined()
    await wrapper.get('.ael-contract-approval-input textarea').setValue('Actualizar identidad legal y firmante.')
    await wrapper.findAll('button').find((button) => button.text().includes('Rechazar versión')).trigger('click')
    await flushPromises()
    expect(api.reject).toHaveBeenCalledWith(7, 'Actualizar identidad legal y firmante.')
    expect(wrapper.text()).toContain('Actualizar identidad legal y firmante.')
  })

  it('shows the paginated representative queue and exposes signing only when Laravel authorizes it', async () => {
    const authorized = { ...contractRow, aircraft: { model: 'TEST jet' }, booking: { ...contractRow.booking, passenger_count: 2, total_minor: 1700000, currency: 'USD' }, admin_actions: { sign_as_representative: true } }
    api.contracts.mockResolvedValue({ contracts: paginator([authorized]) })
    const { wrapper } = await mountPage()
    await flushPromises()
    await wrapper.findAll('.ael-contract-tabs button').find((button) => button.text().includes('Contratos por firmar')).trigger('click')
    await flushPromises()

    expect(api.contracts).toHaveBeenLastCalledWith({ representative_pending: true, per_page: 12, page: 1 })
    expect(wrapper.text()).toContain('TEST jet')
    expect(wrapper.text()).toContain('2 pasajeros')
    expect(wrapper.findAll('button').some((button) => button.text().includes('Firmar mediante DocuSign'))).toBe(true)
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
    await wrapper.get('.ael-contract-table button').trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('Cliente sintético')
    expect(wrapper.text()).toContain('Liquidado')
    await wrapper.findAll('button').find((button) => button.text().includes('Ver PDF')).trigger('click')
    await flushPromises()
    expect(api.downloadPdf).toHaveBeenCalledWith(31, false)
    expect(wrapper.get('iframe').attributes('src')).toBe('blob:synthetic-private-pdf')
    await wrapper.get('.ael-contract-preview header button').trigger('click')
    await wrapper.findAll('.ael-contract-tabs button').find((button) => button.text().includes('Auditoría')).trigger('click')
    await flushPromises()
    expect(api.contractEvents).toHaveBeenCalledWith(31, { per_page: 20, page: 1 })
    expect(wrapper.text()).toContain('Actualización contractual')
    expect(wrapper.text()).toContain('Correcto')
  })

  it('shows per-signer DocuSign progress and the overall envelope state returned by Laravel', async () => {
    const signing = {
      ...contractRow,
      signature_status: 'signing',
      signature_signers: [
        { role: 'client', recipient_id: '1', status: 'completed' },
        { role: 'representative', recipient_id: '2', status: 'sent' },
      ],
    }
    api.contracts.mockResolvedValue({ contracts: paginator([signing]) })
    api.contract.mockResolvedValue({ contract: signing })
    const { wrapper } = await mountPage()
    await flushPromises()
    await wrapper.get('.ael-contract-table button').trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('Firmantes DocuSign')
    expect(wrapper.text()).toContain('Cliente contratante')
    expect(wrapper.text()).toContain('Representante autorizado')
    expect(wrapper.text()).toContain('Firma')
  })

  it('shows one DocuSign integration with scoped configuration flags and unconfirmed connectivity', async () => {
    api.templates.mockResolvedValue({ templates: paginator([{
      ...templateRow,
      docusign_profiles: {
        test: { enabled: false, credentials_complete: false, environment_compatible: true, webhook_configured: false, connectivity: 'not_checked', available: false, missing: ['disabled', 'integration_key'] },
        live: { enabled: false, credentials_complete: false, environment_compatible: false, webhook_configured: false, connectivity: 'not_checked', available: false, missing: ['disabled'] },
      },
    }]) })
    const { wrapper } = await mountPage()
    await flushPromises()
    expect(wrapper.text()).toContain('DocuSign')
    expect(wrapper.text()).not.toContain('DocuSign Empty Legs TEST')
    expect(wrapper.text()).not.toContain('DocuSign Empty Legs LIVE')
    expect(wrapper.text()).toContain('deshabilitado; no puede iniciar envelopes.')
    expect(wrapper.text()).toContain('conectividad se reporta por alcance')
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

  it('sends the dynamic representative identity and configured signature order only for the SKY draft', async () => {
    api.createDraft.mockResolvedValue({ template: { id: 22, version: 'sky-22', status: 'draft' } })
    api.templates.mockResolvedValue({ templates: paginator([]) })
    api.template.mockResolvedValue({ template: { ...templateDetail, id: 22, status: 'draft' } })
    api.representativeCandidates.mockResolvedValue({ representative_candidates: [
      { id: 91, name: 'Representante TEST', role: 'admin', account_status: 'active', email_verified: true, email_masked: 'r••••@example.test', represented_party: 'SKY GROUP LLC' },
    ] })
    const { wrapper } = await mountPage()
    await flushPromises()
    await wrapper.get('.ael-contract-tabs button:nth-child(2)').trigger('click')
    const inputs = wrapper.findAll('.ael-contract-create-form > label input')
    for (const [index, value] of ['sky-22', 'SKY GROUP LLC', 'TEST-22', 'legal@example.test'].entries()) await inputs[index].setValue(value)
    await wrapper.find('.ael-contract-create-form select').setValue('sky_group_llc_executive')
    await wrapper.findAll('.ael-contract-create-form select').at(1).setValue('91')
    await wrapper.findAll('.ael-contract-create-form select').at(2).setValue('representative_first')
    await wrapper.find('.ael-contract-create-form input[placeholder="Referencia de poder, acta o nombramiento"]').setValue('PODER-TEST-2026')
    await wrapper.find('.ael-contract-authority-check input').setValue(true)
    await wrapper.find('.ael-contract-create-form fieldset input').setValue('Cláusula de prueba')
    await wrapper.find('.ael-contract-create-form textarea').setValue('Contenido sintético con longitud suficiente para crear la plantilla.')
    await wrapper.find('.ael-contract-create-form').trigger('submit')
    await flushPromises()

    expect(api.createDraft).toHaveBeenCalledWith(expect.objectContaining({
      design: 'sky_group_llc_executive',
      company_snapshot: expect.objectContaining({
        authorized_representative_user_id: 91,
        signature_order: 'representative_first',
        authorized_representative_authority_confirmed: true,
        authorized_representative_authority_reference: 'PODER-TEST-2026',
      }),
    }))
  })

  it('shows account and email verification and requires express authority confirmation', async () => {
    api.representativeCandidates.mockResolvedValue({ representative_candidates: [
      { id: 91, name: 'Representante TEST', role: 'admin', account_status: 'active', email_verified: true, email_masked: 'r••••@example.test', represented_party: 'SKY GROUP LLC' },
      { id: 92, name: 'Cuenta inactiva TEST', role: 'admin', account_status: 'blocked', email_verified: false, email_masked: 'i••••@example.test', represented_party: 'SKY GROUP LLC' },
    ] })
    const { wrapper } = await mountPage()
    await flushPromises()
    await wrapper.get('.ael-contract-tabs button:nth-child(2)').trigger('click')
    await wrapper.find('.ael-contract-create-form select').setValue('sky_group_llc_executive')

    expect(wrapper.text()).toContain('Cuenta activa · correo verificado')
    expect(wrapper.text()).toContain('Cuenta bloqueada · correo sin verificar')
    expect(wrapper.findAll('.ael-contract-create-form select').at(2).element.value).toBe('representative_first')
    expect(wrapper.find('.ael-contract-authority-check input').element.checked).toBe(false)
    expect(wrapper.find('.ael-contract-create-form input[placeholder="Referencia de poder, acta o nombramiento"]').exists()).toBe(true)
  })

  it('sends verification only on an explicit admin action and refreshes candidate state on request', async () => {
    api.representativeCandidates.mockResolvedValue({ representative_candidates: [
      { id: 92, name: 'Administrador pendiente', role: 'admin', account_status: 'active', email_verified: false, email_masked: 'a••••@example.test', represented_party: 'SKY GROUP LLC' },
    ] })
    const { wrapper } = await mountPage()
    await flushPromises()
    await wrapper.get('.ael-contract-tabs button:nth-child(2)').trigger('click')
    await wrapper.find('.ael-contract-create-form select').setValue('sky_group_llc_executive')

    await wrapper.get('.ael-contract-verification-row button').trigger('click')
    await flushPromises()
    expect(api.sendRepresentativeVerification).toHaveBeenCalledWith(92)
    expect(wrapper.text()).toContain('La persona debe abrirlo para completar la verificación.')

    await wrapper.get('.ael-contract-create-form > button').trigger('click')
    await flushPromises()
    expect(api.representativeCandidates).toHaveBeenCalledTimes(2)
  })
})
