import { describe, expect, it } from 'vitest'
import {
  capabilityEnabled,
  financialConfigurationMenuVisible,
  isSelfTarget,
  permissionCapability,
  testAccessCapability,
  validReason,
} from './financialAccessPolicy'

describe('financial access policy', () => {
  it('requires a successfully loaded exact capability', () => {
    expect(capabilityEnabled(false, { write: true }, 'write')).toBe(false)
    expect(capabilityEnabled(true, { write: 1 }, 'write')).toBe(false)
    expect(capabilityEnabled(true, { write: true }, 'write')).toBe(true)
  })

  it('keeps read, authorize, and revoke capabilities independent for each TEST product', () => {
    const readOnly = { can_view_test_accounts: true, can_view_test_providers: true }
    for (const product of ['account', 'provider']) {
      expect(testAccessCapability(readOnly, product, 'read')).toBe(true)
      expect(testAccessCapability(readOnly, product, 'authorize')).toBe(false)
      expect(testAccessCapability(readOnly, product, 'revoke')).toBe(false)
    }
    expect(testAccessCapability({ can_authorize_test_accounts: true }, 'provider', 'authorize')).toBe(false)
  })

  it('blocks unknown permission capabilities and keeps Charter separate', () => {
    const capabilities = {
      can_view_financial_permissions: true,
      can_assign_financial_permissions: true,
      can_revoke_financial_permissions: true,
    }
    expect(permissionCapability(capabilities, 'read')).toBe(true)
    expect(permissionCapability(capabilities, 'assign')).toBe(true)
    expect(permissionCapability(capabilities, 'revoke')).toBe(true)
    expect(permissionCapability({ can_view_financial_permissions: true }, 'assign')).toBe(false)
    expect(permissionCapability({ can_view_financial_permissions: true }, 'revoke')).toBe(false)
    expect(permissionCapability({ can_assign_financial_permissions: true }, 'read')).toBe(false)
    expect(permissionCapability({ financial_permissions_revoke: true }, 'revoke')).toBe(false)
    expect(permissionCapability({}, 'audit')).toBe(false)
    expect(testAccessCapability({ can_authorize_test_accounts: true }, 'charter', 'authorize')).toBe(false)
  })

  it('shows the financial module menu only when a financial capability is confirmed', () => {
    expect(financialConfigurationMenuVisible(null)).toBe(false)
    expect(financialConfigurationMenuVisible({ can_authorize_test_accounts: true })).toBe(false)
    expect(financialConfigurationMenuVisible({ can_view_test_providers: true })).toBe(true)
  })

  it('rejects self targets and requires a bounded nonempty reason', () => {
    expect(isSelfTarget(7, 7)).toBe(true)
    expect(isSelfTarget(8, 7)).toBe(false)
    expect(validReason('  short ', 8)).toBe(false)
    expect(validReason('A sufficiently clear reason')).toBe(true)
    expect(validReason('x'.repeat(501))).toBe(false)
  })
})
