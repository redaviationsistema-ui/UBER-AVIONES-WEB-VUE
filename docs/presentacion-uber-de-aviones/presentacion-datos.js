const manual = {
  "steps": [
    {
      "id": "A.01",
      "title": "Abrir la plataforma",
      "actions": [
        "Abre el sitio de Sky Group en tu navegador.",
        "Si ya tienes la aplicación instalada, ábrela y entra al acceso de cliente."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Inicio de Sky Group (web) / bienvenida (móvil)",
      "Objetivo": "Encontrar el acceso de viajero.",
      "Qué observa": "La web presenta secciones de vuelos, servicios, cobertura, membresías y ayuda. En móvil se llega a la pantalla de acceso.",
      "Datos requeridos": "Ninguno.",
      "Botones disponibles": "Acceso de cliente: lleva al inicio de sesión. Crear usuario nuevo: abre el registro web desde el inicio de sesión.",
      "Qué sucede después": "Se abre el acceso para viajeros.",
      "Siguiente pantalla": "Inicio de sesión de cliente.",
      "Situaciones alternativas": "La disponibilidad de descarga pública en tiendas queda por confirmar.",
      "Estado actual": "Parcialmente disponible."
    },
    {
      "id": "A.02",
      "title": "Elegir el perfil de cliente",
      "actions": [
        "Desde el inicio de sesión abre el registro.",
        "Selecciona Cliente.",
        "En web pulsa Continuar →."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Rol de acceso (web) / selección de registro (móvil)",
      "Objetivo": "Abrir el formulario correcto.",
      "Qué observa": "En web el registro permite elegir Cliente, Operador o Sobrecargo.",
      "Datos requeridos": "Rol Cliente.",
      "Botones disponibles": "Crear usuario nuevo: abre el alta web. Continuar →: avanza. Regresar: vuelve al paso anterior.",
      "Qué sucede después": "Aparece el formulario de datos personales.",
      "Siguiente pantalla": "Datos del usuario.",
      "Situaciones alternativas": "Si se abrió con el rol ya elegido, compruébalo antes de continuar.",
      "Estado actual": "Disponible."
    },
    {
      "id": "A.03",
      "title": "Capturar los datos personales",
      "actions": [
        "Escribe los datos como aparecen en tu identificación.",
        "Comprueba el teléfono y la fecha antes de pasar a la captura de identidad."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Datos del usuario / Biometría",
      "Objetivo": "Identificar al titular de la cuenta.",
      "Qué observa": "Campos de nombre, teléfono, nacimiento y el apartado de verificación.",
      "Datos requeridos": "Nombre completo, teléfono y fecha de nacimiento. Completa los datos adicionales que solicite el documento elegido.",
      "Botones disponibles": "Campos del formulario: permiten corregir datos. Regresar: vuelve al rol.",
      "Qué sucede después": "El formulario queda listo para revisar la identidad.",
      "Siguiente pantalla": "Captura de identidad, dentro del registro.",
      "Situaciones alternativas": "Los errores de formato se corrigen en el campo señalado.",
      "Estado actual": "Disponible."
    },
    {
      "id": "A.04",
      "title": "Capturar documento y selfie",
      "actions": [
        "Selecciona el documento admitido que vas a presentar.",
        "Captura las caras solicitadas siguiendo el encuadre.",
        "Completa la selfie cuando se solicite y pulsa Continuar → en web."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Datos del usuario / Biometría",
      "Objetivo": "Completar la comprobación que pide el alta.",
      "Qué observa": "Selector o instrucciones del documento y captura facial según el canal.",
      "Datos requeridos": "Documento vigente y fotografías legibles según el tipo. Selfie cuando el flujo la exige.",
      "Botones disponibles": "Controles de cámara o captura: incorporan la imagen solicitada. Continuar →: comprueba el paso y avanza.",
      "Qué sucede después": "Si la información requerida se acepta, aparece el formulario de credenciales.",
      "Siguiente pantalla": "Correo / Contraseña.",
      "Situaciones alternativas": "Si la cámara está bloqueada o la imagen falla, revisa permisos y repite la captura indicada.",
      "Estado actual": "Disponible."
    },
    {
      "id": "A.05",
      "title": "Crear las credenciales",
      "actions": [
        "Captura tu correo.",
        "Crea y confirma la contraseña según las indicaciones.",
        "Pulsa Crear usuario."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Correo / Contraseña (web)",
      "Objetivo": "Enviar el alta de la cuenta.",
      "Qué observa": "Campo de correo, contraseña y confirmación según los campos mostrados.",
      "Datos requeridos": "Correo al que tengas acceso y contraseña que cumpla las reglas mostradas.",
      "Botones disponibles": "Crear usuario: presenta el alta. Regresar: vuelve al paso anterior.",
      "Qué sucede después": "La pantalla informa el éxito o el motivo de corrección y orienta al acceso.",
      "Siguiente pantalla": "Inicio de sesión o verificación de correo, según el canal.",
      "Situaciones alternativas": "Si aparece Registro no completado, sigue la instrucción y verifica si el alta fue creada antes de reenviarla.",
      "Estado actual": "Disponible."
    },
    {
      "id": "A.06",
      "title": "Verificar el correo cuando se solicite",
      "actions": [
        "Abre el mensaje enviado a tu correo.",
        "Sigue el enlace de verificación.",
        "Vuelve a la aplicación y sigue la instrucción que aparezca."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Verificar correo (móvil)",
      "Objetivo": "Completar el requisito de acceso por correo.",
      "Qué observa": "Indicaciones para revisar el buzón y opción de reenvío.",
      "Datos requeridos": "Acceso al correo registrado.",
      "Botones disponibles": "Reenviar correo: solicita otro mensaje cuando se habilita.",
      "Qué sucede después": "La cuenta continúa al acceso o al espacio de cliente cuando se reconoce la verificación.",
      "Siguiente pantalla": "Inicio de sesión / espacio de cliente.",
      "Situaciones alternativas": "Si el mensaje no llega, revisa el buzón de spam y el correo capturado. Si el portal sigue señalando una validación de identidad, atiende su mensaje o solicita ayuda.",
      "Estado actual": "Disponible en móvil."
    },
    {
      "id": "A.07",
      "title": "Iniciar sesión por primera vez",
      "actions": [
        "Escribe tu correo o el teléfono admitido por la pantalla web.",
        "Avanza al campo de contraseña.",
        "Introduce la contraseña y pulsa Continuar de forma segura en web."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Inicio de sesión de cliente",
      "Objetivo": "Entrar a la cuenta recién creada.",
      "Qué observa": "En web el formulario separa el identificador y la contraseña.",
      "Datos requeridos": "Correo o identificador admitido y contraseña.",
      "Botones disponibles": "Continuar de forma segura: valida y entra. Cambiar correo o telefono: vuelve al identificador. En móvil hay recuperación de contraseña.",
      "Qué sucede después": "Abre el espacio de cliente cuando se autoriza el acceso.",
      "Siguiente pantalla": "Reservar / Buscar.",
      "Situaciones alternativas": "Si falla, revisa el identificador y la contraseña. Si hay una verificación pendiente, completa la que indique la aplicación.",
      "Estado actual": "Disponible."
    },
    {
      "id": "A.08",
      "title": "Orientarse en la pantalla principal",
      "actions": [
        "Ubica Reservar para cotizar.",
        "Identifica Mis vuelos para regresar a solicitudes.",
        "Abre Perfil para verificar tu cuenta antes de la primera cotización."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Reservar / Buscar",
      "Objetivo": "Reconocer el menú antes de cotizar.",
      "Qué observa": "Formulario de itinerario, estado de acceso comercial y navegación a vuelos y perfil.",
      "Datos requeridos": "Ninguno.",
      "Botones disponibles": "Reservar, Mis vuelos y Perfil: cambian de sección. Los nombres cortos pueden aparecer como Buscar, Vuelos y Cuenta.",
      "Qué sucede después": "Se abre la sección elegida.",
      "Siguiente pantalla": "Perfil / Cuenta.",
      "Situaciones alternativas": "Si el acceso restringe una función, revisa el aviso comercial antes de continuar.",
      "Estado actual": "Disponible."
    },
    {
      "id": "A.09",
      "title": "Consultar la cuenta y sus datos",
      "actions": [
        "Abre Perfil.",
        "Revisa los datos visibles y el estado del plan.",
        "Si necesitas corregir un dato de identidad en web, usa el canal de ayuda que corresponda."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Perfil / Cuenta",
      "Objetivo": "Comprobar identidad, contacto y plan actual.",
      "Qué observa": "Nombre, correo, teléfono, plan y estado del acceso. En web la identidad figura como Sin edición.",
      "Datos requeridos": "Ninguno para consultar.",
      "Botones disponibles": "Perfil: abre la cuenta. La opción comercial visible lleva a la gestión del plan.",
      "Qué sucede después": "Puedes determinar si tienes acceso vigente o una gestión de renovación pendiente.",
      "Siguiente pantalla": "Membresía o Reservar.",
      "Situaciones alternativas": "La edición de identidad desde esta pantalla web queda pendiente de una vía de atención para ese caso.",
      "Estado actual": "Disponible."
    },
    {
      "id": "A.10",
      "title": "Revisar la primera cotización y los planes",
      "actions": [
        "Lee el aviso de tu cuenta.",
        "Si la cotización está habilitada, vuelve a Reservar.",
        "Si la acción exige activar acceso, abre el selector y compara importe, ciclo y condiciones publicadas."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Acceso comercial / Elige tu plan",
      "Objetivo": "Saber qué permite la cuenta antes de solicitar el vuelo.",
      "Qué observa": "Aviso de cotizaciones gratuitas restantes cuando aplica, y opciones de acceso con importe y ciclo.",
      "Datos requeridos": "Plan seleccionado si decides activarlo.",
      "Botones disponibles": "La acción comercial que muestra la cuenta abre el pago de acceso. Elige tu plan permite seleccionar una opción.",
      "Qué sucede después": "El plan elegido actualiza el resumen. La cotización gratuita, si existe, permite consultar precio bajo las condiciones de la cuenta.",
      "Siguiente pantalla": "Pago de acceso comercial o Reservar.",
      "Situaciones alternativas": "Verifica el estado cuando agotes el beneficio o el acceso haya vencido.",
      "Estado actual": "Disponible."
    },
    {
      "id": "A.11",
      "title": "Activar o gestionar el acceso comercial",
      "actions": [
        "Verifica importe y ciclo.",
        "Autoriza el pago por el medio ofrecido.",
        "Al volver, revisa en Perfil el plan y estado de acceso."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Pago de acceso comercial / Perfil",
      "Objetivo": "Habilitar el plan o administrar su vigencia.",
      "Qué observa": "Resumen y total. Con plan existente pueden mostrarse corte, renovación o cambio programado.",
      "Datos requeridos": "Plan y medio de pago habilitado.",
      "Botones disponibles": "Selector de plan: cambia el resumen. La acción de pago inicia el cobro. Intentar nuevamente: reintenta si aparece un error. Perfil ofrece acciones de renovación según el estado.",
      "Qué sucede después": "El acceso cambia al reconocerse el pago. Los cambios de plan siguen el plazo mostrado.",
      "Siguiente pantalla": "Perfil o Reservar.",
      "Situaciones alternativas": "Ante un pago pendiente, comprueba el resultado antes de repetirlo. El pago del vuelo se revisa más adelante en su reserva.",
      "Estado actual": "Disponible."
    },
    {
      "id": "A.12",
      "title": "Elegir el tipo de viaje",
      "actions": [
        "Elige sencillo para un trayecto.",
        "Elige redondo para ida y vuelta.",
        "Para varias escalas previstas como tramos, elige multidestino y captura las etapas ofrecidas."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Reservar / Buscar",
      "Objetivo": "Definir la estructura del itinerario.",
      "Qué observa": "Opciones para viaje sencillo, redondo y multidestino en el cotizador web.",
      "Datos requeridos": "Tipo de viaje y tramos aplicables.",
      "Botones disponibles": "Selector de modalidad: cambia los campos de ruta. Controles de tramos: agregan o ajustan el itinerario donde se ofrecen.",
      "Qué sucede después": "La pantalla presenta los campos adecuados a la modalidad.",
      "Siguiente pantalla": "Selección de aeropuertos.",
      "Situaciones alternativas": "Si una modalidad falta en el canal usado, comprueba la opción en web.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "A.13",
      "title": "Elegir aeropuerto de salida",
      "actions": [
        "Abre Origen.",
        "Escribe Toluca o su código, por ejemplo.",
        "Selecciona el aeropuerto correcto de la lista."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Reservar → Origen",
      "Objetivo": "Identificar el aeropuerto exacto de partida.",
      "Qué observa": "Campo de búsqueda y coincidencias de aeropuertos.",
      "Datos requeridos": "Nombre, ciudad o código; aeropuerto elegido.",
      "Botones disponibles": "Origen: abre el selector. Cada resultado fija el aeropuerto correspondiente.",
      "Qué sucede después": "El aeropuerto aparece en el resumen del tramo.",
      "Siguiente pantalla": "Destino.",
      "Situaciones alternativas": "Si hay varias coincidencias, comprueba el nombre y código antes de elegir.",
      "Estado actual": "Disponible."
    },
    {
      "id": "A.14",
      "title": "Elegir aeropuerto de llegada",
      "actions": [
        "Abre Destino.",
        "Busca Los Cabos.",
        "Selecciona el aeropuerto deseado y repite para los demás tramos cuando aplique."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Reservar → Destino",
      "Objetivo": "Fijar la llegada de cada tramo.",
      "Qué observa": "Campo de búsqueda y aeropuertos que coinciden.",
      "Datos requeridos": "Aeropuerto de llegada por tramo.",
      "Botones disponibles": "Destino: abre el selector. Resultado: confirma la selección.",
      "Qué sucede después": "El cotizador muestra la ruta seleccionada.",
      "Siguiente pantalla": "Fecha y hora.",
      "Situaciones alternativas": "Si el resultado no aparece, busca por ciudad, nombre alternativo o código.",
      "Estado actual": "Disponible."
    },
    {
      "id": "A.15",
      "title": "Elegir fecha y horario",
      "actions": [
        "Abre el campo del tramo.",
        "Selecciona fecha, hora y periodo.",
        "Repite para el regreso o destinos adicionales y verifica el orden."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Reservar → Fecha y hora",
      "Objetivo": "Indicar cuándo debe operar cada tramo.",
      "Qué observa": "Calendario y controles de hora. En web el control muestra el periodo del día.",
      "Datos requeridos": "Fecha y hora por tramo.",
      "Botones disponibles": "Selector de fecha y hora: abre el calendario. Borrar: limpia el valor en web.",
      "Qué sucede después": "La selección aparece en el resumen del tramo.",
      "Siguiente pantalla": "Pasajeros.",
      "Situaciones alternativas": "Corrige campos incompletos o cronología señalada antes de cotizar.",
      "Estado actual": "Disponible."
    },
    {
      "id": "A.16",
      "title": "Indicar pasajeros y enviar la búsqueda",
      "actions": [
        "Indica cuatro pasajeros para el ejemplo.",
        "Revisa aeropuertos y horarios.",
        "Pulsa Cotizar vuelo cuando la pantalla habilite la acción."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Reservar → Pasajeros",
      "Objetivo": "Buscar opciones que correspondan a la ruta y el grupo.",
      "Qué observa": "Selector de cantidad y acción para cotizar.",
      "Datos requeridos": "Cantidad de pasajeros, itinerario completo y acceso aplicable.",
      "Botones disponibles": "Selector de pasajeros: cambia la cantidad. Cotizar vuelo: envía la búsqueda.",
      "Qué sucede después": "Se abre la búsqueda de opciones y luego los resultados disponibles.",
      "Siguiente pantalla": "Resultados de aeronaves.",
      "Situaciones alternativas": "Si faltan datos, completa el campo marcado. Si aparece una restricción comercial, abre el acceso correspondiente.",
      "Estado actual": "Disponible."
    },
    {
      "id": "A.17",
      "title": "Filtrar y comparar aeronaves",
      "actions": [
        "Lee la capacidad de cada opción.",
        "Aplica los filtros que correspondan.",
        "Contrasta precios y servicios de las tarjetas restantes."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Resultados de aeronaves",
      "Objetivo": "Reducir las opciones a las que sirven para ese viaje.",
      "Qué observa": "Tarjetas con categoría, capacidad, importe, imágenes y servicios publicados. En web hay filtros por tipo, plazas, precio, velocidad, servicios y aeropuertos.",
      "Datos requeridos": "Preferencias de filtro; es opcional aplicarlas.",
      "Botones disponibles": "Limpiar: elimina filtros. Modificar busqueda: vuelve al itinerario. Intentar nuevamente: repite la consulta. Contactar Concierge: abre asistencia.",
      "Qué sucede después": "El listado refleja los filtros o explica la ausencia de opciones.",
      "Siguiente pantalla": "Detalle de aeronave.",
      "Situaciones alternativas": "Ante lista vacía, limpia filtros o modifica el itinerario. La oferta de la búsqueda puede cambiar.",
      "Estado actual": "Disponible; filtros detallados en web."
    },
    {
      "id": "A.18",
      "title": "Abrir la ficha de una aeronave",
      "actions": [
        "Pulsa Ver detalles en una tarjeta.",
        "Revisa fotos, plazas y servicios.",
        "Vuelve a resultados si deseas comparar otra aeronave."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Detalle de aeronave",
      "Objetivo": "Revisar antes de seleccionar.",
      "Qué observa": "Fotografías publicadas, capacidad, categoría, características, servicios e importe cuando existen.",
      "Datos requeridos": "Aeronave seleccionada para inspección.",
      "Botones disponibles": "Ver detalles: abre la ficha. Cerrar o regresar: vuelve a resultados. La acción de reserva de la opción inicia la selección.",
      "Qué sucede después": "La ficha permite confirmar que la opción cubre la necesidad del grupo.",
      "Siguiente pantalla": "Resumen de cotización.",
      "Situaciones alternativas": "Si faltan fotos o servicios, confirma lo que sea indispensable mediante el canal de ayuda disponible.",
      "Estado actual": "Disponible."
    },
    {
      "id": "A.19",
      "title": "Revisar y enviar la solicitud",
      "actions": [
        "Revisa el itinerario y el importe antes de accionar la reserva.",
        "En resultados web pulsa Reservar para enviar la solicitud de esa aeronave.",
        "En móvil, si el recorrido abre un resumen previo, compruébalo y usa la acción que allí confirma el envío."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Resumen de cotización / reservación",
      "Objetivo": "Presentar la solicitud al operador elegible.",
      "Qué observa": "Ruta, tramos, horario, pasajeros, aeronave e importe disponible para la cotización.",
      "Datos requeridos": "Itinerario, cantidad, aeronave elegida y los datos adicionales que solicite la pantalla.",
      "Botones disponibles": "Reservar: envía la solicitud desde resultados web cuando hay acceso. En móvil, Ver mis vuelos lleva al listado desde la confirmación.",
      "Qué sucede después": "La web puede mostrar Validando solicitud o Reserva registrada. En móvil, Solicitud enviada confirma el registro y Ver mis vuelos abre el listado.",
      "Siguiente pantalla": "Detalle / Mis vuelos.",
      "Situaciones alternativas": "Si aparece aeronave no disponible o hay un conflicto de apartado, revisa el mensaje y vuelve a cotizar si corresponde.",
      "Estado actual": "Disponible."
    },
    {
      "id": "A.20",
      "title": "Esperar la decisión del operador",
      "actions": [
        "Abre Mis vuelos.",
        "Selecciona la solicitud por su ruta o fecha.",
        "Vuelve a la ficha para comprobar si aparece contrato u otra instrucción."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Mis vuelos → Detalle de reserva",
      "Objetivo": "Consultar la respuesta y la acción siguiente.",
      "Qué observa": "Estado de reserva y, si aplica, apartado temporal y plazo.",
      "Datos requeridos": "Solicitud registrada.",
      "Botones disponibles": "Mis vuelos: abre la lista. Seleccionar una reserva: abre su detalle.",
      "Qué sucede después": "Tras una aceptación válida, la ficha avanza a las acciones comerciales habilitadas.",
      "Siguiente pantalla": "Contrato cuando esté disponible.",
      "Situaciones alternativas": "Si el proveedor rechaza, puede buscarse otro elegible. Sigue el estado visible y evita asumir que la reserva quedó confirmada.",
      "Estado actual": "Disponible."
    },
    {
      "id": "A.21",
      "title": "Revisar y firmar el contrato",
      "actions": [
        "Desde la ficha abre el contrato habilitado.",
        "Comprueba ruta, condiciones y datos mostrados.",
        "Completa la firma electrónica siguiendo la pantalla y regresa a la reserva."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Contrato de vuelo",
      "Objetivo": "Formalizar condiciones del viaje.",
      "Qué observa": "Documentación de la reserva, términos y estado de la firma.",
      "Datos requeridos": "Reserva habilitada para firmar y los datos que pida la firma.",
      "Botones disponibles": "La acción de contrato abre su vista. Firmar digitalmente: abre la firma electrónica en DocuSign.",
      "Qué sucede después": "La reserva refleja la firma cuando se reconoce y abre el siguiente paso si corresponde.",
      "Siguiente pantalla": "Pago del vuelo.",
      "Situaciones alternativas": "Si interrumpes la firma o la aeronave ya no está disponible, vuelve al detalle para revisar el estado y las opciones.",
      "Estado actual": "Disponible; firma en producción por validar."
    },
    {
      "id": "A.22",
      "title": "Pagar el vuelo con tarjeta",
      "actions": [
        "Confirma el total.",
        "Elige Stripe si está habilitado y continúa al cobro.",
        "Completa la autorización y vuelve al detalle."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Pago del vuelo",
      "Objetivo": "Cubrir el importe comercial de la reserva.",
      "Qué observa": "Desglose, total, plazo si aplica y medios habilitados.",
      "Datos requeridos": "Método de pago habilitado y datos solicitados en el cobro.",
      "Botones disponibles": "Stripe: selecciona tarjeta. Acción de pago: inicia el cobro. Intentar nuevamente: reintenta cuando la pantalla lo ofrece.",
      "Qué sucede después": "La ficha consulta la confirmación y muestra el estado resultante.",
      "Siguiente pantalla": "Estado de la reserva / Flight Brief.",
      "Situaciones alternativas": "Si cancelas, falla o queda pendiente, revisa la ficha antes de volver a pagar. Si venció el plazo, sigue la instrucción de la reserva.",
      "Estado actual": "Disponible; cobro en producción por validar."
    },
    {
      "id": "A.23",
      "title": "Tramitar el pago asistido cuando aparezca",
      "actions": [
        "Selecciona Pago en efectivo si aparece.",
        "Genera la orden.",
        "Sigue la instrucción y vuelve a consultar el estado."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Pago del vuelo → Pago en efectivo",
      "Objetivo": "Obtener la instrucción para pagar por el canal ofrecido.",
      "Qué observa": "Opción de medio asistido y orden de pago en PDF cuando aplica.",
      "Datos requeridos": "Reserva vigente y datos solicitados por el medio asistido.",
      "Botones disponibles": "Pago en efectivo: selecciona el medio asistido. Acción de generar orden: obtiene el PDF.",
      "Qué sucede después": "Se obtiene la orden. El estado cambia cuando el pago se registra y reconoce.",
      "Siguiente pantalla": "Mis vuelos → Detalle.",
      "Situaciones alternativas": "Si el medio no aparece, usa los medios habilitados. Guarda la orden como referencia del trámite.",
      "Estado actual": "Parcialmente disponible; condicionado a la reserva."
    },
    {
      "id": "A.24",
      "title": "Revisar pago y presentación",
      "actions": [
        "Verifica primero el pago en Mis vuelos.",
        "Abre Información de tu vuelo.",
        "Revisa punto, hora y próximo paso. Abre el mapa cuando exista enlace."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Información de tu vuelo / Flight Brief",
      "Objetivo": "Saber dónde y cuándo presentarse.",
      "Qué observa": "Itinerario, aeronave identificada si hay datos, preparación, aeropuerto, punto, fecha y hora de presentación cuando se publican.",
      "Datos requeridos": "Reserva con pago confirmado para acceder a la ficha.",
      "Botones disponibles": "Información de tu vuelo: abre la ficha. Reintentar: actualiza tras un error visible. Enlace de ubicación: abre mapas cuando está disponible.",
      "Qué sucede después": "Puedes planificar tu llegada y comprobar novedades en la misma ficha.",
      "Siguiente pantalla": "Flight Brief o detalle de reserva.",
      "Situaciones alternativas": "Si el punto u hora siguen por confirmar, revisa actualizaciones o contacta al equipo. La preparación tiene sus propios indicadores.",
      "Estado actual": "Disponible."
    },
    {
      "id": "A.25",
      "title": "Consultar avances y pedir asistencia",
      "actions": [
        "Abre el viaje activo.",
        "Lee el estado y el próximo paso.",
        "Si necesitas ayuda, abre Concierge y elige un canal ofrecido."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Detalle / Seguimiento / Concierge",
      "Objetivo": "Conocer el estado publicado y acceder a ayuda.",
      "Qué observa": "Estados e hitos publicados. Concierge presenta opciones de contacto según el canal.",
      "Datos requeridos": "Reserva en curso para seguimiento. Datos de contacto o agenda solo si la pantalla los pide.",
      "Botones disponibles": "Contactar Concierge: abre asistencia. Volver: regresa del detalle. Los avisos se consultan en los puntos donde se muestran.",
      "Qué sucede después": "El detalle refleja los avances registrados. La asistencia abre el canal elegido.",
      "Siguiente pantalla": "Detalle del viaje.",
      "Situaciones alternativas": "La interfaz prevé avisos de confirmación. Entrega, canal y avisos por cada hito requieren validación; la posición en vivo queda sin acreditar.",
      "Estado actual": "Parcialmente disponible."
    },
    {
      "id": "A.26",
      "title": "Consultar el cierre y volver a cotizar",
      "actions": [
        "Abre el vuelo finalizado.",
        "Conserva el contrato y la orden asistida si la obtuviste.",
        "Para un nuevo viaje vuelve a Reservar e introduce el nuevo itinerario."
      ],
      "Usuario": "Cliente",
      "Pantalla": "Mis vuelos / Historial",
      "Objetivo": "Recuperar el resultado del viaje y comenzar otro.",
      "Qué observa": "Estado final, detalle y resumen de cierre cuando están disponibles.",
      "Datos requeridos": "Viaje anterior para consulta; nuevos datos para cotizar.",
      "Botones disponibles": "Mis vuelos o Historial: abre el listado. Seleccionar un vuelo: abre el detalle. Reservar: inicia una nueva búsqueda.",
      "Qué sucede después": "Puedes consultar el viaje anterior y comenzar una cotización independiente.",
      "Siguiente pantalla": "Detalle final o Reservar.",
      "Situaciones alternativas": "La calificación, reserva de un clic y emisión automática de factura fiscal quedan sin verificar.",
      "Estado actual": "Disponible para historial y nueva cotización."
    },
    {
      "id": "B.01",
      "title": "Abrir el registro profesional",
      "actions": [
        "Abre el acceso de operación en web o la aplicación instalada.",
        "Entra al registro.",
        "Selecciona Sobrecargo y avanza."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Acceso de operación / Selección de registro",
      "Objetivo": "Entrar al alta profesional desde cero.",
      "Qué observa": "La web presenta el acceso de operación. El registro ofrece el perfil Sobrecargo. En móvil existe un recorrido de registro profesional.",
      "Datos requeridos": "Rol Sobrecargo.",
      "Botones disponibles": "Sobrecargo: selecciona el perfil. Continuar →: avanza en web.",
      "Qué sucede después": "Se abre el formulario de alta profesional.",
      "Siguiente pantalla": "Datos del usuario.",
      "Situaciones alternativas": "Si abriste la cuenta de cliente por error, regresa y selecciona el rol correcto.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.02",
      "title": "Capturar datos personales",
      "actions": [
        "Captura tu nombre y teléfono.",
        "Completa nacimiento y los campos solicitados.",
        "Comprueba que los datos coincidan con la licencia."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Datos del usuario",
      "Objetivo": "Identificar a la titular de la licencia.",
      "Qué observa": "Campos de datos personales y de contacto, seguidos del apartado de licencia.",
      "Datos requeridos": "Nombre, teléfono, fecha de nacimiento y datos de identidad solicitados.",
      "Botones disponibles": "Regresar: vuelve al selector de rol. Los campos permiten corregir la captura.",
      "Qué sucede después": "Los datos quedan listos para comprobar la licencia.",
      "Siguiente pantalla": "Registro de licencia.",
      "Situaciones alternativas": "Si un campo es inválido, corrígelo antes de avanzar.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.03",
      "title": "Registrar la licencia profesional",
      "actions": [
        "Abre la captura de licencia.",
        "Presenta las caras requeridas y revisa las imágenes.",
        "Completa los datos solicitados y continúa."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Datos del usuario → Licencia",
      "Objetivo": "Acreditar el documento profesional durante el alta.",
      "Qué observa": "Captura de licencia y campos como fecha de emisión, vigencia y otros datos del titular cuando se solicitan.",
      "Datos requeridos": "Licencia de sobrecargo, imágenes legibles, y vigencia u otros datos que pida el formulario.",
      "Botones disponibles": "Captura de licencia: incorpora las imágenes solicitadas. Continuar →: avanza en web si los datos son válidos.",
      "Qué sucede después": "Se abre el paso de credenciales.",
      "Siguiente pantalla": "Correo / Contraseña.",
      "Situaciones alternativas": "Si falta legibilidad o vigencia requerida, corrige el documento. La experiencia y los idiomas se consultan después en Perfil.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.04",
      "title": "Enviar el alta profesional",
      "actions": [
        "Escribe el correo de trabajo o el que usarás para acceder.",
        "Crea la contraseña y su confirmación cuando se pida.",
        "Pulsa Crear usuario en web."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Correo / Contraseña",
      "Objetivo": "Crear las credenciales del perfil.",
      "Qué observa": "Formulario de correo y contraseña y mensajes de registro.",
      "Datos requeridos": "Correo y contraseña válidos.",
      "Botones disponibles": "Crear usuario: envía el registro. Iniciar sesión: lleva al acceso si ya existe la cuenta.",
      "Qué sucede después": "Se informa el resultado del alta.",
      "Siguiente pantalla": "Acceso de operación o verificación de correo en móvil si aparece.",
      "Situaciones alternativas": "Corrige el error mostrado. Si se solicita verificación por correo, abre el mensaje antes de volver.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.05",
      "title": "Entrar y comprobar el estado profesional",
      "actions": [
        "Ingresa con tus credenciales.",
        "Abre Perfil para revisar estado y documentos.",
        "Vuelve a Inicio y comprueba si hay asignación."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Acceso de operación → Inicio",
      "Objetivo": "Ver el perfil y si existe un servicio asignado.",
      "Qué observa": "Login, tablero con siguiente acción y avisos. Sin servicio puede aparecer Sin vuelo asignado.",
      "Datos requeridos": "Correo, contraseña y verificación requerida por el canal.",
      "Botones disponibles": "Acción de inicio de sesión: valida y abre el portal. Inicio: muestra la siguiente acción.",
      "Qué sucede después": "Accedes a las áreas de tu rol. Una asignación disponible aparece cuando se coordina para tu cuenta.",
      "Siguiente pantalla": "Perfil / Disponibilidad.",
      "Situaciones alternativas": "La existencia de la cuenta y la llegada de una asignación son etapas distintas. Un indicador universal de autorización para recibir servicios queda sin verificar.",
      "Estado actual": "Disponible para acceso y consulta."
    },
    {
      "id": "B.06",
      "title": "Completar el perfil profesional",
      "actions": [
        "Abre Perfil.",
        "Revisa tu base y completa experiencia e idiomas en los campos habilitados.",
        "Guarda los cambios."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Perfil",
      "Objetivo": "Mantener actualizada la información que utiliza la coordinación.",
      "Qué observa": "Contacto, base, experiencia, idiomas, certificaciones y estado de documentos según el perfil.",
      "Datos requeridos": "Datos profesionales y contacto según el campo.",
      "Botones disponibles": "Guardar: registra cambios habilitados. Selector de aeropuerto base: elige la base donde se ofrece.",
      "Qué sucede después": "El perfil refleja la información guardada.",
      "Siguiente pantalla": "Documentos o Disponibilidad.",
      "Situaciones alternativas": "Si un dato figura como informativo o está sujeto a validación, sigue la indicación del perfil.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.07",
      "title": "Revisar licencias, adjuntos y vigencias",
      "actions": [
        "Abre el centro documental.",
        "Selecciona el tipo de documento y adjunta el archivo cuando corresponda.",
        "Guarda y revisa el estado mostrado."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Documentos / Perfil profesional",
      "Objetivo": "Mantener el expediente utilizable.",
      "Qué observa": "Documentos registrados, datos de vigencia y estado cuando están cargados.",
      "Datos requeridos": "Tipo de documento, archivo y atributos requeridos por el formulario.",
      "Botones disponibles": "Acción de adjuntar: selecciona archivo. Acción de guardar: registra el documento para revisión cuando corresponda.",
      "Qué sucede después": "El documento aparece en el expediente y puede quedar pendiente de revisión.",
      "Siguiente pantalla": "Documentos / Perfil.",
      "Situaciones alternativas": "Si faltan tipo, archivo o datos obligatorios, corrige antes de enviar.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "B.08",
      "title": "Configurar avisos personales",
      "actions": [
        "Abre Configuración.",
        "Activa o desactiva las preferencias que corresponda.",
        "Guarda."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Configuración",
      "Objetivo": "Elegir las preferencias ofrecidas por el portal.",
      "Qué observa": "En móvil aparecen preferencias de nuevas asignaciones, incidencias y cambios de agenda.",
      "Datos requeridos": "Preferencias de comunicación.",
      "Botones disponibles": "Interruptores: cambian la preferencia. Acción de guardar: aplica los cambios.",
      "Qué sucede después": "Las preferencias quedan registradas si el guardado se confirma.",
      "Siguiente pantalla": "Inicio o Calendario.",
      "Situaciones alternativas": "Si el guardado falla, vuelve a abrir y verifica el estado mostrado.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.09",
      "title": "Marcar disponibilidad de un día",
      "actions": [
        "Selecciona una fecha.",
        "Elige Disponible, Descanso, No disponible o Bloqueo solicitado.",
        "Añade nota si corresponde y guarda."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Disponibilidad",
      "Objetivo": "Informar a Administración cuándo puedes trabajar.",
      "Qué observa": "Calendario con días disponibles, descanso, no disponible, bloqueo solicitado y en operación.",
      "Datos requeridos": "Fecha, estado elegido y nota cuando aplique.",
      "Botones disponibles": "Día del calendario: abre el detalle. Selector de estado: cambia la opción. Acción de guardar: registra el día.",
      "Qué sucede después": "El día cambia de estado si el registro es válido.",
      "Siguiente pantalla": "Disponibilidad.",
      "Situaciones alternativas": "Bloqueo solicitado queda como solicitud. Un día en operación puede estar protegido contra edición.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.10",
      "title": "Cambiar un día y revisar la agenda",
      "actions": [
        "Selecciona una fecha editable y cambia su estado si es necesario.",
        "Abre Agenda y elige el servicio de la fecha marcada."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Disponibilidad / Agenda",
      "Objetivo": "Actualizar un día editable e identificar servicios confirmados o asignados.",
      "Qué observa": "Calendario con estados y agenda con vuelos ligados a fechas.",
      "Datos requeridos": "Fecha y nuevo estado si modificas algo.",
      "Botones disponibles": "Selector de fecha y estado: permite editar. Agenda y tarjeta de vuelo: abren servicios programados.",
      "Qué sucede después": "El cambio queda reflejado y la tarjeta lleva al servicio cuando está disponible.",
      "Siguiente pantalla": "Detalle del vuelo.",
      "Situaciones alternativas": "Si no hay asignación, el calendario sigue disponible y puedes volver a Inicio para consultar novedades.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.11",
      "title": "Abrir una nueva asignación",
      "actions": [
        "Abre la campana o la bandeja.",
        "Selecciona la nueva asignación.",
        "Comprueba origen, destino, horario y notas disponibles."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Notificaciones / Asignaciones",
      "Objetivo": "Leer las condiciones del servicio antes de responder.",
      "Qué observa": "Aviso y ficha con ruta, fecha, presentación, aeronave, punto de salida y pasajeros cuando se cargaron.",
      "Datos requeridos": "Asignación dirigida a la cuenta.",
      "Botones disponibles": "Notificación o tarjeta del servicio: abre su detalle.",
      "Qué sucede después": "Aparece la respuesta disponible según estado y canal.",
      "Siguiente pantalla": "Detalle de asignación.",
      "Situaciones alternativas": "Si falta el número de pasajeros o la presentación, revisa el detalle o usa el contacto operativo disponible.",
      "Estado actual": "Disponible; recepción en producción por validar."
    },
    {
      "id": "B.12",
      "title": "Confirmar el servicio",
      "actions": [
        "Comprueba que puedes atender fecha y presentación.",
        "Pulsa Confirmar vuelo.",
        "Espera a que aparezca la confirmación."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Validar vuelo / Detalle de asignación",
      "Objetivo": "Comunicar disponibilidad para el servicio concreto.",
      "Qué observa": "Resumen y botón Confirmar vuelo cuando corresponde.",
      "Datos requeridos": "Asignación pendiente y accesible para el perfil.",
      "Botones disponibles": "Confirmar vuelo: registra aceptación. Reportar problema: abre incidencia desde la vista web que lo ofrece.",
      "Qué sucede después": "La respuesta se registra para Administración. En web se muestra Confirmado al Admin.",
      "Siguiente pantalla": "Preparación del vuelo.",
      "Situaciones alternativas": "Si el envío falla, revisa el estado antes de repetir la acción.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.13",
      "title": "Rechazar o pedir un cambio",
      "actions": [
        "Abre la asignación pendiente.",
        "Elige rechazar si no puedes atenderla o solicita cambio si hay un ajuste necesario.",
        "Captura el motivo si el formulario lo requiere."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Asignaciones / opciones de respuesta",
      "Objetivo": "Comunicar un impedimento a Administración.",
      "Qué observa": "Opciones de rechazo o cambio en los puntos del recorrido donde están habilitadas.",
      "Datos requeridos": "Servicio pendiente y motivo si se solicita.",
      "Botones disponibles": "Rechazar al Admin: registra el rechazo. Solicitar cambio: registra la petición cuando está disponible.",
      "Qué sucede después": "Administración recibe la respuesta y puede reorganizar la cobertura.",
      "Siguiente pantalla": "Asignaciones o Inicio.",
      "Situaciones alternativas": "Si la opción no aparece en la vista actual, consulta la bandeja o reporta el problema por el canal habilitado.",
      "Estado actual": "Parcialmente disponible; depende de vista y estado."
    },
    {
      "id": "B.14",
      "title": "Completar la preparación de cabina",
      "actions": [
        "Abre el vuelo confirmado.",
        "Verifica fecha, hora de presentación y pasajeros publicados.",
        "Revisa instrucciones y marca o guarda cada actividad habilitada."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Preparación del vuelo",
      "Objetivo": "Revisar la operación antes de llegar al aeropuerto.",
      "Qué observa": "Secciones como traslado y presentación, información del vuelo, pasajeros, servicio, cabina y seguridad según la lista asignada.",
      "Datos requeridos": "Datos del vuelo y verificación de cada actividad aplicable.",
      "Botones disponibles": "Controles de la lista: registran cada actividad. Reportar problema: informa un impedimento cuando aparece.",
      "Qué sucede después": "La pantalla muestra el avance y habilita la llegada cuando se cumplen las condiciones.",
      "Siguiente pantalla": "Llegada al aeropuerto.",
      "Situaciones alternativas": "Si la lista no está cargada, revisa el mensaje de bloqueo y consulta a coordinación.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.15",
      "title": "Registrar la llegada al aeropuerto",
      "actions": [
        "Preséntate en el lugar correcto.",
        "Abre el vuelo y pulsa la acción Llegué al aeropuerto cuando corresponda.",
        "Comprueba que se muestre como registrada."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Llegada al aeropuerto",
      "Objetivo": "Dejar constancia de la presentación física.",
      "Qué observa": "Hora de reporte, aeropuerto o punto indicado y acción del hito.",
      "Datos requeridos": "Vuelo activo y requisitos previos cumplidos.",
      "Botones disponibles": "Llegué al aeropuerto: registra el hito de presentación.",
      "Qué sucede después": "La llegada queda registrada y el recorrido muestra la fase previa al vuelo correspondiente.",
      "Siguiente pantalla": "Checklist pre-vuelo.",
      "Situaciones alternativas": "Si el hito está bloqueado, completa la fase anterior o reporta el problema.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.16",
      "title": "Completar la lista pre-vuelo",
      "actions": [
        "Abre la lista del vuelo.",
        "Verifica cada elemento de la operación y marca su resultado.",
        "Revisa qué elementos siguen pendientes."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Checklist pre-vuelo",
      "Objetivo": "Verificar cabina, seguridad, servicio y elementos previos que figuren en la operación.",
      "Qué observa": "Actividades y estados de la lista asignada, con evidencias en los puntos previstos.",
      "Datos requeridos": "Resultado por actividad que indique la lista.",
      "Botones disponibles": "Controles de cada actividad: actualizan su estado. Acción de evidencia: abre la carga cuando se exige.",
      "Qué sucede después": "Los avances quedan visibles y la fase puede desbloquear Seguimiento.",
      "Siguiente pantalla": "Evidencias pre-vuelo / Seguimiento.",
      "Situaciones alternativas": "Si una actividad no se cumple, regístrala por la vía disponible y reporta un impedimento cuando corresponda.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.17",
      "title": "Adjuntar evidencia de catering",
      "actions": [
        "Abre el elemento de catering.",
        "Selecciona cámara o galería en móvil si se ofrece.",
        "Carga la foto y verifica el estado mostrado."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Checklist pre-vuelo → Catering",
      "Objetivo": "Respaldar visualmente el punto de catering.",
      "Qué observa": "Elemento de catering y estado de su evidencia.",
      "Datos requeridos": "Imagen legible correspondiente a catering.",
      "Botones disponibles": "Acción de cámara o galería: selecciona foto. Ver evidencia: abre el archivo persistido cuando está disponible.",
      "Qué sucede después": "La evidencia se vincula al punto de catering.",
      "Siguiente pantalla": "Checklist pre-vuelo.",
      "Situaciones alternativas": "Si falla la carga, reintenta y verifica que la evidencia quede visible.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.18",
      "title": "Adjuntar evidencia de equipaje",
      "actions": [
        "Comprueba la actividad de equipaje.",
        "Adjunta la imagen de ese punto.",
        "Revisa que el estado quede guardado."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Checklist pre-vuelo → Equipaje",
      "Objetivo": "Documentar el punto de equipaje de la operación.",
      "Qué observa": "Actividad de equipaje y espacio de evidencia cuando se requiere.",
      "Datos requeridos": "Imagen que corresponda al equipaje y resultado de revisión.",
      "Botones disponibles": "Acción de adjuntar: incorpora la evidencia. Ver evidencia: abre la imagen disponible.",
      "Qué sucede después": "El elemento queda con evidencia y puede completarse junto con el resto de la lista.",
      "Siguiente pantalla": "Seguimiento cuando se habilite.",
      "Situaciones alternativas": "Si la evidencia está pendiente o falla, vuelve a ese elemento antes de dar la fase por terminada.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.19",
      "title": "Registrar aeronave y catering listos",
      "actions": [
        "Comprueba que la fase previa esté lista.",
        "Pulsa la acción del hito cuando el hecho ocurra.",
        "Verifica el registro antes de continuar."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Seguimiento",
      "Objetivo": "Marcar el hito conjunto de preparación.",
      "Qué observa": "Avance operativo y acción Aeronave y catering listos.",
      "Datos requeridos": "Operación habilitada y verificación real de aeronave y catering.",
      "Botones disponibles": "Aeronave y catering listos: registra ambos en un mismo hito.",
      "Qué sucede después": "Se registra el avance y aparece la siguiente acción aplicable.",
      "Siguiente pantalla": "Pasajeros llegaron.",
      "Situaciones alternativas": "Si catering o aeronave siguen pendientes, deja el hito abierto y reporta el impedimento si aplica.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.20",
      "title": "Registrar la llegada de pasajeros",
      "actions": [
        "Verifica que los pasajeros llegaron.",
        "Pulsa Pasajeros llegaron cuando esté habilitado.",
        "Comprueba el avance."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Seguimiento",
      "Objetivo": "Registrar que el grupo se presentó.",
      "Qué observa": "Hito Pasajeros llegaron en la secuencia de vuelo.",
      "Datos requeridos": "Operación activa y hito previo completo.",
      "Botones disponibles": "Pasajeros llegaron: registra la presentación de pasajeros.",
      "Qué sucede después": "El avance queda disponible en el seguimiento autorizado.",
      "Siguiente pantalla": "Pasajeros a bordo.",
      "Situaciones alternativas": "Si el grupo aún no llega, mantén la etapa pendiente y reporta una novedad si se requiere.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.21",
      "title": "Registrar pasajeros a bordo",
      "actions": [
        "Verifica el embarque.",
        "Pulsa Pasajeros a bordo.",
        "Comprueba el estado mostrado."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Seguimiento",
      "Objetivo": "Registrar que el embarque terminó.",
      "Qué observa": "Hito Pasajeros a bordo y estado previo de llegada.",
      "Datos requeridos": "Confirmación de embarque de la operación.",
      "Botones disponibles": "Pasajeros a bordo: registra ese avance.",
      "Qué sucede después": "El flujo ofrece el siguiente hito cuando se habilita.",
      "Siguiente pantalla": "Despegue.",
      "Situaciones alternativas": "Si el embarque no está completo, registra el hito después del hecho real.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.22",
      "title": "Registrar despegue",
      "actions": [
        "Registra el hecho cuando sea procedente.",
        "Pulsa Despegue.",
        "Comprueba el estado operativo actualizado."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Seguimiento",
      "Objetivo": "Dejar constancia del inicio en vuelo.",
      "Qué observa": "Hito Despegue disponible según el estado.",
      "Datos requeridos": "Operación en la fase que permite el registro.",
      "Botones disponibles": "Despegue: registra el hito de salida.",
      "Qué sucede después": "La operación puede aparecer como en vuelo en los espacios autorizados.",
      "Siguiente pantalla": "Aterrizaje.",
      "Situaciones alternativas": "Si la acción sigue bloqueada, revisa requisitos o el avance registrado.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.23",
      "title": "Registrar aterrizaje",
      "actions": [
        "Cuando corresponda, pulsa Aterrizaje.",
        "Comprueba que el registro se guardó.",
        "Continúa con la atención al desembarque."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Seguimiento",
      "Objetivo": "Dejar constancia de la llegada de la aeronave.",
      "Qué observa": "Hito Aterrizaje y avance en vuelo.",
      "Datos requeridos": "Operación con despegue registrado y aterrizaje ocurrido.",
      "Botones disponibles": "Aterrizaje: registra el arribo.",
      "Qué sucede después": "El vuelo queda en fase de llegada y puede continuar a desembarque.",
      "Siguiente pantalla": "Pasajeros desembarcaron.",
      "Situaciones alternativas": "Si aún no ocurrió, deja el hito pendiente.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.24",
      "title": "Registrar el desembarque",
      "actions": [
        "Verifica la salida de los pasajeros.",
        "Pulsa Pasajeros desembarcaron.",
        "Revisa si queda abierta la fase final."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Seguimiento",
      "Objetivo": "Cerrar la etapa de pasajeros a bordo.",
      "Qué observa": "Hito Pasajeros desembarcaron.",
      "Datos requeridos": "Desembarque real y hito habilitado.",
      "Botones disponibles": "Pasajeros desembarcaron: registra el fin del desembarque.",
      "Qué sucede después": "Queda disponible el recorrido post-vuelo cuando se cumplen los requisitos.",
      "Siguiente pantalla": "Checklist post-vuelo.",
      "Situaciones alternativas": "Si falta un hito anterior, consulta cuál está pendiente.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.25",
      "title": "Reportar una incidencia",
      "actions": [
        "Abre Reportar problema desde el vuelo.",
        "Describe lo ocurrido y selecciona los campos requeridos.",
        "Adjunta fotos cuando se ofrezca y envía."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Reportar problema / Incidencias",
      "Objetivo": "Informar un problema de una operación a Administración.",
      "Qué observa": "Formulario con vuelo relacionado, descripción y campos de categoría o evidencia según pantalla.",
      "Datos requeridos": "Vuelo relacionado, descripción y otros campos que marque el formulario.",
      "Botones disponibles": "Reportar problema: abre el formulario. Acción de adjuntar: agrega evidencia. Acción de envío: registra la incidencia.",
      "Qué sucede después": "El incidente queda asociado a la operación y puede ser consultado por Administración.",
      "Siguiente pantalla": "Incidencias o detalle del vuelo.",
      "Situaciones alternativas": "Si la carga falla o el vuelo no se reconoce, corrige la selección y comprueba el resultado.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.26",
      "title": "Dar seguimiento a una incidencia",
      "actions": [
        "Abre Incidencias.",
        "Selecciona el reporte del vuelo.",
        "Consulta el estado que se haya actualizado."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Incidencias",
      "Objetivo": "Consultar la situación de un reporte.",
      "Qué observa": "Listado y detalle con estado y seguimiento cuando existen.",
      "Datos requeridos": "Incidencia registrada.",
      "Botones disponibles": "Seleccionar incidencia: abre el detalle. Volver: vuelve a la lista o al vuelo.",
      "Qué sucede después": "Cuando se registra una resolución, el detalle refleja el estado correspondiente.",
      "Siguiente pantalla": "Detalle del vuelo o Incidencias.",
      "Situaciones alternativas": "Si no aparece una resolución, sigue las indicaciones de coordinación. El momento de la resolución depende del caso.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.27",
      "title": "Completar post-vuelo y evidencia de cabina",
      "actions": [
        "Abre la fase después del desembarque.",
        "Revisa cabina y registra las actividades que aparezcan.",
        "Adjunta la foto de Cabina final y revisa que se guardó."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Checklist post-vuelo",
      "Objetivo": "Documentar cómo termina la cabina y los elementos finales del servicio.",
      "Qué observa": "Actividades de cierre y evidencia de cabina final. En móvil puede verse el conjunto de evidencias del servicio.",
      "Datos requeridos": "Resultados de las actividades y evidencia de cabina cuando se exige.",
      "Botones disponibles": "Acción de adjuntar: carga la imagen. Ver evidencia: abre la foto. Actualizar evidencias: vuelve a consultarlas cuando está disponible en móvil.",
      "Qué sucede después": "Queda guardado el avance post-vuelo y se habilitan los pasos restantes cuando corresponda.",
      "Siguiente pantalla": "Reporte final.",
      "Situaciones alternativas": "Si falta una foto requerida o aparece un error, vuelve al elemento señalado.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.28",
      "title": "Enviar el reporte final",
      "actions": [
        "Abre Reporte final cuando aparezca.",
        "Completa la información exigida.",
        "Pulsa Enviar reporte final y comprueba su estado."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Reporte final",
      "Objetivo": "Dejar constancia escrita del servicio.",
      "Qué observa": "Formulario de reporte y estado de las actividades pendientes.",
      "Datos requeridos": "Datos solicitados por el formulario del vuelo.",
      "Botones disponibles": "Enviar reporte final: remite el reporte.",
      "Qué sucede después": "El reporte queda registrado y forma parte de las condiciones de cierre.",
      "Siguiente pantalla": "Finalización de la operación.",
      "Situaciones alternativas": "Si quedan requisitos abiertos, vuelve al elemento pendiente antes de finalizar.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.29",
      "title": "Finalizar la operación de sobrecargo",
      "actions": [
        "Comprueba checklist, evidencias y reporte.",
        "Pulsa Finalizar operación.",
        "Revisa el estado de cierre."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Cierre de operación",
      "Objetivo": "Registrar el fin de la participación de la sobrecargo.",
      "Qué observa": "Acción Finalizar operación cuando la fase y el reporte permiten cerrar.",
      "Datos requeridos": "Requisitos de cierre cumplidos y acción habilitada.",
      "Botones disponibles": "Finalizar operación: registra el cierre de la participación.",
      "Qué sucede después": "La operación se muestra completada cuando se reconoce el cierre.",
      "Siguiente pantalla": "Historial.",
      "Situaciones alternativas": "Si el botón está bloqueado, revisa el motivo mostrado y completa el requisito pendiente.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.30",
      "title": "Consultar historial de vuelos",
      "actions": [
        "Abre Historial.",
        "Elige el servicio por fecha o ruta.",
        "Abre su detalle para revisar tareas, hitos o reporte cuando aparezcan."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Historial / Bitácora",
      "Objetivo": "Recuperar servicios finalizados y sus registros.",
      "Qué observa": "Servicios completados e incidencias. En móvil hay acceso a tareas y reporte del vuelo.",
      "Datos requeridos": "Servicio previo registrado.",
      "Botones disponibles": "Ver tareas y reporte del vuelo: abre el servicio en móvil. Volver: vuelve al listado.",
      "Qué sucede después": "Ves el resultado final del servicio.",
      "Siguiente pantalla": "Historial o Pagos.",
      "Situaciones alternativas": "Si el servicio no aparece, verifica que figure finalizado y que estás en la cuenta correcta.",
      "Estado actual": "Disponible."
    },
    {
      "id": "B.31",
      "title": "Consultar pagos y preparar la próxima jornada",
      "actions": [
        "Abre Pagos y comisiones.",
        "Lee el estado del movimiento si figura.",
        "Abre Disponibilidad para marcar los próximos días."
      ],
      "Usuario": "Sobrecargo",
      "Pantalla": "Pagos y comisiones (móvil) / Disponibilidad",
      "Objetivo": "Consultar el estado económico publicado y volver al calendario.",
      "Qué observa": "Servicios completados, pagos registrados y, en cada fila, concepto, servicio, importe y estado.",
      "Datos requeridos": "Ninguno para consultar. Fecha y estado para actualizar el calendario.",
      "Botones disponibles": "Pagos: abre el listado móvil. Disponibilidad: vuelve al calendario.",
      "Qué sucede después": "Puedes identificar un pago pendiente si el registro lo indica y planificar la siguiente jornada.",
      "Siguiente pantalla": "Disponibilidad.",
      "Situaciones alternativas": "Si no existe un movimiento, la pantalla por sí sola no acredita depósito ni fecha de pago. Comprobantes y reclamaciones desde web quedan sin verificar.",
      "Estado actual": "Disponible en móvil para consulta."
    },
    {
      "id": "C.01",
      "title": "Abrir el registro de operador",
      "actions": [
        "Abre la plataforma web.",
        "Entra al acceso de operación y abre el registro.",
        "Elige Operador y pulsa Continuar →."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Acceso de operación → Rol de acceso (web)",
      "Objetivo": "Comenzar el alta de la empresa.",
      "Qué observa": "Acceso de operación y opciones de rol del registro.",
      "Datos requeridos": "Rol Operador.",
      "Botones disponibles": "Operador: selecciona el perfil. Continuar →: abre la captura de empresa.",
      "Qué sucede después": "Se abre el registro empresarial.",
      "Siguiente pantalla": "Empresa y representante legal.",
      "Situaciones alternativas": "La gestión completa equivalente en móvil queda sin verificar. Usa web para este recorrido.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.02",
      "title": "Capturar los datos de empresa",
      "actions": [
        "Captura nombre comercial y razón social.",
        "Indica teléfono y correo de empresa.",
        "Verifica los datos antes de pasar al representante."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Empresa y representante legal → Empresa",
      "Objetivo": "Identificar la organización que ofrecerá aeronaves.",
      "Qué observa": "Campos de nombre comercial, razón social, contacto y apartados del representante.",
      "Datos requeridos": "Nombre comercial, razón social, teléfono y correo de empresa.",
      "Botones disponibles": "Campos del formulario: permiten capturar y corregir. Control de sección: cambia al apartado del representante cuando se ofrece.",
      "Qué sucede después": "La empresa queda asociada al registro que se está preparando.",
      "Siguiente pantalla": "Representante legal.",
      "Situaciones alternativas": "Si la denominación difiere del acta, verifica cuál corresponde al campo razón social.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.03",
      "title": "Capturar al representante legal",
      "actions": [
        "Captura nombre y los datos de contacto solicitados.",
        "Completa nacimiento si lo pide el formulario.",
        "Registra la identificación con la guía que se presenta."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Empresa y representante legal → Representante",
      "Objetivo": "Identificar a la persona responsable del alta.",
      "Qué observa": "Campos personales y apartado de identificación del representante.",
      "Datos requeridos": "Datos del representante e identificación admitida, incluida INE según el recorrido web.",
      "Botones disponibles": "Controles de captura: incorporan la identificación. Continuar →: avanza tras validar el paso.",
      "Qué sucede después": "Se abre el formulario de credenciales.",
      "Siguiente pantalla": "Correo / Contraseña.",
      "Situaciones alternativas": "Si la imagen o los datos no pasan la revisión del formulario, corrígelos antes de avanzar.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.04",
      "title": "Crear la cuenta e iniciar sesión",
      "actions": [
        "Captura correo y contraseña.",
        "Pulsa Crear usuario.",
        "Vuelve al acceso de operación e inicia sesión con la cuenta creada."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Correo / Contraseña → Acceso de operación",
      "Objetivo": "Obtener acceso al expediente de empresa.",
      "Qué observa": "Formulario de credenciales y mensaje de resultado del alta.",
      "Datos requeridos": "Correo y contraseña admitidos.",
      "Botones disponibles": "Crear usuario: envía el alta. Iniciar sesión: abre el acceso o valida credenciales según la pantalla.",
      "Qué sucede después": "Se accede al portal del operador cuando se cumplen las condiciones de acceso.",
      "Siguiente pantalla": "Inicio / Empresa.",
      "Situaciones alternativas": "Si el registro se muestra incompleto, corrige la causa antes de repetir. La validación empresarial se revisa dentro del portal.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.05",
      "title": "Completar datos corporativos y fiscales",
      "actions": [
        "Abre Empresa.",
        "Revisa razón social y completa datos fiscales y operativos solicitados.",
        "Pulsa Guardar cambios."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Empresa",
      "Objetivo": "Preparar los datos que revisará Administración.",
      "Qué observa": "Perfil empresarial, datos fiscales, base, expediente y estado.",
      "Datos requeridos": "Datos que pida la ficha, como información fiscal, dirección y base operativa.",
      "Botones disponibles": "Guardar cambios: registra las modificaciones de la ficha.",
      "Qué sucede después": "Los datos aparecen actualizados en Empresa.",
      "Siguiente pantalla": "Documentación fiscal.",
      "Situaciones alternativas": "Si hay observaciones, abre el apartado señalado y corrige la información específica.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.06",
      "title": "Cargar la constancia fiscal",
      "actions": [
        "Abre la sección fiscal.",
        "Selecciona la constancia en el formato permitido.",
        "Pulsa Guardar constancia."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Empresa → Constancia de situación fiscal",
      "Objetivo": "Acreditar los datos fiscales ante la revisión.",
      "Qué observa": "Espacio para adjuntar la constancia y estado del documento.",
      "Datos requeridos": "Constancia de situación fiscal en PDF o imagen, según lo admitido.",
      "Botones disponibles": "Selector de archivo: adjunta constancia. Guardar constancia: registra el documento.",
      "Qué sucede después": "El archivo aparece asociado al expediente.",
      "Siguiente pantalla": "Documentos legales.",
      "Situaciones alternativas": "Si el archivo no se acepta, verifica tipo, legibilidad y mensaje del formulario.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.07",
      "title": "Cargar el expediente legal",
      "actions": [
        "Abre el renglón del documento.",
        "Selecciona su archivo y completa los datos que pida.",
        "Pulsa Guardar y repite para los documentos aplicables."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Empresa → Documentación",
      "Objetivo": "Reunir los documentos de empresa y representante.",
      "Qué observa": "Filas para acta constitutiva, poder, identificación, domicilio fiscal y permiso si aplica.",
      "Datos requeridos": "Acta constitutiva, poder e identificación del representante, comprobante de domicilio fiscal y permiso operativo o documentación aeronáutica cuando aplique.",
      "Botones disponibles": "Selector de archivo: adjunta. Guardar: registra el documento correspondiente.",
      "Qué sucede después": "El expediente refleja archivos guardados y faltantes.",
      "Siguiente pantalla": "Revisión de empresa.",
      "Situaciones alternativas": "Si hay un faltante, completa su fila. Cuando exista observación, corrige en el elemento señalado.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.08",
      "title": "Enviar empresa a revisión",
      "actions": [
        "Comprueba los datos y documentos requeridos.",
        "Pulsa Enviar empresa a revision cuando se habilite.",
        "Regresa a Empresa después para consultar el estado y las observaciones."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Empresa → Revisión",
      "Objetivo": "Solicitar la validación administrativa del expediente.",
      "Qué observa": "Estatus, advertencias y observaciones de la empresa.",
      "Datos requeridos": "Expediente con los requisitos que indique la pantalla.",
      "Botones disponibles": "Enviar empresa a revision: remite el expediente. Guardar cambios: conserva correcciones.",
      "Qué sucede después": "Administración puede revisar el expediente. El portal muestra el resultado cuando se registra.",
      "Siguiente pantalla": "Empresa / Aeronaves.",
      "Situaciones alternativas": "Si se requieren correcciones, atiéndelas y vuelve a enviar cuando corresponda. La publicación también depende de la aeronave.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.09",
      "title": "Abrir el asistente de alta de aeronave",
      "actions": [
        "Abre Aeronaves o el acceso de alta desde Empresa.",
        "Pulsa Agregar aeronave cuando aparezca.",
        "Abre General."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Aeronaves / Empresa",
      "Objetivo": "Crear el registro de una unidad de flota.",
      "Qué observa": "Listado de aeronaves y estado de las ya registradas.",
      "Datos requeridos": "Ninguno para abrir. Cuenta de operador con acceso al alta.",
      "Botones disponibles": "Agregar aeronave: inicia el asistente.",
      "Qué sucede después": "Se abre la captura de la nueva aeronave.",
      "Siguiente pantalla": "General.",
      "Situaciones alternativas": "Si el alta está bloqueada, consulta el estado corporativo y el motivo mostrado.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.10",
      "title": "Identificar la aeronave",
      "actions": [
        "Indica fabricante y modelo.",
        "Escribe la matrícula.",
        "Selecciona tipo y aeropuerto base, y completa los demás campos exigidos.",
        "Avanza al siguiente apartado."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Alta de aeronave → General",
      "Objetivo": "Registrar la identidad y base de la unidad.",
      "Qué observa": "Campos de fabricante, modelo, matrícula, tipo y base, además de características solicitadas.",
      "Datos requeridos": "Fabricante, modelo, matrícula, tipo, base y datos adicionales marcados.",
      "Botones disponibles": "Selector de base: busca y elige aeropuerto. Continuar →: abre Operación. ← Anterior: vuelve al apartado previo.",
      "Qué sucede después": "Los datos identifican la aeronave en el expediente.",
      "Siguiente pantalla": "Operación.",
      "Situaciones alternativas": "Si la matrícula o el campo requerido es inválido, corrige antes de enviar.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.11",
      "title": "Capturar capacidad y operación",
      "actions": [
        "Captura capacidad real de pasajeros.",
        "Completa cobertura y características operativas solicitadas.",
        "Indica costos base donde corresponda y avanza."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Alta de aeronave → Operación",
      "Objetivo": "Definir qué viajes podría atender la aeronave.",
      "Qué observa": "Capacidad, cobertura y costos base que ofrece el formulario.",
      "Datos requeridos": "Plazas, cobertura y datos operativos que exija el formulario.",
      "Botones disponibles": "Controles de capacidad y cobertura: definen la oferta. Continuar →: abre Galería.",
      "Qué sucede después": "Los datos quedan en el resumen de alta.",
      "Siguiente pantalla": "Galería.",
      "Situaciones alternativas": "Si falta capacidad o un dato obligatorio, el formulario solicita corregirlo.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.12",
      "title": "Añadir fotos y servicios",
      "actions": [
        "Selecciona la imagen principal.",
        "Agrega las fotos de cabina o asientos que correspondan.",
        "Registra las amenidades efectivamente ofrecidas."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Alta de aeronave → Galería",
      "Objetivo": "Mostrar a los clientes la aeronave y sus servicios publicados.",
      "Qué observa": "Imagen principal, espacios para fotos de cabina y asientos, y amenidades.",
      "Datos requeridos": "Imágenes de la unidad y servicios aplicables.",
      "Botones disponibles": "Controles de imagen: seleccionan fotografías. Controles de amenidades: actualizan servicios. Continuar →: abre Documentos.",
      "Qué sucede después": "La galería y los servicios pasan al resumen.",
      "Siguiente pantalla": "Documentos.",
      "Situaciones alternativas": "Si falla un archivo, revisa el formato y vuelve a cargarlo.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.13",
      "title": "Adjuntar documentos de la aeronave",
      "actions": [
        "Adjunta cada documento requerido.",
        "Captura fechas de vigencia en los que las soliciten.",
        "Revisa faltantes antes de avanzar."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Alta de aeronave → Documentos",
      "Objetivo": "Completar el expediente de la unidad.",
      "Qué observa": "Categorías como aeronavegabilidad, matrícula, seguro, mantenimiento y bitácora.",
      "Datos requeridos": "Documentos de aeronave, fechas de vigencia cuando se pidan y archivo admitido.",
      "Botones disponibles": "Selector de documento: adjunta por categoría. Continuar →: abre Revisión.",
      "Qué sucede después": "El resumen refleja el expediente cargado.",
      "Siguiente pantalla": "Revisión.",
      "Situaciones alternativas": "Si falta un documento exigido o está vencido, corrige antes de presentar el registro.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.14",
      "title": "Guardar y seguir la aprobación de la aeronave",
      "actions": [
        "Revisa los apartados del resumen.",
        "Pulsa Registrar aeronave en el alta o Guardar cambios al editar.",
        "Vuelve al listado y abre su estado."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Alta → Revisión / Aeronaves",
      "Objetivo": "Enviar el registro y consultar su situación.",
      "Qué observa": "Resumen, estado documental y estado comercial u operativo de la unidad.",
      "Datos requeridos": "Datos obligatorios y documentos de la unidad.",
      "Botones disponibles": "Registrar aeronave: guarda el alta. Guardar cambios: actualiza una unidad registrada.",
      "Qué sucede después": "La aeronave aparece en la flota. El estado puede mostrar borrador, revisión, cambios solicitados o aprobación, según el caso.",
      "Siguiente pantalla": "Aeronaves → detalle.",
      "Situaciones alternativas": "Si se requieren cambios, abre observaciones y corrige. La aprobación, la activación comercial y la disponibilidad son condiciones distintas.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.15",
      "title": "Configurar costos base",
      "actions": [
        "Abre Costos.",
        "Identifica la fila de la aeronave y revisa las columnas.",
        "Captura los importes aplicables y guarda la fila."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Costos",
      "Objetivo": "Mantener los importes operativos de la flota.",
      "Qué observa": "Matriz por aeronave y campos editables de costos.",
      "Datos requeridos": "Aeronave e importes correspondientes a los rubros de la matriz.",
      "Botones disponibles": "Acción de guardar en la fila: actualiza los costos de esa aeronave.",
      "Qué sucede después": "La matriz refleja los importes guardados.",
      "Siguiente pantalla": "Aeronaves o Pagos.",
      "Situaciones alternativas": "Si el valor no se acepta, revisa el formato. La cotización del cliente se consulta en su propio recorrido.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.16",
      "title": "Revisar suscripción, pendientes y renovaciones",
      "actions": [
        "Abre Pagos y selecciona Aeronaves.",
        "Elige la unidad y verifica estado y próximo cobro.",
        "Si existe una acción pendiente, sigue el pago o renovación que muestre el detalle y vuelve a comprobar el resultado."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Pagos → Aeronaves / Pagos pendientes",
      "Objetivo": "Comprobar la condición comercial de cada unidad.",
      "Qué observa": "Suscripción, estado, próximos cobros, renovación y pagos pendientes cuando hay registros.",
      "Datos requeridos": "Unidad seleccionada y medio de pago si inicia un cobro.",
      "Botones disponibles": "Aeronaves y Pagos pendientes: cambian la vista. Ver: abre el detalle cuando se muestra. Acción principal de la fila: abre el paso comercial habilitado.",
      "Qué sucede después": "El portal refleja el estado cuando se reconoce el trámite.",
      "Siguiente pantalla": "Pagos o Aeronaves.",
      "Situaciones alternativas": "Si persiste un trámite pendiente, verifica antes de repetir el cobro. La oferta también requiere aptitud y disponibilidad.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.17",
      "title": "Consultar calendario de flota",
      "actions": [
        "Abre Disponibilidad.",
        "Ubica la aeronave en su fila.",
        "Navega a la semana del vuelo y selecciona la fecha o celda para revisar el periodo."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Disponibilidad → Disponibilidad visual de la flota",
      "Objetivo": "Identificar periodos libres, bloqueados u ocupados.",
      "Qué observa": "Calendario semanal por aeronave y agenda de actividad.",
      "Datos requeridos": "Aeronave y periodo a consultar.",
      "Botones disponibles": "Controles de semana: mueven el calendario. Celda de calendario: abre el periodo.",
      "Qué sucede después": "Puedes comprobar la situación del intervalo.",
      "Siguiente pantalla": "Bloqueo operativo o Agenda operacional.",
      "Situaciones alternativas": "Si la unidad está inactiva, oculta o en revisión, consulta su ficha de Aeronaves para verificar elegibilidad.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.18",
      "title": "Bloquear un intervalo o mantenimiento",
      "actions": [
        "Selecciona la aeronave.",
        "Indica inicio, fin y motivo. Elige mantenimiento si aparece y corresponde.",
        "Pulsa Guardar bloqueo y revisa el calendario."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Disponibilidad → Bloqueo operativo",
      "Objetivo": "Retirar la aeronave de la oferta durante un periodo.",
      "Qué observa": "Formulario con unidad, fechas, horario y motivo o tipo aplicable.",
      "Datos requeridos": "Unidad, intervalo y motivo o tipo solicitado.",
      "Botones disponibles": "Guardar bloqueo: registra el periodo.",
      "Qué sucede después": "La agenda y el calendario reflejan el bloqueo guardado.",
      "Siguiente pantalla": "Agenda operacional.",
      "Situaciones alternativas": "Si el intervalo es inválido o entra en conflicto, corrige el dato mostrado. Para un estado general de mantenimiento consulta también Aeronaves.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.19",
      "title": "Liberar un periodo",
      "actions": [
        "Busca el bloqueo de la aeronave.",
        "Comprueba el periodo.",
        "Pulsa Liberar si corresponde y verifica el cambio."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Disponibilidad → Agenda operacional",
      "Objetivo": "Reabrir un intervalo que ya puede ofrecerse.",
      "Qué observa": "Bloqueos de agenda y acción disponible por registro.",
      "Datos requeridos": "Bloqueo elegible para liberación.",
      "Botones disponibles": "Liberar: quita el bloqueo seleccionado.",
      "Qué sucede después": "La agenda refleja la liberación y otras condiciones vigentes siguen determinando si queda disponible.",
      "Siguiente pantalla": "Calendario o Solicitudes.",
      "Situaciones alternativas": "Si el botón no aparece, consulta si la restricción está ligada a otra operación o estado.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.20",
      "title": "Abrir el aviso de nueva solicitud",
      "actions": [
        "Abre la campana o el centro de alertas.",
        "Selecciona la nueva solicitud.",
        "Si no localizas el aviso, entra directamente a Pendientes."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Inicio / Centro de alertas → Solicitudes",
      "Objetivo": "Identificar una consulta asignada a la empresa.",
      "Qué observa": "Campana, contador y avisos de solicitud para el proveedor elegible.",
      "Datos requeridos": "Solicitud dirigida al proveedor.",
      "Botones disponibles": "Campana: abre avisos. Abrir aviso: lleva al detalle. Pendientes: filtra la bandeja.",
      "Qué sucede después": "Se muestra el expediente que corresponde a la solicitud elegida.",
      "Siguiente pantalla": "Solicitud → Detalle.",
      "Situaciones alternativas": "Avisos nativos o sonido dependen del navegador. La entrega autenticada en producción queda por comprobar.",
      "Estado actual": "Disponible en web; entrega en producción no verificada."
    },
    {
      "id": "C.21",
      "title": "Revisar itinerario, pasajeros y disponibilidad",
      "actions": [
        "Compara ruta y horario con el calendario.",
        "Comprueba plazas y cobertura.",
        "Revisa los datos del cliente que el detalle haga visibles y decide si puedes operar."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Solicitudes → Detalle",
      "Objetivo": "Decidir si la empresa puede atender la operación.",
      "Qué observa": "Ruta, tramos, fecha, aeronave, cantidad de pasajeros y otros datos que se muestran según estado y permisos.",
      "Datos requeridos": "Solicitud seleccionada y disponibilidad real de la unidad.",
      "Botones disponibles": "Tarjeta de solicitud: abre detalle. Aceptar y Rechazar: presentan las decisiones cuando se habilitan.",
      "Qué sucede después": "Quedas listo para decidir. El alcance de datos personales del cliente depende de la ficha autorizada.",
      "Siguiente pantalla": "Aceptar o Rechazar.",
      "Situaciones alternativas": "Si falta un dato indispensable, revisa el detalle y el canal de apoyo antes de avanzar.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.22",
      "title": "Aceptar la solicitud",
      "actions": [
        "Selecciona la solicitud.",
        "Pulsa Aceptar.",
        "Verifica el mensaje y búscala en Coordinación."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Solicitudes → Pendientes",
      "Objetivo": "Comunicar que el operador puede atender la solicitud.",
      "Qué observa": "Estado pendiente y acción Aceptar cuando procede.",
      "Datos requeridos": "Solicitud pendiente autorizada para ese proveedor.",
      "Botones disponibles": "Aceptar: registra la decisión comercial.",
      "Qué sucede después": "La solicitud avanza a coordinación. El cliente consulta el cambio y la acción comercial de su reserva.",
      "Siguiente pantalla": "Solicitudes → Coordinación.",
      "Situaciones alternativas": "Si la disponibilidad cambió o el botón está bloqueado, atiende el motivo mostrado.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.23",
      "title": "Rechazar una solicitud inviable",
      "actions": [
        "Comprueba la solicitud seleccionada.",
        "Pulsa Rechazar cuando corresponda.",
        "Consulta el registro en Archivadas."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Solicitudes → Pendientes",
      "Objetivo": "Registrar que la empresa no atenderá esa solicitud.",
      "Qué observa": "Botón Rechazar en solicitudes elegibles.",
      "Datos requeridos": "Solicitud pendiente autorizada para ese proveedor.",
      "Botones disponibles": "Rechazar: registra la decisión. Archivadas: abre los registros rechazados.",
      "Qué sucede después": "La solicitud se archiva para ese proveedor y puede dirigirse a otro proveedor elegible.",
      "Siguiente pantalla": "Archivadas o Pendientes.",
      "Situaciones alternativas": "La edición libre de la propuesta comercial en este flujo queda sin verificar.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.24",
      "title": "Seguir firma, pago y confirmación",
      "actions": [
        "Abre la solicitud aceptada en Coordinación.",
        "Revisa el estado del contrato y pago.",
        "Cuando aparezca Vuelo confirmado, abre el aviso o el detalle y revisa la acción de liberación."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Solicitudes → Coordinación",
      "Objetivo": "Identificar cuándo avanzó la reserva comercial.",
      "Qué observa": "Estados de contrato, pago y vuelo cuando el registro los publica.",
      "Datos requeridos": "Reserva aceptada y datos de avance registrados.",
      "Botones disponibles": "Coordinación: filtra casos en curso. Aviso Vuelo confirmado: abre el detalle. Acción de liberación: abre la preparación cuando procede.",
      "Qué sucede después": "El proveedor definitivo puede recibir el aviso al acreditarse pago y confirmación del vuelo.",
      "Siguiente pantalla": "Liberación operativa.",
      "Situaciones alternativas": "Contrato pendiente, pago pendiente y confirmación requieren estados distintos. Consulta el expediente si el aviso tarda.",
      "Estado actual": "Disponible en web; entrega en producción no verificada."
    },
    {
      "id": "C.25",
      "title": "Confirmar disponibilidad real y mantenimiento",
      "actions": [
        "Abre Liberación operativa desde la solicitud.",
        "Comprueba la aeronave real, mantenimiento y alcance de ruta.",
        "Registra cada confirmación de la sección antes de avanzar."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Liberación operativa → Aeronave",
      "Objetivo": "Verificar que la aeronave pueda cubrir el itinerario completo.",
      "Qué observa": "Datos de la unidad y validaciones de disponibilidad, mantenimiento y cobertura.",
      "Datos requeridos": "Unidad y confirmaciones operativas aplicables.",
      "Botones disponibles": "Controles de confirmación: registran cada requisito. Avance de sección: abre Tripulación.",
      "Qué sucede después": "La sección refleja su estado y requisitos pendientes.",
      "Siguiente pantalla": "Tripulación o cambio de aeronave.",
      "Situaciones alternativas": "Si la aeronave no puede operar, usa el cambio habilitado o registra el impedimento.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.26",
      "title": "Cambiar aeronave operativa si procede",
      "actions": [
        "Abre la opción de cambiar aeronave.",
        "Elige una alternativa ofrecida.",
        "Revisa sus datos y pulsa Confirmar cambio."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Liberación operativa → Cambiar aeronave operativa",
      "Objetivo": "Proponer una unidad elegible para atender la operación.",
      "Qué observa": "Selector de aeronaves y resumen de cambio cuando se habilita.",
      "Datos requeridos": "Aeronave alternativa habilitada.",
      "Botones disponibles": "Cambiar aeronave operativa: abre selector. Confirmar cambio: registra la alternativa. Cancelar: cierra sin aplicar la selección.",
      "Qué sucede después": "La sección refleja la unidad seleccionada si se acepta el cambio.",
      "Siguiente pantalla": "Liberación operativa → Aeronave.",
      "Situaciones alternativas": "Si faltan alternativas o hay bloqueo, registra la incidencia o solicita apoyo.",
      "Estado actual": "Parcialmente disponible; depende de operación."
    },
    {
      "id": "C.27",
      "title": "Validar la tripulación técnica",
      "actions": [
        "Revisa las asignaciones técnicas.",
        "Confirma disponibilidad, horarios y documentación operativa donde se solicite.",
        "Continúa cuando la sección lo permita."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Liberación operativa → Tripulación",
      "Objetivo": "Confirmar quién opera la aeronave y si cumple las condiciones.",
      "Qué observa": "Requisitos de capitán, copiloto, disponibilidad, horarios y documentos.",
      "Datos requeridos": "Confirmaciones de tripulación técnica, horarios y documentos.",
      "Botones disponibles": "Controles de validación: registran cada requisito. Acción de apoyo: canaliza un faltante cuando se ofrece.",
      "Qué sucede después": "La sección refleja si está confirmada, pendiente o requiere coordinación.",
      "Siguiente pantalla": "Permisos y servicios en tierra.",
      "Situaciones alternativas": "La asignación de la sobrecargo corresponde a Administración en este recorrido. Escala los faltantes de coordinación cuando aplique.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.28",
      "title": "Validar permisos y asistencia en tierra",
      "actions": [
        "Verifica cada requisito del vuelo.",
        "Registra sus confirmaciones en la sección.",
        "Continúa al alistamiento final."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Liberación operativa → Permisos, slots y handling",
      "Objetivo": "Comprobar que la operación cuenta con los requisitos de salida.",
      "Qué observa": "Estado de permisos, franjas horarias aeroportuarias y servicios en tierra.",
      "Datos requeridos": "Estado de permisos, franjas y servicios en tierra requeridos.",
      "Botones disponibles": "Controles de validación: registran el estado de cada apartado. Acción de avance: lleva al siguiente paso.",
      "Qué sucede después": "El portal refleja despacho confirmado o en proceso.",
      "Siguiente pantalla": "Aeronave lista.",
      "Situaciones alternativas": "Si un servicio está pendiente, deja el requisito abierto y atiende el impedimento.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.29",
      "title": "Validar combustible y alistamiento final",
      "actions": [
        "Confirma el abastecimiento y alistamiento.",
        "Verifica documentos y bitácora aplicables.",
        "Revisa los pendientes de la liberación."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Liberación operativa → Aeronave lista",
      "Objetivo": "Comprobar que la unidad esté preparada para la salida.",
      "Qué observa": "Requisitos finales, combustible, documentos y bitácora cuando corresponda.",
      "Datos requeridos": "Confirmaciones de combustible, documentos y preparación de la unidad.",
      "Botones disponibles": "Controles de cada requisito: actualizan el estado. Acción de avance: abre el resumen.",
      "Qué sucede después": "El portal indica si la aeronave queda lista o qué falta.",
      "Siguiente pantalla": "Confirmación final.",
      "Situaciones alternativas": "Si una comprobación queda pendiente, regístrala solo cuando pueda confirmarse.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.30",
      "title": "Reportar impedimento o solicitar apoyo",
      "actions": [
        "Abre la opción aplicable.",
        "Describe el impedimento y completa los datos solicitados.",
        "Envía y revisa el estado en la ficha."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Liberación operativa → Incidencia operativa",
      "Objetivo": "Escalar lo que impide preparar o liberar la operación.",
      "Qué observa": "Opciones de incidencia y apoyo según el vuelo.",
      "Datos requeridos": "Operación y descripción, más los campos que pida la opción.",
      "Botones disponibles": "Acción de solicitar apoyo: canaliza el problema. Acción de enviar incidencia: registra el impedimento.",
      "Qué sucede después": "El caso queda vinculado al vuelo y el portal refleja el pendiente aplicable.",
      "Siguiente pantalla": "Liberación o Incidencias.",
      "Situaciones alternativas": "Si el impedimento bloquea el vuelo, atiende la resolución antes de confirmar la liberación.",
      "Estado actual": "Disponible en web según el vuelo."
    },
    {
      "id": "C.31",
      "title": "Confirmar la liberación operativa",
      "actions": [
        "Revisa el resumen completo.",
        "Pulsa Confirmar liberacion operativa cuando se habilite.",
        "Comprueba el estado final de la liberación."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Liberación operativa → Confirmación final",
      "Objetivo": "Registrar que la operación está preparada desde el proveedor.",
      "Qué observa": "Resumen de aeronave, tripulación, permisos y alistamiento. Puede señalar Lista o Bloqueada.",
      "Datos requeridos": "Requisitos de la operación confirmados y bloqueos atendidos.",
      "Botones disponibles": "Confirmar liberacion operativa: envía la confirmación. Volver a Solicitudes: regresa a la bandeja.",
      "Qué sucede después": "La operación registra la liberación cuando procede.",
      "Siguiente pantalla": "Operaciones / Tracking.",
      "Situaciones alternativas": "Si está bloqueada, regresa a la sección señalada y completa su requisito.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.32",
      "title": "Consultar el vuelo programado o en curso",
      "actions": [
        "Abre Operaciones.",
        "Selecciona el vuelo por ruta o fecha.",
        "Consulta su último evento para identificar salida, avance o llegada."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Operaciones / Tracking",
      "Objetivo": "Ver los avances registrados del vuelo.",
      "Qué observa": "Vuelos programados, detalle seleccionado y eventos, con etapas como preparación, en ruta, demora o finalización según los datos.",
      "Datos requeridos": "Operación habilitada para el proveedor.",
      "Botones disponibles": "Tarjeta de vuelo: abre detalle. Solicitudes → Tracking: permite localizar los casos de seguimiento que correspondan.",
      "Qué sucede después": "Los hitos registrados aparecen en la ficha conforme se actualiza.",
      "Siguiente pantalla": "Operaciones o Incidencias.",
      "Situaciones alternativas": "Aterrizar y cerrar el servicio son momentos distintos. El operador consulta los eventos publicados y sus incidencias.",
      "Estado actual": "Disponible en web."
    },
    {
      "id": "C.33",
      "title": "Consultar incidencias y cierre",
      "actions": [
        "Si hubo una incidencia, abre su ficha y revisa el estado.",
        "Cuando el vuelo figure finalizado, abre Historial y selecciona la operación.",
        "Consulta los eventos y el resumen disponibles."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Incidencias / Operaciones / Historial",
      "Objetivo": "Revisar novedades y recuperar el resultado final.",
      "Qué observa": "Incidencias vinculadas, estados operativos y vuelos finalizados.",
      "Datos requeridos": "Incidencia u operación previamente registrada.",
      "Botones disponibles": "Tarjeta de incidencia: abre su ficha. Tarjeta de operación: abre el detalle histórico.",
      "Qué sucede después": "El operador conserva acceso al historial que corresponda a su empresa.",
      "Siguiente pantalla": "Pagos → Liquidaciones.",
      "Situaciones alternativas": "Si figura aterrizado o en cierre, revisa el avance. Una acción autónoma de cierre final desde el portal del proveedor queda sin verificar.",
      "Estado actual": "Disponible en web para consulta."
    },
    {
      "id": "C.34",
      "title": "Consultar la liquidación y volver a ofrecer flota",
      "actions": [
        "Abre Liquidaciones y ubica el vuelo si hay un registro.",
        "Revisa importe y estado. Consulta Pagos pendientes o Historial si aplica.",
        "Abre Disponibilidad y verifica los siguientes intervalos de la aeronave."
      ],
      "Usuario": "Proveedor",
      "Pantalla": "Pagos → Liquidaciones / Disponibilidad",
      "Objetivo": "Consultar el resultado económico y preparar la siguiente operación.",
      "Qué observa": "Liquidaciones y estados publicados, pagos pendientes e historial. En Disponibilidad se mantiene la agenda.",
      "Datos requeridos": "Operación para consulta; unidad y fechas para revisar agenda.",
      "Botones disponibles": "Liquidaciones, Pagos pendientes e Historial: cambian de vista. Disponibilidad: abre el calendario. Liberar: quita un bloqueo elegible.",
      "Qué sucede después": "Puedes comprobar el registro económico y gestionar los próximos periodos de la unidad.",
      "Siguiente pantalla": "Disponibilidad o Pendientes.",
      "Situaciones alternativas": "Una liquidación visible acredita el estado mostrado. La fecha de depósito y su ejecución automática quedan sin verificar.",
      "Estado actual": "Disponible en web para consulta."
    }
  ],
  "timeline": [
    [
      "1. Búsqueda",
      "Cliente, en Reservar, elige Toluca, Los Cabos, fecha, hora y cuatro pasajeros. Compara aeronaves y envía la solicitud.",
      "El cliente abre el registro en Mis vuelos. El proveedor elegible tiene la nueva solicitud en Pendientes y en su centro de alertas cuando se entrega el aviso."
    ],
    [
      "2. Respuesta",
      "Proveedor, en Solicitudes, comprueba fechas, plazas y cobertura y pulsa Aceptar.",
      "El proveedor encuentra el caso en Coordinación. El cliente consulta el cambio y el acceso al contrato cuando se habilita."
    ],
    [
      "3. Firma",
      "Cliente, en Contrato, verifica condiciones y firma.",
      "El cliente recupera el estado de la firma y continúa al pago. El operador sigue el avance en Coordinación cuando se publica."
    ],
    [
      "4. Pago",
      "Cliente, en Pago, completa la autorización y comprueba el resultado en su ficha.",
      "Se habilita Flight Brief tras la confirmación del pago. El proveedor definitivo recibe el aviso de Vuelo confirmado cuando se acreditan ambas condiciones."
    ],
    [
      "5. Liberación",
      "Proveedor, en Liberación operativa, confirma aeronave, tripulación técnica, permisos, asistencia en tierra y alistamiento.",
      "La liberación queda registrada cuando se cumplen las condiciones. La preparación puede continuar junto con la coordinación de sobrecargo."
    ],
    [
      "6. Asignación",
      "Administración coordina el servicio y asigna a la sobrecargo. Ella abre el aviso, lee las condiciones y pulsa Confirmar vuelo.",
      "Administración consulta su respuesta. La sobrecargo ve preparación y siguiente acción en su propio vuelo."
    ],
    [
      "7. Presentación",
      "Cliente abre Flight Brief para confirmar punto y hora. Sobrecargo consulta su propia presentación, registra llegada y verifica cabina, catering y equipaje.",
      "El proveedor consulta los datos de su operación. Cada perfil ve el avance que le corresponde."
    ],
    [
      "8. Servicio",
      "Sobrecargo registra aeronave y catering listos, llegada de pasajeros, abordaje, despegue, aterrizaje y desembarque.",
      "Proveedor y cliente consultan sus respectivas vistas. Si hay una incidencia, la sobrecargo puede registrarla y Administración dar seguimiento. El proveedor consulta lo que figure en su portal."
    ],
    [
      "9. Cierre",
      "Sobrecargo completa post-vuelo, adjunta evidencia, envía reporte y usa Finalizar operación al habilitarse. Administración consulta el cierre o interviene si hay una excepción.",
      "El cliente abre el estado final cuando se publique. El proveedor consulta la operación finalizada en su historial."
    ],
    [
      "10. Consulta posterior",
      "Cliente conserva documentos y puede cotizar otro viaje. Sobrecargo abre Historial y Pagos en móvil. Proveedor consulta Historial, Liquidaciones y Disponibilidad.",
      "Cada participante dispone de la información que corresponde a su rol. La liquidación o pago se consulta cuando existe un registro."
    ]
  ]
};
