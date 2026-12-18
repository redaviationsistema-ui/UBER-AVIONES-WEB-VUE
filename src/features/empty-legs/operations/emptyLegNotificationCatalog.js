export const emptyLegNotificationGroups = [
  {
    label: 'Publicaciones',
    events: [
      ['empty_legs.publication.published', 'Vuelo publicado'],
      ['empty_legs.publication.paused', 'Vuelo pausado'],
      ['empty_legs.publication.resumed', 'Vuelo reactivado'],
      ['empty_legs.publication.cancelled', 'Vuelo cancelado'],
    ],
  },
  {
    label: 'Reservaciones',
    events: [
      ['empty_legs.booking.held', 'Nuevo apartado'],
      ['empty_legs.booking.expiry_reminder', 'Apartado próximo a vencer'],
      ['empty_legs.booking.expired', 'Apartado vencido'],
      ['empty_legs.booking.cancelled', 'Reservación cancelada'],
      ['empty_legs.booking.passengers_updated', 'Datos de pasajeros actualizados'],
      ['empty_legs.booking.confirmed', 'Reservación confirmada'],
    ],
  },
  {
    label: 'Pagos y reembolsos',
    events: [
      ['empty_legs.payment.verified', 'Pago verificado'],
      ['empty_legs.booking.balance_reminder', 'Recordatorio de saldo pendiente'],
      ['empty_legs.booking.balance_settled', 'Saldo liquidado'],
      ['empty_legs.refund.requested', 'Reembolso solicitado'],
      ['empty_legs.refund.completed', 'Reembolso completado'],
      ['empty_legs.refund.review_required', 'Reembolso pendiente de revisión'],
      ['empty_legs.financial.exception', 'Incidencia financiera'],
    ],
  },
  {
    label: 'Cambios de horario',
    events: [
      ['empty_legs.reschedule.proposed', 'Cambio de horario propuesto'],
      ['empty_legs.reschedule.accepted', 'Cambio de horario aceptado'],
      ['empty_legs.reschedule.rejected', 'Cambio de horario rechazado'],
    ],
  },
  {
    label: 'Operaciones de vuelo',
    events: [
      ['empty_legs.flight.reminder', 'Recordatorio de vuelo'],
      ['empty_legs.flight.completed', 'Vuelo finalizado'],
    ],
  },
]

const labels = new Map(emptyLegNotificationGroups.flatMap(({ events }) => events))

export function emptyLegNotificationLabel(type) {
  return labels.get(String(type || '')) || 'Actualización del vuelo'
}

export function emptyLegNotificationTypes() {
  return emptyLegNotificationGroups.flatMap(({ events }) => events.map(([type]) => type))
}
