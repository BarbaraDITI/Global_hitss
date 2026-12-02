// ============================================================================
// CONFIGURACIÓN EXACTA DE CATEGORÍAS, SUBMOTIVOS DE RECHAZO Y SPEECHES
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

const SPEECH_COMPLETOS_CONFIG = {
    "1.1_PM3": {
        categoria: "1. Programación",
        titulo: "1.1 PM3 - No confirmaron fecha",
        textoCompleto: (d) => `
            <p><strong>1. SALUDO Y PRESENTACIÓN:</strong><br>
            Buenas noches/tardes. Le saluda <strong>${d.asesor}</strong> de parte del área de programación de Claro. ¿Me comunico con el/la titular <strong>${d.cliente}</strong>?</p>
            <p><strong>2. MOTIVO Y VALIDACIÓN DE PAQUETE / DIRECCIÓN:</strong><br>
            Le llamamos porque intentamos comunicarnos anteriormente sin éxito respecto a su solicitud de <strong>${d.subTipo}</strong>. ¿Nos confirma su disponibilidad para recibir al técnico hoy o mañana en los rangos de 9:00 AM a 1:00 PM o de 2:00 PM a 6:00 PM?<br>
            🔸 <em>Validar paquete contratado:</em> Internet / Repetidores / Decodificadores (1 TV mín.) / Telefonía / Liga 1MAX.<br>
            📍 <em>Confirmar dirección:</em> <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.</p>
            <p><strong>3. CIERRE Y MAYOR DE EDAD:</strong><br>
            Recuerde que si usted no estará presente en el domicilio, puede dejar a una persona mayor de edad con su documento de identidad para atender al técnico. Perfecto, su visita queda confirmada para el <strong>${d.fechaFranja}</strong>. Muchas gracias por su tiempo. ¡Que tenga un excelente día!</p>
        `
    },
    "1.2_D1": {
        categoria: "1. Programación",
        titulo: "1.2 D+1 - Instalaciones / Migraciones",
        textoCompleto: (d) => `
            <p><strong>1. SALUDO Y PRESENTACIÓN:</strong><br>
            Buenas noches/tardes. Le saluda <strong>${d.asesor}</strong> de parte del área de programación de Claro. ¿Me comunico con <strong>${d.cliente}</strong>?</p>
            <p><strong>2. MOTIVO Y VALIDACIÓN DE PAQUETE / DIRECCIÓN:</strong><br>
            Le llamamos para confirmar su visita de instalación/migración programada para el día de mañana <strong>${d.fechaFranja}</strong>. ¿Nos confirma su disponibilidad en ese horario?<br>
            🔸 <em>Validar servicios:</em> Internet / Repetidores / Decos (1 TV mín.) / Telefonía / Liga 1MAX.<br>
            📍 <em>Confirmar dirección:</em> <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.</p>
            <p><strong>3. CIERRE Y MAYOR DE EDAD:</strong><br>
            Si usted no se encuentra en casa, puede dejar a una persona mayor de edad para recibir al técnico. Perfecto, su visita queda confirmada para el <strong>${d.fechaFranja}</strong>. Muchas gracias por atender nuestra llamada. ¡Que tenga un buen día!</p>
        `
    },
    "1.3_PV": {
        categoria: "1. Programación",
        titulo: "1.3 D+1 / PV Senior (Post-Venta)",
        textoCompleto: (d) => `
            <p><strong>1. SALUDO Y PRESENTACIÓN:</strong><br>
            Buenas noches/tardes. Le saluda <strong>${d.asesor}</strong> del área de programación de Claro. ¿Me comunico con <strong>${d.cliente}</strong>?</p>
            <p><strong>2. VALIDACIÓN POST-VENTA, EQUIPOS Y DISTRITO:</strong><br>
            Le llamamos por su solicitud de <strong>${d.subTipo}</strong> programada para mañana <strong>${d.fechaFranja}</strong>. ¿Nos confirma su disponibilidad?<br>
            🔸 <em>CATV:</em> Confirmar modelo de deco (HD, DVR, BÁSICO HD, IPTV).<br>
            🔸 <em>Si es TRASLADO EXTERNO:</em> Validar que cuente con los equipos en la nueva dirección (si no los tiene, rechazar y solicitar llamar al 123).<br>
            📍 <em>Dirección:</em> <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.</p>
            <p><strong>3. CIERRE DE VISITA:</strong><br>
            Puede dejar a una persona mayor de edad para atender al técnico. Su visita queda confirmada para el <strong>${d.fechaFranja}</strong>. Muchas gracias. ¡Que tenga un buen día!</p>
        `
    },
    "1.4_ADELANTO": {
        categoria: "1. Programación",
        titulo: "1.4 Adelanto de Visita",
        textoCompleto: (d) => `
            <p><strong>1. SALUDO Y PRESENTACIÓN:</strong><br>
            Buenas noches/tardes, le saluda <strong>${d.asesor}</strong> del área de programación de Claro. ¿Me comunico con <strong>${d.cliente}</strong>?</p>
            <p><strong>2. PROPUESTA DE ADELANTO, TECNOLOGÍA Y DISTRITO:</strong><br>
            Contamos con disponibilidad técnica más cercana y nos comunicamos para consultarle si desea adelantar su visita para el día <strong>${d.fechaFranja}</strong>.<br>
            🔸 <em>Validar:</em> Tecnología (Fibra Óptica / Coaxial) y paquete contratado.<br>
            📍 <em>Dirección:</em> <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.</p>
            <p><strong>3. CIERRE Y ACTUALIZACIÓN:</strong><br>
            De aceptar el adelanto, actualizamos su cita inmediatamente. Recuerde que puede dejar a una persona mayor de edad. Su visita queda confirmada para el <strong>${d.fechaFranja}</strong>. Muchas gracias. ¡Que tenga un buen día!</p>
        `
    },
    "1.5_AM0": {
        categoria: "1. Programación",
        titulo: "1.5 AM0 (7:00am - 7:30am)",
        textoCompleto: (d) => `
            <p><strong>1. SALUDO Y PRESENTACIÓN:</strong><br>
            Buenas noches/tardes. Le saluda <strong>${d.asesor}</strong> del área de programación de Claro. ¿Me comunico con <strong>${d.cliente}</strong>?</p>
            <p><strong>2. OFERTA AM0, PAQUETE Y DISTRITO:</strong><br>
            Contamos con disponibilidad prioritaria para mañana a primera hora, entre las <strong>7:00 y 7:30 AM</strong>. ¿Nos confirma si puede recibir a nuestro técnico en ese horario?<br>
            📍 <em>Validar paquete y dirección:</em> <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.</p>
            <p><strong>3. CIERRE AM0:</strong><br>
            Puede dejar a una persona mayor de edad para atender la visita. Su cita queda confirmada para el <strong>${d.fechaFranja}</strong>. Muchas gracias. ¡Que tenga un buen día!</p>
        `
    },
    "1.6_REPRO_AUTO": {
        categoria: "1. Programación",
        titulo: "1.6 Reprogramación Automática",
        textoCompleto: (d) => `
            <p><strong>1. SALUDO Y PRESENTACIÓN:</strong><br>
            Buenas noches/tardes. Le saluda <strong>${d.asesor}</strong> del área de programación de Claro. ¿Me comunico con <strong>${d.cliente}</strong>?</p>
            <p><strong>2. DISCULPAS, NUEVA FECHA Y DISTRITO:</strong><br>
            En primer lugar le ofrecemos nuestras disculpas por no haber podido cumplir con la visita pactada anteriormente. ¿Nos podría recibir hoy o mañana en el rango <strong>${d.fechaFranja}</strong>?<br>
            📍 <em>Validar paquete y dirección:</em> <strong>${d.direccion}</strong> en el distrito de <strong>${d.distrito}</strong>.</p>
            <p><strong>3. CIERRE:</strong><br>
            Puede dejar a una persona mayor de edad para recibir al técnico. Su visita queda confirmada para el <strong>${d.fechaFranja}</strong>. Muchas gracias por su comprensión. ¡Que tenga un buen día!</p>
        `
    },
    "2.1_RECONFIRMA": {
        categoria: "2. Seguimiento",
        titulo: "2.1 Reconfirmación de Visita (Mismo día)",
        textoCompleto: (d) => `
            <p><strong>1. SALUDO Y PRESENTACIÓN:</strong><br>
            Buenas noches/tardes. Le saluda <strong>${d.asesor}</strong> del área de programación de Claro. ¿Me comunico con <strong>${d.cliente}</strong>?</p>
            <p><strong>2. RECONFIRMACIÓN DE VISITA DE HOY:</strong><br>
            Le llamamos para reconfirmar su visita técnica programada para el día de hoy en el rango horario de <strong>${d.fechaFranja}</strong>. ¿Se encuentra disponible para recibir al técnico?</p>
            <p><strong>3. CIERRE SEGÚN RESPUESTA:</strong><br>
            🔸 <strong>Si SÍ confirma:</strong> Muchas gracias por su confirmación, nuestro técnico se estará acercando dentro de dicho rango horario. Recuerde dejar a un mayor de edad si usted sale. ¡Que tenga un buen día!<br>
            🔸 <strong>Si NO puede hoy:</strong> Pasar a Reprogramación en Mesa (2.2) o aplicar Rebate.</p>
        `
    },
    "2.2_REPRO_MESA": {
        categoria: "2. Seguimiento",
        titulo: "2.2 Reprogramación en Mesa",
        textoCompleto: (d) => `
            <p><strong>1. SALUDO Y PRESENTACIÓN:</strong><br>
            Buenas noches/tardes. Le saluda <strong>${d.asesor}</strong> de parte del área de programación de Claro. ¿Me comunico con <strong>${d.cliente}</strong>?</p>
            <p><strong>2. CONSULTA DE DISPONIBILIDAD:</strong><br>
            Le llamamos respecto a su solicitud de <strong>${d.subTipo}</strong> programada para el <strong>${d.fechaFranja}</strong>. ¿Nos confirma si podrá recibir a nuestro personal técnico?</p>
            <p><strong>3. CIERRE / NUEVA FECHA:</strong><br>
            🔸 <strong>Si SÍ:</strong> Su visita queda programada para el <strong>${d.fechaFranja}</strong>. ¡Que tenga un buen día!<br>
            🔸 <strong>Si NO:</strong> Lamentamos no poder atenderlo en este horario, ¿para qué fecha y rango horario (9AM-1PM / 2PM-6PM) desea reprogramar su visita? Perfecto, queda agendada para el <strong>${d.fechaFranja}</strong>. ¡Que tenga un buen día!</p>
        `
    },
    "2.3_REPRO_CAMPO": {
        categoria: "2. Seguimiento",
        titulo: "2.3 Reprogramación en Campo",
        textoCompleto: (d) => `
            <p><strong>1. SALUDO Y PRESENTACIÓN:</strong><br>
            Buenas noches/tardes. Le saluda <strong>${d.asesor}</strong> de parte del área de programación de Claro. ¿Me comunico con <strong>${d.cliente}</strong>?</p>
            <p><strong>2. CONSULTA DE MOTIVO EN PUERTA:</strong><br>
            Le llamamos por la solicitud de <strong>${d.subTipo}</strong>. Nuestro técnico en campo nos informa que no es posible atenderlo en este momento, ¿nos podría indicar por favor el motivo?</p>
            <p><strong>3. REAGENDAMIENTO Y CIERRE:</strong><br>
            De acuerdo, ¿podemos programar una nueva visita para el día <strong>${d.fechaFranja}</strong>? Recuerde que puede dejar a una persona mayor de edad para recibir al técnico. Su nueva visita queda agendada. Muchas gracias. ¡Que tenga un buen día!</p>
        `
    },
    "3.1_VAL_INST": {
        categoria: "3. Validación",
        titulo: "3.1 Validación - Instalaciones",
        textoCompleto: (d) => `
            <p><strong>1. PRESENTACIÓN Y GRABACIÓN:</strong><br>
            Buenas noches/tardes, le saluda <strong>${d.asesor}</strong> por encargo de la empresa Claro, le llamamos para validar si la instalación se realizó correctamente. Por su seguridad esta llamada está siendo grabada hoy <strong>${d.fechaHoy}</strong>. Por favor, indíqueme sus Nombres y Apellidos Completos y su número de DNI.</p>
            <p><strong>2. CONFORMIDAD DEL SERVICIO Y REPETIDOR:</strong><br>
            ¿El servicio de Internet, Cable y Telefonía quedó funcionando todo conforme?<br>
            🔸 <em>Si lleva REPETIDOR:</em> Verificar en pantalla <strong>Incognito ACS</strong> el repetidor validado y confirmar su correcto funcionamiento.</p>
            <p><strong>3. CIERRE DE VALIDACIÓN:</strong><br>
            🔸 <strong>Sí conforme:</strong> Continuamos con la validación exitosa. Muchas gracias por su tiempo, ¡que tenga un buen día!<br>
            🔸 <strong>No conforme:</strong> Procedemos con el rechazo de la validación, ¿cuál es el motivo de la inconformidad?</p>
        `
    },
    "3.2_VAL_MANT": {
        categoria: "3. Validación",
        titulo: "3.2 Validación - Mantenimiento",
        textoCompleto: (d) => `
            <p><strong>1. PRESENTACIÓN Y GRABACIÓN:</strong><br>
            Buenas noches/tardes, le saluda <strong>${d.asesor}</strong> por encargo de Claro, le llamamos para validar la atención de mantenimiento de su servicio. Por su seguridad esta llamada está siendo grabada hoy <strong>${d.fechaHoy}</strong>. Indíqueme sus Nombres y Apellidos Completos y su DNI.</p>
            <p><strong>2. SOLUCIÓN TÉCNICA:</strong><br>
            ¿El técnico logró solucionar el inconveniente y su servicio está funcionando todo conforme? (Validar repetidor en Incognito ACS si aplica).</p>
            <p><strong>3. CIERRE:</strong><br>
            Muchas gracias por confirmar. ¡Que tenga un excelente día!</p>
        `
    },
    "3.3_VAL_PV": {
        categoria: "3. Validación",
        titulo: "3.3 Validación - Post-Venta",
        textoCompleto: (d) => `
            <p><strong>1. PRESENTACIÓN Y GRABACIÓN:</strong><br>
            Buenas noches/tardes, le saluda <strong>${d.asesor}</strong> por encargo de Claro, le llamamos para validar la atención de post-venta realizada en su domicilio. Por su seguridad esta llamada está siendo grabada hoy <strong>${d.fechaHoy}</strong>. Indíqueme sus Nombres y Apellidos Completos y su DNI.</p>
            <p><strong>2. CONFORMIDAD DEL SERVICIO:</strong><br>
            ¿El cambio/traslado quedó operativo y todo conforme? (Validar repetidor en Incognito ACS si aplica).</p>
            <p><strong>3. CIERRE:</strong><br>
            Muchas gracias por su tiempo. ¡Que tenga un buen día!</p>
        `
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
