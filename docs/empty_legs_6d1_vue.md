# Fase 6D.1 — integración financiera Empty Legs en Vue

## Rutas

- Proveedor: `/operador/empty-legs/finanzas` (también `/operator/...` y `/renta/operador/...`).
- Publicación: `/operador/empty-legs/:id/finanzas`.
- Reservación del proveedor: `/operador/empty-legs/:id/reservaciones/:bookingId`.
- Administración: `/admin/empty-legs/finanzas`, `/pagos`, `/pagos/:paymentId`, `/reembolsos`, `/reembolsos/:refundId`, `/excepciones`, `/excepciones/:exceptionId` y `/charter` bajo la ruta financiera.
- Se conservan las rutas previas de publicaciones y reservaciones.

## Integración

`EmptyLegFinancialWorkspace.vue` consume los agregados por moneda y presenta importes en unidades mayores solo para su lectura. Proveedor y administrador mantienen MXN y USD separados. Los totales reflejan únicamente los datos entregados por Laravel; el texto aclara que los cobros del cliente no son fondos liquidables del proveedor.

El detalle del proveedor consulta `GET /operator/empty-leg-bookings/{booking}/payments` y `/refunds`. No se muestran client secrets, claves idempotentes ni referencias Stripe. Los detalles administrativos muestran solo campos retornados por los recursos financieros. Las listas usan paginación de Laravel y envían filtros documentados por recurso: proveedor, publicación, reservación, moneda, estados, propósito y rangos de fecha según corresponda. Laravel valida los filtros recibidos.

## Permisos y alcance

Laravel documenta permisos de escritura mediante `EMPTY_LEG_FINANCIAL_ADMIN_USER_IDS`, pero la sesión consultada no expone una capacidad financiera verificable. Por ello, Vue no muestra botones de reembolso, conciliación o resolución de excepciones. Ocultar controles no reemplaza la autorización Laravel. Para habilitarlos hace falta un endpoint/recurso de capabilities autenticado por usuario, incluido en la sesión, además de mantener la autorización definitiva en Laravel.

La sección Charter solo consulta `GET /admin/charter-payment-exceptions`. No concilia ni cambia el estado de excepciones.

## Contratos

- Proveedor: `GET /operator/empty-legs/financial-summary`, `GET /operator/empty-legs/{leg}/financial-summary`, pagos y reembolsos por booking.
- Administración: `GET /admin/empty-legs/financial-summary`, listas/detalles de `empty-leg-payments`, `empty-leg-refunds` y `empty-leg-financial-exceptions`, y lista de excepciones Charter.
- Los errores 401/403/404 y fallos de red se muestran sin fabricar datos. En datos incompletos los importes aparecen como no disponibles.

## Pruebas y límites

Pruebas de componentes cubren agregados por moneda, ruta por publicación, consulta administrativa paginada y filtrada, campos sensibles y navegación protegida. No se ejecutaron operaciones financieras reales. La integración HTTP con PostgreSQL/Laravel y las pantallas autenticadas en Chrome se detuvieron al encontrar que el `.env` local del backend señala `APP_ENV=production` y un host PostgreSQL de Render. No se ejecutó Artisan ni se envió una solicitud HTTP. Se requiere un `.env` local conectado a una base aislada verificada y fixture/credenciales de prueba. Las acciones financieras permanecen pendientes del contrato de capability. La conciliación detallada, formularios de reembolso y resolución de excepciones no se activaron por esa limitación de autorización.
