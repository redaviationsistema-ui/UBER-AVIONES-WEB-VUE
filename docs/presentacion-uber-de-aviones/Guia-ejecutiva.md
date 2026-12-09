# Uber de Aviones
## Guía ejecutiva de uso y operación

**Audiencia:** Dirección General, inversionistas y socios comerciales.  
**Corte de revisión:** 18 de noviembre de 2026.  
**Alcance:** recorrido de los perfiles Cliente, Sobrecargo y Proveedor, con referencias a web y móvil. Las pantallas, condiciones y acciones descritas corresponden a la versión revisada. Los casos se explican con itinerarios ilustrativos y una captura documentada del simulador. La disponibilidad en producción de cada integración requiere comprobación con cuentas autorizadas.

---

## 1. Introducción | Diapositivas 1–3

### 1.1 Qué es y qué servicio ofrece

Uber de Aviones es una plataforma para cotizar y solicitar vuelos privados. El viajero define su itinerario, compara aeronaves y sigue su reserva. El operador aporta la flota y verifica que pueda atenderla. La sobrecargo recibe su asignación y documenta la preparación, el servicio y el cierre de su participación. El equipo administrativo coordina la asignación y atiende excepciones.

La plataforma reúne pasos que habitualmente se coordinan por separado: consulta de aeronaves, disponibilidad, aceptación comercial, firma, cobro, preparación, seguimiento y cierre.

### 1.2 Modelo de negocio visible para los participantes

| Relación | Qué ocurre |
|---|---|
| Cliente → plataforma | Puede contar con una cotización gratuita según el estado de su cuenta. El acceso comercial contempla planes de membresía. La reserva tiene su propio importe y proceso de pago. |
| Cliente → operación | El importe del vuelo se consulta en la cotización y se revisa en el resumen de pago. Pueden aparecer componentes de tarifa, cargos administrativos y del medio de pago según el caso. |
| Proveedor → plataforma | El operador administra la participación comercial de sus aeronaves. El portal contempla suscripciones por aeronave, pagos y renovaciones, además de la revisión operativa y documental aplicable. |
| Operación → proveedor y sobrecargo | El proveedor dispone de una vista de liquidaciones. La sobrecargo consulta pagos o comisiones en móvil cuando hay registros. Estas vistas permiten conocer importes y estados. |

La propuesta comercial combina el valor de la intermediación del vuelo con servicios de acceso y participación recurrente. El porcentaje de comisión, el margen neto y los términos de liquidación deben sustentarse con las condiciones comerciales vigentes.

### 1.3 El recorrido en una línea

**Buscar y solicitar → aceptar disponibilidad → revisar y firmar → pagar → liberar y preparar → registrar hitos → cerrar y consultar el historial.**

---

## 2. Experiencia del cliente | Diapositivas 4–10

### 2.1 Registro, acceso y cuenta

| Pantalla | Qué ve y qué hace | Qué ocurre después |
|---|---|---|
| Inicio, Vuelos, Servicios, Plataforma, Cobertura y Ayuda | Conoce la oferta y los canales de contacto. La información de cobertura orienta su búsqueda. | Entra por acceso de cliente o abre el registro. |
| Registro | Elige **Cliente**. Captura nombre, teléfono, fecha de nacimiento y los datos requeridos de identificación. Según el documento y el canal, captura identificación y selfie de verificación. Define correo y contraseña. | Envía el registro, atiende los pasos de verificación que aparezcan e inicia sesión. En móvil, el recorrido incluye verificación de correo cuando corresponde. |
| Iniciar sesión | Usa su correo y contraseña. En móvil puede seguir el flujo de recuperación si olvidó la contraseña. | Entra al espacio de cliente y puede abrir **Reservar**, **Mis vuelos** o **Perfil**. |
| Perfil / Cuenta | Consulta nombre, correo, teléfono, estado de cuenta y acceso comercial. La identidad se muestra como información de consulta en el portal web. | Puede regresar a buscar o entrar al apartado comercial. |
| Membresía / Acceso comercial | Revisa el derecho a cotizar y las opciones aplicables. El selector de planes muestra importe y ciclo. Con una membresía existente, consulta estado, corte y renovación o cambios disponibles. | Si necesita acceso, selecciona el plan y sigue el pago de acceso. Después vuelve a su cuenta o al flujo comercial. |

