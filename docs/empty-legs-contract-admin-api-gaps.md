# Bloqueos de API para administración de contratos Empty Legs

Revisión de solo lectura del contrato `docs/contracts/empty-legs-api-contract.md` y de las rutas/controladores Laravel consultados el 21 de diciembre de 2026. La interfaz Vue consume únicamente los cinco POST administrativos de plantillas existentes.

## Endpoints existentes

Bajo `auth.token` y `role:admin`:

- `POST /api/v1/admin/empty-leg-contract-templates`: crea borrador y devuelve resumen con `id`, `version`, `status` y marcas de tiempo disponibles.
- `POST /api/v1/admin/empty-leg-contract-templates/{template}/submit`
- `POST /api/v1/admin/empty-leg-contract-templates/{template}/approve` con `approval_reference`
- `POST /api/v1/admin/empty-leg-contract-templates/{template}/activate`
- `POST /api/v1/admin/empty-leg-contract-templates/{template}/retire`

Laravel valida estado, integridad, rol y que el remitente no apruebe su propia versión. La interfaz no representa el éxito hasta recibir y validar el resumen devuelto por Laravel.

## Endpoints que bloquean la experiencia solicitada

1. **Listado y lectura de plantillas**: falta `GET /api/v1/admin/empty-leg-contract-templates` paginado y `GET /api/v1/admin/empty-leg-contract-templates/{template}`. Se requieren estado, versión, fechas de creación/envío/aprobación/activación/retiro, referencia de aprobación y responsable legible, además de las acciones disponibles para el usuario. No se debe devolver contenido legal/hashes salvo que una vista de revisión lo requiera.
2. **Listado y métricas contractuales**: falta `GET /api/v1/admin/empty-leg-contracts` paginado con filtros soportados por backend y `GET /api/v1/admin/empty-leg-contracts/summary`. La API debe calcular totales globales de elegibilidad, generación, firma, cancelación y errores, no derivarlos de una página.
3. **Detalle de contrato**: falta `GET /api/v1/admin/empty-leg-contracts/{contract}` o una ruta anidada por booking que devuelva datos autorizados de reservación, estado financiero/documental, versión, integridad y acciones autorizadas.
4. **Historial y auditoría**: falta lectura paginada de eventos del contrato/plantilla para generación, firma y cambios administrativos, con actor, fecha y resultado en formato seguro.
5. **Descarga administrativa privada**: faltan rutas para documento generado y firmado que apliquen autorización, almacenamiento privado, `no-store` e integridad/hash. Vue no construye URL pública ni reutiliza rutas de cliente.
6. **Detalle de reservación**: `GET /api/v1/admin/empty-leg-bookings/{booking}` no incluye contrato ni elegibilidad. Se necesita incluir el resumen autorizado o una ruta contractual anidada para que el panel de reservación muestre estado real.
7. **Portal proveedor**: no hay rutas contractuales de proveedor. Si se habilita consulta, debe limitarse en Laravel al proveedor asociado al Empty Leg y a los campos/documentos aprobados para esa relación; no reutilizar rutas de cliente ni de administrador.

Para prevenir borradores duplicados tras una pérdida de conexión, sería conveniente que `POST .../templates` soporte `Idempotency-Key` y reproduzca la respuesta original. Mientras no exista, Vue solo evita concurrencia dentro de la pantalla.

## Alcance actual de Vue

La vista integrada permite crear un borrador con los campos que Laravel valida y emitir las transiciones existentes. La lectura por ID, resumen, listados contractuales, auditoría, documentos, estado en el detalle de reservación y vista del proveedor permanecen bloqueados por las rutas anteriores. No se ha inferido información desde páginas de reservaciones ni se han usado rutas cliente para administración.
