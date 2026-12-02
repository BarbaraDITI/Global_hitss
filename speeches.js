// ============================================================================
// BASE DE CONOCIMIENTO: SPEECH FIJA MASIVA Y TIPIFICACIONES HITSS / CLARO
// ============================================================================

const SUBMOTIVOS_RECHAZO = {
  RECH_NO_DESEA: [
    "Cliente indica tener problemas económicos",
    "Cuenta con servicio de otro operador",
    "Demora en atención, no desea esperar",
    "Incumplimiento de fecha pactada",
    "Motivos personales, no da razones",
    "Mudanza o viaje",
    "No desea recibir a personal técnico",
    "No está de acuerdo con pago",
    "No ha contratado ningún servicio",
    "Requiere cambio de titularidad",
    "Solicitó otra fecha de instalación en la venta",
    "Técnico indujo al rechazo por mala información",
    "Tiene propuesta de otro operador"
  ],
  RECH_DUPLICIDAD: [
    "Doble SOT de diferentes puntos de venta",
    "Doble SOT del mismo punto de venta",
    "Se atendió con otra SOT",
    "Se rechazó con otra SOT"
  ],
  RECH_FACILIDADES: [
    "Dueño de casa y/o Edificio no autoriza la instalacion.",
    "Al momento de la instalación no hay acceso al techo",
    "Cliente solicita visita en fecha lejana",
    "Ductos obstruidos"
  ],
  RECH_CONTACTO: [
    "Numero equivocado, no existe o no responde"
  ],
  RECH_DIRECCION: [
    "Direccion incorrecta"
  ],
  RECH_OFERTA: [
    "Cliente solicito PostVenta (Adicionales, traslado)",
    "Equipo no autorizado para venta",
    "Paquete no es lo solicitado por el Cliente",
    "Solicita instalación compartida para 2 direcciones",
    "Tecnología incorrecta",
    "Tecnología incorrecta, cliente no acepta FTTH",
    "Tecnología incorrecta, cliente no acepta HFC",
    "Tecnología incorrecta, se genera SOT de reemplazo",
    "Velocidad supera capacidad de plano"
  ],
  RECH_SISTEMA: [
    "Campaña mal configurada, etiquetas incorrectas Duplicidad de números o etiquetas",
    "Mal generada, no genera reservas",
    "Nombre del Cliente con errores NN NN NN",
    "Sin workflow, sin tareas generadas",
    "SOT sin customer, plano, Co_id"
  ],
  RECH_FRAUDE: [
    "Cliente ya tiene un servicio activo en la misma dirección"
  ]
};

const CATEGORIAS_CONFIG = {
  CONFIRMA: [
    { id: 'CONF_LLAMADA', nombre: 'Confirma visita en llamada (D+1)' },
    { id: 'CONF_ADELANTO', nombre: 'Adelanto de visita / AM0' },
    { id: 'CONF_MANTIENE', nombre: 'Mantiene fecha programada / Reconfirmación' }
  ],
  CICLO: [
    { id: 'CICLO_CONTACTO', nombre: 'Ciclo de llamadas (Falta de contacto)' }
  ],
  REPROGRAMAR: [
    { id: 'REPRO_CLIENTE', nombre: 'Reprogramado por Cliente' },
    { id: 'REPRO_CLARO', nombre: 'Reprogramado por Claro' }
  ],
  RECHAZOS: [
    { id: 'RECH_NO_DESEA', nombre: 'Cliente no desea servicio' },
    { id: 'RECH_DUPLICIDAD', nombre: 'Por duplicidad - Mesa' },
    { id: 'RECH_FACILIDADES', nombre: 'Por facilidades técnicas del cliente - Mesa' },
    { id: 'RECH_CONTACTO', nombre: 'Por falta de contacto - Mesa' },
    { id: 'RECH_DIRECCION', nombre: 'Por mal ingreso de dirección - Mesa' },
    { id: 'RECH_OFERTA', nombre: 'Por mala oferta - Mesa' },
    { id: 'RECH_SISTEMA', nombre: 'Por SOT con errores de Sistema - Mesa' },
    { id: 'RECH_FRAUDE', nombre: 'Por posible fraude - Mesa' }
  ],
  FUERA_TOA: [
    { id: 'FTOA_GENERAL', nombre: 'Plantilla Fuera de TOA + Reagendamiento' }
  ]
};