### 2.2 Búsqueda y selección de aeronave

1. En **Reservar**, elige viaje sencillo, redondo o multidestino cuando la opción esté disponible. Busca cada aeropuerto por nombre, ciudad o código y selecciona una coincidencia. Es importante confirmar el aeropuerto concreto, especialmente cuando una ciudad tiene varias opciones.
2. Indica fecha, hora y número de pasajeros. En redondo completa el regreso. En multidestino revisa cada tramo y su fecha y hora. Envía la consulta.
3. En **Resultados**, compara tarjetas por categoría, capacidad, precio y servicios publicados. En web aparecen filtros por tipo, plazas, precio, velocidad, servicios y aeropuertos. Puede modificar la búsqueda, reintentar o contactar a Concierge cuando tenga dudas o falten opciones.
4. En **Detalle de aeronave**, revisa las características publicadas, fotografías, capacidad y servicios cuando estén disponibles. Vuelve a la lista para evaluar otras alternativas o selecciona la opción para solicitarla. El precio y la aeronave de la tarjeta corresponden a la búsqueda y están sujetos al avance de la reserva.
5. En **Resumen de cotización / Solicitar reservación**, revisa el itinerario, pasajeros, aeronave y precio. Envía la solicitud. En **Mis vuelos** puede consultar el nuevo estado, incluida una eventual retención temporal de la aeronave y su plazo, cuando la pantalla lo indique.

### 2.3 De la solicitud a la confirmación

| Pantalla | Qué revisa y qué hace | Siguiente paso |
|---|---|---|
| Mis vuelos / Detalle de reserva | Revisa ruta, horario, aeronave, resumen y estado. Si la solicitud espera respuesta del operador, consulta el progreso en esta ficha. | Cuando la reserva permite avanzar, aparece el acceso al contrato o a la acción pendiente. Si la aeronave deja de estar disponible, revisa el conflicto antes de continuar. |
| Contrato | Comprueba las condiciones y datos del vuelo. Abre el documento y completa el flujo de firma electrónica que se le presenta. | Regresa al detalle o al resultado de firma. Con la firma reconocida y la reserva habilitada, continúa a pago. |
| Pago del vuelo | Revisa el desglose y el total, y si aparece, el plazo para realizar el pago. Puede elegir el medio habilitado. El flujo con tarjeta se realiza en Stripe. Cuando se ofrece efectivo asistido, puede generar la orden de pago en PDF y seguir las indicaciones. | Regresa a la reserva para verificar la confirmación. La orden asistida documenta la instrucción de pago. La confirmación se refleja al registrarse el pago. |
| Estado de pago y reserva | Consulta el resultado y el estado de su vuelo. Conserva el contrato y la orden asistida si aplica. | Con el pago confirmado se habilita **Flight Brief**. La preparación y la liberación siguen sus propios estados. La emisión automática de factura fiscal al cliente queda por validar. |

### 2.4 Preparación, vuelo y cierre

| Pantalla | Qué ve y qué hace | Resultado o destino |
|---|---|---|
| Información de tu vuelo / Flight Brief | Abre su reserva pagada. Revisa itinerario, fotografías de la aeronave si están disponibles, aeropuerto, punto y hora de presentación, preparación, tripulación y próximo paso. Puede abrir el enlace a mapas si se publicó la ubicación. Los datos faltantes aparecen pendientes o por confirmar. | Regresa a la ficha o vuelve a consultarla cuando haya novedades. Utiliza el punto de presentación informado para llegar al vuelo. |
| Seguimiento | Consulta los estados e hitos que aparecen en el detalle. En móvil hay pantallas de seguimiento e historial. Para dudas, usa Concierge o los canales de soporte ofrecidos. | Cuando se registra el cierre, el detalle muestra el estado final y el resumen disponible. |
| Historial / Mis vuelos | Consulta viajes previos y entra a su detalle. Puede volver a **Reservar** para una nueva búsqueda. | Empieza una nueva cotización con los datos del próximo viaje. |
| Concierge | Abre el acceso de asistencia. Según el canal, consulta opciones de comunicación o una agenda de contacto. | El canal seleccionado abre la atención correspondiente o muestra el resultado de la solicitud de contacto. |

