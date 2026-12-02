// ============================================================================
// BASE DE DATOS DE TIPOS DE GESTIÓN, RECHAZOS, SPEECHES Y REBATES (HITSS)
// ============================================================================

const CATEGORIAS_CONFIG = {
    CONFIRMA: [
        { id: 'CONF_LLAMADA', nombre: 'Confirma Visita (Llamada)' },
        { id: 'CONF_ADELANTO', nombre: 'Adelanta Visita' },
        { id: 'CONF_MANTIENE', nombre: 'Mantiene Fecha de Visita' }
    ],
    CICLO: [
        { id: 'CICLO_CONTACTO', nombre: 'Ciclo de Llamadas (Falta de Contacto)' }
    ],
    REPROGRAMAR: [
        { id: 'REPRO_CLIENTE', nombre: 'Reprogramado en Mesa (Por Cliente)' },
        { id: 'REPRO_CLARO', nombre: 'Reprogramado en Mesa (Por Claro)' }
    ],
    FUERA_TOA: [
        { id: 'FTOA_GENERAL', nombre: 'Fuera de TOA + Reprogramación Campo' }
    ],
    RECHAZAR: [
        { id: 'RECH_FACILIDADES', nombre: 'Rechazo - Facilidades Técnicas del Cliente' },
        { id: 'RECH_CONTACTO', nombre: 'Rechazo - Falta de Contacto' },
        { id: 'RECH_DESISTE', nombre: 'Rechazo - Cliente Desiste del Servicio' },
        { id: 'RECH_DUPLICIDAD', nombre: 'Rechazo - Duplicidad de SOT' },
        { id: 'RECH_DIRECCION', nombre: 'Rechazo - Error de Dirección' },
        { id: 'RECH_FRAUDE', nombre: 'Rechazo - Posible Fraude' }
    ]
};

const SUBMOTIVOS_RECHAZO = {
    RECH_FACILIDADES: [
        'Cliente solicita visita en fecha lejana',
        'Cliente no cuenta con ductería interna / obstruida',
        'No permiten acceso al techo o cuarto de comunicaciones',
        'Falta de permiso de propietario / junta de vecinos',
        'Acometida externa requiere obras civiles'
    ],
    RECH_CONTACTO: [
        'Sin contacto tras cumplir ciclos de llamada',
        'Número equivocado / no pertenece al titular',
        'Teléfono fuera de servicio / apagado'
    ],
    RECH_DESISTE: [
        'Cliente indica que ya cuenta con otro operador',
        'Cliente no solicitó el servicio / desconoce pedido',
        'Demora en la atención / instalación',
        'Motivos económicos / ya no desea el servicio'
    ],
    RECH_DUPLICIDAD: [
        'SOT duplicada - ya cuenta con orden atendida',
        'SOT duplicada - se trabaja con orden principal'
    ],
    RECH_DIRECCION: [
        'Dirección incorrecta / fuera de cobertura en plano',
        'Dirección incompleta sin referencias ubicables'
    ],
    RECH_FRAUDE: [
        'Titular desconoce contratación - Posible suplantación'
    ]
};