const SPEECHES_OFICIALES = {
  "1.1_PM3": {
    titulo: "1.1 PM3 - No confirmaron fecha",
    texto: (d) => `Buenas noches. Le saluda ${d.asesor} de parte del área de programación de Claro. ¿Me comunico con ${d.cliente}?

Le llamamos porque intentamos comunicarnos con usted anteriormente sin éxito, respecto a su solicitud (${d.subTipo}). ¿Nos podría confirmar su disponibilidad para el día de hoy o mañana en el rango de 9AM a 1PM o de 2PM a 6PM?

El paquete contratado es:
🔸 Internet (validar velocidad) y repetidor(es) (validar si figura)
🔸 Decodificadores (1 TV como mínimo para probar señal)
🔸 Telefonía / Liga 1MAX (validar si figura)

La Dirección para la instalación es: ${d.direccion} en el distrito de ${d.distrito}.

Si usted no estará presente, puede dejar a una persona mayor de edad para atender al técnico. Perfecto, su visita queda confirmada para el ${d.fechaFranja}. ¡Que tenga un buen día!`
  },
  "1.2_D1": {
    titulo: "1.2 D+1 - Instalaciones / Migraciones",
    texto: (d) => `Buenas noches. Le saluda ${d.asesor} de parte del área de programación de Claro. ¿Me comunico con ${d.cliente}? Le llamamos para confirmar su instalación/migración programada para el día de mañana ${d.fechaFranja}. ¿Nos confirma su disponibilidad?

El paquete contratado es:
🔸 Internet y repetidor(es) (validar si figura en plan)
🔸 Decodificadores (contar con 1 TV como mínimo para probar señal)
🔸 Telefonía / Liga 1MAX

La Dirección para la instalación es: ${d.direccion} en el distrito de ${d.distrito}.

Si usted no estará presente, puede dejar a una persona mayor de edad para atender al técnico. Perfecto, su visita queda confirmada para el ${d.fechaFranja}. ¡Que tenga un buen día!`
  },
  "1.3_PV": {
    titulo: "1.3 D+1 / PV Senior",
    texto: (d) => `Buenas noches. Le saluda ${d.asesor} del área de programación de Claro. ¿Me comunico con ${d.cliente}? Le llamamos por la solicitud de ${d.subTipo}. Su visita está programada para mañana ${d.fechaFranja}. ¿Nos confirma su disponibilidad?

En caso de CATV: Me confirma si el decodificador solicitado es (HD, DVR, BÁSICO HD, IPTV).
(Si es TRASLADO EXTERNO: validar si tiene los equipos en la nueva dirección; si no los tiene, rechazar e indicar llamar al 123).

La Dirección para la instalación es: ${d.direccion} en el distrito de ${d.distrito}.
Si no estará presente, puede dejar a una persona mayor de edad. Su visita queda confirmada para el ${d.fechaFranja}. ¡Que tenga un buen día!`
  },
  "1.4_ADELANTO": {
    titulo: "1.4 Adelanto de Visita",
    texto: (d) => `Buenas noches, le saluda ${d.asesor} del área de programación de Claro. ¿Me comunico con ${d.cliente}?

Nos comunicamos respecto a su visita técnica programada. Contamos con disponibilidad más cercana y queremos consultarle si desea adelantar la atención para el día ${d.fechaFranja}. ¿Nos podría confirmar si tiene disponibilidad?

De aceptar el adelanto, actualizaremos inmediatamente la programación (Tecnología: Fibra Coaxial / Fibra Óptica).
La Dirección para la instalación es: ${d.direccion} en el distrito de ${d.distrito}.
Si no estará presente, puede dejar a una persona mayor de edad. ¡Que tenga un buen día!`
  },
  "1.5_AM0": {
    titulo: "1.5 AM0 (7:00am - 7:30am)",
    texto: (d) => `Buenas noches. Le saluda ${d.asesor} del área de programación de Claro. ¿Me comunico con ${d.cliente}? Contamos con disponibilidad para mañana entre 7:00 y 7:30 AM. ¿Nos podría confirmar si tiene disponibilidad para recibir a nuestro técnico?

La Dirección para la instalación es: ${d.direccion} en el distrito de ${d.distrito}.
Si no estará presente, puede dejar a una persona mayor de edad. Su visita queda confirmada para el ${d.fechaFranja}. ¡Que tenga un buen día!`
  },
  "1.6_REPRO_AUTO": {
    titulo: "1.6 Reprogramación Automática",
    texto: (d) => `Buenas noches. Le saluda ${d.asesor} del área de programación de Claro. ¿Me comunico con ${d.cliente}?

Le llamamos por la visita técnica programada anteriormente, le ofrecemos nuestras disculpas por no haber cumplido con la visita pactada. Quisiéramos coordinar una nueva fecha: ¿Nos podría recibir hoy o mañana en el rango ${d.fechaFranja}?

La Dirección es: ${d.direccion} en el distrito de ${d.distrito}. ¡Que tenga un buen día!`
  },
  "2.1_RECONFIRMA": {
    titulo: "2.1 Reconfirmación de Visita (Mismo día)",
    texto: (d) => `Buenas noches. Le saluda ${d.asesor} del área de programación de Claro. ¿Me comunico con ${d.cliente}? Le llamamos para reconfirmar su visita programada para el día de hoy en el rango horario de ${d.fechaFranja}.

🔸 Respuesta SÍ: Muchas gracias por su confirmación, nuestro técnico se estará acercando en dicho rango horario. ¡Que tenga un buen día!
🔸 Respuesta NO: Aplicar Speech de Reprogramación (2.2) o Rebate (4).`
  },
  "2.2_REPRO_MESA": {
    titulo: "2.2 Reprogramación en Mesa",
    texto: (d) => `Buenas noches. Le saluda ${d.asesor} de parte del área de programación de Claro. ¿Me comunico con ${d.cliente}? Le llamamos para confirmar su instalación/migración programada para el ${d.fechaFranja}. ¿Nos confirma su disponibilidad?

🔸 Respuesta SÍ: De acuerdo, su visita queda programada para el ${d.fechaFranja}. ¡Que tenga un buen día!
🔸 Respuesta NO: Lamentamos no poder atenderlo hoy, ¿nos podría indicar si mañana en el rango (9AM a 1PM / 2PM a 6PM) podría recibir a nuestro técnico?`
  },
  "2.3_REPRO_CAMPO": {
    titulo: "2.3 Reprogramación en Campo",
    texto: (d) => `Buenas noches. Le saluda ${d.asesor} de parte del área de programación de Claro. ¿Me comunico con ${d.cliente}? Le llamamos por la solicitud de ${d.subTipo}. Nuestro técnico nos informa que no es posible atenderlo en este momento, ¿nos podría indicar el motivo?

De acuerdo, ¿podemos programar una nueva visita para el día ${d.fechaFranja}? Muchas gracias por su atención. ¡Que tenga un buen día!`
  },
  "3.1_VAL_INST": {
    titulo: "3.1 Validación - Instalaciones",
    texto: (d) => `Buenas noches, le saluda ${d.asesor} por encargo de la empresa Claro, le llamamos para validar si la instalación se realizó correctamente.

Por su seguridad esta llamada está siendo grabada hoy ${d.fechaHoy}. Indíqueme sus Nombres y Apellidos Completos y su DNI.
Por favor confírmenos si el servicio de Internet, Cable y Telefonía ¿está todo conforme?
(Si tiene REPETIDOR: mostrar pantalla Incognito ACS resaltando el repetidor validado y confirmar funcionamiento).

🔸 Sí: Continuar validación. | 🔸 No: Rechazamos, ¿cuál es el motivo?
Muchas gracias, ¡Que tenga un buen día!`
  },
  "3.2_VAL_MANT": {
    titulo: "3.2 Validación - Mantenimiento",
    texto: (d) => `Buenas noches, le saluda ${d.asesor} por encargo de la empresa Claro, le llamamos para validar la atención de mantenimiento del servicio.
Por su seguridad esta llamada está siendo grabada hoy ${d.fechaHoy}. Indíqueme sus Nombres y Apellidos Completos y su DNI.
Por favor confírmenos si el técnico logró solucionar el servicio y si todo está conforme (validar repetidor en Incognito ACS si aplica). ¡Que tenga un buen día!`
  },
  "3.3_VAL_PV": {
    titulo: "3.3 Validación - Post-Venta",
    texto: (d) => `Buenas noches, le saluda ${d.asesor} por encargo de la empresa Claro, le llamamos para validar la atención de post-venta realizada.
Por su seguridad esta llamada está siendo grabada hoy ${d.fechaHoy}. Indíqueme sus Nombres y Apellidos Completos y su DNI.
Por favor confírmenos si el servicio está todo conforme (validar repetidor en Incognito ACS si aplica). ¡Que tenga un buen día!`
  },
  "4.1_REB_MIGRA": {
    titulo: "4.1 Rebate - No desea Migración Tecnológica",
    texto: (d) => `Sr(a). ${d.cliente}, es importante realizar la actualización tecnológica de los equipos que tiene actualmente para aprovechar al 100% la velocidad contratada, tener una conexión más estable y mayor velocidad de navegación. Se realizará el cambio de equipos y cableado para mejorar su servicio. Por ello, es importante que nos brinde un espacio de tiempo para este trabajo.`
  },
  "4.2_REB_DEMORA_CAMPO": {
    titulo: "4.2 Rebate - Demoras en Instalación en Campo",
    texto: (d) => `Sr(a). ${d.cliente}, entendemos su incomodidad por el tiempo de instalación y le pedimos disculpas por la demora. Le aseguramos que nuestro técnico realizará el trabajo con el mayor cuidado para garantizar que su migración quede operativa al 100% y evitar futuros inconvenientes.`
  },
  "4.3_REB_DEMORA_VISITA": {
    titulo: "4.3 Rebate - Demoras en Visita Técnica",
    texto: (d) => `Sr(a). ${d.cliente}, entendemos su incomodidad por el tiempo de espera y le pedimos disculpas. Nuestra prioridad es completar su instalación lo antes posible; nuestro técnico dejará el servicio operativo y realizará un reporte fotográfico como sustento.`
  },
  "4.4_REB_TELEFONIA": {
    titulo: "4.4 Rebate - No desea Telefonía",
    texto: (d) => `Sr(a). ${d.cliente}, recuerde que como ya está contratando el servicio de internet, por solo S/ 1 adicional puede llevar también la telefonía como parte de la promoción. Mi recomendación es que aproveche la promoción.`
  },
  "4.5_REB_REPETIDOR": {
    titulo: "4.5 Rebate - No desea Repetidor",
    texto: (d) => `Sr(a). ${d.cliente}, recuerde que con el repetidor tendrá mayor cobertura de WIFI en su domicilio y podrá tener señal en lugares más alejados del router con la promoción actual.`
  },
  "4.6_REB_NO_SERVICIO": {
    titulo: "4.6 Rebate - No desea el Servicio",
    texto: (d) => `• Si no vive allí: ¿Podría facilitarnos el número del usuario para validar y coordinar fecha de visita?
• Si viaja / no estará: ¿Habrá algún familiar mayor de edad en casa para recibir al técnico? ¿Qué día tiene disponible?
• Si ya está operativo: Con esta atención garantizamos que el inconveniente no se vuelva a presentar.`
  }
};