### 2.5 Ejemplo de uso

Un cliente necesita viajar de Toluca a Los Cabos con cuatro pasajeros y regresar otro día. En **Reservar** elige redondo, selecciona los aeropuertos de ambos tramos y captura los horarios. En **Resultados** descarta las aeronaves con menos de cuatro plazas, compara el importe mostrado y abre el detalle de la opción elegida. Envía la reserva, revisa la aceptación en **Mis vuelos**, firma y paga cuando las acciones están habilitadas. Antes de salir, abre **Información de tu vuelo** y verifica el punto y la hora de presentación publicados para su reserva.

---

## 3. Experiencia de la sobrecargo | Diapositivas 11–16

### 3.1 Acceso, jornada y disponibilidad

| Pantalla | Qué ve y qué hace | Qué ocurre después |
|---|---|---|
| Registro como Sobrecargo | Captura los datos personales y de contacto que solicita el formulario. Presenta la licencia profesional y sus datos de vigencia según el canal. Completa credenciales y verificaciones indicadas. | Ingresa con sus credenciales al espacio profesional. La recepción de servicios depende de una asignación. |
| Inicio / Tablero | Ve el próximo servicio, la operación activa, estado y acción pendiente. Cuando tiene un vuelo, abre su detalle. | Continúa a asignación, preparación o seguimiento según el estado. |
| Perfil y documentos | Revisa datos personales y profesionales, base, experiencia, idiomas y certificaciones cuando corresponda. Puede actualizar los campos habilitados y adjuntar documentación. | Vuelve al perfil o centro documental, donde consulta la información guardada. |
| Disponibilidad | Selecciona una fecha en el calendario y registra **Disponible**, **Descanso**, **No disponible** o **Bloqueo solicitado**, con nota cuando corresponda. Los días en operación se muestran con un tratamiento propio y pueden estar protegidos. | La fecha refleja el estado guardado. El equipo administrativo puede usar la información para coordinar cobertura. |
| Agenda | Revisa vuelos y fechas programadas. Selecciona un servicio para identificar la jornada y el itinerario. | Abre el detalle del vuelo o vuelve a disponibilidad para revisar días sin operación. |
| Notificaciones y asignaciones | Abre el aviso o la bandeja. Revisa ruta, fecha, hora, estado y datos de presentación, pasajeros o notas cuando estén cargados. | Puede **confirmar**, **rechazar** o **solicitar cambio** desde el servicio cuando la acción esté disponible. La respuesta se registra para Administración. |

### 3.2 Preparación y ejecución

1. **Validar y preparar.** Con el servicio asignado, abre el vuelo, verifica itinerario, presentación y requisitos de cabina. Completa los elementos de preparación que aparezcan. Las dudas o faltantes pueden registrarse mediante el mecanismo de incidencias o soporte que esté habilitado.
2. **Registrar llegada y completar pre-vuelo.** Desde el detalle registra **Llegué al aeropuerto** cuando esté habilitado. Abre la lista pre-vuelo, registra avances de los elementos disponibles y carga evidencias en los puntos previstos. Catering y equipaje pueden requerir fotos. Al cumplir las condiciones, la pantalla ofrece la siguiente acción de seguimiento.
3. **Registrar hitos.** Según el avance real, registra aeronave y catering listos, llegada de pasajeros, pasajeros a bordo, despegue, aterrizaje y desembarque. Los pasos se habilitan según el estado de la operación. La acción actual y los hitos completados se reflejan en el detalle.
4. **Reportar novedades.** Abre una incidencia asociada al servicio, describe lo ocurrido y adjunta evidencia cuando el formulario lo solicite. Consulta el resultado en **Incidencias**. Administración recibe el registro para dar seguimiento. Los contactos que aparezcan en el detalle y los canales operativos definidos por el equipo sirven para la coordinación.
5. **Completar post-vuelo y cierre.** Revisa la lista final, registra condición de cabina y adjunta evidencia cuando corresponda. Revisa el conjunto de evidencias de catering, equipaje y cabina final en las pantallas que lo ofrecen. Envía el reporte final y usa **Finalizar operación** cuando quede habilitado. Al volver al detalle, consulta el estado de cierre y el historial de su participación.

