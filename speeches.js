// ============================================================================
// BASE DE CONOCIMIENTO: SPEECH FIJA MASIVA PASO A PASO Y TIPIFICACIONES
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

// Guiones estructurados en 4 pasos secuenciales para el Teleprompter en vivo
const SPEECH_PASOS_CONFIG = {
  "1.1_PM3": {
    categoria: "1. Programación",
    titulo: "1.1 PM3 - No confirmaron fecha",
    pasos: [
      { etiqueta: "1. Preséntate como:", dispara: ["buenas", "saluda", "claro", "programación"], texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> de parte del área de programación de Claro.` },
      { etiqueta: "2. Pregúntale si es el titular:", dispara: ["comunico", "titular", "señor", "señora"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
      { etiqueta: "3. Motivo, Horario y Paquete:", dispara: ["disponibilidad", "franja", "paquete", "dirección"], texto: (d) => `Le llamamos porque intentamos comunicarnos anteriormente sin éxito respecto a su solicitud (${d.subTipo}). ¿Nos confirma disponibilidad hoy o mañana (9AM a 1PM / 2PM a 6PM)?<br><br>🔸 Validar Internet / Repetidores / Decodificadores (1 TV mín.) / Telefonía / Liga 1MAX.<br>📍 Dirección: <strong>${d.direccion}</strong> (${d.distrito}).` },
      { etiqueta: "4. Cierre y Mayor de Edad:", dispara: ["mayor de edad", "confirmada", "buen día", "gracias"], texto: (d) => `Si no estará presente, puede dejar a una persona mayor de edad para atender al técnico. Perfecto, su visita queda confirmada para el <strong>${d.fechaFranja}</strong>. Muchas gracias. ¡Que tenga un buen día!` }
    ]
  },
  "1.2_D1": {
    categoria: "1. Programación",
    titulo: "1.2 D+1 - Instalaciones / Migraciones",
    pasos: [
      { etiqueta: "1. Preséntate como:", dispara: ["buenas", "saluda", "claro"], texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> de parte del área de programación de Claro.` },
      { etiqueta: "2. Pregúntale si es el titular:", dispara: ["comunico", "titular"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
      { etiqueta: "3. Confirma fecha, paquete y dirección:", dispara: ["mañana", "disponibilidad", "paquete", "dirección"], texto: (d) => `Le llamamos para confirmar su instalación/migración programada para mañana <strong>${d.fechaFranja}</strong>. ¿Nos confirma su disponibilidad?<br><br>🔸 Validar Internet / Repetidores / Decos (1 TV mín.) / Telefonía / Liga 1MAX.<br>📍 Dirección: <strong>${d.direccion}</strong> (${d.distrito}).` },
      { etiqueta: "4. Cierre de confirmación:", dispara: ["mayor de edad", "confirmada", "buen día", "gracias"], texto: (d) => `Si usted no estará presente, puede dejar a una persona mayor de edad. Perfecto, su visita queda confirmada para el <strong>${d.fechaFranja}</strong>. Muchas gracias. ¡Que tenga un buen día!` }
    ]
  },
  "1.3_PV": {
    categoria: "1. Programación",
    titulo: "1.3 D+1 / PV Senior",
    pasos: [
      { etiqueta: "1. Preséntate como:", dispara: ["buenas", "saluda", "claro"], texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> de parte del área de programación de Claro.` },
      { etiqueta: "2. Pregúntale si es el titular:", dispara: ["comunico", "titular"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
      { etiqueta: "3. Valida Post-Venta y Equipos:", dispara: ["post-venta", "decodificador", "dirección", "traslado"], texto: (d) => `Le llamamos por la solicitud de <strong>${d.subTipo}</strong> programada para mañana <strong>${d.fechaFranja}</strong>. ¿Nos confirma disponibilidad?<br>🔸 CATV: Confirmar modelo deco (HD, DVR, BÁSICO HD, IPTV).<br>🔸 Si es TRASLADO EXTERNO: validar si tiene los equipos en la nueva dirección (si no, rechazar y derivar al 123).<br>📍 Dirección: <strong>${d.direccion}</strong> (${d.distrito}).` },
      { etiqueta: "4. Cierre de visita:", dispara: ["mayor de edad", "confirmada", "buen día"], texto: (d) => `Puede dejar a una persona mayor de edad. Su visita queda confirmada para el <strong>${d.fechaFranja}</strong>. Muchas gracias. ¡Que tenga un buen día!` }
    ]
  },
  "1.4_ADELANTO": {
    categoria: "1. Programación",
    titulo: "1.4 Adelanto de Visita",
    pasos: [
      { etiqueta: "1. Preséntate como:", dispara: ["buenas", "saluda", "claro"], texto: (d) => `Buenas noches, le saluda <strong>${d.asesor}</strong> del área de programación de Claro.` },
      { etiqueta: "2. Pregúntale si es el titular:", dispara: ["comunico", "titular"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
      { etiqueta: "3. Propuesta de Adelanto y Tecnología:", dispara: ["adelantar", "disponibilidad", "fibra", "dirección"], texto: (d) => `Contamos con una disponibilidad más cercana y queremos consultarle si desea adelantar su visita para el día <strong>${d.fechaFranja}</strong>. ¿Nos confirma disponibilidad?<br>🔸 Informar tecnología: Fibra Coaxial / Fibra Óptica y validar paquete.<br>📍 Dirección: <strong>${d.direccion}</strong> (${d.distrito}).` },
      { etiqueta: "4. Cierre y actualización:", dispara: ["mayor de edad", "confirmada", "buen día"], texto: (d) => `De aceptar el adelanto, actualizamos inmediatamente. Puede dejar a una persona mayor de edad. Visita confirmada para <strong>${d.fechaFranja}</strong>. ¡Que tenga un buen día!` }
    ]
  },
  "1.5_AM0": {
    categoria: "1. Programación",
    titulo: "1.5 AM0 (7:00am - 7:30am)",
    pasos: [
      { etiqueta: "1. Preséntate como:", dispara: ["buenas", "saluda", "claro"], texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> del área de programación de Claro.` },
      { etiqueta: "2. Pregúntale si es el titular:", dispara: ["comunico", "titular"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
      { etiqueta: "3. Oferta Franja Madrugadora AM0:", dispara: ["7", "7:30", "disponibilidad", "dirección"], texto: (d) => `Contamos con disponibilidad para el día de mañana entre <strong>7:00 y 7:30 AM</strong>. ¿Nos podría confirmar si puede recibir a nuestro técnico?<br>🔸 Validar paquete y dirección: <strong>${d.direccion}</strong> (${d.distrito}).` },
      { etiqueta: "4. Cierre AM0:", dispara: ["mayor de edad", "confirmada", "buen día"], texto: (d) => `Puede dejar a una persona mayor de edad. Su visita queda confirmada para el <strong>${d.fechaFranja}</strong>. Muchas gracias. ¡Que tenga un buen día!` }
    ]
  },
  "1.6_REPRO_AUTO": {
    categoria: "1. Programación",
    titulo: "1.6 Reprogramación Automática",
    pasos: [
      { etiqueta: "1. Preséntate como:", dispara: ["buenas", "saluda", "claro"], texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> del área de programación de Claro.` },
      { etiqueta: "2. Pregúntale si es el titular:", dispara: ["comunico", "titular"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
      { etiqueta: "3. Disculpas y nueva coordinación:", dispara: ["disculpas", "coordinar", "rango", "dirección"], texto: (d) => `Le llamamos por la visita técnica programada anteriormente; le ofrecemos nuestras disculpas por no haber cumplido con la visita pactada. ¿Nos podría recibir hoy o mañana en el rango <strong>${d.fechaFranja}</strong>?<br>📍 Validar dirección: <strong>${d.direccion}</strong> (${d.distrito}).` },
      { etiqueta: "4. Cierre:", dispara: ["mayor de edad", "confirmada", "buen día"], texto: (d) => `Puede dejar a una persona mayor de edad. Visita confirmada para el <strong>${d.fechaFranja}</strong>. ¡Que tenga un buen día!` }
    ]
  },
  "2.1_RECONFIRMA": {
    categoria: "2. Seguimiento",
    titulo: "2.1 Reconfirmación de Visita (Mismo día)",
    pasos: [
      { etiqueta: "1. Preséntate como:", dispara: ["buenas", "saluda", "claro"], texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> del área de programación de Claro.` },
      { etiqueta: "2. Pregúntale si es el titular:", dispara: ["comunico", "titular"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
      { etiqueta: "3. Reconfirma visita de hoy:", dispara: ["reconfirmar", "hoy", "rango"], texto: (d) => `Le llamamos para reconfirmar su visita programada para el día de hoy en el rango horario de <strong>${d.fechaFranja}</strong>.` },
      { etiqueta: "4. Respuesta SÍ / NO:", dispara: ["acercando", "buen día", "gracias"], texto: (d) => `🔸 <strong>SÍ:</strong> Muchas gracias por su confirmación, nuestro técnico se estará acercando en dicho rango horario. ¡Que tenga un buen día!<br>🔸 <strong>NO:</strong> Pasar a Reprogramación en Mesa (2.2) o Rebate.` }
    ]
  },
  "2.2_REPRO_MESA": {
    categoria: "2. Seguimiento",
    titulo: "2.2 Reprogramación en Mesa",
    pasos: [
      { etiqueta: "1. Preséntate como:", dispara: ["buenas", "saluda", "claro"], texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> de parte del área de programación de Claro.` },
      { etiqueta: "2. Pregúntale si es el titular:", dispara: ["comunico", "titular"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
      { etiqueta: "3. Consulta disponibilidad:", dispara: ["confirmar", "horario", "disponibilidad"], texto: (d) => `Le llamamos respecto a su instalación/migración programada para el <strong>${d.fechaFranja}</strong>. ¿Nos confirma su disponibilidad?` },
      { etiqueta: "4. Confirmación / Nueva fecha:", dispara: ["programada", "rango", "buen día"], texto: (d) => `🔸 <strong>SÍ:</strong> Su visita queda programada para el <strong>${d.fechaFranja}</strong>. ¡Que tenga un buen día!<br>🔸 <strong>NO:</strong> Lamentamos no poder atenderlo hoy, ¿mañana en el rango (9AM-1PM / 2PM-6PM) podría recibir a nuestro técnico?` }
    ]
  },
  "2.3_REPRO_CAMPO": {
    categoria: "2. Seguimiento",
    titulo: "2.3 Reprogramación en Campo",
    pasos: [
      { etiqueta: "1. Preséntate como:", dispara: ["buenas", "saluda", "claro"], texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> de parte del área de programación de Claro.` },
      { etiqueta: "2. Pregúntale si es el titular:", dispara: ["comunico", "titular"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
      { etiqueta: "3. Consulta motivo en puerta:", dispara: ["técnico", "motivo", "momento"], texto: (d) => `Le llamamos por la solicitud de <strong>${d.subTipo}</strong>. Nuestro técnico nos informa que no es posible atenderlo en este momento, ¿nos podría indicar por favor el motivo?` },
      { etiqueta: "4. Reagenda nueva visita:", dispara: ["agendada", "rango", "buen día"], texto: (d) => `De acuerdo, ¿podemos programar una nueva visita para el día <strong>${d.fechaFranja}</strong>? Su nueva visita queda agendada. ¡Que tenga un buen día!` }
    ]
  },
  "3.1_VAL_INST": {
    categoria: "3. Validación",
    titulo: "3.1 Validación - Instalaciones",
    pasos: [
      { etiqueta: "1. Preséntate como:", dispara: ["buenas", "saluda", "claro", "validar"], texto: (d) => `Buenas noches, le saluda <strong>${d.asesor}</strong> por encargo de la empresa Claro, le llamamos para validar si la instalación se realizó correctamente.` },
      { etiqueta: "2. Grabación y DNI:", dispara: ["grabada", "dni", "nombres"], texto: (d) => `Por su seguridad esta llamada está siendo grabada hoy <strong>${d.fechaHoy}</strong>. Indíqueme sus Nombres y Apellidos Completos y su DNI.` },
      { etiqueta: "3. Conformidad y Repetidor:", dispara: ["conforme", "internet", "repetidor"], texto: (d) => `¿El servicio de Internet, Cable y Telefonía está todo conforme?<br>🔸 <strong>Si lleva REPETIDOR:</strong> Mostrar pantalla <em>Incognito ACS</em> resaltando el repetidor validado y confirmar funcionamiento.` },
      { etiqueta: "4. Cierre Validación:", dispara: ["buen día", "gracias", "rechazamos"], texto: (d) => `🔸 <strong>Sí:</strong> Continuar validación. Muchas gracias, ¡Que tenga un buen día!<br>🔸 <strong>No:</strong> Rechazamos, ¿cuál es el motivo?` }
    ]
  },
  "3.2_VAL_MANT": {
    categoria: "3. Validación",
    titulo: "3.2 Validación - Mantenimiento",
    pasos: [
      { etiqueta: "1. Preséntate como:", dispara: ["buenas", "saluda", "mantenimiento"], texto: (d) => `Buenas noches, le saluda <strong>${d.asesor}</strong> por encargo de Claro, le llamamos para validar la atención de mantenimiento del servicio.` },
      { etiqueta: "2. Grabación y DNI:", dispara: ["grabada", "dni", "nombres"], texto: (d) => `Por su seguridad esta llamada está siendo grabada hoy <strong>${d.fechaHoy}</strong>. Indíqueme sus Nombres y Apellidos Completos y su DNI.` },
      { etiqueta: "3. Solución técnica:", dispara: ["solucionar", "conforme", "repetidor"], texto: (d) => `¿El técnico logró solucionar el servicio y todo está conforme? (Validar repetidor en Incognito ACS si aplica).` },
      { etiqueta: "4. Cierre:", dispara: ["buen día", "gracias"], texto: (d) => `Muchas gracias, ¡Que tenga un buen día!` }
    ]
  },
  "3.3_VAL_PV": {
    categoria: "3. Validación",
    titulo: "3.3 Validación - Post-Venta",
    pasos: [
      { etiqueta: "1. Preséntate como:", dispara: ["buenas", "saluda", "post-venta"], texto: (d) => `Buenas noches, le saluda <strong>${d.asesor}</strong> por encargo de Claro, le llamamos para validar la atención de post-venta realizada.` },
      { etiqueta: "2. Grabación y DNI:", dispara: ["grabada", "dni", "nombres"], texto: (d) => `Por su seguridad esta llamada está siendo grabada hoy <strong>${d.fechaHoy}</strong>. Indíqueme sus Nombres y Apellidos Completos y su DNI.` },
      { etiqueta: "3. Conformidad servicio:", dispara: ["conforme", "repetidor"], texto: (d) => `¿El servicio está todo conforme? (Validar repetidor en Incognito ACS si aplica).` },
      { etiqueta: "4. Cierre:", dispara: ["buen día", "gracias"], texto: (d) => `Muchas gracias, ¡Que tenga un buen día!` }
    ]
  }
};

const REBATES_OFICIALES = {
  "4.1_REB_MIGRA": {
    titulo: "4.1 No desea Migración Tecnológica",
    texto: (d) => `Sr(a). <strong>${d.cliente}</strong>, es importante realizar la actualización tecnológica de los equipos que tiene actualmente y aprovechar al 100% la velocidad contratada, con una conexión más estable y mayor velocidad de navegación. Se realizará el cambio de equipos y cableado para mejorar su servicio. Por ello, es importante que nos brinde un espacio de tiempo para realizar este trabajo.`
  },
  "4.2_REB_DEMORA_CAMPO": {
    titulo: "4.2 Demoras en Instalación en Campo",
    texto: (d) => `Sr(a). <strong>${d.cliente}</strong>, entendemos su incomodidad por el tiempo de instalación y le pedimos disculpas por la demora. Le aseguramos que nuestro técnico realizará el trabajo con el mayor cuidado para garantizar que su migración quede operativa al 100% y evitar futuros inconvenientes.`
  },
  "4.3_REB_DEMORA_VISITA": {
    titulo: "4.3 Demoras en Visita Técnica",
    texto: (d) => `Sr(a). <strong>${d.cliente}</strong>, entendemos su incomodidad por el tiempo de espera y le pedimos disculpas por los inconvenientes ocasionados. Queremos asegurarle que nuestra prioridad es completar su instalación lo antes posible; nuestro técnico dejará el servicio operativo y realizará un reporte fotográfico como sustento.`
  },
  "4.4_REB_TELEFONIA": {
    titulo: "4.4 No desea Telefonía (S/ 1)",
    texto: (d) => `Sr(a). <strong>${d.cliente}</strong>, recuerde que ya que está contratando el servicio de internet y por solo <strong>S/ 1 adicional</strong> puede llevar también la telefonía como parte de la promoción. Mi recomendación es que aproveche la promoción.`
  },
  "4.5_REB_REPETIDOR": {
    titulo: "4.5 No desea Repetidor",
    texto: (d) => `Sr(a). <strong>${d.cliente}</strong>, recuerde que con el repetidor tendrá mayor cobertura de WIFI en su domicilio y podrá tener señal en lugares más alejados del router con la promoción actual.`
  },
  "4.6_REB_NO_SERVICIO": {
    titulo: "4.6 No desea el Servicio (3 escenarios)",
    texto: (d) => `• <strong>No vive allí:</strong> ¿Podría facilitarnos el número del usuario para validar y coordinar fecha y hora de visita?<br>• <strong>Viaja / No estará:</strong> ¿Habrá algún familiar mayor de edad en casa que pueda recibir al técnico? ¿Qué día tiene disponible?<br>• <strong>Ya está operativo:</strong> Con esta atención garantizamos que el inconveniente no se vuelva a presentar.`
  }
};
