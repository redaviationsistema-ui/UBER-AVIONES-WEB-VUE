export function capabilityEnabled(ready, capabilities, key) {
  return ready === true && capabilities?.[key] === true
}

export function testAccessCapability(capabilities, product, action) {
  const keys = {
    account: {
      read: 'can_view_test_accounts',
      authorize: 'can_authorize_test_accounts',
      revoke: 'can_revoke_test_accounts',
    },
    provider: {
      read: 'can_view_test_providers',
      authorize: 'can_authorize_test_providers',
      revoke: 'can_revoke_test_providers',
    },
  }
  return keys[product]?.[action] ? capabilities?.[keys[product][action]] === true : false
}

export function permissionCapability(capabilities, action) {
  if (action === 'read') return capabilities?.can_view_financial_permissions === true
  if (action === 'assign') return capabilities?.can_assign_financial_permissions === true
  if (action === 'revoke') return capabilities?.can_revoke_financial_permissions === true
  if (action === 'audit') return capabilities?.can_view_financial_permissions === true
  return false
}

export function isSelfTarget(targetId, actorId) {
  return Number(targetId) > 0 && Number(targetId) === Number(actorId)
}

export function validReason(value, minimum = 8) {
  const reason = String(value || '').trim()
  return reason.length >= minimum && reason.length <= 500
}

export function financialConfigurationMenuVisible(capabilities) {
  return [
    'can_view_financial_permissions',
    'can_assign_financial_permissions',
    'can_revoke_financial_permissions',
    'can_manage_financial_permissions',
    'can_view_test_accounts',
    'can_view_test_providers',
    'can_view_test_access_audit',
    'can_view_financials',
  ].some((key) => capabilities?.[key] === true)
}