### 3.3 Herramientas de consulta y administración personal

| Pantalla | Qué hace | Resultado |
|---|---|---|
| Historial / Bitácora | Abre servicios anteriores y revisa su estado e hitos disponibles. | Consulta la ficha sin rehacer el cierre. |
| Incidencias | Revisa avisos registrados y abre el detalle para seguir su resolución. | Regresa a la lista o al servicio relacionado. |
| Pagos y comisiones | En móvil, consulta el número de servicios completados y pagos registrados. Cada movimiento muestra el concepto, servicio relacionado, importe y estado. | Consulta los registros disponibles y regresa al menú del perfil. |
| Configuración | Revisa y guarda las preferencias ofrecidas. | Recibe confirmación del cambio en el portal. |

**Ejemplo.** Ante una asignación Toluca–Los Cabos, la sobrecargo abre la notificación, verifica el horario de presentación y confirma a Administración. El día del servicio registra su llegada, carga la evidencia pre-vuelo pertinente y marca los hitos conforme ocurren. Después del desembarque documenta la cabina final, envía su reporte y revisa el cierre en su historial.

---

## 4. Experiencia del proveedor | Diapositivas 17–23

El recorrido completo se presenta desde el portal web de **Operador**, donde se concentran las pantallas de alta, flota, disponibilidad, solicitudes, liberación y administración. La experiencia de proveedor revisada en móvil contiene vistas de demostración. La gestión completa de una operación desde móvil queda por confirmar.

### 4.1 Alta y revisión de empresa

| Pantalla | Qué ve y qué hace | Qué ocurre después |
|---|---|---|
| Registro como Operador | Captura nombre comercial, razón social, teléfono y correo de empresa. Registra los datos del representante legal, su identificación y las credenciales de acceso según el formulario. | Entra al portal y completa el expediente corporativo. |
| Empresa / Validación | Revisa perfil corporativo, documentación, vigencias, estado y observaciones. Carga constancia de situación fiscal, acta constitutiva, poder e identificación del representante y comprobante de domicilio fiscal. Adjunta permiso operativo o documentación aeronáutica si corresponde. | Sigue el resultado de revisión y atiende correcciones o faltantes. El acceso al portal y la habilitación comercial de la flota son etapas distintas. |
| Inicio / Centro de alertas | Consulta actividad, indicadores, solicitudes y avisos. Abre una alerta para entrar al registro correspondiente. | Continúa en **Solicitudes**, en el vuelo o en la acción sugerida. |

### 4.2 Registro de aeronave y oferta

1. En **Aeronaves** abre el asistente de alta. En **General** captura fabricante, modelo, matrícula, tipo y base. En **Operación** indica plazas, cobertura y costos base. En **Galería** incorpora imagen principal, fotos de cabina, asientos y amenidades ofrecidas.
2. En **Documentos** agrega los expedientes que solicita cada categoría, como aeronavegabilidad, matrícula, seguro, mantenimiento y bitácora. Registra vencimientos donde se requieran. En **Revisión** verifica el resumen y envía o guarda el expediente según su estado.
3. De regreso en **Aeronaves**, revisa si el registro está en borrador, pendiente, con cambios solicitados o aprobado. Atiende las observaciones. Revisa también si la aeronave se encuentra activa, oculta, bloqueada o en mantenimiento. La aparición en búsquedas depende de su habilitación y disponibilidad.
4. En **Costos** abre la matriz por aeronave, captura o actualiza los costos base habilitados y guarda. En **Pagos → Aeronaves** revisa suscripción, renovación y estado comercial aplicable a cada unidad.
5. En **Disponibilidad** revisa el calendario semanal por aeronave, navega entre fechas y abre los bloques de la agenda. Para reservar un periodo para mantenimiento, uso u otro bloqueo aplicable, selecciona la aeronave, indica el intervalo y guarda. Puede liberar un bloqueo desde la agenda cuando corresponda. El calendario refleja el cambio y el periodo deja de ofrecerse si queda bloqueado.

