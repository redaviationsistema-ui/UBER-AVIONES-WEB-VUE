# Integración del contrato TEST/LIVE de Empty Legs

Actualizado para el contrato local `docs/empty-leg-test-auto-inventory-contract.md` de Laravel.

Vue primero consume `GET /api/v1/operator/empty-legs/provider-capabilities` al abrir Nuevo Empty Leg. Solo después carga `GET /api/v1/operator/empty-legs/test-inventory` y/o `/api/v1/operator/aircraft` según los ámbitos permitidos por Laravel. Un `403` de la flota comercial no bloquea a un proveedor TEST-only porque esa consulta no se ejecuta en su flujo. Para TEST crea con `aircraft_reference` e `Idempotency-Key`; para LIVE conserva `aircraft_id`. La publicación se solicita como transición separada y su estado solo se muestra como publicado si Laravel la acepta.

Mis Empty Legs y el detalle leen el ámbito exclusivamente de `is_test` y `financial_scope`. Si el backend no devuelve esos campos, la interfaz indica «Ámbito no confirmado».

Ambos endpoints de capacidades e inventario son de solo lectura. Un `403` indica que el proveedor no tiene autorización TEST vigente para la operación solicitada. Una función deshabilitada no genera referencias utilizables y Vue bloquea la generación. La disponibilidad de pagos mostrada es informativa; no confirma pagos de reservaciones ni conectividad verificada.

La interfaz no define plantillas, no cambia ámbitos, no añade credenciales y no implementa fallback entre TEST y LIVE.
