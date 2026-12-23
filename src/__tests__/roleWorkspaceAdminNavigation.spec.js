/* @vitest-environment jsdom */

import { RouterLinkStub, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'

const pushMock = vi.fn()
const replaceMock = vi.fn()

vi.mock('vue-router', async () => {
  const actual = await vi.importActual('vue-router')
  return {
    ...actual,
    useRouter: () => ({
      push: pushMock,
      replace: replaceMock,
      currentRoute: {
        value: {
          fullPath: '/admin/ejecutivo',
        },
      },
    }),
  }
})

vi.mock('../stores/auth', () => ({
  useAuthStore: () => ({
    initialized: true,
    isAuthenticated: true,
    logout: vi.fn(),
    user: { name: 'Admin Test' },
  }),
}))

vi.mock('../stores/ui', () => ({
  useUiStore: () => ({
    pushToast: vi.fn(),
  }),
}))

vi.mock('../lib/companyDisplay', () => ({
  resolveBestCompanyDisplayName: () => 'Sky Group',
}))

vi.mock('../features/admin/financial-access/financialAccessApi', () => ({
  financialAccessApi: {
    capabilities: vi.fn(async () => ({ capabilities: { can_view_financial_permissions: true } })),
  },
}))

describe('RoleWorkspace admin navigation', () => {
  afterEach(() => {
    pushMock.mockReset()
    replaceMock.mockReset()
  })

  it('navigates from Control Interno to the dedicated financial route with its icon', async () => {
    const RoleWorkspace = (await import('../components/RoleWorkspace.vue')).default

    const wrapper = mount(RoleWorkspace, {
      props: {
        activeRole: 'admin',
        role: { id: 'admin', label: 'Admin' },
        section: 'ejecutivo',
      },
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
          BrandLogo: true,
          AdminPortal: true,
          AdminFinancialAccessView: { template: '<div data-test="financial-view">Financial access view</div>' },
        },
      },
    })
    await flushPromises()

    const controlInternal = wrapper.findAll('button.workspace-menu-group')
      .find((node) => node.text().includes('Control Interno'))
    await controlInternal.trigger('click')

    const financialLink = wrapper.findAllComponents(RouterLinkStub)
      .find((node) => node.text().includes('Configuración financiera'))

    expect(financialLink).toBeTruthy()
    expect(financialLink.props('to')).toEqual({ name: 'admin-financial-permissions' })
    expect(financialLink.find('[data-section="permisos-financieros"] svg').exists()).toBe(true)
    await financialLink.trigger('click')
    expect(pushMock).toHaveBeenCalledWith({ name: 'admin-financial-permissions' })
  })

  it('renders AdminFinancialAccessView inside the global admin workspace', async () => {
    const RoleWorkspace = (await import('../components/RoleWorkspace.vue')).default
    const wrapper = mount(RoleWorkspace, {
      props: {
        activeRole: 'admin',
        role: { id: 'admin', label: 'Admin' },
        section: 'permisos-financieros',
      },
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
          BrandLogo: true,
          AdminPortal: true,
          AdminFinancialAccessView: { template: '<div data-test="financial-view">Financial access view</div>' },
        },
      },
    })
    await flushPromises()

    expect(wrapper.find('[data-test="financial-view"]').exists()).toBe(true)
    expect(wrapper.text()).not.toContain('Esta sección no tiene contrato sistema oficial activo')
    expect(wrapper.find('nav.workspace-menu-groups').exists()).toBe(true)
  })
})
