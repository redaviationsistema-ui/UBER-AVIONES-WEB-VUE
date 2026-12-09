# Manual ejecutivo y operativo de Uber de Aviones

Guion para recorrer la plataforma en vivo frente a Dirección General, inversionistas y socios. Empieza con un alta nueva y continúa hasta que cada participante puede consultar el resultado de su servicio.

**Corte de revisión:** 18 de noviembre de 2026. **Cómo leer el estado:** «Disponible» identifica una acción localizada en el recorrido revisado. «Parcialmente disponible» señala una condición de canal, cuenta o estado. «Pendiente» identifica un requisito por concluir. «No verificado» indica que la función o su entrega no pudo confirmarse. Para los botones de texto variable se describe la acción que debe buscarse.

Para presentar el recorrido completo, usa cuentas de demostración separadas y una misma reserva en distintas etapas. Ten preparada una asignación de sobrecargo y operaciones con eventos de seguimiento y cierre. La firma, cobro, entrega de avisos y liquidación en producción requieren una validación autenticada. La captura incluida corresponde al simulador y el itinerario de la demostración es ilustrativo.

## Navegación del manual

- [Bloque A — Cliente](#bloque-a--cliente)
- [Bloque B — Sobrecargo](#bloque-b--sobrecargo)
- [Bloque C — Proveedor](#bloque-c--proveedor)
- [Operación conjunta y demostración](#bloque-final--una-operación-entre-los-tres-perfiles)

## Bloque A — Cliente

Quien busca, solicita y formaliza un vuelo privado para sí o para su grupo. En la demostración cotizará un vuelo sencillo de Toluca a Los Cabos para cuatro pasajeros.

### Paso A.01 — Abrir la plataforma

**Usuario:** Cliente  
**Pantalla:** Inicio de Sky Group (web) / bienvenida (móvil)  
**Objetivo:** Encontrar el acceso de viajero.  
**Qué observa:** La web presenta secciones de vuelos, servicios, cobertura, membresías y ayuda. En móvil se llega a la pantalla de acceso.

**Qué debe hacer**

1. Abre el sitio de Sky Group en tu navegador.
2. Si ya tienes la aplicación instalada, ábrela y entra al acceso de cliente.

**Datos requeridos:** Ninguno.  
**Botones disponibles:** Acceso de cliente: lleva al inicio de sesión. Crear usuario nuevo: abre el registro web desde el inicio de sesión.  
**Qué sucede después:** Se abre el acceso para viajeros.  
**Siguiente pantalla:** Inicio de sesión de cliente.  
**Situaciones alternativas:** La disponibilidad de descarga pública en tiendas queda por confirmar.  
**Estado actual:** Parcialmente disponible.

### Paso A.02 — Elegir el perfil de cliente

**Usuario:** Cliente  
**Pantalla:** Rol de acceso (web) / selección de registro (móvil)  
**Objetivo:** Abrir el formulario correcto.  
**Qué observa:** En web el registro permite elegir Cliente, Operador o Sobrecargo.

**Qué debe hacer**

1. Desde el inicio de sesión abre el registro.
2. Selecciona Cliente.
3. En web pulsa Continuar →.

**Datos requeridos:** Rol Cliente.  
**Botones disponibles:** Crear usuario nuevo: abre el alta web. Continuar →: avanza. Regresar: vuelve al paso anterior.  
**Qué sucede después:** Aparece el formulario de datos personales.  
**Siguiente pantalla:** Datos del usuario.  
**Situaciones alternativas:** Si se abrió con el rol ya elegido, compruébalo antes de continuar.  
**Estado actual:** Disponible.

### Paso A.03 — Capturar los datos personales

**Usuario:** Cliente  
**Pantalla:** Datos del usuario / Biometría  
**Objetivo:** Identificar al titular de la cuenta.  
**Qué observa:** Campos de nombre, teléfono, nacimiento y el apartado de verificación.

**Qué debe hacer**

1. Escribe los datos como aparecen en tu identificación.
2. Comprueba el teléfono y la fecha antes de pasar a la captura de identidad.

**Datos requeridos:** Nombre completo, teléfono y fecha de nacimiento. Completa los datos adicionales que solicite el documento elegido.  
**Botones disponibles:** Campos del formulario: permiten corregir datos. Regresar: vuelve al rol.  
**Qué sucede después:** El formulario queda listo para revisar la identidad.  
**Siguiente pantalla:** Captura de identidad, dentro del registro.  
**Situaciones alternativas:** Los errores de formato se corrigen en el campo señalado.  
**Estado actual:** Disponible.

### Paso A.04 — Capturar documento y selfie

**Usuario:** Cliente  
**Pantalla:** Datos del usuario / Biometría  
**Objetivo:** Completar la comprobación que pide el alta.  
**Qué observa:** Selector o instrucciones del documento y captura facial según el canal.

**Qué debe hacer**

1. Selecciona el documento admitido que vas a presentar.
2. Captura las caras solicitadas siguiendo el encuadre.
3. Completa la selfie cuando se solicite y pulsa Continuar → en web.

**Datos requeridos:** Documento vigente y fotografías legibles según el tipo. Selfie cuando el flujo la exige.  
**Botones disponibles:** Controles de cámara o captura: incorporan la imagen solicitada. Continuar →: comprueba el paso y avanza.  
**Qué sucede después:** Si la información requerida se acepta, aparece el formulario de credenciales.  
**Siguiente pantalla:** Correo / Contraseña.  
**Situaciones alternativas:** Si la cámara está bloqueada o la imagen falla, revisa permisos y repite la captura indicada.  
**Estado actual:** Disponible.

### Paso A.05 — Crear las credenciales

**Usuario:** Cliente  
**Pantalla:** Correo / Contraseña (web)  
**Objetivo:** Enviar el alta de la cuenta.  
**Qué observa:** Campo de correo, contraseña y confirmación según los campos mostrados.

**Qué debe hacer**

1. Captura tu correo.
2. Crea y confirma la contraseña según las indicaciones.
3. Pulsa Crear usuario.

**Datos requeridos:** Correo al que tengas acceso y contraseña que cumpla las reglas mostradas.  
**Botones disponibles:** Crear usuario: presenta el alta. Regresar: vuelve al paso anterior.  
**Qué sucede después:** La pantalla informa el éxito o el motivo de corrección y orienta al acceso.  
**Siguiente pantalla:** Inicio de sesión o verificación de correo, según el canal.  
**Situaciones alternativas:** Si aparece Registro no completado, sigue la instrucción y verifica si el alta fue creada antes de reenviarla.  
**Estado actual:** Disponible.

### Paso A.06 — Verificar el correo cuando se solicite

**Usuario:** Cliente  
**Pantalla:** Verificar correo (móvil)  
**Objetivo:** Completar el requisito de acceso por correo.  
**Qué observa:** Indicaciones para revisar el buzón y opción de reenvío.

**Qué debe hacer**

1. Abre el mensaje enviado a tu correo.
2. Sigue el enlace de verificación.
3. Vuelve a la aplicación y sigue la instrucción que aparezca.

**Datos requeridos:** Acceso al correo registrado.  
**Botones disponibles:** Reenviar correo: solicita otro mensaje cuando se habilita.  
**Qué sucede después:** La cuenta continúa al acceso o al espacio de cliente cuando se reconoce la verificación.  
**Siguiente pantalla:** Inicio de sesión / espacio de cliente.  
**Situaciones alternativas:** Si el mensaje no llega, revisa el buzón de spam y el correo capturado. Si el portal sigue señalando una validación de identidad, atiende su mensaje o solicita ayuda.  
**Estado actual:** Disponible en móvil.

### Paso A.07 — Iniciar sesión por primera vez

**Usuario:** Cliente  
**Pantalla:** Inicio de sesión de cliente  
**Objetivo:** Entrar a la cuenta recién creada.  
**Qué observa:** En web el formulario separa el identificador y la contraseña.

**Qué debe hacer**

1. Escribe tu correo o el teléfono admitido por la pantalla web.
2. Avanza al campo de contraseña.
3. Introduce la contraseña y pulsa Continuar de forma segura en web.

**Datos requeridos:** Correo o identificador admitido y contraseña.  
**Botones disponibles:** Continuar de forma segura: valida y entra. Cambiar correo o telefono: vuelve al identificador. En móvil hay recuperación de contraseña.  
**Qué sucede después:** Abre el espacio de cliente cuando se autoriza el acceso.  
**Siguiente pantalla:** Reservar / Buscar.  
**Situaciones alternativas:** Si falla, revisa el identificador y la contraseña. Si hay una verificación pendiente, completa la que indique la aplicación.  
**Estado actual:** Disponible.

### Paso A.08 — Orientarse en la pantalla principal

**Usuario:** Cliente  
**Pantalla:** Reservar / Buscar  
**Objetivo:** Reconocer el menú antes de cotizar.  
**Qué observa:** Formulario de itinerario, estado de acceso comercial y navegación a vuelos y perfil.

**Qué debe hacer**

1. Ubica Reservar para cotizar.
2. Identifica Mis vuelos para regresar a solicitudes.
3. Abre Perfil para verificar tu cuenta antes de la primera cotización.

**Datos requeridos:** Ninguno.  
**Botones disponibles:** Reservar, Mis vuelos y Perfil: cambian de sección. Los nombres cortos pueden aparecer como Buscar, Vuelos y Cuenta.  
**Qué sucede después:** Se abre la sección elegida.  
**Siguiente pantalla:** Perfil / Cuenta.  
**Situaciones alternativas:** Si el acceso restringe una función, revisa el aviso comercial antes de continuar.  
**Estado actual:** Disponible.

### Paso A.09 — Consultar la cuenta y sus datos

**Usuario:** Cliente  
**Pantalla:** Perfil / Cuenta  
**Objetivo:** Comprobar identidad, contacto y plan actual.  
**Qué observa:** Nombre, correo, teléfono, plan y estado del acceso. En web la identidad figura como Sin edición.

**Qué debe hacer**

1. Abre Perfil.
2. Revisa los datos visibles y el estado del plan.
3. Si necesitas corregir un dato de identidad en web, usa el canal de ayuda que corresponda.

**Datos requeridos:** Ninguno para consultar.  
**Botones disponibles:** Perfil: abre la cuenta. La opción comercial visible lleva a la gestión del plan.  
**Qué sucede después:** Puedes determinar si tienes acceso vigente o una gestión de renovación pendiente.  
**Siguiente pantalla:** Membresía o Reservar.  
**Situaciones alternativas:** La edición de identidad desde esta pantalla web queda pendiente de una vía de atención para ese caso.  
**Estado actual:** Disponible.

### Paso A.10 — Revisar la primera cotización y los planes

**Usuario:** Cliente  
**Pantalla:** Acceso comercial / Elige tu plan  
**Objetivo:** Saber qué permite la cuenta antes de solicitar el vuelo.  
**Qué observa:** Aviso de cotizaciones gratuitas restantes cuando aplica, y opciones de acceso con importe y ciclo.

**Qué debe hacer**

1. Lee el aviso de tu cuenta.
2. Si la cotización está habilitada, vuelve a Reservar.
3. Si la acción exige activar acceso, abre el selector y compara importe, ciclo y condiciones publicadas.

**Datos requeridos:** Plan seleccionado si decides activarlo.  
**Botones disponibles:** La acción comercial que muestra la cuenta abre el pago de acceso. Elige tu plan permite seleccionar una opción.  
**Qué sucede después:** El plan elegido actualiza el resumen. La cotización gratuita, si existe, permite consultar precio bajo las condiciones de la cuenta.  
**Siguiente pantalla:** Pago de acceso comercial o Reservar.  
**Situaciones alternativas:** Verifica el estado cuando agotes el beneficio o el acceso haya vencido.  
**Estado actual:** Disponible.

### Paso A.11 — Activar o gestionar el acceso comercial

**Usuario:** Cliente  
**Pantalla:** Pago de acceso comercial / Perfil  
**Objetivo:** Habilitar el plan o administrar su vigencia.  
**Qué observa:** Resumen y total. Con plan existente pueden mostrarse corte, renovación o cambio programado.

**Qué debe hacer**

1. Verifica importe y ciclo.
2. Autoriza el pago por el medio ofrecido.
3. Al volver, revisa en Perfil el plan y estado de acceso.

**Datos requeridos:** Plan y medio de pago habilitado.  
**Botones disponibles:** Selector de plan: cambia el resumen. La acción de pago inicia el cobro. Intentar nuevamente: reintenta si aparece un error. Perfil ofrece acciones de renovación según el estado.  
**Qué sucede después:** El acceso cambia al reconocerse el pago. Los cambios de plan siguen el plazo mostrado.  
**Siguiente pantalla:** Perfil o Reservar.  
**Situaciones alternativas:** Ante un pago pendiente, comprueba el resultado antes de repetirlo. El pago del vuelo se revisa más adelante en su reserva.  
**Estado actual:** Disponible.

### Paso A.12 — Elegir el tipo de viaje

**Usuario:** Cliente  
**Pantalla:** Reservar / Buscar  
**Objetivo:** Definir la estructura del itinerario.  
**Qué observa:** Opciones para viaje sencillo, redondo y multidestino en el cotizador web.

**Qué debe hacer**

1. Elige sencillo para un trayecto.
2. Elige redondo para ida y vuelta.
3. Para varias escalas previstas como tramos, elige multidestino y captura las etapas ofrecidas.

**Datos requeridos:** Tipo de viaje y tramos aplicables.  
**Botones disponibles:** Selector de modalidad: cambia los campos de ruta. Controles de tramos: agregan o ajustan el itinerario donde se ofrecen.  
**Qué sucede después:** La pantalla presenta los campos adecuados a la modalidad.  
**Siguiente pantalla:** Selección de aeropuertos.  
**Situaciones alternativas:** Si una modalidad falta en el canal usado, comprueba la opción en web.  
**Estado actual:** Disponible en web.

### Paso A.13 — Elegir aeropuerto de salida

**Usuario:** Cliente  
**Pantalla:** Reservar → Origen  
**Objetivo:** Identificar el aeropuerto exacto de partida.  
**Qué observa:** Campo de búsqueda y coincidencias de aeropuertos.

**Qué debe hacer**

1. Abre Origen.
2. Escribe Toluca o su código, por ejemplo.
3. Selecciona el aeropuerto correcto de la lista.

**Datos requeridos:** Nombre, ciudad o código; aeropuerto elegido.  
**Botones disponibles:** Origen: abre el selector. Cada resultado fija el aeropuerto correspondiente.  
**Qué sucede después:** El aeropuerto aparece en el resumen del tramo.  
**Siguiente pantalla:** Destino.  
**Situaciones alternativas:** Si hay varias coincidencias, comprueba el nombre y código antes de elegir.  
**Estado actual:** Disponible.

### Paso A.14 — Elegir aeropuerto de llegada

**Usuario:** Cliente  
**Pantalla:** Reservar → Destino  
**Objetivo:** Fijar la llegada de cada tramo.  
**Qué observa:** Campo de búsqueda y aeropuertos que coinciden.

**Qué debe hacer**

1. Abre Destino.
2. Busca Los Cabos.
3. Selecciona el aeropuerto deseado y repite para los demás tramos cuando aplique.

**Datos requeridos:** Aeropuerto de llegada por tramo.  
**Botones disponibles:** Destino: abre el selector. Resultado: confirma la selección.  
**Qué sucede después:** El cotizador muestra la ruta seleccionada.  
**Siguiente pantalla:** Fecha y hora.  
**Situaciones alternativas:** Si el resultado no aparece, busca por ciudad, nombre alternativo o código.  
**Estado actual:** Disponible.

### Paso A.15 — Elegir fecha y horario

**Usuario:** Cliente  
**Pantalla:** Reservar → Fecha y hora  
**Objetivo:** Indicar cuándo debe operar cada tramo.  
**Qué observa:** Calendario y controles de hora. En web el control muestra el periodo del día.

**Qué debe hacer**

1. Abre el campo del tramo.
2. Selecciona fecha, hora y periodo.
3. Repite para el regreso o destinos adicionales y verifica el orden.

**Datos requeridos:** Fecha y hora por tramo.  
**Botones disponibles:** Selector de fecha y hora: abre el calendario. Borrar: limpia el valor en web.  
**Qué sucede después:** La selección aparece en el resumen del tramo.  
**Siguiente pantalla:** Pasajeros.  
**Situaciones alternativas:** Corrige campos incompletos o cronología señalada antes de cotizar.  
**Estado actual:** Disponible.

### Paso A.16 — Indicar pasajeros y enviar la búsqueda

**Usuario:** Cliente  
**Pantalla:** Reservar → Pasajeros  
**Objetivo:** Buscar opciones que correspondan a la ruta y el grupo.  
**Qué observa:** Selector de cantidad y acción para cotizar.

**Qué debe hacer**

1. Indica cuatro pasajeros para el ejemplo.
2. Revisa aeropuertos y horarios.
3. Pulsa Cotizar vuelo cuando la pantalla habilite la acción.

**Datos requeridos:** Cantidad de pasajeros, itinerario completo y acceso aplicable.  
**Botones disponibles:** Selector de pasajeros: cambia la cantidad. Cotizar vuelo: envía la búsqueda.  
**Qué sucede después:** Se abre la búsqueda de opciones y luego los resultados disponibles.  
**Siguiente pantalla:** Resultados de aeronaves.  
**Situaciones alternativas:** Si faltan datos, completa el campo marcado. Si aparece una restricción comercial, abre el acceso correspondiente.  
**Estado actual:** Disponible.

### Paso A.17 — Filtrar y comparar aeronaves

**Usuario:** Cliente  
**Pantalla:** Resultados de aeronaves  
**Objetivo:** Reducir las opciones a las que sirven para ese viaje.  
**Qué observa:** Tarjetas con categoría, capacidad, importe, imágenes y servicios publicados. En web hay filtros por tipo, plazas, precio, velocidad, servicios y aeropuertos.

**Qué debe hacer**

1. Lee la capacidad de cada opción.
2. Aplica los filtros que correspondan.
3. Contrasta precios y servicios de las tarjetas restantes.

**Datos requeridos:** Preferencias de filtro; es opcional aplicarlas.  
**Botones disponibles:** Limpiar: elimina filtros. Modificar busqueda: vuelve al itinerario. Intentar nuevamente: repite la consulta. Contactar Concierge: abre asistencia.  
**Qué sucede después:** El listado refleja los filtros o explica la ausencia de opciones.  
**Siguiente pantalla:** Detalle de aeronave.  
**Situaciones alternativas:** Ante lista vacía, limpia filtros o modifica el itinerario. La oferta de la búsqueda puede cambiar.  
**Estado actual:** Disponible; filtros detallados en web.

### Paso A.18 — Abrir la ficha de una aeronave

**Usuario:** Cliente  
**Pantalla:** Detalle de aeronave  
**Objetivo:** Revisar antes de seleccionar.  
**Qué observa:** Fotografías publicadas, capacidad, categoría, características, servicios e importe cuando existen.

**Qué debe hacer**

1. Pulsa Ver detalles en una tarjeta.
2. Revisa fotos, plazas y servicios.
3. Vuelve a resultados si deseas comparar otra aeronave.

**Datos requeridos:** Aeronave seleccionada para inspección.  
**Botones disponibles:** Ver detalles: abre la ficha. Cerrar o regresar: vuelve a resultados. La acción de reserva de la opción inicia la selección.  
**Qué sucede después:** La ficha permite confirmar que la opción cubre la necesidad del grupo.  
**Siguiente pantalla:** Resumen de cotización.  
**Situaciones alternativas:** Si faltan fotos o servicios, confirma lo que sea indispensable mediante el canal de ayuda disponible.  
**Estado actual:** Disponible.

### Paso A.19 — Revisar y enviar la solicitud

**Usuario:** Cliente  
**Pantalla:** Resumen de cotización / reservación  
**Objetivo:** Presentar la solicitud al operador elegible.  
**Qué observa:** Ruta, tramos, horario, pasajeros, aeronave e importe disponible para la cotización.

**Qué debe hacer**

1. Revisa el itinerario y el importe antes de accionar la reserva.
2. En resultados web pulsa Reservar para enviar la solicitud de esa aeronave.
3. En móvil, si el recorrido abre un resumen previo, compruébalo y usa la acción que allí confirma el envío.

**Datos requeridos:** Itinerario, cantidad, aeronave elegida y los datos adicionales que solicite la pantalla.  
**Botones disponibles:** Reservar: envía la solicitud desde resultados web cuando hay acceso. En móvil, Ver mis vuelos lleva al listado desde la confirmación.  
**Qué sucede después:** La web puede mostrar Validando solicitud o Reserva registrada. En móvil, Solicitud enviada confirma el registro y Ver mis vuelos abre el listado.  
**Siguiente pantalla:** Detalle / Mis vuelos.  
**Situaciones alternativas:** Si aparece aeronave no disponible o hay un conflicto de apartado, revisa el mensaje y vuelve a cotizar si corresponde.  
**Estado actual:** Disponible.

### Paso A.20 — Esperar la decisión del operador

**Usuario:** Cliente  
**Pantalla:** Mis vuelos → Detalle de reserva  
**Objetivo:** Consultar la respuesta y la acción siguiente.  
**Qué observa:** Estado de reserva y, si aplica, apartado temporal y plazo.

**Qué debe hacer**

1. Abre Mis vuelos.
2. Selecciona la solicitud por su ruta o fecha.
3. Vuelve a la ficha para comprobar si aparece contrato u otra instrucción.

**Datos requeridos:** Solicitud registrada.  
**Botones disponibles:** Mis vuelos: abre la lista. Seleccionar una reserva: abre su detalle.  
**Qué sucede después:** Tras una aceptación válida, la ficha avanza a las acciones comerciales habilitadas.  
**Siguiente pantalla:** Contrato cuando esté disponible.  
**Situaciones alternativas:** Si el proveedor rechaza, puede buscarse otro elegible. Sigue el estado visible y evita asumir que la reserva quedó confirmada.  
**Estado actual:** Disponible.

### Paso A.21 — Revisar y firmar el contrato

**Usuario:** Cliente  
**Pantalla:** Contrato de vuelo  
**Objetivo:** Formalizar condiciones del viaje.  
**Qué observa:** Documentación de la reserva, términos y estado de la firma.

**Qué debe hacer**

1. Desde la ficha abre el contrato habilitado.
2. Comprueba ruta, condiciones y datos mostrados.
3. Completa la firma electrónica siguiendo la pantalla y regresa a la reserva.

**Datos requeridos:** Reserva habilitada para firmar y los datos que pida la firma.  
**Botones disponibles:** La acción de contrato abre su vista. Firmar digitalmente: abre la firma electrónica en DocuSign.  
**Qué sucede después:** La reserva refleja la firma cuando se reconoce y abre el siguiente paso si corresponde.  
**Siguiente pantalla:** Pago del vuelo.  
**Situaciones alternativas:** Si interrumpes la firma o la aeronave ya no está disponible, vuelve al detalle para revisar el estado y las opciones.  
**Estado actual:** Disponible; firma en producción por validar.

### Paso A.22 — Pagar el vuelo con tarjeta

**Usuario:** Cliente  
**Pantalla:** Pago del vuelo  
**Objetivo:** Cubrir el importe comercial de la reserva.  
**Qué observa:** Desglose, total, plazo si aplica y medios habilitados.

**Qué debe hacer**

1. Confirma el total.
2. Elige Stripe si está habilitado y continúa al cobro.
3. Completa la autorización y vuelve al detalle.

**Datos requeridos:** Método de pago habilitado y datos solicitados en el cobro.  
**Botones disponibles:** Stripe: selecciona tarjeta. Acción de pago: inicia el cobro. Intentar nuevamente: reintenta cuando la pantalla lo ofrece.  
**Qué sucede después:** La ficha consulta la confirmación y muestra el estado resultante.  
**Siguiente pantalla:** Estado de la reserva / Flight Brief.  
**Situaciones alternativas:** Si cancelas, falla o queda pendiente, revisa la ficha antes de volver a pagar. Si venció el plazo, sigue la instrucción de la reserva.  
**Estado actual:** Disponible; cobro en producción por validar.

### Paso A.23 — Tramitar el pago asistido cuando aparezca

**Usuario:** Cliente  
**Pantalla:** Pago del vuelo → Pago en efectivo  
**Objetivo:** Obtener la instrucción para pagar por el canal ofrecido.  
**Qué observa:** Opción de medio asistido y orden de pago en PDF cuando aplica.

**Qué debe hacer**

1. Selecciona Pago en efectivo si aparece.
2. Genera la orden.
3. Sigue la instrucción y vuelve a consultar el estado.

**Datos requeridos:** Reserva vigente y datos solicitados por el medio asistido.  
**Botones disponibles:** Pago en efectivo: selecciona el medio asistido. Acción de generar orden: obtiene el PDF.  
**Qué sucede después:** Se obtiene la orden. El estado cambia cuando el pago se registra y reconoce.  
**Siguiente pantalla:** Mis vuelos → Detalle.  
**Situaciones alternativas:** Si el medio no aparece, usa los medios habilitados. Guarda la orden como referencia del trámite.  
**Estado actual:** Parcialmente disponible; condicionado a la reserva.

### Paso A.24 — Revisar pago y presentación

**Usuario:** Cliente  
**Pantalla:** Información de tu vuelo / Flight Brief  
**Objetivo:** Saber dónde y cuándo presentarse.  
**Qué observa:** Itinerario, aeronave identificada si hay datos, preparación, aeropuerto, punto, fecha y hora de presentación cuando se publican.

**Qué debe hacer**

1. Verifica primero el pago en Mis vuelos.
2. Abre Información de tu vuelo.
3. Revisa punto, hora y próximo paso. Abre el mapa cuando exista enlace.

**Datos requeridos:** Reserva con pago confirmado para acceder a la ficha.  
**Botones disponibles:** Información de tu vuelo: abre la ficha. Reintentar: actualiza tras un error visible. Enlace de ubicación: abre mapas cuando está disponible.  
**Qué sucede después:** Puedes planificar tu llegada y comprobar novedades en la misma ficha.  
**Siguiente pantalla:** Flight Brief o detalle de reserva.  
**Situaciones alternativas:** Si el punto u hora siguen por confirmar, revisa actualizaciones o contacta al equipo. La preparación tiene sus propios indicadores.  
**Estado actual:** Disponible.

### Paso A.25 — Consultar avances y pedir asistencia

**Usuario:** Cliente  
**Pantalla:** Detalle / Seguimiento / Concierge  
**Objetivo:** Conocer el estado publicado y acceder a ayuda.  
**Qué observa:** Estados e hitos publicados. Concierge presenta opciones de contacto según el canal.

**Qué debe hacer**

1. Abre el viaje activo.
2. Lee el estado y el próximo paso.
3. Si necesitas ayuda, abre Concierge y elige un canal ofrecido.

**Datos requeridos:** Reserva en curso para seguimiento. Datos de contacto o agenda solo si la pantalla los pide.  
**Botones disponibles:** Contactar Concierge: abre asistencia. Volver: regresa del detalle. Los avisos se consultan en los puntos donde se muestran.  
**Qué sucede después:** El detalle refleja los avances registrados. La asistencia abre el canal elegido.  
**Siguiente pantalla:** Detalle del viaje.  
**Situaciones alternativas:** La interfaz prevé avisos de confirmación. Entrega, canal y avisos por cada hito requieren validación; la posición en vivo queda sin acreditar.  
**Estado actual:** Parcialmente disponible.

### Paso A.26 — Consultar el cierre y volver a cotizar

**Usuario:** Cliente  
**Pantalla:** Mis vuelos / Historial  
**Objetivo:** Recuperar el resultado del viaje y comenzar otro.  
**Qué observa:** Estado final, detalle y resumen de cierre cuando están disponibles.

**Qué debe hacer**

1. Abre el vuelo finalizado.
2. Conserva el contrato y la orden asistida si la obtuviste.
3. Para un nuevo viaje vuelve a Reservar e introduce el nuevo itinerario.

**Datos requeridos:** Viaje anterior para consulta; nuevos datos para cotizar.  
**Botones disponibles:** Mis vuelos o Historial: abre el listado. Seleccionar un vuelo: abre el detalle. Reservar: inicia una nueva búsqueda.  
**Qué sucede después:** Puedes consultar el viaje anterior y comenzar una cotización independiente.  
**Siguiente pantalla:** Detalle final o Reservar.  
**Situaciones alternativas:** La calificación, reserva de un clic y emisión automática de factura fiscal quedan sin verificar.  
**Estado actual:** Disponible para historial y nueva cotización.

### Resultado del bloque A

El viajero puede consultar su reserva finalizada, conservar su contrato y regresar al cotizador para otro viaje.

![Pantalla móvil Información de tu vuelo con punto de presentación y preparación](flight-brief-simulador.png)

Captura de la aplicación en el simulador iPhone del 14 de octubre de 2026, correspondiente a una revisión intermedia. Sirve para mostrar aeropuerto, punto y hora de presentación, estado de preparación y próximo paso. La imagen corresponde a un vuelo de referencia distinto del ejemplo Toluca–Los Cabos.

## Bloque B — Sobrecargo

Quien recibe una asignación, verifica su presentación y documenta el servicio desde la preparación hasta el reporte final. En el ejemplo recibe el servicio de Toluca a Los Cabos.

### Paso B.01 — Abrir el registro profesional

**Usuario:** Sobrecargo  
**Pantalla:** Acceso de operación / Selección de registro  
**Objetivo:** Entrar al alta profesional desde cero.  
**Qué observa:** La web presenta el acceso de operación. El registro ofrece el perfil Sobrecargo. En móvil existe un recorrido de registro profesional.

**Qué debe hacer**

1. Abre el acceso de operación en web o la aplicación instalada.
2. Entra al registro.
3. Selecciona Sobrecargo y avanza.

**Datos requeridos:** Rol Sobrecargo.  
**Botones disponibles:** Sobrecargo: selecciona el perfil. Continuar →: avanza en web.  
**Qué sucede después:** Se abre el formulario de alta profesional.  
**Siguiente pantalla:** Datos del usuario.  
**Situaciones alternativas:** Si abriste la cuenta de cliente por error, regresa y selecciona el rol correcto.  
**Estado actual:** Disponible.

### Paso B.02 — Capturar datos personales

**Usuario:** Sobrecargo  
**Pantalla:** Datos del usuario  
**Objetivo:** Identificar a la titular de la licencia.  
**Qué observa:** Campos de datos personales y de contacto, seguidos del apartado de licencia.

**Qué debe hacer**

1. Captura tu nombre y teléfono.
2. Completa nacimiento y los campos solicitados.
3. Comprueba que los datos coincidan con la licencia.

**Datos requeridos:** Nombre, teléfono, fecha de nacimiento y datos de identidad solicitados.  
**Botones disponibles:** Regresar: vuelve al selector de rol. Los campos permiten corregir la captura.  
**Qué sucede después:** Los datos quedan listos para comprobar la licencia.  
**Siguiente pantalla:** Registro de licencia.  
**Situaciones alternativas:** Si un campo es inválido, corrígelo antes de avanzar.  
**Estado actual:** Disponible.

### Paso B.03 — Registrar la licencia profesional

**Usuario:** Sobrecargo  
**Pantalla:** Datos del usuario → Licencia  
**Objetivo:** Acreditar el documento profesional durante el alta.  
**Qué observa:** Captura de licencia y campos como fecha de emisión, vigencia y otros datos del titular cuando se solicitan.

**Qué debe hacer**

1. Abre la captura de licencia.
2. Presenta las caras requeridas y revisa las imágenes.
3. Completa los datos solicitados y continúa.

**Datos requeridos:** Licencia de sobrecargo, imágenes legibles, y vigencia u otros datos que pida el formulario.  
**Botones disponibles:** Captura de licencia: incorpora las imágenes solicitadas. Continuar →: avanza en web si los datos son válidos.  
**Qué sucede después:** Se abre el paso de credenciales.  
**Siguiente pantalla:** Correo / Contraseña.  
**Situaciones alternativas:** Si falta legibilidad o vigencia requerida, corrige el documento. La experiencia y los idiomas se consultan después en Perfil.  
**Estado actual:** Disponible.

### Paso B.04 — Enviar el alta profesional

**Usuario:** Sobrecargo  
**Pantalla:** Correo / Contraseña  
**Objetivo:** Crear las credenciales del perfil.  
**Qué observa:** Formulario de correo y contraseña y mensajes de registro.

**Qué debe hacer**

1. Escribe el correo de trabajo o el que usarás para acceder.
2. Crea la contraseña y su confirmación cuando se pida.
3. Pulsa Crear usuario en web.

**Datos requeridos:** Correo y contraseña válidos.  
**Botones disponibles:** Crear usuario: envía el registro. Iniciar sesión: lleva al acceso si ya existe la cuenta.  
**Qué sucede después:** Se informa el resultado del alta.  
**Siguiente pantalla:** Acceso de operación o verificación de correo en móvil si aparece.  
**Situaciones alternativas:** Corrige el error mostrado. Si se solicita verificación por correo, abre el mensaje antes de volver.  
**Estado actual:** Disponible.

### Paso B.05 — Entrar y comprobar el estado profesional

**Usuario:** Sobrecargo  
**Pantalla:** Acceso de operación → Inicio  
**Objetivo:** Ver el perfil y si existe un servicio asignado.  
**Qué observa:** Login, tablero con siguiente acción y avisos. Sin servicio puede aparecer Sin vuelo asignado.

**Qué debe hacer**

1. Ingresa con tus credenciales.
2. Abre Perfil para revisar estado y documentos.
3. Vuelve a Inicio y comprueba si hay asignación.

**Datos requeridos:** Correo, contraseña y verificación requerida por el canal.  
**Botones disponibles:** Acción de inicio de sesión: valida y abre el portal. Inicio: muestra la siguiente acción.  
**Qué sucede después:** Accedes a las áreas de tu rol. Una asignación disponible aparece cuando se coordina para tu cuenta.  
**Siguiente pantalla:** Perfil / Disponibilidad.  
**Situaciones alternativas:** La existencia de la cuenta y la llegada de una asignación son etapas distintas. Un indicador universal de autorización para recibir servicios queda sin verificar.  
**Estado actual:** Disponible para acceso y consulta.

### Paso B.06 — Completar el perfil profesional

**Usuario:** Sobrecargo  
**Pantalla:** Perfil  
**Objetivo:** Mantener actualizada la información que utiliza la coordinación.  
**Qué observa:** Contacto, base, experiencia, idiomas, certificaciones y estado de documentos según el perfil.

**Qué debe hacer**

1. Abre Perfil.
2. Revisa tu base y completa experiencia e idiomas en los campos habilitados.
3. Guarda los cambios.

**Datos requeridos:** Datos profesionales y contacto según el campo.  
**Botones disponibles:** Guardar: registra cambios habilitados. Selector de aeropuerto base: elige la base donde se ofrece.  
**Qué sucede después:** El perfil refleja la información guardada.  
**Siguiente pantalla:** Documentos o Disponibilidad.  
**Situaciones alternativas:** Si un dato figura como informativo o está sujeto a validación, sigue la indicación del perfil.  
**Estado actual:** Disponible.

### Paso B.07 — Revisar licencias, adjuntos y vigencias

**Usuario:** Sobrecargo  
**Pantalla:** Documentos / Perfil profesional  
**Objetivo:** Mantener el expediente utilizable.  
**Qué observa:** Documentos registrados, datos de vigencia y estado cuando están cargados.

**Qué debe hacer**

1. Abre el centro documental.
2. Selecciona el tipo de documento y adjunta el archivo cuando corresponda.
3. Guarda y revisa el estado mostrado.

**Datos requeridos:** Tipo de documento, archivo y atributos requeridos por el formulario.  
**Botones disponibles:** Acción de adjuntar: selecciona archivo. Acción de guardar: registra el documento para revisión cuando corresponda.  
**Qué sucede después:** El documento aparece en el expediente y puede quedar pendiente de revisión.  
**Siguiente pantalla:** Documentos / Perfil.  
**Situaciones alternativas:** Si faltan tipo, archivo o datos obligatorios, corrige antes de enviar.  
**Estado actual:** Disponible en web.

### Paso B.08 — Configurar avisos personales

**Usuario:** Sobrecargo  
**Pantalla:** Configuración  
**Objetivo:** Elegir las preferencias ofrecidas por el portal.  
**Qué observa:** En móvil aparecen preferencias de nuevas asignaciones, incidencias y cambios de agenda.

**Qué debe hacer**

1. Abre Configuración.
2. Activa o desactiva las preferencias que corresponda.
3. Guarda.

**Datos requeridos:** Preferencias de comunicación.  
**Botones disponibles:** Interruptores: cambian la preferencia. Acción de guardar: aplica los cambios.  
**Qué sucede después:** Las preferencias quedan registradas si el guardado se confirma.  
**Siguiente pantalla:** Inicio o Calendario.  
**Situaciones alternativas:** Si el guardado falla, vuelve a abrir y verifica el estado mostrado.  
**Estado actual:** Disponible.

### Paso B.09 — Marcar disponibilidad de un día

**Usuario:** Sobrecargo  
**Pantalla:** Disponibilidad  
**Objetivo:** Informar a Administración cuándo puedes trabajar.  
**Qué observa:** Calendario con días disponibles, descanso, no disponible, bloqueo solicitado y en operación.

**Qué debe hacer**

1. Selecciona una fecha.
2. Elige Disponible, Descanso, No disponible o Bloqueo solicitado.
3. Añade nota si corresponde y guarda.

**Datos requeridos:** Fecha, estado elegido y nota cuando aplique.  
**Botones disponibles:** Día del calendario: abre el detalle. Selector de estado: cambia la opción. Acción de guardar: registra el día.  
**Qué sucede después:** El día cambia de estado si el registro es válido.  
**Siguiente pantalla:** Disponibilidad.  
**Situaciones alternativas:** Bloqueo solicitado queda como solicitud. Un día en operación puede estar protegido contra edición.  
**Estado actual:** Disponible.

### Paso B.10 — Cambiar un día y revisar la agenda

**Usuario:** Sobrecargo  
**Pantalla:** Disponibilidad / Agenda  
**Objetivo:** Actualizar un día editable e identificar servicios confirmados o asignados.  
**Qué observa:** Calendario con estados y agenda con vuelos ligados a fechas.

**Qué debe hacer**

1. Selecciona una fecha editable y cambia su estado si es necesario.
2. Abre Agenda y elige el servicio de la fecha marcada.

**Datos requeridos:** Fecha y nuevo estado si modificas algo.  
**Botones disponibles:** Selector de fecha y estado: permite editar. Agenda y tarjeta de vuelo: abren servicios programados.  
**Qué sucede después:** El cambio queda reflejado y la tarjeta lleva al servicio cuando está disponible.  
**Siguiente pantalla:** Detalle del vuelo.  
**Situaciones alternativas:** Si no hay asignación, el calendario sigue disponible y puedes volver a Inicio para consultar novedades.  
**Estado actual:** Disponible.

### Paso B.11 — Abrir una nueva asignación

**Usuario:** Sobrecargo  
**Pantalla:** Notificaciones / Asignaciones  
**Objetivo:** Leer las condiciones del servicio antes de responder.  
**Qué observa:** Aviso y ficha con ruta, fecha, presentación, aeronave, punto de salida y pasajeros cuando se cargaron.

**Qué debe hacer**

1. Abre la campana o la bandeja.
2. Selecciona la nueva asignación.
3. Comprueba origen, destino, horario y notas disponibles.

**Datos requeridos:** Asignación dirigida a la cuenta.  
**Botones disponibles:** Notificación o tarjeta del servicio: abre su detalle.  
**Qué sucede después:** Aparece la respuesta disponible según estado y canal.  
**Siguiente pantalla:** Detalle de asignación.  
**Situaciones alternativas:** Si falta el número de pasajeros o la presentación, revisa el detalle o usa el contacto operativo disponible.  
**Estado actual:** Disponible; recepción en producción por validar.

### Paso B.12 — Confirmar el servicio

**Usuario:** Sobrecargo  
**Pantalla:** Validar vuelo / Detalle de asignación  
**Objetivo:** Comunicar disponibilidad para el servicio concreto.  
**Qué observa:** Resumen y botón Confirmar vuelo cuando corresponde.

**Qué debe hacer**

1. Comprueba que puedes atender fecha y presentación.
2. Pulsa Confirmar vuelo.
3. Espera a que aparezca la confirmación.

**Datos requeridos:** Asignación pendiente y accesible para el perfil.  
**Botones disponibles:** Confirmar vuelo: registra aceptación. Reportar problema: abre incidencia desde la vista web que lo ofrece.  
**Qué sucede después:** La respuesta se registra para Administración. En web se muestra Confirmado al Admin.  
**Siguiente pantalla:** Preparación del vuelo.  
**Situaciones alternativas:** Si el envío falla, revisa el estado antes de repetir la acción.  
**Estado actual:** Disponible.

### Paso B.13 — Rechazar o pedir un cambio

**Usuario:** Sobrecargo  
**Pantalla:** Asignaciones / opciones de respuesta  
**Objetivo:** Comunicar un impedimento a Administración.  
**Qué observa:** Opciones de rechazo o cambio en los puntos del recorrido donde están habilitadas.

**Qué debe hacer**

1. Abre la asignación pendiente.
2. Elige rechazar si no puedes atenderla o solicita cambio si hay un ajuste necesario.
3. Captura el motivo si el formulario lo requiere.

**Datos requeridos:** Servicio pendiente y motivo si se solicita.  
**Botones disponibles:** Rechazar al Admin: registra el rechazo. Solicitar cambio: registra la petición cuando está disponible.  
**Qué sucede después:** Administración recibe la respuesta y puede reorganizar la cobertura.  
**Siguiente pantalla:** Asignaciones o Inicio.  
**Situaciones alternativas:** Si la opción no aparece en la vista actual, consulta la bandeja o reporta el problema por el canal habilitado.  
**Estado actual:** Parcialmente disponible; depende de vista y estado.

### Paso B.14 — Completar la preparación de cabina

**Usuario:** Sobrecargo  
**Pantalla:** Preparación del vuelo  
**Objetivo:** Revisar la operación antes de llegar al aeropuerto.  
**Qué observa:** Secciones como traslado y presentación, información del vuelo, pasajeros, servicio, cabina y seguridad según la lista asignada.

**Qué debe hacer**

1. Abre el vuelo confirmado.
2. Verifica fecha, hora de presentación y pasajeros publicados.
3. Revisa instrucciones y marca o guarda cada actividad habilitada.

**Datos requeridos:** Datos del vuelo y verificación de cada actividad aplicable.  
**Botones disponibles:** Controles de la lista: registran cada actividad. Reportar problema: informa un impedimento cuando aparece.  
**Qué sucede después:** La pantalla muestra el avance y habilita la llegada cuando se cumplen las condiciones.  
**Siguiente pantalla:** Llegada al aeropuerto.  
**Situaciones alternativas:** Si la lista no está cargada, revisa el mensaje de bloqueo y consulta a coordinación.  
**Estado actual:** Disponible.

### Paso B.15 — Registrar la llegada al aeropuerto

**Usuario:** Sobrecargo  
**Pantalla:** Llegada al aeropuerto  
**Objetivo:** Dejar constancia de la presentación física.  
**Qué observa:** Hora de reporte, aeropuerto o punto indicado y acción del hito.

**Qué debe hacer**

1. Preséntate en el lugar correcto.
2. Abre el vuelo y pulsa la acción Llegué al aeropuerto cuando corresponda.
3. Comprueba que se muestre como registrada.

**Datos requeridos:** Vuelo activo y requisitos previos cumplidos.  
**Botones disponibles:** Llegué al aeropuerto: registra el hito de presentación.  
**Qué sucede después:** La llegada queda registrada y el recorrido muestra la fase previa al vuelo correspondiente.  
**Siguiente pantalla:** Checklist pre-vuelo.  
**Situaciones alternativas:** Si el hito está bloqueado, completa la fase anterior o reporta el problema.  
**Estado actual:** Disponible.

### Paso B.16 — Completar la lista pre-vuelo

**Usuario:** Sobrecargo  
**Pantalla:** Checklist pre-vuelo  
**Objetivo:** Verificar cabina, seguridad, servicio y elementos previos que figuren en la operación.  
**Qué observa:** Actividades y estados de la lista asignada, con evidencias en los puntos previstos.

**Qué debe hacer**

1. Abre la lista del vuelo.
2. Verifica cada elemento de la operación y marca su resultado.
3. Revisa qué elementos siguen pendientes.

**Datos requeridos:** Resultado por actividad que indique la lista.  
**Botones disponibles:** Controles de cada actividad: actualizan su estado. Acción de evidencia: abre la carga cuando se exige.  
**Qué sucede después:** Los avances quedan visibles y la fase puede desbloquear Seguimiento.  
**Siguiente pantalla:** Evidencias pre-vuelo / Seguimiento.  
**Situaciones alternativas:** Si una actividad no se cumple, regístrala por la vía disponible y reporta un impedimento cuando corresponda.  
**Estado actual:** Disponible.

### Paso B.17 — Adjuntar evidencia de catering

**Usuario:** Sobrecargo  
**Pantalla:** Checklist pre-vuelo → Catering  
**Objetivo:** Respaldar visualmente el punto de catering.  
**Qué observa:** Elemento de catering y estado de su evidencia.

**Qué debe hacer**

1. Abre el elemento de catering.
2. Selecciona cámara o galería en móvil si se ofrece.
3. Carga la foto y verifica el estado mostrado.

**Datos requeridos:** Imagen legible correspondiente a catering.  
**Botones disponibles:** Acción de cámara o galería: selecciona foto. Ver evidencia: abre el archivo persistido cuando está disponible.  
**Qué sucede después:** La evidencia se vincula al punto de catering.  
**Siguiente pantalla:** Checklist pre-vuelo.  
**Situaciones alternativas:** Si falla la carga, reintenta y verifica que la evidencia quede visible.  
**Estado actual:** Disponible.

### Paso B.18 — Adjuntar evidencia de equipaje

**Usuario:** Sobrecargo  
**Pantalla:** Checklist pre-vuelo → Equipaje  
**Objetivo:** Documentar el punto de equipaje de la operación.  
**Qué observa:** Actividad de equipaje y espacio de evidencia cuando se requiere.

**Qué debe hacer**

1. Comprueba la actividad de equipaje.
2. Adjunta la imagen de ese punto.
3. Revisa que el estado quede guardado.

**Datos requeridos:** Imagen que corresponda al equipaje y resultado de revisión.  
**Botones disponibles:** Acción de adjuntar: incorpora la evidencia. Ver evidencia: abre la imagen disponible.  
**Qué sucede después:** El elemento queda con evidencia y puede completarse junto con el resto de la lista.  
**Siguiente pantalla:** Seguimiento cuando se habilite.  
**Situaciones alternativas:** Si la evidencia está pendiente o falla, vuelve a ese elemento antes de dar la fase por terminada.  
**Estado actual:** Disponible.

### Paso B.19 — Registrar aeronave y catering listos

**Usuario:** Sobrecargo  
**Pantalla:** Seguimiento  
**Objetivo:** Marcar el hito conjunto de preparación.  
**Qué observa:** Avance operativo y acción Aeronave y catering listos.

**Qué debe hacer**

1. Comprueba que la fase previa esté lista.
2. Pulsa la acción del hito cuando el hecho ocurra.
3. Verifica el registro antes de continuar.

**Datos requeridos:** Operación habilitada y verificación real de aeronave y catering.  
**Botones disponibles:** Aeronave y catering listos: registra ambos en un mismo hito.  
**Qué sucede después:** Se registra el avance y aparece la siguiente acción aplicable.  
**Siguiente pantalla:** Pasajeros llegaron.  
**Situaciones alternativas:** Si catering o aeronave siguen pendientes, deja el hito abierto y reporta el impedimento si aplica.  
**Estado actual:** Disponible.

### Paso B.20 — Registrar la llegada de pasajeros

**Usuario:** Sobrecargo  
**Pantalla:** Seguimiento  
**Objetivo:** Registrar que el grupo se presentó.  
**Qué observa:** Hito Pasajeros llegaron en la secuencia de vuelo.

**Qué debe hacer**

1. Verifica que los pasajeros llegaron.
2. Pulsa Pasajeros llegaron cuando esté habilitado.
3. Comprueba el avance.

**Datos requeridos:** Operación activa y hito previo completo.  
**Botones disponibles:** Pasajeros llegaron: registra la presentación de pasajeros.  
**Qué sucede después:** El avance queda disponible en el seguimiento autorizado.  
**Siguiente pantalla:** Pasajeros a bordo.  
**Situaciones alternativas:** Si el grupo aún no llega, mantén la etapa pendiente y reporta una novedad si se requiere.  
**Estado actual:** Disponible.

### Paso B.21 — Registrar pasajeros a bordo

**Usuario:** Sobrecargo  
**Pantalla:** Seguimiento  
**Objetivo:** Registrar que el embarque terminó.  
**Qué observa:** Hito Pasajeros a bordo y estado previo de llegada.

**Qué debe hacer**

1. Verifica el embarque.
2. Pulsa Pasajeros a bordo.
3. Comprueba el estado mostrado.

**Datos requeridos:** Confirmación de embarque de la operación.  
**Botones disponibles:** Pasajeros a bordo: registra ese avance.  
**Qué sucede después:** El flujo ofrece el siguiente hito cuando se habilita.  
**Siguiente pantalla:** Despegue.  
**Situaciones alternativas:** Si el embarque no está completo, registra el hito después del hecho real.  
**Estado actual:** Disponible.

### Paso B.22 — Registrar despegue

**Usuario:** Sobrecargo  
**Pantalla:** Seguimiento  
**Objetivo:** Dejar constancia del inicio en vuelo.  
**Qué observa:** Hito Despegue disponible según el estado.

**Qué debe hacer**

1. Registra el hecho cuando sea procedente.
2. Pulsa Despegue.
3. Comprueba el estado operativo actualizado.

**Datos requeridos:** Operación en la fase que permite el registro.  
**Botones disponibles:** Despegue: registra el hito de salida.  
**Qué sucede después:** La operación puede aparecer como en vuelo en los espacios autorizados.  
**Siguiente pantalla:** Aterrizaje.  
**Situaciones alternativas:** Si la acción sigue bloqueada, revisa requisitos o el avance registrado.  
**Estado actual:** Disponible.

### Paso B.23 — Registrar aterrizaje

**Usuario:** Sobrecargo  
**Pantalla:** Seguimiento  
**Objetivo:** Dejar constancia de la llegada de la aeronave.  
**Qué observa:** Hito Aterrizaje y avance en vuelo.

**Qué debe hacer**

1. Cuando corresponda, pulsa Aterrizaje.
2. Comprueba que el registro se guardó.
3. Continúa con la atención al desembarque.

**Datos requeridos:** Operación con despegue registrado y aterrizaje ocurrido.  
**Botones disponibles:** Aterrizaje: registra el arribo.  
**Qué sucede después:** El vuelo queda en fase de llegada y puede continuar a desembarque.  
**Siguiente pantalla:** Pasajeros desembarcaron.  
**Situaciones alternativas:** Si aún no ocurrió, deja el hito pendiente.  
**Estado actual:** Disponible.

### Paso B.24 — Registrar el desembarque

**Usuario:** Sobrecargo  
**Pantalla:** Seguimiento  
**Objetivo:** Cerrar la etapa de pasajeros a bordo.  
**Qué observa:** Hito Pasajeros desembarcaron.

**Qué debe hacer**

1. Verifica la salida de los pasajeros.
2. Pulsa Pasajeros desembarcaron.
3. Revisa si queda abierta la fase final.

**Datos requeridos:** Desembarque real y hito habilitado.  
**Botones disponibles:** Pasajeros desembarcaron: registra el fin del desembarque.  
**Qué sucede después:** Queda disponible el recorrido post-vuelo cuando se cumplen los requisitos.  
**Siguiente pantalla:** Checklist post-vuelo.  
**Situaciones alternativas:** Si falta un hito anterior, consulta cuál está pendiente.  
**Estado actual:** Disponible.

### Paso B.25 — Reportar una incidencia

**Usuario:** Sobrecargo  
**Pantalla:** Reportar problema / Incidencias  
**Objetivo:** Informar un problema de una operación a Administración.  
**Qué observa:** Formulario con vuelo relacionado, descripción y campos de categoría o evidencia según pantalla.

**Qué debe hacer**

1. Abre Reportar problema desde el vuelo.
2. Describe lo ocurrido y selecciona los campos requeridos.
3. Adjunta fotos cuando se ofrezca y envía.

**Datos requeridos:** Vuelo relacionado, descripción y otros campos que marque el formulario.  
**Botones disponibles:** Reportar problema: abre el formulario. Acción de adjuntar: agrega evidencia. Acción de envío: registra la incidencia.  
**Qué sucede después:** El incidente queda asociado a la operación y puede ser consultado por Administración.  
**Siguiente pantalla:** Incidencias o detalle del vuelo.  
**Situaciones alternativas:** Si la carga falla o el vuelo no se reconoce, corrige la selección y comprueba el resultado.  
**Estado actual:** Disponible.

### Paso B.26 — Dar seguimiento a una incidencia

**Usuario:** Sobrecargo  
**Pantalla:** Incidencias  
**Objetivo:** Consultar la situación de un reporte.  
**Qué observa:** Listado y detalle con estado y seguimiento cuando existen.

**Qué debe hacer**

1. Abre Incidencias.
2. Selecciona el reporte del vuelo.
3. Consulta el estado que se haya actualizado.

**Datos requeridos:** Incidencia registrada.  
**Botones disponibles:** Seleccionar incidencia: abre el detalle. Volver: vuelve a la lista o al vuelo.  
**Qué sucede después:** Cuando se registra una resolución, el detalle refleja el estado correspondiente.  
**Siguiente pantalla:** Detalle del vuelo o Incidencias.  
**Situaciones alternativas:** Si no aparece una resolución, sigue las indicaciones de coordinación. El momento de la resolución depende del caso.  
**Estado actual:** Disponible.

### Paso B.27 — Completar post-vuelo y evidencia de cabina

**Usuario:** Sobrecargo  
**Pantalla:** Checklist post-vuelo  
**Objetivo:** Documentar cómo termina la cabina y los elementos finales del servicio.  
**Qué observa:** Actividades de cierre y evidencia de cabina final. En móvil puede verse el conjunto de evidencias del servicio.

**Qué debe hacer**

1. Abre la fase después del desembarque.
2. Revisa cabina y registra las actividades que aparezcan.
3. Adjunta la foto de Cabina final y revisa que se guardó.

**Datos requeridos:** Resultados de las actividades y evidencia de cabina cuando se exige.  
**Botones disponibles:** Acción de adjuntar: carga la imagen. Ver evidencia: abre la foto. Actualizar evidencias: vuelve a consultarlas cuando está disponible en móvil.  
**Qué sucede después:** Queda guardado el avance post-vuelo y se habilitan los pasos restantes cuando corresponda.  
**Siguiente pantalla:** Reporte final.  
**Situaciones alternativas:** Si falta una foto requerida o aparece un error, vuelve al elemento señalado.  
**Estado actual:** Disponible.

### Paso B.28 — Enviar el reporte final

**Usuario:** Sobrecargo  
**Pantalla:** Reporte final  
**Objetivo:** Dejar constancia escrita del servicio.  
**Qué observa:** Formulario de reporte y estado de las actividades pendientes.

**Qué debe hacer**

1. Abre Reporte final cuando aparezca.
2. Completa la información exigida.
3. Pulsa Enviar reporte final y comprueba su estado.

**Datos requeridos:** Datos solicitados por el formulario del vuelo.  
**Botones disponibles:** Enviar reporte final: remite el reporte.  
**Qué sucede después:** El reporte queda registrado y forma parte de las condiciones de cierre.  
**Siguiente pantalla:** Finalización de la operación.  
**Situaciones alternativas:** Si quedan requisitos abiertos, vuelve al elemento pendiente antes de finalizar.  
**Estado actual:** Disponible.

### Paso B.29 — Finalizar la operación de sobrecargo

**Usuario:** Sobrecargo  
**Pantalla:** Cierre de operación  
**Objetivo:** Registrar el fin de la participación de la sobrecargo.  
**Qué observa:** Acción Finalizar operación cuando la fase y el reporte permiten cerrar.

**Qué debe hacer**

1. Comprueba checklist, evidencias y reporte.
2. Pulsa Finalizar operación.
3. Revisa el estado de cierre.

**Datos requeridos:** Requisitos de cierre cumplidos y acción habilitada.  
**Botones disponibles:** Finalizar operación: registra el cierre de la participación.  
**Qué sucede después:** La operación se muestra completada cuando se reconoce el cierre.  
**Siguiente pantalla:** Historial.  
**Situaciones alternativas:** Si el botón está bloqueado, revisa el motivo mostrado y completa el requisito pendiente.  
**Estado actual:** Disponible.

### Paso B.30 — Consultar historial de vuelos

**Usuario:** Sobrecargo  
**Pantalla:** Historial / Bitácora  
**Objetivo:** Recuperar servicios finalizados y sus registros.  
**Qué observa:** Servicios completados e incidencias. En móvil hay acceso a tareas y reporte del vuelo.

**Qué debe hacer**

1. Abre Historial.
2. Elige el servicio por fecha o ruta.
3. Abre su detalle para revisar tareas, hitos o reporte cuando aparezcan.

**Datos requeridos:** Servicio previo registrado.  
**Botones disponibles:** Ver tareas y reporte del vuelo: abre el servicio en móvil. Volver: vuelve al listado.  
**Qué sucede después:** Ves el resultado final del servicio.  
**Siguiente pantalla:** Historial o Pagos.  
**Situaciones alternativas:** Si el servicio no aparece, verifica que figure finalizado y que estás en la cuenta correcta.  
**Estado actual:** Disponible.

### Paso B.31 — Consultar pagos y preparar la próxima jornada

**Usuario:** Sobrecargo  
**Pantalla:** Pagos y comisiones (móvil) / Disponibilidad  
**Objetivo:** Consultar el estado económico publicado y volver al calendario.  
**Qué observa:** Servicios completados, pagos registrados y, en cada fila, concepto, servicio, importe y estado.

**Qué debe hacer**

1. Abre Pagos y comisiones.
2. Lee el estado del movimiento si figura.
3. Abre Disponibilidad para marcar los próximos días.

**Datos requeridos:** Ninguno para consultar. Fecha y estado para actualizar el calendario.  
**Botones disponibles:** Pagos: abre el listado móvil. Disponibilidad: vuelve al calendario.  
**Qué sucede después:** Puedes identificar un pago pendiente si el registro lo indica y planificar la siguiente jornada.  
**Siguiente pantalla:** Disponibilidad.  
**Situaciones alternativas:** Si no existe un movimiento, la pantalla por sí sola no acredita depósito ni fecha de pago. Comprobantes y reclamaciones desde web quedan sin verificar.  
**Estado actual:** Disponible en móvil para consulta.

### Resultado del bloque B

La sobrecargo que confirmó el servicio de ejemplo puede consultar sus hitos, evidencias y reporte, y volver al calendario para planificar su próxima jornada. La captura disponible para este manual corresponde al bloque Cliente.

## Bloque C — Proveedor

Quien da de alta a su empresa y su flota, decide qué solicitudes puede atender y confirma la preparación operativa. En el ejemplo pone a disposición una aeronave con al menos cuatro plazas para Toluca–Los Cabos.

### Paso C.01 — Abrir el registro de operador

**Usuario:** Proveedor  
**Pantalla:** Acceso de operación → Rol de acceso (web)  
**Objetivo:** Comenzar el alta de la empresa.  
**Qué observa:** Acceso de operación y opciones de rol del registro.

**Qué debe hacer**

1. Abre la plataforma web.
2. Entra al acceso de operación y abre el registro.
3. Elige Operador y pulsa Continuar →.

**Datos requeridos:** Rol Operador.  
**Botones disponibles:** Operador: selecciona el perfil. Continuar →: abre la captura de empresa.  
**Qué sucede después:** Se abre el registro empresarial.  
**Siguiente pantalla:** Empresa y representante legal.  
**Situaciones alternativas:** La gestión completa equivalente en móvil queda sin verificar. Usa web para este recorrido.  
**Estado actual:** Disponible en web.

### Paso C.02 — Capturar los datos de empresa

**Usuario:** Proveedor  
**Pantalla:** Empresa y representante legal → Empresa  
**Objetivo:** Identificar la organización que ofrecerá aeronaves.  
**Qué observa:** Campos de nombre comercial, razón social, contacto y apartados del representante.

**Qué debe hacer**

1. Captura nombre comercial y razón social.
2. Indica teléfono y correo de empresa.
3. Verifica los datos antes de pasar al representante.

**Datos requeridos:** Nombre comercial, razón social, teléfono y correo de empresa.  
**Botones disponibles:** Campos del formulario: permiten capturar y corregir. Control de sección: cambia al apartado del representante cuando se ofrece.  
**Qué sucede después:** La empresa queda asociada al registro que se está preparando.  
**Siguiente pantalla:** Representante legal.  
**Situaciones alternativas:** Si la denominación difiere del acta, verifica cuál corresponde al campo razón social.  
**Estado actual:** Disponible en web.

### Paso C.03 — Capturar al representante legal

**Usuario:** Proveedor  
**Pantalla:** Empresa y representante legal → Representante  
**Objetivo:** Identificar a la persona responsable del alta.  
**Qué observa:** Campos personales y apartado de identificación del representante.

**Qué debe hacer**

1. Captura nombre y los datos de contacto solicitados.
2. Completa nacimiento si lo pide el formulario.
3. Registra la identificación con la guía que se presenta.

**Datos requeridos:** Datos del representante e identificación admitida, incluida INE según el recorrido web.  
**Botones disponibles:** Controles de captura: incorporan la identificación. Continuar →: avanza tras validar el paso.  
**Qué sucede después:** Se abre el formulario de credenciales.  
**Siguiente pantalla:** Correo / Contraseña.  
**Situaciones alternativas:** Si la imagen o los datos no pasan la revisión del formulario, corrígelos antes de avanzar.  
**Estado actual:** Disponible en web.

### Paso C.04 — Crear la cuenta e iniciar sesión

**Usuario:** Proveedor  
**Pantalla:** Correo / Contraseña → Acceso de operación  
**Objetivo:** Obtener acceso al expediente de empresa.  
**Qué observa:** Formulario de credenciales y mensaje de resultado del alta.

**Qué debe hacer**

1. Captura correo y contraseña.
2. Pulsa Crear usuario.
3. Vuelve al acceso de operación e inicia sesión con la cuenta creada.

**Datos requeridos:** Correo y contraseña admitidos.  
**Botones disponibles:** Crear usuario: envía el alta. Iniciar sesión: abre el acceso o valida credenciales según la pantalla.  
**Qué sucede después:** Se accede al portal del operador cuando se cumplen las condiciones de acceso.  
**Siguiente pantalla:** Inicio / Empresa.  
**Situaciones alternativas:** Si el registro se muestra incompleto, corrige la causa antes de repetir. La validación empresarial se revisa dentro del portal.  
**Estado actual:** Disponible en web.

### Paso C.05 — Completar datos corporativos y fiscales

**Usuario:** Proveedor  
**Pantalla:** Empresa  
**Objetivo:** Preparar los datos que revisará Administración.  
**Qué observa:** Perfil empresarial, datos fiscales, base, expediente y estado.

**Qué debe hacer**

1. Abre Empresa.
2. Revisa razón social y completa datos fiscales y operativos solicitados.
3. Pulsa Guardar cambios.

**Datos requeridos:** Datos que pida la ficha, como información fiscal, dirección y base operativa.  
**Botones disponibles:** Guardar cambios: registra las modificaciones de la ficha.  
**Qué sucede después:** Los datos aparecen actualizados en Empresa.  
**Siguiente pantalla:** Documentación fiscal.  
**Situaciones alternativas:** Si hay observaciones, abre el apartado señalado y corrige la información específica.  
**Estado actual:** Disponible en web.

### Paso C.06 — Cargar la constancia fiscal

**Usuario:** Proveedor  
**Pantalla:** Empresa → Constancia de situación fiscal  
**Objetivo:** Acreditar los datos fiscales ante la revisión.  
**Qué observa:** Espacio para adjuntar la constancia y estado del documento.

**Qué debe hacer**

1. Abre la sección fiscal.
2. Selecciona la constancia en el formato permitido.
3. Pulsa Guardar constancia.

**Datos requeridos:** Constancia de situación fiscal en PDF o imagen, según lo admitido.  
**Botones disponibles:** Selector de archivo: adjunta constancia. Guardar constancia: registra el documento.  
**Qué sucede después:** El archivo aparece asociado al expediente.  
**Siguiente pantalla:** Documentos legales.  
**Situaciones alternativas:** Si el archivo no se acepta, verifica tipo, legibilidad y mensaje del formulario.  
**Estado actual:** Disponible en web.

### Paso C.07 — Cargar el expediente legal

**Usuario:** Proveedor  
**Pantalla:** Empresa → Documentación  
**Objetivo:** Reunir los documentos de empresa y representante.  
**Qué observa:** Filas para acta constitutiva, poder, identificación, domicilio fiscal y permiso si aplica.

**Qué debe hacer**

1. Abre el renglón del documento.
2. Selecciona su archivo y completa los datos que pida.
3. Pulsa Guardar y repite para los documentos aplicables.

**Datos requeridos:** Acta constitutiva, poder e identificación del representante, comprobante de domicilio fiscal y permiso operativo o documentación aeronáutica cuando aplique.  
**Botones disponibles:** Selector de archivo: adjunta. Guardar: registra el documento correspondiente.  
**Qué sucede después:** El expediente refleja archivos guardados y faltantes.  
**Siguiente pantalla:** Revisión de empresa.  
**Situaciones alternativas:** Si hay un faltante, completa su fila. Cuando exista observación, corrige en el elemento señalado.  
**Estado actual:** Disponible en web.

### Paso C.08 — Enviar empresa a revisión

**Usuario:** Proveedor  
**Pantalla:** Empresa → Revisión  
**Objetivo:** Solicitar la validación administrativa del expediente.  
**Qué observa:** Estatus, advertencias y observaciones de la empresa.

**Qué debe hacer**

1. Comprueba los datos y documentos requeridos.
2. Pulsa Enviar empresa a revision cuando se habilite.
3. Regresa a Empresa después para consultar el estado y las observaciones.

**Datos requeridos:** Expediente con los requisitos que indique la pantalla.  
**Botones disponibles:** Enviar empresa a revision: remite el expediente. Guardar cambios: conserva correcciones.  
**Qué sucede después:** Administración puede revisar el expediente. El portal muestra el resultado cuando se registra.  
**Siguiente pantalla:** Empresa / Aeronaves.  
**Situaciones alternativas:** Si se requieren correcciones, atiéndelas y vuelve a enviar cuando corresponda. La publicación también depende de la aeronave.  
**Estado actual:** Disponible en web.

### Paso C.09 — Abrir el asistente de alta de aeronave

**Usuario:** Proveedor  
**Pantalla:** Aeronaves / Empresa  
**Objetivo:** Crear el registro de una unidad de flota.  
**Qué observa:** Listado de aeronaves y estado de las ya registradas.

**Qué debe hacer**

1. Abre Aeronaves o el acceso de alta desde Empresa.
2. Pulsa Agregar aeronave cuando aparezca.
3. Abre General.

**Datos requeridos:** Ninguno para abrir. Cuenta de operador con acceso al alta.  
**Botones disponibles:** Agregar aeronave: inicia el asistente.  
**Qué sucede después:** Se abre la captura de la nueva aeronave.  
**Siguiente pantalla:** General.  
**Situaciones alternativas:** Si el alta está bloqueada, consulta el estado corporativo y el motivo mostrado.  
**Estado actual:** Disponible en web.

### Paso C.10 — Identificar la aeronave

**Usuario:** Proveedor  
**Pantalla:** Alta de aeronave → General  
**Objetivo:** Registrar la identidad y base de la unidad.  
**Qué observa:** Campos de fabricante, modelo, matrícula, tipo y base, además de características solicitadas.

**Qué debe hacer**

1. Indica fabricante y modelo.
2. Escribe la matrícula.
3. Selecciona tipo y aeropuerto base, y completa los demás campos exigidos.
4. Avanza al siguiente apartado.

**Datos requeridos:** Fabricante, modelo, matrícula, tipo, base y datos adicionales marcados.  
**Botones disponibles:** Selector de base: busca y elige aeropuerto. Continuar →: abre Operación. ← Anterior: vuelve al apartado previo.  
**Qué sucede después:** Los datos identifican la aeronave en el expediente.  
**Siguiente pantalla:** Operación.  
**Situaciones alternativas:** Si la matrícula o el campo requerido es inválido, corrige antes de enviar.  
**Estado actual:** Disponible en web.

### Paso C.11 — Capturar capacidad y operación

**Usuario:** Proveedor  
**Pantalla:** Alta de aeronave → Operación  
**Objetivo:** Definir qué viajes podría atender la aeronave.  
**Qué observa:** Capacidad, cobertura y costos base que ofrece el formulario.

**Qué debe hacer**

1. Captura capacidad real de pasajeros.
2. Completa cobertura y características operativas solicitadas.
3. Indica costos base donde corresponda y avanza.

**Datos requeridos:** Plazas, cobertura y datos operativos que exija el formulario.  
**Botones disponibles:** Controles de capacidad y cobertura: definen la oferta. Continuar →: abre Galería.  
**Qué sucede después:** Los datos quedan en el resumen de alta.  
**Siguiente pantalla:** Galería.  
**Situaciones alternativas:** Si falta capacidad o un dato obligatorio, el formulario solicita corregirlo.  
**Estado actual:** Disponible en web.

### Paso C.12 — Añadir fotos y servicios

**Usuario:** Proveedor  
**Pantalla:** Alta de aeronave → Galería  
**Objetivo:** Mostrar a los clientes la aeronave y sus servicios publicados.  
**Qué observa:** Imagen principal, espacios para fotos de cabina y asientos, y amenidades.

**Qué debe hacer**

1. Selecciona la imagen principal.
2. Agrega las fotos de cabina o asientos que correspondan.
3. Registra las amenidades efectivamente ofrecidas.

**Datos requeridos:** Imágenes de la unidad y servicios aplicables.  
**Botones disponibles:** Controles de imagen: seleccionan fotografías. Controles de amenidades: actualizan servicios. Continuar →: abre Documentos.  
**Qué sucede después:** La galería y los servicios pasan al resumen.  
**Siguiente pantalla:** Documentos.  
**Situaciones alternativas:** Si falla un archivo, revisa el formato y vuelve a cargarlo.  
**Estado actual:** Disponible en web.

### Paso C.13 — Adjuntar documentos de la aeronave

**Usuario:** Proveedor  
**Pantalla:** Alta de aeronave → Documentos  
**Objetivo:** Completar el expediente de la unidad.  
**Qué observa:** Categorías como aeronavegabilidad, matrícula, seguro, mantenimiento y bitácora.

**Qué debe hacer**

1. Adjunta cada documento requerido.
2. Captura fechas de vigencia en los que las soliciten.
3. Revisa faltantes antes de avanzar.

**Datos requeridos:** Documentos de aeronave, fechas de vigencia cuando se pidan y archivo admitido.  
**Botones disponibles:** Selector de documento: adjunta por categoría. Continuar →: abre Revisión.  
**Qué sucede después:** El resumen refleja el expediente cargado.  
**Siguiente pantalla:** Revisión.  
**Situaciones alternativas:** Si falta un documento exigido o está vencido, corrige antes de presentar el registro.  
**Estado actual:** Disponible en web.

### Paso C.14 — Guardar y seguir la aprobación de la aeronave

**Usuario:** Proveedor  
**Pantalla:** Alta → Revisión / Aeronaves  
**Objetivo:** Enviar el registro y consultar su situación.  
**Qué observa:** Resumen, estado documental y estado comercial u operativo de la unidad.

**Qué debe hacer**

1. Revisa los apartados del resumen.
2. Pulsa Registrar aeronave en el alta o Guardar cambios al editar.
3. Vuelve al listado y abre su estado.

**Datos requeridos:** Datos obligatorios y documentos de la unidad.  
**Botones disponibles:** Registrar aeronave: guarda el alta. Guardar cambios: actualiza una unidad registrada.  
**Qué sucede después:** La aeronave aparece en la flota. El estado puede mostrar borrador, revisión, cambios solicitados o aprobación, según el caso.  
**Siguiente pantalla:** Aeronaves → detalle.  
**Situaciones alternativas:** Si se requieren cambios, abre observaciones y corrige. La aprobación, la activación comercial y la disponibilidad son condiciones distintas.  
**Estado actual:** Disponible en web.

### Paso C.15 — Configurar costos base

**Usuario:** Proveedor  
**Pantalla:** Costos  
**Objetivo:** Mantener los importes operativos de la flota.  
**Qué observa:** Matriz por aeronave y campos editables de costos.

**Qué debe hacer**

1. Abre Costos.
2. Identifica la fila de la aeronave y revisa las columnas.
3. Captura los importes aplicables y guarda la fila.

**Datos requeridos:** Aeronave e importes correspondientes a los rubros de la matriz.  
**Botones disponibles:** Acción de guardar en la fila: actualiza los costos de esa aeronave.  
**Qué sucede después:** La matriz refleja los importes guardados.  
**Siguiente pantalla:** Aeronaves o Pagos.  
**Situaciones alternativas:** Si el valor no se acepta, revisa el formato. La cotización del cliente se consulta en su propio recorrido.  
**Estado actual:** Disponible en web.

### Paso C.16 — Revisar suscripción, pendientes y renovaciones

**Usuario:** Proveedor  
**Pantalla:** Pagos → Aeronaves / Pagos pendientes  
**Objetivo:** Comprobar la condición comercial de cada unidad.  
**Qué observa:** Suscripción, estado, próximos cobros, renovación y pagos pendientes cuando hay registros.

**Qué debe hacer**

1. Abre Pagos y selecciona Aeronaves.
2. Elige la unidad y verifica estado y próximo cobro.
3. Si existe una acción pendiente, sigue el pago o renovación que muestre el detalle y vuelve a comprobar el resultado.

**Datos requeridos:** Unidad seleccionada y medio de pago si inicia un cobro.  
**Botones disponibles:** Aeronaves y Pagos pendientes: cambian la vista. Ver: abre el detalle cuando se muestra. Acción principal de la fila: abre el paso comercial habilitado.  
**Qué sucede después:** El portal refleja el estado cuando se reconoce el trámite.  
**Siguiente pantalla:** Pagos o Aeronaves.  
**Situaciones alternativas:** Si persiste un trámite pendiente, verifica antes de repetir el cobro. La oferta también requiere aptitud y disponibilidad.  
**Estado actual:** Disponible en web.

### Paso C.17 — Consultar calendario de flota

**Usuario:** Proveedor  
**Pantalla:** Disponibilidad → Disponibilidad visual de la flota  
**Objetivo:** Identificar periodos libres, bloqueados u ocupados.  
**Qué observa:** Calendario semanal por aeronave y agenda de actividad.

**Qué debe hacer**

1. Abre Disponibilidad.
2. Ubica la aeronave en su fila.
3. Navega a la semana del vuelo y selecciona la fecha o celda para revisar el periodo.

**Datos requeridos:** Aeronave y periodo a consultar.  
**Botones disponibles:** Controles de semana: mueven el calendario. Celda de calendario: abre el periodo.  
**Qué sucede después:** Puedes comprobar la situación del intervalo.  
**Siguiente pantalla:** Bloqueo operativo o Agenda operacional.  
**Situaciones alternativas:** Si la unidad está inactiva, oculta o en revisión, consulta su ficha de Aeronaves para verificar elegibilidad.  
**Estado actual:** Disponible en web.

### Paso C.18 — Bloquear un intervalo o mantenimiento

**Usuario:** Proveedor  
**Pantalla:** Disponibilidad → Bloqueo operativo  
**Objetivo:** Retirar la aeronave de la oferta durante un periodo.  
**Qué observa:** Formulario con unidad, fechas, horario y motivo o tipo aplicable.

**Qué debe hacer**

1. Selecciona la aeronave.
2. Indica inicio, fin y motivo. Elige mantenimiento si aparece y corresponde.
3. Pulsa Guardar bloqueo y revisa el calendario.

**Datos requeridos:** Unidad, intervalo y motivo o tipo solicitado.  
**Botones disponibles:** Guardar bloqueo: registra el periodo.  
**Qué sucede después:** La agenda y el calendario reflejan el bloqueo guardado.  
**Siguiente pantalla:** Agenda operacional.  
**Situaciones alternativas:** Si el intervalo es inválido o entra en conflicto, corrige el dato mostrado. Para un estado general de mantenimiento consulta también Aeronaves.  
**Estado actual:** Disponible en web.

### Paso C.19 — Liberar un periodo

**Usuario:** Proveedor  
**Pantalla:** Disponibilidad → Agenda operacional  
**Objetivo:** Reabrir un intervalo que ya puede ofrecerse.  
**Qué observa:** Bloqueos de agenda y acción disponible por registro.

**Qué debe hacer**

1. Busca el bloqueo de la aeronave.
2. Comprueba el periodo.
3. Pulsa Liberar si corresponde y verifica el cambio.

**Datos requeridos:** Bloqueo elegible para liberación.  
**Botones disponibles:** Liberar: quita el bloqueo seleccionado.  
**Qué sucede después:** La agenda refleja la liberación y otras condiciones vigentes siguen determinando si queda disponible.  
**Siguiente pantalla:** Calendario o Solicitudes.  
**Situaciones alternativas:** Si el botón no aparece, consulta si la restricción está ligada a otra operación o estado.  
**Estado actual:** Disponible en web.

### Paso C.20 — Abrir el aviso de nueva solicitud

**Usuario:** Proveedor  
**Pantalla:** Inicio / Centro de alertas → Solicitudes  
**Objetivo:** Identificar una consulta asignada a la empresa.  
**Qué observa:** Campana, contador y avisos de solicitud para el proveedor elegible.

**Qué debe hacer**

1. Abre la campana o el centro de alertas.
2. Selecciona la nueva solicitud.
3. Si no localizas el aviso, entra directamente a Pendientes.

**Datos requeridos:** Solicitud dirigida al proveedor.  
**Botones disponibles:** Campana: abre avisos. Abrir aviso: lleva al detalle. Pendientes: filtra la bandeja.  
**Qué sucede después:** Se muestra el expediente que corresponde a la solicitud elegida.  
**Siguiente pantalla:** Solicitud → Detalle.  
**Situaciones alternativas:** Avisos nativos o sonido dependen del navegador. La entrega autenticada en producción queda por comprobar.  
**Estado actual:** Disponible en web; entrega en producción no verificada.

### Paso C.21 — Revisar itinerario, pasajeros y disponibilidad

**Usuario:** Proveedor  
**Pantalla:** Solicitudes → Detalle  
**Objetivo:** Decidir si la empresa puede atender la operación.  
**Qué observa:** Ruta, tramos, fecha, aeronave, cantidad de pasajeros y otros datos que se muestran según estado y permisos.

**Qué debe hacer**

1. Compara ruta y horario con el calendario.
2. Comprueba plazas y cobertura.
3. Revisa los datos del cliente que el detalle haga visibles y decide si puedes operar.

**Datos requeridos:** Solicitud seleccionada y disponibilidad real de la unidad.  
**Botones disponibles:** Tarjeta de solicitud: abre detalle. Aceptar y Rechazar: presentan las decisiones cuando se habilitan.  
**Qué sucede después:** Quedas listo para decidir. El alcance de datos personales del cliente depende de la ficha autorizada.  
**Siguiente pantalla:** Aceptar o Rechazar.  
**Situaciones alternativas:** Si falta un dato indispensable, revisa el detalle y el canal de apoyo antes de avanzar.  
**Estado actual:** Disponible en web.

### Paso C.22 — Aceptar la solicitud

**Usuario:** Proveedor  
**Pantalla:** Solicitudes → Pendientes  
**Objetivo:** Comunicar que el operador puede atender la solicitud.  
**Qué observa:** Estado pendiente y acción Aceptar cuando procede.

**Qué debe hacer**

1. Selecciona la solicitud.
2. Pulsa Aceptar.
3. Verifica el mensaje y búscala en Coordinación.

**Datos requeridos:** Solicitud pendiente autorizada para ese proveedor.  
**Botones disponibles:** Aceptar: registra la decisión comercial.  
**Qué sucede después:** La solicitud avanza a coordinación. El cliente consulta el cambio y la acción comercial de su reserva.  
**Siguiente pantalla:** Solicitudes → Coordinación.  
**Situaciones alternativas:** Si la disponibilidad cambió o el botón está bloqueado, atiende el motivo mostrado.  
**Estado actual:** Disponible en web.

### Paso C.23 — Rechazar una solicitud inviable

**Usuario:** Proveedor  
**Pantalla:** Solicitudes → Pendientes  
**Objetivo:** Registrar que la empresa no atenderá esa solicitud.  
**Qué observa:** Botón Rechazar en solicitudes elegibles.

**Qué debe hacer**

1. Comprueba la solicitud seleccionada.
2. Pulsa Rechazar cuando corresponda.
3. Consulta el registro en Archivadas.

**Datos requeridos:** Solicitud pendiente autorizada para ese proveedor.  
**Botones disponibles:** Rechazar: registra la decisión. Archivadas: abre los registros rechazados.  
**Qué sucede después:** La solicitud se archiva para ese proveedor y puede dirigirse a otro proveedor elegible.  
**Siguiente pantalla:** Archivadas o Pendientes.  
**Situaciones alternativas:** La edición libre de la propuesta comercial en este flujo queda sin verificar.  
**Estado actual:** Disponible en web.

### Paso C.24 — Seguir firma, pago y confirmación

**Usuario:** Proveedor  
**Pantalla:** Solicitudes → Coordinación  
**Objetivo:** Identificar cuándo avanzó la reserva comercial.  
**Qué observa:** Estados de contrato, pago y vuelo cuando el registro los publica.

**Qué debe hacer**

1. Abre la solicitud aceptada en Coordinación.
2. Revisa el estado del contrato y pago.
3. Cuando aparezca Vuelo confirmado, abre el aviso o el detalle y revisa la acción de liberación.

**Datos requeridos:** Reserva aceptada y datos de avance registrados.  
**Botones disponibles:** Coordinación: filtra casos en curso. Aviso Vuelo confirmado: abre el detalle. Acción de liberación: abre la preparación cuando procede.  
**Qué sucede después:** El proveedor definitivo puede recibir el aviso al acreditarse pago y confirmación del vuelo.  
**Siguiente pantalla:** Liberación operativa.  
**Situaciones alternativas:** Contrato pendiente, pago pendiente y confirmación requieren estados distintos. Consulta el expediente si el aviso tarda.  
**Estado actual:** Disponible en web; entrega en producción no verificada.

### Paso C.25 — Confirmar disponibilidad real y mantenimiento

**Usuario:** Proveedor  
**Pantalla:** Liberación operativa → Aeronave  
**Objetivo:** Verificar que la aeronave pueda cubrir el itinerario completo.  
**Qué observa:** Datos de la unidad y validaciones de disponibilidad, mantenimiento y cobertura.

**Qué debe hacer**

1. Abre Liberación operativa desde la solicitud.
2. Comprueba la aeronave real, mantenimiento y alcance de ruta.
3. Registra cada confirmación de la sección antes de avanzar.

**Datos requeridos:** Unidad y confirmaciones operativas aplicables.  
**Botones disponibles:** Controles de confirmación: registran cada requisito. Avance de sección: abre Tripulación.  
**Qué sucede después:** La sección refleja su estado y requisitos pendientes.  
**Siguiente pantalla:** Tripulación o cambio de aeronave.  
**Situaciones alternativas:** Si la aeronave no puede operar, usa el cambio habilitado o registra el impedimento.  
**Estado actual:** Disponible en web.

### Paso C.26 — Cambiar aeronave operativa si procede

**Usuario:** Proveedor  
**Pantalla:** Liberación operativa → Cambiar aeronave operativa  
**Objetivo:** Proponer una unidad elegible para atender la operación.  
**Qué observa:** Selector de aeronaves y resumen de cambio cuando se habilita.

**Qué debe hacer**

1. Abre la opción de cambiar aeronave.
2. Elige una alternativa ofrecida.
3. Revisa sus datos y pulsa Confirmar cambio.

**Datos requeridos:** Aeronave alternativa habilitada.  
**Botones disponibles:** Cambiar aeronave operativa: abre selector. Confirmar cambio: registra la alternativa. Cancelar: cierra sin aplicar la selección.  
**Qué sucede después:** La sección refleja la unidad seleccionada si se acepta el cambio.  
**Siguiente pantalla:** Liberación operativa → Aeronave.  
**Situaciones alternativas:** Si faltan alternativas o hay bloqueo, registra la incidencia o solicita apoyo.  
**Estado actual:** Parcialmente disponible; depende de operación.

### Paso C.27 — Validar la tripulación técnica

**Usuario:** Proveedor  
**Pantalla:** Liberación operativa → Tripulación  
**Objetivo:** Confirmar quién opera la aeronave y si cumple las condiciones.  
**Qué observa:** Requisitos de capitán, copiloto, disponibilidad, horarios y documentos.

**Qué debe hacer**

1. Revisa las asignaciones técnicas.
2. Confirma disponibilidad, horarios y documentación operativa donde se solicite.
3. Continúa cuando la sección lo permita.

**Datos requeridos:** Confirmaciones de tripulación técnica, horarios y documentos.  
**Botones disponibles:** Controles de validación: registran cada requisito. Acción de apoyo: canaliza un faltante cuando se ofrece.  
**Qué sucede después:** La sección refleja si está confirmada, pendiente o requiere coordinación.  
**Siguiente pantalla:** Permisos y servicios en tierra.  
**Situaciones alternativas:** La asignación de la sobrecargo corresponde a Administración en este recorrido. Escala los faltantes de coordinación cuando aplique.  
**Estado actual:** Disponible en web.

### Paso C.28 — Validar permisos y asistencia en tierra

**Usuario:** Proveedor  
**Pantalla:** Liberación operativa → Permisos, slots y handling  
**Objetivo:** Comprobar que la operación cuenta con los requisitos de salida.  
**Qué observa:** Estado de permisos, franjas horarias aeroportuarias y servicios en tierra.

**Qué debe hacer**

1. Verifica cada requisito del vuelo.
2. Registra sus confirmaciones en la sección.
3. Continúa al alistamiento final.

**Datos requeridos:** Estado de permisos, franjas y servicios en tierra requeridos.  
**Botones disponibles:** Controles de validación: registran el estado de cada apartado. Acción de avance: lleva al siguiente paso.  
**Qué sucede después:** El portal refleja despacho confirmado o en proceso.  
**Siguiente pantalla:** Aeronave lista.  
**Situaciones alternativas:** Si un servicio está pendiente, deja el requisito abierto y atiende el impedimento.  
**Estado actual:** Disponible en web.

### Paso C.29 — Validar combustible y alistamiento final

**Usuario:** Proveedor  
**Pantalla:** Liberación operativa → Aeronave lista  
**Objetivo:** Comprobar que la unidad esté preparada para la salida.  
**Qué observa:** Requisitos finales, combustible, documentos y bitácora cuando corresponda.

**Qué debe hacer**

1. Confirma el abastecimiento y alistamiento.
2. Verifica documentos y bitácora aplicables.
3. Revisa los pendientes de la liberación.

**Datos requeridos:** Confirmaciones de combustible, documentos y preparación de la unidad.  
**Botones disponibles:** Controles de cada requisito: actualizan el estado. Acción de avance: abre el resumen.  
**Qué sucede después:** El portal indica si la aeronave queda lista o qué falta.  
**Siguiente pantalla:** Confirmación final.  
**Situaciones alternativas:** Si una comprobación queda pendiente, regístrala solo cuando pueda confirmarse.  
**Estado actual:** Disponible en web.

### Paso C.30 — Reportar impedimento o solicitar apoyo

**Usuario:** Proveedor  
**Pantalla:** Liberación operativa → Incidencia operativa  
**Objetivo:** Escalar lo que impide preparar o liberar la operación.  
**Qué observa:** Opciones de incidencia y apoyo según el vuelo.

**Qué debe hacer**

1. Abre la opción aplicable.
2. Describe el impedimento y completa los datos solicitados.
3. Envía y revisa el estado en la ficha.

**Datos requeridos:** Operación y descripción, más los campos que pida la opción.  
**Botones disponibles:** Acción de solicitar apoyo: canaliza el problema. Acción de enviar incidencia: registra el impedimento.  
**Qué sucede después:** El caso queda vinculado al vuelo y el portal refleja el pendiente aplicable.  
**Siguiente pantalla:** Liberación o Incidencias.  
**Situaciones alternativas:** Si el impedimento bloquea el vuelo, atiende la resolución antes de confirmar la liberación.  
**Estado actual:** Disponible en web según el vuelo.

### Paso C.31 — Confirmar la liberación operativa

**Usuario:** Proveedor  
**Pantalla:** Liberación operativa → Confirmación final  
**Objetivo:** Registrar que la operación está preparada desde el proveedor.  
**Qué observa:** Resumen de aeronave, tripulación, permisos y alistamiento. Puede señalar Lista o Bloqueada.

**Qué debe hacer**

1. Revisa el resumen completo.
2. Pulsa Confirmar liberacion operativa cuando se habilite.
3. Comprueba el estado final de la liberación.

**Datos requeridos:** Requisitos de la operación confirmados y bloqueos atendidos.  
**Botones disponibles:** Confirmar liberacion operativa: envía la confirmación. Volver a Solicitudes: regresa a la bandeja.  
**Qué sucede después:** La operación registra la liberación cuando procede.  
**Siguiente pantalla:** Operaciones / Tracking.  
**Situaciones alternativas:** Si está bloqueada, regresa a la sección señalada y completa su requisito.  
**Estado actual:** Disponible en web.

### Paso C.32 — Consultar el vuelo programado o en curso

**Usuario:** Proveedor  
**Pantalla:** Operaciones / Tracking  
**Objetivo:** Ver los avances registrados del vuelo.  
**Qué observa:** Vuelos programados, detalle seleccionado y eventos, con etapas como preparación, en ruta, demora o finalización según los datos.

**Qué debe hacer**

1. Abre Operaciones.
2. Selecciona el vuelo por ruta o fecha.
3. Consulta su último evento para identificar salida, avance o llegada.

**Datos requeridos:** Operación habilitada para el proveedor.  
**Botones disponibles:** Tarjeta de vuelo: abre detalle. Solicitudes → Tracking: permite localizar los casos de seguimiento que correspondan.  
**Qué sucede después:** Los hitos registrados aparecen en la ficha conforme se actualiza.  
**Siguiente pantalla:** Operaciones o Incidencias.  
**Situaciones alternativas:** Aterrizar y cerrar el servicio son momentos distintos. El operador consulta los eventos publicados y sus incidencias.  
**Estado actual:** Disponible en web.

### Paso C.33 — Consultar incidencias y cierre

**Usuario:** Proveedor  
**Pantalla:** Incidencias / Operaciones / Historial  
**Objetivo:** Revisar novedades y recuperar el resultado final.  
**Qué observa:** Incidencias vinculadas, estados operativos y vuelos finalizados.

**Qué debe hacer**

1. Si hubo una incidencia, abre su ficha y revisa el estado.
2. Cuando el vuelo figure finalizado, abre Historial y selecciona la operación.
3. Consulta los eventos y el resumen disponibles.

**Datos requeridos:** Incidencia u operación previamente registrada.  
**Botones disponibles:** Tarjeta de incidencia: abre su ficha. Tarjeta de operación: abre el detalle histórico.  
**Qué sucede después:** El operador conserva acceso al historial que corresponda a su empresa.  
**Siguiente pantalla:** Pagos → Liquidaciones.  
**Situaciones alternativas:** Si figura aterrizado o en cierre, revisa el avance. Una acción autónoma de cierre final desde el portal del proveedor queda sin verificar.  
**Estado actual:** Disponible en web para consulta.

### Paso C.34 — Consultar la liquidación y volver a ofrecer flota

**Usuario:** Proveedor  
**Pantalla:** Pagos → Liquidaciones / Disponibilidad  
**Objetivo:** Consultar el resultado económico y preparar la siguiente operación.  
**Qué observa:** Liquidaciones y estados publicados, pagos pendientes e historial. En Disponibilidad se mantiene la agenda.

**Qué debe hacer**

1. Abre Liquidaciones y ubica el vuelo si hay un registro.
2. Revisa importe y estado. Consulta Pagos pendientes o Historial si aplica.
3. Abre Disponibilidad y verifica los siguientes intervalos de la aeronave.

**Datos requeridos:** Operación para consulta; unidad y fechas para revisar agenda.  
**Botones disponibles:** Liquidaciones, Pagos pendientes e Historial: cambian de vista. Disponibilidad: abre el calendario. Liberar: quita un bloqueo elegible.  
**Qué sucede después:** Puedes comprobar el registro económico y gestionar los próximos periodos de la unidad.  
**Siguiente pantalla:** Disponibilidad o Pendientes.  
**Situaciones alternativas:** Una liquidación visible acredita el estado mostrado. La fecha de depósito y su ejecución automática quedan sin verificar.  
**Estado actual:** Disponible en web para consulta.

### Resultado del bloque C

El operador que atendió Toluca–Los Cabos puede recuperar los eventos de la operación y el estado de su liquidación cuando exista un registro. También puede revisar la agenda para volver a ofrecer la aeronave. La captura disponible para este manual corresponde al bloque Cliente.

## Bloque final — Una operación entre los tres perfiles

**Vuelo ilustrativo:** Toluca → Los Cabos, cuatro pasajeros, viaje sencillo.

**Recorrido visible:** Cliente solicita → Proveedor acepta → Cliente firma y paga → Proveedor libera y Administración coordina la asignación → Sobrecargo prepara, registra hitos y cierra → Cada perfil consulta sus resultados.

| Momento | Quién actúa y desde dónde | Qué queda disponible para el siguiente participante |
|---|---|---|
| 1. Búsqueda | **Cliente**, en Reservar, elige Toluca, Los Cabos, fecha, hora y cuatro pasajeros. Compara aeronaves y envía la solicitud. | El cliente abre el registro en Mis vuelos. El proveedor elegible tiene la nueva solicitud en Pendientes y en su centro de alertas cuando se entrega el aviso. |
| 2. Respuesta | **Proveedor**, en Solicitudes, comprueba fechas, plazas y cobertura y pulsa Aceptar. | El proveedor encuentra el caso en Coordinación. El cliente consulta el cambio y el acceso al contrato cuando se habilita. |
| 3. Firma | **Cliente**, en Contrato, verifica condiciones y firma. | El cliente recupera el estado de la firma y continúa al pago. El operador sigue el avance en Coordinación cuando se publica. |
| 4. Pago | **Cliente**, en Pago, completa la autorización y comprueba el resultado en su ficha. | Se habilita Flight Brief tras la confirmación del pago. El proveedor definitivo recibe el aviso de Vuelo confirmado cuando se acreditan ambas condiciones. |
| 5. Liberación | **Proveedor**, en Liberación operativa, confirma aeronave, tripulación técnica, permisos, asistencia en tierra y alistamiento. | La liberación queda registrada cuando se cumplen las condiciones. La preparación puede continuar junto con la coordinación de sobrecargo. |
| 6. Asignación | **Administración** coordina el servicio y asigna a la **sobrecargo**. Ella abre el aviso, lee las condiciones y pulsa Confirmar vuelo. | Administración consulta su respuesta. La sobrecargo ve preparación y siguiente acción en su propio vuelo. |
| 7. Presentación | **Cliente** abre Flight Brief para confirmar punto y hora. **Sobrecargo** consulta su propia presentación, registra llegada y verifica cabina, catering y equipaje. | El proveedor consulta los datos de su operación. Cada perfil ve el avance que le corresponde. |
| 8. Servicio | **Sobrecargo** registra aeronave y catering listos, llegada de pasajeros, abordaje, despegue, aterrizaje y desembarque. | Proveedor y cliente consultan sus respectivas vistas. Si hay una incidencia, la sobrecargo puede registrarla y Administración dar seguimiento. El proveedor consulta lo que figure en su portal. |
| 9. Cierre | **Sobrecargo** completa post-vuelo, adjunta evidencia, envía reporte y usa Finalizar operación al habilitarse. **Administración** consulta el cierre o interviene si hay una excepción. | El cliente abre el estado final cuando se publique. El proveedor consulta la operación finalizada en su historial. |
| 10. Consulta posterior | **Cliente** conserva documentos y puede cotizar otro viaje. **Sobrecargo** abre Historial y Pagos en móvil. **Proveedor** consulta Historial, Liquidaciones y Disponibilidad. | Cada participante dispone de la información que corresponde a su rol. La liquidación o pago se consulta cuando existe un registro. |

### Cómo mostrarlo en vivo

1. Presenta **Reservar** con la ruta y cuatro plazas, luego abre los resultados y compara dos tarjetas si hay oferta.
2. Cambia al **portal del proveedor** y abre el mismo caso desde Pendientes. Muestra cómo pasa a Coordinación. Para presentar las etapas siguientes, abre una reserva de demostración con firma y pago ya confirmados.
3. Abre **Flight Brief** en la cuenta de cliente. En el portal del proveedor, enseña la lista de liberación. Después muestra cómo Administración asigna el servicio y cómo la sobrecargo confirma desde su propia cuenta.
4. En el perfil de **Sobrecargo**, muestra una fase pre-vuelo, el siguiente hito disponible y una operación ya cerrada con reporte. Concluye en los tres historiales y enseña el estado económico publicado cuando existan movimientos.

### Decisiones que conviene mostrar en la demostración

- **Rechazo del proveedor:** muestra Archivadas en su portal y la ficha de cliente, donde se sigue el estado mientras puede evaluarse otro proveedor.
- **Pago pendiente:** la reserva conserva su siguiente acción. Muestra la confirmación en la ficha antes de abrir la versión pagada de Flight Brief.
- **Liberación bloqueada:** abre el requisito señalado y muestra cómo se registra un impedimento o se solicita apoyo.
- **Cierre incompleto:** muestra el checklist, evidencia o reporte pendiente antes de que la sobrecargo pueda finalizar.