### 4.3 Solicitudes, coordinación y liberación

| Pantalla | Qué ve y qué hace | Resultado o destino |
|---|---|---|
| Solicitudes → Pendientes | Recibe un aviso si la solicitud se dirige a su empresa. Abre el aviso o busca en la bandeja. Revisa ruta, itinerario, fecha, pasajeros y datos de la aeronave cuando están informados. | Puede aceptar o rechazar. Una aceptación válida mueve el caso a coordinación. Un rechazo queda registrado en **Archivadas** y puede dar lugar a búsqueda de otro proveedor elegible. |
| Solicitudes → Coordinación | Sigue el avance comercial, contrato, pago y confirmación. Abre el aviso de **Vuelo confirmado** cuando se acredita la transición de pago y confirmación al proveedor definitivo. | Abre el detalle y entra en **Liberación operativa** cuando se habilita. |
| Liberación operativa | Confirma disponibilidad real, cobertura y mantenimiento. Revisa tripulación técnica, horarios y documentación. Valida permisos, espacios de operación y servicios en tierra, y el alistamiento final de combustible y documentos. Puede gestionar cambio de aeronave operativa cuando se ofrezca o registrar una incidencia o solicitud de apoyo. | Revisa el resumen y confirma la liberación cuando los requisitos están completos. La ficha muestra el avance o los motivos de bloqueo. |
| Tripulación | Revisa el personal, disponibilidad y datos profesionales que el portal publica. Usa esta vista junto con la validación de tripulación de la liberación. | Retoma la coordinación o vuelve a la liberación para verificar pendientes. Administración gestiona la asignación de la sobrecargo en el flujo revisado. |
| Operaciones / Tracking | Selecciona un vuelo programado o activo. Consulta la línea de avance, estado y eventos operativos. Los avances que provienen del seguimiento se muestran en la ficha. | Tras el cierre registrado, consulta el vuelo finalizado y sus eventos en Operaciones o Historial. |
| Incidencias | Revisa incidencias por operación y abre el detalle. En liberación puede registrar impedimentos o pedir apoyo. | La operación conserva el pendiente o el seguimiento correspondiente hasta que se resuelva. |
| Historial | Consulta operaciones anteriores por estado y vuelve al detalle cuando está disponible. | Recupera el contexto del servicio realizado y puede regresar a solicitudes u operaciones activas. |
| Pagos | Consulta liquidaciones, pagos de aeronaves, pagos pendientes, renovaciones e historial. Abre los registros y revisa los totales y estados publicados. | Puede continuar a la gestión comercial de la aeronave o volver al registro de liquidación. |
| Configuración | Revisa las preferencias habilitadas para la cuenta del operador. | Guarda los cambios y continúa en el portal. |

**Ejemplo.** El operador abre una solicitud Toluca–Los Cabos, contrasta el horario con su calendario y acepta. Más adelante abre el aviso de vuelo confirmado y entra a **Liberación operativa**. Verifica que la aeronave cubra ambos tramos, completa las confirmaciones de tripulación y servicios en tierra y consulta el vuelo en **Operaciones** hasta su cierre.

---

## 5. Operación conjunta | Diapositivas 24–27

### 5.1 Viaje ilustrativo de principio a fin

La siguiente secuencia usa una reserva redonda para cuatro pasajeros entre Toluca y Los Cabos. La liberación del operador y la coordinación de sobrecargo pueden avanzar en paralelo conforme a las condiciones de la operación.