const SPEECH_PASOS_CONFIG = {
    "1.1_PM3": {
        categoria: "1. Programación",
        titulo: "1.1 PM3 - No confirmaron fecha",
        pasos: [
            { etiqueta: "1. Preséntate como:", disparaFinal: ["claro", "programación"], texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> de parte del área de programación de Claro.` },
            { etiqueta: "2. Pregúntale si es el titular:", disparaFinal: ["comunico", "titular"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
            { etiqueta: "3. Lee Paquete y Dirección completos:", disparaFinal: ["distrito", "confirmada", "presente"], texto: (d) => `Le llamamos porque intentamos comunicarnos anteriormente sin éxito respecto a su solicitud (${d.subTipo}). ¿Nos confirma disponibilidad hoy o mañana (9AM a 1PM / 2PM a 6PM)?<br><br>🔸 Validar Internet / Repetidores / Decos (1 TV mín.) / Telefonía / Liga 1MAX.<br>📍 La Dirección es: <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.` },
            { etiqueta: "4. Cierre y Mayor de Edad:", disparaFinal: ["buen día", "gracias"], texto: (d) => `Si usted no estará presente, puede dejar a una persona mayor de edad para atender al técnico. Perfecto, su visita queda confirmada para el <strong>${d.fechaFranja}</strong>. Muchas gracias. ¡Que tenga un buen día!` }
        ]
    },
    "1.2_D1": {
        categoria: "1. Programación",
        titulo: "1.2 D+1 - Instalaciones / Migraciones",
        pasos: [
            { etiqueta: "1. Preséntate como:", disparaFinal: ["claro", "programación"], texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> de parte del área de programación de Claro.` },
            { etiqueta: "2. Pregúntale si es el titular:", disparaFinal: ["comunico", "titular"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
            { etiqueta: "3. Lee Paquete y Dirección completos:", disparaFinal: ["distrito", "presente"], texto: (d) => `Le llamamos para confirmar su instalación/migración programada para mañana <strong>${d.fechaFranja}</strong>. ¿Nos confirma su disponibilidad?<br><br>🔸 Validar Internet / Repetidores / Decos (1 TV mín.) / Telefonía / Liga 1MAX.<br>📍 La Dirección es: <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.` },
            { etiqueta: "4. Cierre de confirmación:", disparaFinal: ["buen día", "gracias"], texto: (d) => `Si usted no estará presente, puede dejar a una persona mayor de edad. Perfecto, su visita queda confirmada para el <strong>${d.fechaFranja}</strong>. Muchas gracias. ¡Que tenga un buen día!` }
        ]
    },
    "1.3_PV": {
        categoria: "1. Programación",
        titulo: "1.3 D+1 / PV Senior",
        pasos: [
            { etiqueta: "1. Preséntate como:", disparaFinal: ["claro", "programación"], texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> del área de programación de Claro.` },
            { etiqueta: "2. Pregúntale si es el titular:", disparaFinal: ["comunico", "titular"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
            { etiqueta: "3. Valida Post-Venta, Equipos y Distrito:", disparaFinal: ["distrito", "123", "presente"], texto: (d) => `Le llamamos por la solicitud de <strong>${d.subTipo}</strong> programada para mañana <strong>${d.fechaFranja}</strong>.<br>🔸 CATV: Confirmar modelo deco (HD, DVR, BÁSICO HD, IPTV).<br>🔸 Si es TRASLADO EXTERNO: validar equipos en nueva dirección (si no, rechazar y llamar al 123).<br>📍 Dirección: <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.` },
            { etiqueta: "4. Cierre de visita:", disparaFinal: ["buen día", "gracias"], texto: (d) => `Puede dejar a una persona mayor de edad. Su visita queda confirmada para el <strong>${d.fechaFranja}</strong>. Muchas gracias. ¡Que tenga un buen día!` }
        ]
    },
    "1.4_ADELANTO": {
        categoria: "1. Programación",
        titulo: "1.4 Adelanto de Visita",
        pasos: [
            { etiqueta: "1. Preséntate como:", disparaFinal: ["claro", "programación"], texto: (d) => `Buenas noches, le saluda <strong>${d.asesor}</strong> del área de programación de Claro.` },
            { etiqueta: "2. Pregúntale si es el titular:", disparaFinal: ["comunico", "titular"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
            { etiqueta: "3. Propuesta, Tecnología y Distrito:", disparaFinal: ["distrito", "presente"], texto: (d) => `Contamos con disponibilidad más cercana y consultamos si desea adelantar su visita para el día <strong>${d.fechaFranja}</strong>.<br>🔸 Tecnología: Fibra Coaxial / Fibra Óptica y validar paquete.<br>📍 Dirección: <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.` },
            { etiqueta: "4. Cierre y actualización:", disparaFinal: ["buen día", "gracias"], texto: (d) => `De aceptar el adelanto, actualizamos inmediatamente. Puede dejar a una persona mayor de edad. Visita confirmada para <strong>${d.fechaFranja}</strong>. ¡Que tenga un buen día!` }
        ]
    },
    "1.5_AM0": {
        categoria: "1. Programación",
        titulo: "1.5 AM0 (7:00am - 7:30am)",
        pasos: [
            { etiqueta: "1. Preséntate como:", disparaFinal: ["claro", "programación"], texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> del área de programación de Claro.` },
            { etiqueta: "2. Pregúntale si es el titular:", disparaFinal: ["comunico", "titular"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
            { etiqueta: "3. Oferta AM0, Paquete y Distrito:", disparaFinal: ["distrito", "presente"], texto: (d) => `Contamos con disponibilidad para mañana entre <strong>7:00 y 7:30 AM</strong>. ¿Nos confirma si puede recibir a nuestro técnico?<br>🔸 Validar paquete y dirección: <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.` },
            { etiqueta: "4. Cierre AM0:", disparaFinal: ["buen día", "gracias"], texto: (d) => `Puede dejar a una persona mayor de edad. Su visita queda confirmada para el <strong>${d.fechaFranja}</strong>. Muchas gracias. ¡Que tenga un buen día!` }
        ]
    },
    "1.6_REPRO_AUTO": {
        categoria: "1. Programación",
        titulo: "1.6 Reprogramación Automática",
        pasos: [
            { etiqueta: "1. Preséntate como:", disparaFinal: ["claro", "programación"], texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> del área de programación de Claro.` },
            { etiqueta: "2. Pregúntale si es el titular:", disparaFinal: ["comunico", "titular"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
            { etiqueta: "3. Disculpas, Nueva Fecha y Distrito:", disparaFinal: ["distrito", "presente"], texto: (d) => `Le ofrecemos nuestras disculpas por no haber cumplido con la visita pactada. ¿Nos podría recibir hoy o mañana en el rango <strong>${d.fechaFranja}</strong>?<br>📍 Validar paquete y dirección: <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.` },
            { etiqueta: "4. Cierre:", disparaFinal: ["buen día", "gracias"], texto: (d) => `Puede dejar a una persona mayor de edad. Visita confirmada para el <strong>${d.fechaFranja}</strong>. ¡Que tenga un buen día!` }
        ]
    },
    "2.1_RECONFIRMA": {
        categoria: "2. Seguimiento",
        titulo: "2.1 Reconfirmación de Visita (Mismo día)",
        pasos: [
            { etiqueta: "1. Preséntate como:", disparaFinal: ["claro", "programación"], texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> del área de programación de Claro.` },
            { etiqueta: "2. Pregúntale si es el titular:", disparaFinal: ["comunico", "titular"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
            { etiqueta: "3. Reconfirma visita de hoy:", disparaFinal: ["horario", "hoy"], texto: (d) => `Le llamamos para reconfirmar su visita programada para el día de hoy en el rango horario de <strong>${d.fechaFranja}</strong>.` },
            { etiqueta: "4. Respuesta SÍ / NO:", disparaFinal: ["buen día", "gracias"], texto: (d) => `🔸 <strong>SÍ:</strong> Muchas gracias por su confirmación, nuestro técnico se estará acercando en dicho rango horario. ¡Que tenga un buen día!<br>🔸 <strong>NO:</strong> Pasar a Reprogramación en Mesa (2.2) o Rebate.` }
        ]
    },
    "2.2_REPRO_MESA": {
        categoria: "2. Seguimiento",
        titulo: "2.2 Reprogramación en Mesa",
        pasos: [
            { etiqueta: "1. Preséntate como:", disparaFinal: ["claro", "programación"], texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> de parte del área de programación de Claro.` },
            { etiqueta: "2. Pregúntale si es el titular:", disparaFinal: ["comunico", "titular"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
            { etiqueta: "3. Consulta disponibilidad:", disparaFinal: ["disponibilidad"], texto: (d) => `Le llamamos respecto a su instalación/migración programada para el <strong>${d.fechaFranja}</strong>. ¿Nos confirma su disponibilidad?` },
            { etiqueta: "4. Confirmación / Nueva fecha:", disparaFinal: ["buen día", "técnico"], texto: (d) => `🔸 <strong>SÍ:</strong> Su visita queda programada para el <strong>${d.fechaFranja}</strong>. ¡Que tenga un buen día!<br>🔸 <strong>NO:</strong> Lamentamos no poder atenderlo hoy, ¿mañana en el rango (9AM-1PM / 2PM-6PM) podría recibir a nuestro técnico?` }
        ]
    },
    "2.3_REPRO_CAMPO": {
        categoria: "2. Seguimiento",
        titulo: "2.3 Reprogramación en Campo",
        pasos: [
            { etiqueta: "1. Preséntate como:", disparaFinal: ["claro", "programación"], texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> de parte del área de programación de Claro.` },
            { etiqueta: "2. Pregúntale si es el titular:", disparaFinal: ["comunico", "titular"], texto: (d) => `¿Me comunico con <strong>${d.cliente}</strong>?` },
            { etiqueta: "3. Consulta motivo en puerta:", disparaFinal: ["motivo"], texto: (d) => `Le llamamos por la solicitud de <strong>${d.subTipo}</strong>. Nuestro técnico nos informa que no es posible atenderlo en este momento, ¿nos podría indicar por favor el motivo?` },
            { etiqueta: "4. Reagenda nueva visita:", disparaFinal: ["buen día", "gracias"], texto: (d) => `De acuerdo, ¿podemos programar una nueva visita para el día <strong>${d.fechaFranja}</strong>? Su nueva visita queda agendada. ¡Que tenga un buen día!` }
        ]
    },
    "3.1_VAL_INST": {
        categoria: "3. Validación",
        titulo: "3.1 Validación - Instalaciones",
        pasos: [
            { etiqueta: "1. Preséntate como:", disparaFinal: ["correctamente", "validar"], texto: (d) => `Buenas noches, le saluda <strong>${d.asesor}</strong> por encargo de la empresa Claro, le llamamos para validar si la instalación se realizó correctamente.` },
            { etiqueta: "2. Grabación y DNI:", disparaFinal: ["dni"], texto: (d) => `Por su seguridad esta llamada está siendo grabada hoy <strong>${d.fechaHoy}</strong>. Indíqueme sus Nombres y Apellidos Completos y su DNI.` },
            { etiqueta: "3. Conformidad y Repetidor:", disparaFinal: ["funcionamiento", "conforme"], texto: (d) => `¿El servicio de Internet, Cable y Telefonía está todo conforme?<br>🔸 <strong>Si lleva REPETIDOR:</strong> Mostrar pantalla <em>Incognito ACS</em> resaltando el repetidor validado y confirmar funcionamiento.` },
            { etiqueta: "4. Cierre Validación:", disparaFinal: ["buen día", "motivo"], texto: (d) => `🔸 <strong>Sí:</strong> Continuar validación. Muchas gracias, ¡Que tenga un buen día!<br>🔸 <strong>No:</strong> Rechazamos, ¿cuál es el motivo?` }
        ]
    },
    "3.2_VAL_MANT": {
        categoria: "3. Validación",
        titulo: "3.2 Validación - Mantenimiento",
        pasos: [
            { etiqueta: "1. Preséntate como:", disparaFinal: ["mantenimiento"], texto: (d) => `Buenas noches, le saluda <strong>${d.asesor}</strong> por encargo de Claro, le llamamos para validar la atención de mantenimiento del servicio.` },
            { etiqueta: "2. Grabación y DNI:", disparaFinal: ["dni"], texto: (d) => `Por su seguridad esta llamada está siendo grabada hoy <strong>${d.fechaHoy}</strong>. Indíqueme sus Nombres y Apellidos Completos y su DNI.` },
            { etiqueta: "3. Solución técnica:", disparaFinal: ["conforme", "funcionamiento"], texto: (d) => `¿El técnico logró solucionar el servicio y todo está conforme? (Validar repetidor en Incognito ACS si aplica).` },
            { etiqueta: "4. Cierre:", disparaFinal: ["buen día", "gracias"], texto: (d) => `Muchas gracias, ¡Que tenga un buen día!` }
        ]
    },
    "3.3_VAL_PV": {
        categoria: "3. Validación",
        titulo: "3.3 Validación - Post-Venta",
        pasos: [
            { etiqueta: "1. Preséntate como:", disparaFinal: ["post-venta", "realizada"], texto: (d) => `Buenas noches, le saluda <strong>${d.asesor}</strong> por encargo de Claro, le llamamos para validar la atención de post-venta realizada.` },
            { etiqueta: "2. Grabación y DNI:", disparaFinal: ["dni"], texto: (d) => `Por su seguridad esta llamada está siendo grabada hoy <strong>${d.fechaHoy}</strong>. Indíqueme sus Nombres y Apellidos Completos y su DNI.` },
            { etiqueta: "3. Conformidad servicio:", disparaFinal: ["conforme", "funcionamiento"], texto: (d) => `¿El servicio está todo conforme? (Validar repetidor en Incognito ACS si aplica).` },
            { etiqueta: "4. Cierre:", disparaFinal: ["buen día", "gracias"], texto: (d) => `Muchas gracias, ¡Que tenga un buen día!` }
        ]
    }
};

const REBATES_OFICIALES = {
    "4.1_REB_MIGRA": {
        titulo: "4.1 Rebate Migración / Cambio de Equipo",
        texto: (d) => `Sr(a). <strong>${d.cliente}</strong>, esta migración mejora la estabilidad de su conexión y actualiza su tecnología sin costo de instalación adicional. ¿Confirmamos la visita para el <strong>${d.fechaFranja}</strong>?`
    },
    "4.3_REB_DEMORA_VISITA": {
        titulo: "4.3 Rebate Demora en Visita",
        texto: (d) => `Comprendemos su malestar por la espera, Sr(a). <strong>${d.cliente}</strong>. Ya priorizamos su orden <strong>${d.subTipo}</strong> en el sistema para asegurar la atención en la franja <strong>${d.fechaFranja}</strong>.`
    },
    "4.4_REB_TELEFONIA": {
        titulo: "4.4 Rebate Telefonía Fija",
        texto: (d) => `La línea fija incluida en su paquete no genera consumo adicional si no realiza llamadas y le brinda llamadas ilimitadas a fijos Claro. ¿Mantenemos la instalación completa?`
    },
    "4.5_REB_REPETIDOR": {
        titulo: "4.5 Rebate Repetidor WiFi",
        texto: (d) => `El repetidor amplía la cobertura WiFi en habitaciones alejadas del router principal y el técnico lo dejará configurado y probado en su domicilio.`
    },
    "4.6_REB_NO_SERVICIO": {
        titulo: "4.6 Rebate Desiste / No desea servicio",
        texto: (d) => `Sr(a). <strong>${d.cliente}</strong>, antes de cancelar su solicitud podemos reagendar la visita para el día y horario que mejor se acomode a su disponibilidad sin perder su promoción vigente. ¿Le parece bien?`
    }
};
