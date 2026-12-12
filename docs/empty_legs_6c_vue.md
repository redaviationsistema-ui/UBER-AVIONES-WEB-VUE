# Empty Legs 6C — finanzas de proveedor y administración

## Superficies

- Proveedor: `/operador/empty-legs/:id/finanzas` (también alias `/renta/operador/...` y `/operator/...`). Reutiliza `GET /operator/empty-legs/{leg}/bookings`, que Laravel limita al proveedor autenticado y a ese vuelo.
- Administración: `/admin/empty-legs/finanzas`; detalle `/admin/empty-legs/reservaciones/:bookingId`. Usa `GET /admin/empty-leg-bookings` y `GET /admin/empty-leg-bookings/{booking}` bajo los guards administrativos existentes.
- La pantalla existente de reservaciones también muestra el estado e importes financieros cuando el recurso contiene el objeto `financial`.

## Contrato que se presenta

Laravel devuelve precio unitario, total, porcentaje/importe de anticipo y saldo contractual en el nivel de la reserva. El resumen cobrado está anidado bajo `financial`: `status`, `paid_minor`, `refunded_minor`, `net_paid_minor`, `outstanding_minor` y `balance_due_at`. Los valores monetarios se conservan en unidades menores y se formatean por fila en MXN o USD. El panel administrativo agrupa monedas separadas y rotula sus sumas como correspondientes solo a la página actual.

Los filtros enviados al administrador son únicamente `status`, `provider_id`, `publication_id`, `created_from` y `created_to`, con paginación de Laravel. No se envía `financial_status`, moneda, propósito ni fecha de pago porque el controlador actual no los valida. Los filtros de la URL se preservan al navegar a un detalle y volver.

## Límites de lectura

El contrato y el recurso actuales no entregan intentos de pago, fechas/razones/estados individuales de devolución, excepciones financieras detalladas ni un endpoint de agregación global. La pantalla muestra los totales y estados expuestos, avisa cuando hay revisión y marca como no disponible cualquier campo ausente; no crea un historial ficticio. No hay acciones de pago, reembolso, conciliación o cambios de estado.

Para ampliar el panel se requeriría un endpoint administrativo/de proveedor de lectura que incluya pagos y devoluciones con sus campos autorizados, excepciones financieras y, si se requieren totales globales, agregados por moneda. Los filtros financieros globales también requieren validación explícita del backend.

## Seguridad

Se mantienen las rutas autenticadas y `exactRole` existentes. El proveedor consulta el endpoint acotado por vuelo; un detalle fuera del vuelo/proveedor se trata como 404. Vue no llama endpoints de cliente, intentos de pago o reconciliación, no expone secretos Stripe y no calcula ingresos disponibles para retirar.

## Verificación

Las pruebas de Vue usan mocks de los recursos Laravel. No se realizó integración con PostgreSQL ni se llamó a Render. No se efectuaron cobros ni se modificó producción. La visualización en navegador con autenticación y datos locales requiere un backend local preparado con permisos y fixture de prueba autorizados.