| Paso | Quién actúa | Qué ocurre y quién lo recibe |
|---|---|---|
| 1 | Cliente | Cotiza, elige aeronave y envía la solicitud. Ve el registro en **Mis vuelos**. El proveedor elegible recibe el aviso de nueva solicitud en su portal. |
| 2 | Proveedor | Abre el detalle, revisa calendario e itinerario y acepta. El cliente ve el cambio de estado y la siguiente acción en su reserva. Si se rechaza, el proveedor puede ver el registro en Archivadas y el sistema puede considerar otro proveedor elegible. |
| 3 | Cliente | Revisa condiciones y firma el contrato. Vuelve a su reserva y abre el pago cuando esté habilitado. |
| 4 | Cliente / plataforma | Completa el pago y consulta su confirmación. El proveedor definitivo recibe el aviso de **Vuelo confirmado** cuando se cumplen ambas condiciones. El cliente puede abrir el Flight Brief después de confirmar el pago. |
| 5 | Proveedor | Valida aeronave, tripulación técnica, permisos, servicios en tierra y preparación final. Confirma la liberación cuando la pantalla lo permite. |
| 6 | Administración y sobrecargo | Administración asigna y comunica el servicio. La sobrecargo lo consulta en su bandeja o centro de notificaciones y confirma, rechaza o solicita cambio. Administración recibe la respuesta. |
| 7 | Los tres perfiles | El cliente consulta su presentación. El proveedor verifica la operación en su portal. La sobrecargo revisa preparación, llegada y lista pre-vuelo. |
| 8 | Sobrecargo | Registra hitos desde el embarque hasta el desembarque. El proveedor y Administración consultan el seguimiento que corresponde a su rol. El cliente consulta sus estados publicados. |
| 9 | Sobrecargo / Administración | La sobrecargo completa post-vuelo, adjunta evidencias y envía su reporte. Registra el fin de su operación cuando se habilita. Administración puede consultar los registros e incidencias de cierre. |
| 10 | Los tres perfiles | El cliente consulta el viaje cerrado. La sobrecargo revisa su historial y sus pagos cuando estén registrados. El proveedor consulta el histórico y la liquidación que corresponda. |

### 5.2 Diagrama para diapositiva

~~~mermaid
flowchart TD
  A["Cliente: cotiza y envía solicitud"] --> B["Proveedor: revisa disponibilidad"]
  B --> C{"¿Puede atenderla?"}
  C -->|Rechaza| D["La solicitud puede dirigirse a otro proveedor elegible"]
  C -->|Acepta| E["Cliente: firma y paga"]
  E --> F["Cliente: consulta Información de tu vuelo"]
  E --> G["Proveedor: recibe confirmación y verifica liberación"]
  H["Administración: asigna sobrecargo"] --> I["Sobrecargo: responde y prepara el servicio"]
  G --> J["Preparación y ejecución del vuelo"]
  I --> J
  J --> K["Sobrecargo: hitos, post-vuelo y reporte"]
  K --> L["Cada perfil consulta cierre e historial"]
~~~

### 5.3 Comunicación y avisos

- **Proveedor:** campana o centro de alertas para nueva solicitud y vuelo confirmado. Puede abrir el detalle y marcar avisos como leídos. Los avisos nativos del navegador dependen de permisos y configuración, y los efectos sonoros requieren condiciones del navegador.
- **Sobrecargo:** bandeja y notificaciones de su perfil para identificar asignaciones y novedades disponibles. La respuesta se registra hacia Administración. Las incidencias se vinculan a la operación.
- **Cliente:** consulta los cambios en **Mis vuelos** y **Flight Brief**. La interfaz prevé un aviso cuando la reserva se confirma y la información está disponible. El canal y la entrega de cada mensaje requieren comprobación. Concierge es el canal de ayuda visible.
- **Administración:** consulta disponibilidad y asignaciones, seguimiento, incidencias y bitácora. Interviene cuando hay cambios, bloqueos o situaciones que requieren resolución.

---

## 6. Experiencia visual y beneficios | Diapositivas 28–29

### 6.1 Captura real del recorrido móvil

![Pantalla móvil Información de tu vuelo con punto de presentación, preparación y próximo paso](flight-brief-simulador.png)

**Lectura de la pantalla.** La captura documenta una revisión del 14 de octubre de 2026 en el simulador iPhone. El cliente consulta el aeropuerto, el punto ICCS y su hora de presentación. El indicador muestra el pago confirmado y la aeronave identificada, mientras la preparación sigue pendiente. La tarjeta inferior indica qué esperar o cómo contactar al equipo. La composición gráfica corresponde a una revisión intermedia de esa pantalla.

