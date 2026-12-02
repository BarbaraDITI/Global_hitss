// ============================================================================
// CONFIGURACIÓN EXACTA DE CATEGORÍAS, SUBMOTIVOS, SPEECHES Y REBATES COMPLETOS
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
        "Ductos obstruidos",
        "Dueño de casa o edificio no autoriza instalación",
        "Sin acceso al techo, montantes u otros ambientes",
        "Cliente solicita visita en fecha lejana"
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
        { id: 'CONF_LLAMADA', nombre: 'Confirma visita en llamada' },
        { id: 'CONF_ADELANTO', nombre: 'Adelanto de visita' },
        { id: 'CONF_MANTIENE', nombre: 'Mantiene fecha programada' }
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
        { id: 'FTOA_GENERAL', nombre: 'Plantilla Fuera de TOA' }
    ]
};

// Cada speech contiene todos sus párrafos completos (se muestran TODOS juntos en pantalla
// y el reconocimiento de voz resalta cada párrafo conforme lo vas leyendo).
const SPEECH_COMPLETOS_CONFIG = {
    "1.1_PM3": {
        categoria: "1. Guion de Programación",
        titulo: "1.1 PM3 - No confirmaron fecha",
        descripcion: "Clientes que no confirmaron fecha de instalación ni por WhatsApp ni por llamada.",
        parrafos: [
            {
                disparaFinal: ["programación de claro", "comunico con"],
                texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> de parte del área de programación de Claro. ¿Me comunico con <strong>${d.cliente}</strong>?`
            },
            {
                disparaFinal: ["disponibilidad", "6pm", "6 de la tarde"],
                texto: (d) => `Le llamamos porque intentamos comunicarnos con usted anteriormente sin éxito, respecto a su solicitud (<strong>${d.subTipo}</strong>). ¿Nos podría confirmar su disponibilidad para el día de hoy o mañana en el rango de (verificar disponibilidad de franja 9AM a 1pm o de 2PM a 6PM)?`
            },
            {
                disparaFinal: ["telefonía", "liga 1", "televisor"],
                texto: (d) => `El paquete contratado es:<br>
                🔸 Internet (velocidad) y (cantidad) repetidor(es) (Validar si figura dentro del plan)<br>
                🔸 (cantidad) decodificadores. Debe contar con el (los) televisor(es) para validar la señal de cable. (IMPORTANTE - 1 TV como mínimo para probar el servicio)<br>
                🔸 Telefonía<br>
                🔸 Liga 1MAX (Validar si figura dentro del plan)`
            },
            {
                disparaFinal: ["distrito", "instalación es"],
                texto: (d) => `La Dirección para la instalación es: <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.`
            },
            {
                disparaFinal: ["buen día", "muchas gracias"],
                texto: (d) => `Si usted no estará presente, puede dejar a una persona mayor de edad para atender al técnico. Perfecto, su visita queda confirmada para el <strong>${d.fechaFranja}</strong>, en horario (9AM a 1pm / de 2PM a 6PM).<br><br>Muchas gracias. ¡Que tenga un buen día!`
            }
        ]
    },
    "1.2_D1": {
        categoria: "1. Guion de Programación",
        titulo: "1.2 D+1 - Instalaciones / Migraciones",
        descripcion: "Clientes que tienen instalación programada para el día siguiente y que no han confirmado por WhatsApp.",
        parrafos: [
            {
                disparaFinal: ["disponibilidad", "6pm"],
                texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> de parte del área de programación de Claro. ¿Me comunico con <strong>${d.cliente}</strong>? Le llamamos para confirmar su instalación/migración programada para el día de mañana <strong>${d.fechaFranja}</strong>, en horario (9AM a 1pm / de 2PM a 6PM). ¿Nos confirma su disponibilidad?`
            },
            {
                disparaFinal: ["telefonía", "liga 1", "televisor"],
                texto: (d) => `El paquete contratado es:<br>
                🔸 Internet (velocidad) y (cantidad) repetidor(es) (Validar si figura dentro del plan)<br>
                🔸 (cantidad) decodificadores. Debe contar con el (los) televisor(es) para validar la señal de cable. (IMPORTANTE - 1 TV como mínimo para probar el servicio)<br>
                🔸 Telefonía<br>
                🔸 Liga 1MAX (Validar si figura dentro del plan)`
            },
            {
                disparaFinal: ["distrito", "instalación es"],
                texto: (d) => `La Dirección para la instalación es: <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.`
            },
            {
                disparaFinal: ["buen día", "muchas gracias"],
                texto: (d) => `Si usted no estará presente, puede dejar a una persona mayor de edad para atender al técnico. Perfecto, su visita queda confirmada para el <strong>${d.fechaFranja}</strong>, en horario (9AM a 1pm / de 2PM a 6PM).<br><br>Muchas gracias. ¡Que tenga un buen día!`
            }
        ]
    },
    "1.3_PV": {
        categoria: "1. Guion de Programación",
        titulo: "1.3 D+1 / PV Senior",
        descripcion: "Clientes que tienen su servicio de atención programada para el día siguiente y que no han confirmado por WhatsApp.",
        parrafos: [
            {
                disparaFinal: ["disponibilidad", "6pm"],
                texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> del área de programación de Claro. ¿Me comunico con <strong>${d.cliente}</strong>? Le llamamos por la solicitud de (<strong>${d.subTipo}</strong>). Su visita está programada para el día de mañana <strong>${d.fechaFranja}</strong> en la franja horaria de (9AM a 1pm / de 2PM a 6PM). ¿Nos confirma su disponibilidad?`
            },
            {
                disparaFinal: ["iptv", "123", "reposición"],
                texto: (d) => `En caso de tener servicio CATV:<br>
                Me confirma si el decodificador solicitado es (indicar cantidad y modelo: HD, DVR, BASICO HD, IPTV).<br>
                <em>(Si es TRASLADO EXTERNO, validar si tiene los equipos en la nueva dirección. Si ya no los cuenta, aplicar proceso de rechazo e indicarle que debe llamar al 123 para reposición).</em>`
            },
            {
                disparaFinal: ["distrito", "instalación es"],
                texto: (d) => `La Dirección para la instalación es: <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.`
            },
            {
                disparaFinal: ["buen día", "muchas gracias"],
                texto: (d) => `Si usted no estará presente, puede dejar a una persona mayor de edad para atender al técnico. Perfecto, su visita queda confirmada para el <strong>${d.fechaFranja}</strong>, en horario (9AM a 1pm / de 2PM a 6PM).<br><br>Muchas gracias. ¡Que tenga un buen día!`
            }
        ]
    },
    "1.4_ADELANTO": {
        categoria: "1. Guion de Programación",
        titulo: "1.4 Adelanto",
        descripcion: "Buscar clientes agendados a más de 2 días de programación para completar trabajos a los técnicos.",
        parrafos: [
            {
                disparaFinal: ["comunico con", "programación de claro"],
                texto: (d) => `Buenas noches, le saluda <strong>${d.asesor}</strong> del área de programación de Claro. ¿Me comunico con <strong>${d.cliente}</strong>?`
            },
            {
                disparaFinal: ["fibra óptica", "coaxial", "disponibilidad"],
                texto: (d) => `Nos comunicamos respecto a su visita técnica programada para el día (fecha original). Sin embargo, contamos con una disponibilidad más cercana y queremos consultarle si desea adelantar la atención para el día <strong>${d.fechaFranja}</strong> en la franja horaria de (9AM a 1pm / de 2PM a 6PM). ¿Nos podría confirmar si tiene disponibilidad?<br><br>
                De aceptar el adelanto, actualizaremos inmediatamente la programación. Le informamos que la tecnología a instalarse es: Fibra Coaxial / Fibra Óptica.`
            },
            {
                disparaFinal: ["telefonía", "liga 1"],
                texto: (d) => `El paquete contratado es:<br>
                🔸 Internet (velocidad) y (cantidad) repetidor(es) (Validar si figura dentro del plan)<br>
                🔸 (cantidad) decodificadores. Debe contar con el (los) televisor(es) para validar la señal de cable. (IMPORTANTE - 1 TV como mínimo para probar el servicio)<br>
                🔸 Telefonía<br>
                🔸 Liga 1MAX (Validar si figura dentro del plan)`
            },
            {
                disparaFinal: ["distrito", "instalación es"],
                texto: (d) => `La Dirección para la instalación es: <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.`
            },
            {
                disparaFinal: ["buen día", "muchas gracias"],
                texto: (d) => `Si usted no estará presente, puede dejar a una persona mayor de edad para atender al técnico. Perfecto, su visita queda confirmada para el <strong>${d.fechaFranja}</strong>, en horario (9AM a 1pm / de 2PM a 6PM).<br><br>Muchas gracias. ¡Que tenga un buen día!`
            }
        ]
    },
    "1.5_AM0": {
        categoria: "1. Guion de Programación",
        titulo: "1.5 AM0 (7am a 9am)",
        descripcion: "Buscamos adelantar trabajos de instalación para el día siguiente en la franja de 7am a 9am.",
        parrafos: [
            {
                disparaFinal: ["inmediatamente la programación", "7:30"],
                texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> del área de programación de Claro. ¿Me comunico con <strong>${d.cliente}</strong>? Nos comunicamos respecto a su visita técnica programada para el día (fecha original). Sin embargo, contamos con disponibilidad para el día de mañana entre 7 y 7:30am. ¿Nos podría confirmar si tiene disponibilidad para recibir a nuestro técnico? De aceptar la visita, actualizaremos inmediatamente la programación.`
            },
            {
                disparaFinal: ["telefonía", "liga 1"],
                texto: (d) => `El paquete contratado es:<br>
                🔸 Internet (velocidad) y (cantidad) repetidor(es) (Validar si figura dentro del plan)<br>
                🔸 (cantidad) decodificadores. Debe contar con el (los) televisor(es) para validar la señal de cable. (IMPORTANTE - 1 TV como mínimo para probar el servicio)<br>
                🔸 Telefonía<br>
                🔸 Liga 1MAX (Validar si figura dentro del plan)`
            },
            {
                disparaFinal: ["distrito", "instalación es"],
                texto: (d) => `La Dirección para la instalación es: <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.`
            },
            {
                disparaFinal: ["buen día", "muchas gracias"],
                texto: (d) => `Si usted no estará presente, puede dejar a una persona mayor de edad para atender al técnico. Perfecto, su visita queda confirmada para el <strong>${d.fechaFranja}</strong>, en horario (7 a 7:30am / 9AM a 1pm / de 2PM a 6PM).<br><br>Muchas gracias. ¡Que tenga un buen día!`
            }
        ]
    },
    "1.6_REPRO_AUTO": {
        categoria: "1. Guion de Programación",
        titulo: "1.6 Reprogramación automática",
        descripcion: "Clientes a los que no llegamos en el día en que su instalación fue programada.",
        parrafos: [
            {
                disparaFinal: ["visita pactada", "6pm"],
                texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> del área de programación de Claro. ¿Me comunico con <strong>${d.cliente}</strong>?<br><br>
                Le llamamos por la visita técnica programada para el día (fecha original), le ofrecemos nuestras disculpas por no haber cumplido con la visita pactada.<br><br>
                Quisiéramos coordinar con usted una nueva fecha para su visita. ¿Nos podría recibir el día de hoy / mañana en el rango horario (7 a 7:30am / 9AM a 1pm / de 2PM a 6PM)?`
            },
            {
                disparaFinal: ["telefonía", "liga 1"],
                texto: (d) => `El paquete contratado es:<br>
                🔸 Internet (velocidad) y (cantidad) repetidor(es) (Validar si figura dentro del plan)<br>
                🔸 (cantidad) decodificadores. Debe contar con el (los) televisor(es) para validar la señal de cable. (IMPORTANTE - 1 TV como mínimo para probar el servicio)<br>
                🔸 Telefonía<br>
                🔸 Liga 1MAX (Validar si figura dentro del plan)`
            },
            {
                disparaFinal: ["distrito", "instalación es"],
                texto: (d) => `La Dirección para la instalación es: <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.`
            },
            {
                disparaFinal: ["buen día", "muchas gracias"],
                texto: (d) => `Si usted no estará presente, puede dejar a una persona mayor de edad para atender al técnico. Perfecto, su visita queda confirmada para el <strong>${d.fechaFranja}</strong>, en horario (9AM a 1pm / de 2PM a 6PM).<br><br>Muchas gracias. ¡Que tenga un buen día!`
            }
        ]
    },
    "2.1_RECONFIRMA": {
        categoria: "2. Guion de Seguimiento",
        titulo: "2.1 Reconfirmación de visita",
        descripcion: "Buscamos reconfirmar el mismo día de la visita.",
        parrafos: [
            {
                disparaFinal: ["rango horario", "6pm"],
                texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> del área de programación de Claro. ¿Me comunico con <strong>${d.cliente}</strong>? Le llamamos para reconfirmar su visita programada para el día de hoy en el rango horario de (9AM a 1pm / de 2PM a 6PM).`
            },
            {
                disparaFinal: ["buen día", "rebate"],
                texto: (d) => `🔸 <strong>Respuesta SÍ:</strong> Muchas gracias por su confirmación, nuestro técnico se estará acercando en dicho rango horario. ¡Que tenga un buen día!<br>
                🔸 <strong>Respuesta NO:</strong> Speech de reprogramación (ITEM 2.2) o rechazo (ITEM 4 - REBATE).`
            }
        ]
    },
    "2.2_REPRO_MESA": {
        categoria: "2. Guion de Seguimiento",
        titulo: "2.2 Reprogramación en mesa",
        descripcion: "Cliente solicita reprogramar fecha de instalación en llamada previa a la visita.",
        parrafos: [
            {
                disparaFinal: ["disponibilidad", "6pm"],
                texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> de parte del área de programación de Claro. ¿Me comunico con <strong>${d.cliente}</strong>? Le llamamos para confirmar su instalación/migración programada para el <strong>${d.fechaFranja}</strong>, en horario (9AM a 1pm / de 2PM a 6PM). ¿Nos confirma su disponibilidad?`
            },
            {
                disparaFinal: ["buen día", "por favor"],
                texto: (d) => `🔸 <strong>Respuesta SÍ:</strong> De acuerdo, su visita queda programada para el <strong>${d.fechaFranja}</strong> en el rango (9AM a 1pm / de 2PM a 6PM). Muchas gracias por su atención. ¡Que tenga un buen día!<br>
                🔸 <strong>Respuesta NO:</strong> Lamentamos no poder atenderla el día de hoy, ¿nos podría indicar si mañana en el rango (9AM a 1pm / de 2PM a 6PM) podría recibir a nuestro técnico por favor?`
            }
        ]
    },
    "2.3_REPRO_CAMPO": {
        categoria: "2. Guion de Seguimiento",
        titulo: "2.3 Reprogramación en campo",
        descripcion: "Cliente solicita reprogramar fecha de instalación cuando el técnico está en la puerta del lugar de instalación.",
        parrafos: [
            {
                disparaFinal: ["motivo", "momento"],
                texto: (d) => `Buenas noches. Le saluda <strong>${d.asesor}</strong> de parte del área de programación de Claro. ¿Me comunico con <strong>${d.cliente}</strong>? Le llamamos por la solicitud de (<strong>${d.subTipo}</strong>). Nuestro técnico nos informa que no es posible atenderlo en este momento, ¿nos podría indicar por favor el motivo?`
            },
            {
                disparaFinal: ["buen día", "muchas gracias"],
                texto: (d) => `De acuerdo, ¿podemos programar una nueva visita el día de hoy por la (tarde)? (o según disponibilidad del cliente). Su nueva visita queda agendada para el día <strong>${d.fechaFranja}</strong> en el rango (9AM a 1pm / de 2PM a 6PM). Muchas gracias por su atención. ¡Que tenga un buen día!`
            }
        ]
    },
    "3.1_VAL_INST": {
        categoria: "3. Speech de Validación",
        titulo: "3.1 Validación - Instalaciones",
        descripcion: "Validación de la llamada tras una instalación.",
        parrafos: [
            {
                disparaFinal: ["dni", "grabada"],
                texto: (d) => `Buenas noches, le saluda <strong>${d.asesor}</strong> por encargo de la empresa Claro, le llamamos para validar si la instalación se realizó correctamente.<br><br>
                Por su seguridad esta llamada está siendo grabada el <strong>${d.fechaHoy}</strong>. Indíqueme sus Nombres y Apellidos Completos y su DNI.`
            },
            {
                disparaFinal: ["funcionamiento", "conforme"],
                texto: (d) => `Por favor confírmenos si el servicio de Internet, Cable y Telefonía ¿está todo conforme? (La pregunta es en base al plan contratado)<br><br>
                (Preguntar en caso el plan contenga la instalación de "REPETIDOR"): ¿Por favor me confirma si está conforme la instalación de "REPETIDOR" y pudo verificar su adecuado funcionamiento?`
            },
            {
                disparaFinal: ["buen día", "incognito"],
                texto: (d) => `🔸 <strong>Respuesta Sí:</strong> Continuar validación.<br>
                🔸 <strong>Respuesta No:</strong> Rechazamos, ¿cuál es el motivo?<br><br>
                Muchas gracias, ¡Que tenga un buen día!<br><br>
                <em>Nota: Por alta demanda se agotó el stock del repetidor, en su domicilio la cobertura le permitirá cubrir sin repetidor.</em><br>
                <strong>Importante (VER 1.3):</strong> Al realizar la pregunta de confirmación del repetidor, es obligatorio mostrar la pantalla de Incognito ACS resaltando o seleccionando el repetidor validado.`
            }
        ]
    },
    "3.2_VAL_MANT": {
        categoria: "3. Speech de Validación",
        titulo: "3.2 Validación - Mantenimiento",
        descripcion: "Validación de la llamada tras una atención de mantenimiento.",
        parrafos: [
            {
                disparaFinal: ["dni", "grabada"],
                texto: (d) => `Buenas noches, le saluda <strong>${d.asesor}</strong> por encargo de Claro, le llamamos para validar la atención de mantenimiento del servicio.<br><br>
                Por su seguridad esta llamada está siendo grabada el <strong>${d.fechaHoy}</strong>. Indíqueme sus Nombres y Apellidos Completos y su DNI.`
            },
            {
                disparaFinal: ["funcionamiento", "conforme"],
                texto: (d) => `Por favor confírmenos si el técnico logró solucionar el servicio de Internet, Cable y Telefonía y si todo está conforme. (La pregunta es en base al problema con el servicio contratado)<br><br>
                (Preguntar en caso el plan contenga la instalación de "REPETIDOR"): ¿Por favor me confirma si está conforme la instalación de "REPETIDOR" y pudo verificar su adecuado funcionamiento?`
            },
            {
                disparaFinal: ["buen día", "incognito"],
                texto: (d) => `🔸 <strong>Respuesta Sí:</strong> Continuar validación.<br>
                🔸 <strong>Respuesta No:</strong> Rechazamos.<br><br>
                Muchas gracias, ¡Que tenga un buen día!<br><br>
                <strong>Importante (VER 1.3):</strong> Al realizar la pregunta de confirmación del repetidor, es obligatorio mostrar la pantalla de Incognito ACS resaltando o seleccionando el repetidor validado.`
            }
        ]
    },
    "3.3_VAL_PV": {
        categoria: "3. Speech de Validación",
        titulo: "3.3 Validación - Post-venta",
        descripcion: "Validación de la llamada tras una atención de post-venta.",
        parrafos: [
            {
                disparaFinal: ["dni", "grabada"],
                texto: (d) => `Buenas noches, le saluda <strong>${d.asesor}</strong> por encargo de Claro, le llamamos para validar la atención de post-venta realizada (cambio de plan, etc.).<br><br>
                Por su seguridad esta llamada está siendo grabada el <strong>${d.fechaHoy}</strong>. Indíqueme sus Nombres y Apellidos Completos y su DNI.`
            },
            {
                disparaFinal: ["funcionamiento", "conforme"],
                texto: (d) => `Por favor confírmenos si el servicio de Internet, Cable y Telefonía ¿está todo conforme? (La pregunta es en base al plan contratado)<br><br>
                (Preguntar en caso el plan contenga la instalación de "REPETIDOR"): ¿Por favor me confirma si está conforme la instalación de "REPETIDOR" y pudo verificar su adecuado funcionamiento?`
            },
            {
                disparaFinal: ["buen día", "incognito"],
                texto: (d) => `🔸 <strong>Respuesta Sí:</strong> Continuar validación.<br>
                🔸 <strong>Respuesta No:</strong> Rechazamos, ¿cuál es el motivo?<br><br>
                Muchas gracias, ¡Que tenga un buen día!<br><br>
                <strong>Importante (VER 1.3):</strong> Al realizar la pregunta de confirmación del repetidor, es obligatorio mostrar la pantalla de Incognito ACS resaltando o seleccionando el repetidor validado.`
            }
        ]
    }
};

// ============================================================================
// 4. REBATES ANTE UN RECHAZO (COMPLETOS, SIN RESUMIR NI RECORTAR)
// ============================================================================
const REBATES_OFICIALES = {
    "4.1_REB_MIGRA": {
        titulo: "4.1 Rebate - No desea la migración tecnológica",
        subtitulo: "Cliente no desea la migración tecnológica de equipos.",
        texto: (d) => `Sr(a). <strong>${d.cliente}</strong>, es importante realizar la actualización tecnológica de los equipos que tiene actualmente y aprovechar al 100% la velocidad que tiene contratada, una conexión más estable, mayor velocidad de navegación y una mejor experiencia con su internet. Quiero mencionar que se estará realizando cambio de equipos y cableado para mejorar su servicio.<br><br>
        Por ello, es importante que pueda brindarnos un espacio de tiempo para realizar este trabajo.`
    },
    "4.2_REB_DEMORA_CAMPO": {
        titulo: "4.2 Rebate - Demoras en la instalación en campo",
        subtitulo: "Cliente molesto por el tiempo de instalación en campo.",
        texto: (d) => `Sr(a). <strong>${d.cliente}</strong>, entendemos su incomodidad por el tiempo de instalación y le pedimos disculpas por la demora. Le aseguramos que nuestro técnico realizará el trabajo con el mayor cuidado para garantizar que su migración quede correctamente instalada y operativa. Le pedimos un poco de paciencia porque el objetivo es dejar su servicio funcionando al 100% y evitar futuros inconvenientes.`
    },
    "4.3_REB_DEMORA_VISITA": {
        titulo: "4.3 Rebate - Demoras en la visita técnica",
        subtitulo: "Cliente molesto por el tiempo de espera de la visita.",
        texto: (d) => `Sr(a). <strong>${d.cliente}</strong>, entendemos su incomodidad por el tiempo de espera y le pedimos disculpas por los inconvenientes ocasionados. Queremos asegurarle que nuestra prioridad es completar su instalación lo antes posible para que pueda disfrutar de los servicios de Claro. Por ello, le solicitamos que nos permita realizar la visita en el horario indicado; nuestro técnico se encargará de dejar el servicio operativo y, al finalizar, se realizará un reporte fotográfico como sustento de la instalación.`
    },
    "4.4_REB_TELEFONIA": {
        titulo: "4.4 Rebate - No desea telefonía",
        subtitulo: "Cliente rechaza el servicio de telefonía.",
        texto: (d) => `Sr(a). <strong>${d.cliente}</strong>, recuerde que ya que está contratando el servicio de internet y por solo S/ 1 adicional puede llevar también la telefonía como parte de la promoción.<br><br>
        Por eso, mi recomendación es que aproveche la promoción y tenga ambos servicios por solo S/ 1 adicional.`
    },
    "4.5_REB_REPETIDOR": {
        titulo: "4.5 Rebate - No desea repetidor",
        subtitulo: "Cliente rechaza el repetidor.",
        texto: (d) => `Sr(a). <strong>${d.cliente}</strong>, recuerde que con el repetidor tendrá mayor cobertura de WIFI en su domicilio, podrá tener señal WIFI en lugares más alejados del router.<br><br>
        <strong>PROMOCIÓN ACTUAL.</strong>`
    },
    "4.6_REB_NO_SERVICIO": {
        titulo: "4.6 Rebate - No desea el servicio",
        subtitulo: "Cliente indica que ya no desea el servicio.",
        texto: (d) => `<strong>Yo no vivo en ese domicilio / Soy el Titular, pero yo no vivo allí</strong><br>
        🔸 ¿En todo caso podría facilitarnos el número del usuario para poder validar si hay algún inconveniente con el servicio? ¿Y de ser así poder coordinar fecha y hora de visita?<br><br>
        <strong>Ya no deseo, no me encontraré en casa / Ya no deseo, voy a viajar</strong><br>
        🔸 ¿Habrá algún familiar en casa que sea mayor de edad y pueda recibir al técnico?<br>
        🔸 ¿Me indica qué día tiene disponible para que el técnico pueda acercarse y realizar la validación del inconveniente reportado?<br><br>
        <strong>Ya no deseo, mi servicio ya se encuentra operativo</strong><br>
        🔸 Con esta atención, garantizamos que, si tuvo algún inconveniente, este no se vuelva a presentar.<br><br>
        Recuerde que nuestro objetivo es brindarle un servicio de calidad, por ello es importante que reciba la atención del técnico.`
    }
};