**Storyboard para completar la presentación.**

| Perfil | Pantallas sugeridas para ilustrar el recorrido | Qué debe quedar visible |
|---|---|---|
| Cliente | Reservar → Resultados → Detalle → Mis vuelos → Contrato y pago → Flight Brief | Itinerario, plazas, precio, estado comercial, presentación y próximo paso. |
| Sobrecargo | Disponibilidad → Asignación → Pre-vuelo → Seguimiento → Post-vuelo → Historial | Día seleccionado, respuesta al servicio, evidencia y acción siguiente. |
| Proveedor | Aeronaves → Disponibilidad → Solicitudes → Liberación → Operaciones → Pagos | Estado de la aeronave, bloqueo, decisión comercial, requisitos de salida y avance. |

### 6.2 Beneficios por participante

- **Cliente:** convierte una necesidad de viaje en una solicitud concreta, puede comparar opciones y concentra su contrato, pago e indicaciones de presentación en el recorrido de su reserva.
- **Sobrecargo:** puede organizar su disponibilidad, responder a asignaciones y registrar la jornada con evidencias y estados consultables.
- **Proveedor:** centraliza expedientes, costos, disponibilidad, solicitudes, liberación y consulta de liquidaciones.
- **Proyecto:** las etapas de aceptación, pago, preparación y cierre permiten detectar dónde está detenida una operación y quién puede avanzar el siguiente paso. El acceso comercial y la participación de flota aportan vías de recurrencia.

---

## 7. Conclusión | Diapositiva 30

| Estado para presentación ejecutiva | Alcance |
|---|---|
| Funciones identificadas en la versión revisada | Registro por rol, cotización y selección de aeronave, solicitud, respuesta del proveedor, contrato y flujo de pago, ficha de viaje, disponibilidad, asignación, liberación, listas de control, hitos, incidencias, cierre, historial y pantallas de consulta de pagos. La disponibilidad de acciones depende del rol, el canal y el estado de cada operación. |
| Funciones cuya disponibilidad queda por confirmar | Calificación del cliente, repetición directa de una reserva anterior, chat directo entre los tres perfiles, posición de aeronave en vivo, envío automático de factura fiscal, y modificación comercial libre de la propuesta por parte del proveedor. La existencia de una pantalla de pagos no acredita el depósito automático de una liquidación. |
| Validación pendiente | Recorrido autenticado completo en producción con los tres perfiles, entrega de notificaciones, firma, cobro y liquidación en el entorno definitivo. La evidencia visual disponible para este material corresponde a la pantalla móvil del cliente. |

Uber de Aviones permite describir una operación con responsabilidades claras. El cliente solicita y formaliza su viaje. El proveedor acepta y prepara la capacidad operativa. La sobrecargo registra la preparación y el desarrollo del servicio. Administración coordina su asignación y da seguimiento a excepciones. Cada participante vuelve a su propio historial para consultar el resultado.


### Índice de montaje

| Diapositivas | Títulos en orden |
|---|---|
| 1–3 | 1. Uber de Aviones · 2. Qué problema resuelve · 3. Modelo comercial |
| 4–10 | 4. Registro y acceso · 5. Perfil y membresía · 6. Buscar por itinerario · 7. Elegir aeronave · 8. Solicitud, contrato y pago · 9. Presentación y seguimiento · 10. Ejemplo de reserva |
| 11–16 | 11. Acceso y tablero · 12. Disponibilidad y agenda · 13. Respuesta a una asignación · 14. Preparación y pre-vuelo · 15. Hitos e incidencias · 16. Reporte, historial y pagos |
| 17–23 | 17. Alta de operador · 18. Empresa y validación · 19. Registro y costos de aeronaves · 20. Calendario de flota · 21. Decisión sobre una solicitud · 22. Liberación operativa · 23. Operaciones e ingresos |
| 24–27 | 24. De la solicitud al pago · 25. Liberación y asignación · 26. Del embarque al cierre · 27. Avisos y responsables |
| 28–30 | 28. Información de tu vuelo en móvil · 29. Beneficios por perfil · 30. Funciones identificadas y validaciones pendientes |
