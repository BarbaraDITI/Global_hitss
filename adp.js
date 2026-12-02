// ============================================================================
// CONFIGURACIÓN DE CATEGORÍAS Y SUBMOTIVOS DE TIPIFICACIÓN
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

// ============================================================================
// MÓDULO ADP: AUTENTICACIÓN, EXTRACTOR TOA/PREDICTIVO Y CONTROL TELEPROMPTER
// ============================================================================
const SUPABASE_URL = 'https://tjflvdvnsxmrkouleoyn.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_-1DlkWkPrU2UeogbcApIzQ_NUVR58_4';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const URL_MICROSOFT_FORMS = "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=CkbVXyW03kmb0PzSYnDTDHJyTl3EI1JImzWpf0AOFcFUQVRVUkRGUUlNNzhDUktCNjBSN0hQOVozWi4u";
const URL_FORMS_PRELLENADA = "";

const METAS_TIEMPO_HABLADO = { 'Full Time': 150, 'Part Time': 90 };

// Diccionario de palabras clave que validan conversación productiva real de gestión
const PALABRAS_CLAVE_PRODUCTIVAS = [
    "claro", "programación", "programacion", "comunico", "buenas", "buenos",
    "confirma", "confirmar", "disponibilidad", "visita", "técnico", "tecnico",
    "franja", "horario", "mañana", "tarde", "instalación", "instalacion",
    "migración", "migracion", "solicitud", "dirección", "direccion", "distrito",
    "paquete", "internet", "velocidad", "repetidor", "decodificador", "cable",
    "telefonía", "telefonia", "liga", "televisor", "fibra", "coaxial",
    "reprogramar", "reprogramación", "reprogramacion", "agendada", "agendar",
    "rechazo", "rechazamos", "motivo", "cancelar", "desea", "servicio",
    "validación", "validacion", "validar", "grabada", "dni", "apellidos",
    "conforme", "funcionamiento", "cobertura", "promoción", "promocion",
    "gracias", "buen día", "buen dia", "atención", "atencion", "disculpas",
    "sot", "titular", "domicilio", "mayor de edad"
];

let usuarioActivo = null;
let usuarioTemporal = null;
let gestionesDelDiaLocal = [];
let horaInicioActividad = new Date().toISOString();
let fechaToaPorDefecto = "";
let franjaToaPorDefecto = "AM1";
let modoPredictivo = false;
let ventanasExternasAbiertas = {};

let parrafoActivoSpeech = 0;
let reconocimientoVoz = null;
let escuchandoVoz = false;

// Variables de control de tiempo productivo hablado en la SOT actual
let segundosHabladosSotActual = 0;
let inicioTramoProductivoMs = null;
let ultimoPulsoProductivoMs = null;
let timerVerificacionVoz = null;

let planoExtraido = "S/N";
let subTipoExtraido = "S/N";
let codClienteExtraido = "S/N";
let direccionExtraida = "S/N";
let distritoExtraido = "S/N";

function obtenerFechaLima() {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' });
}

function obtenerHoraLima() {
    return parseInt(new Date().toLocaleTimeString('en-GB', { timeZone: 'America/Lima', hour: '2-digit' }), 10);
}

function evaluarEstadoRendimiento(sots, diasActivos = 1) {
    const umbralMedio = 61 * diasActivos;
    const umbralMeta = 85 * diasActivos;
    if (sots >= umbralMeta) return { texto: 'CUMPLE LA META', color: '#15803d', metaReferencia: umbralMeta };
    if (sots >= umbralMedio) return { texto: 'RENDIMIENTO MEDIO', color: '#d97706', metaReferencia: umbralMeta };
    return { texto: 'RENDIMIENTO BAJO', color: '#b91c1c', metaReferencia: umbralMeta };
}

document.addEventListener('DOMContentLoaded', () => {
    const hoy = obtenerFechaLima();
    fechaToaPorDefecto = hoy;

    if (document.getElementById('adp-filtro-fecha-historial')) document.getElementById('adp-filtro-fecha-historial').value = hoy;
    if (document.getElementById('admin-filtro-fecha')) document.getElementById('admin-filtro-fecha').value = hoy;

    document.getElementById('input-codigo-e')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); verificarCodigoE(); }
    });

    ['win-habilitar-franja', 'win-teleprompter', 'win-biblioteca-speech'].forEach(id => {
        cerrarVentanaFlotante(id);
    });

    habilitarArrastreVentana('win-habilitar-franja', 'header-win-franja');
    habilitarArrastreVentana('win-teleprompter', 'header-win-teleprompter');
    habilitarArrastreVentana('win-biblioteca-speech', 'header-win-biblioteca');

    inicializarSelectorSpeech();
    actualizarSubcategorias();
    renderizarSpeechCompleto();
    filtrarBibliotecaSpeech('TODOS');

    const sesionGuardada = localStorage.getItem('sesion_hitss_v4');
    if (sesionGuardada) {
        usuarioActivo = JSON.parse(sesionGuardada);
        mostrarInterfazPorRol(usuarioActivo);
    }
});

// ============================================================================
// VENTANAS FLOTANTES INTERNAS + VENTANA EXTERNA REAL
// ============================================================================
function habilitarArrastreVentana(winId, headerId) {
    const win = document.getElementById(winId);
    const header = document.getElementById(headerId);
    if (!win || !header) return;

    header.addEventListener('mousedown', (e) => {
        if (e.target.closest('button')) return;
        e.preventDefault();
        let pos3 = e.clientX;
        let pos4 = e.clientY;

        const onMouseMove = (ev) => {
            ev.preventDefault();
            const pos1 = pos3 - ev.clientX;
            const pos2 = pos4 - ev.clientY;
            pos3 = ev.clientX;
            pos4 = ev.clientY;

            const maxLeft = Math.max(10, window.innerWidth - win.offsetWidth - 10);
            const maxTop = Math.max(10, window.innerHeight - 60);
            win.style.top = Math.min(maxTop, Math.max(10, win.offsetTop - pos2)) + "px";
            win.style.left = Math.min(maxLeft, Math.max(10, win.offsetLeft - pos1)) + "px";
            win.style.right = "auto";
            win.style.bottom = "auto";
        };

        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    });
}

function abrirVentanaFlotante(winId) {
    const win = document.getElementById(winId);
    if (!win) return;
    win.classList.remove('oculto');
    win.style.display = 'flex';
    win.style.left = '20px';
    win.style.top = '75px';

    if (winId === 'win-habilitar-franja') actualizarFormatoHabilitarFranja();
    if (winId === 'win-teleprompter') renderizarSpeechCompleto();
    if (winId === 'win-biblioteca-speech') filtrarBibliotecaSpeech('TODOS');
}

function cerrarVentanaFlotante(winId) {
    const win = document.getElementById(winId);
    if (win) {
        win.classList.add('oculto');
        win.style.display = 'none';
    }
}

function abrirEnVentanaExterna(winId, titulo) {
    cerrarVentanaFlotante(winId);

    if (winId === 'win-habilitar-franja') actualizarFormatoHabilitarFranja();
    if (winId === 'win-teleprompter') renderizarSpeechCompleto();
    if (winId === 'win-biblioteca-speech') filtrarBibliotecaSpeech('TODOS');

    const popup = window.open('', winId, 'width=560,height=640,top=60,left=60,resizable=yes,scrollbars=yes,toolbar=no,menubar=no,location=no');
    if (!popup) {
        return alert("⚠️ El navegador bloqueó la ventana emergente. Permite ventanas emergentes en el icono de la barra de direcciones.");
    }

    ventanasExternasAbiertas[winId] = popup;
    sincronizarVentanaExterna(winId);
    mostrarToast(`📌 "${titulo}" abierto fuera del navegador`);
}

function sincronizarVentanaExterna(winId) {
    const popup = ventanasExternasAbiertas[winId];
    if (!popup || popup.closed) return;

    const winElement = document.getElementById(winId);
    if (!winElement) return;

    const bodyHtml = winElement.querySelector('.floating-body').innerHTML;
    const headerTitle = winElement.querySelector('.floating-header span').innerText;

    const doc = popup.document;
    doc.open();
    doc.write('<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>' + headerTitle + '</title>');
    doc.write('<link rel="stylesheet" href="styles.css?v=9950">');
    doc.write('<style>body{margin:0;padding:0;background:#fff;}.ext-header{background:linear-gradient(135deg,#14532d 0%,#166534 100%);color:#fff;padding:10px 14px;font-weight:700;font-size:0.9rem;display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #d97706;position:sticky;top:0;z-index:10;}.ext-body{padding:12px;}</style>');
    doc.write('</head><body>');
    doc.write('<div class="ext-header"><span>' + headerTitle + '</span><button class="btn btn-sm btn-danger" onclick="window.close()">✕ Cerrar</button></div>');
    doc.write('<div class="ext-body">' + bodyHtml + '</div>');
    doc.write('</body></html>');
    doc.close();

    doc.querySelectorAll('[onclick]').forEach(el => {
        const code = el.getAttribute('onclick');
        if (code && code !== 'window.close()') {
            el.onclick = () => {
                window.eval(code);
                setTimeout(() => sincronizarVentanaExterna(winId), 60);
            };
        }
    });

    doc.querySelectorAll('[onchange]').forEach(el => {
        const code = el.getAttribute('onchange');
        el.onchange = () => {
            const mainEl = document.getElementById(el.id);
            if (mainEl) mainEl.value = el.value;
            window.eval(code);
            setTimeout(() => sincronizarVentanaExterna(winId), 60);
        };
    });

    doc.querySelectorAll('[oninput]').forEach(el => {
        const code = el.getAttribute('oninput');
        el.oninput = () => {
            const mainEl = document.getElementById(el.id);
            if (mainEl) mainEl.value = el.value;
            window.eval(code);
            const mainOut = document.getElementById('outputHabilitarFranja');
            const extOut = doc.getElementById('outputHabilitarFranja');
            if (mainOut && extOut) extOut.value = mainOut.value;
        };
    });

    const mainSel = document.getElementById('select-speech-guion');
    const extSel = doc.getElementById('select-speech-guion');
    if (mainSel && extSel) extSel.value = mainSel.value;
}

// ============================================================================
// AUTENTICACIÓN
// ============================================================================
async function verificarCodigoE() {
    const codigo = document.getElementById('input-codigo-e').value.toUpperCase().trim();
    if (!codigo) return mostrarToast("⚠️ Ingresa tu Usuario E");

    const { data: user, error } = await supabaseClient.from('usuarios').select('*').eq('codigo_e', codigo).maybeSingle();
    if (error) return alert("Error de Supabase: " + error.message);

    document.getElementById('paso-codigo').style.display = 'none';
    if (user) {
        if (!user.activo) { alert("Usuario inactivo."); return reiniciarLogin(); }
        usuarioTemporal = user;
        if (user.password_pin) {
            document.getElementById('saludo-reconocido').innerText = `Hola, ${user.nombre_completo}`;
            document.getElementById('detalle-reconocido').innerText = `${user.codigo_e} • ${user.modalidad} • ${user.area}`;
            document.getElementById('paso-login').style.display = 'block';
        } else {
            document.getElementById('saludo-activar').innerText = `¡Bienvenido, ${user.nombre_completo}!`;
            document.getElementById('detalle-activar').innerText = `${user.codigo_e} • ${user.modalidad} • Área: ${user.area}`;
            document.getElementById('paso-activar').style.display = 'block';
        }
    } else {
        usuarioTemporal = { codigo_e: codigo };
        document.getElementById('paso-registro-nuevo').style.display = 'block';
    }
}

function validarPassword() {
    if (document.getElementById('login-pass').value.trim() === usuarioTemporal.password_pin) {
        completarLogin(usuarioTemporal);
    } else {
        mostrarToast("❌ Contraseña incorrecta");
    }
}

async function activarCuenta() {
    const nuevaPass = document.getElementById('nueva-pass').value.trim();
    if (nuevaPass.length < 4) return mostrarToast("⚠️ Mínimo 4 caracteres");
    const { data, error } = await supabaseClient.from('usuarios').update({ password_pin: nuevaPass }).eq('codigo_e', usuarioTemporal.codigo_e).select().single();
    if (error) return mostrarToast("❌ Error: " + error.message);
    completarLogin(data);
}

async function registrarDesdeCero() {
    const nombre = document.getElementById('reg-nombre').value.toUpperCase().trim();
    const modalidad = document.getElementById('reg-modalidad').value;
    const area = document.getElementById('reg-area').value;
    const pass = document.getElementById('reg-pass').value.trim();
    if (!nombre || pass.length < 4) return mostrarToast("⚠️ Completa tu nombre y contraseña");

    const { data, error } = await supabaseClient.from('usuarios').insert([{
        codigo_e: usuarioTemporal.codigo_e, nombre_completo: nombre, modalidad, area,
        password_pin: pass, fecha_ingreso: obtenerFechaLima(), rol: 'ADP', activo: true
    }]).select().single();
    if (error) return mostrarToast("❌ Error: " + error.message);
    completarLogin(data);
}

function completarLogin(user) {
    usuarioActivo = user;
    localStorage.setItem('sesion_hitss_v4', JSON.stringify(user));
    mostrarInterfazPorRol(user);
}

function mostrarInterfazPorRol(user) {
    document.getElementById('pantalla-auth').style.display = 'none';
    document.getElementById('app-principal').style.display = 'block';
    document.getElementById('badge-rol-activo').innerText = `${user.rol} • ${user.area}`;
    document.getElementById('info-usuario-topbar').innerText = `${user.nombre_completo} (${user.codigo_e})`;

    if (user.rol === 'ADMIN') {
        document.getElementById('vista-admin').style.display = 'block';
        document.getElementById('vista-adp').style.display = 'none';
        ['btn-abrir-modal-franja', 'btn-abrir-teleprompter', 'btn-abrir-biblioteca'].forEach(id => {
            document.getElementById(id).style.display = 'none';
        });
        if (typeof cargarDashboardSupervisor === 'function') cargarDashboardSupervisor();
    } else {
        document.getElementById('vista-adp').style.display = 'block';
        document.getElementById('vista-admin').style.display = 'none';
        ['btn-abrir-modal-franja', 'btn-abrir-teleprompter', 'btn-abrir-biblioteca'].forEach(id => {
            document.getElementById(id).style.display = 'inline-block';
        });
        if (user.area === 'Migraciónes') document.getElementById('cola-manual').value = 'MIGRACIONES';
        renderizarSpeechCompleto();
        filtrarBibliotecaSpeech('TODOS');
        cargarDatosPersonalesADP();
    }
}

function reiniciarLogin() {
    usuarioTemporal = null;
    ['paso-login', 'paso-activar', 'paso-registro-nuevo'].forEach(id => document.getElementById(id).style.display = 'none');
    document.getElementById('paso-codigo').style.display = 'block';
}

function cerrarSesion() {
    localStorage.removeItem('sesion_hitss_v4');
    location.reload();
}

// ============================================================================
// MODO MANUAL / PREDICTIVO Y EXTRACTOR TOA / SGA
// ============================================================================
function alternarModoOperacion() {
    modoPredictivo = !modoPredictivo;
    const btn = document.getElementById('btn-toggle-modo');
    const panel = document.getElementById('panel-predictivo');
    btn.innerText = modoPredictivo ? "Modo: PREDICTIVO ⚡" : "Modo: MANUAL";
    panel.style.display = modoPredictivo ? "block" : "none";
    if (modoPredictivo) {
        document.getElementById('cola-manual').value = 'PREDICTIVO';
        mostrarToast("⚡ Modo Predictivo activado");
    }
}

async function leerPortapapelesPredictivo() {
    try {
        const texto = await navigator.clipboard.readText();
        if (!texto.trim()) return mostrarToast("⚠️ El portapapeles está vacío");
        document.getElementById('rawInput').value = texto;
        procesarTextoTOA();
    } catch (e) {
        mostrarToast("⚠️ Permite acceso al portapapeles o pega con Ctrl+V");
    }
}

async function capturarPantallaSGA() {
    try {
        mostrarToast("📸 Selecciona la ventana de SGA / TOA...");
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const track = stream.getVideoTracks()[0];
        const imageCapture = new ImageCapture(track);
        const bitmap = await imageCapture.grabFrame();
        track.stop();

        const canvas = document.createElement('canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        canvas.getContext('2d').drawImage(bitmap, 0, 0);

        mostrarToast("⏳ Leyendo datos de la pantalla SGA...");
        const { data: { text } } = await Tesseract.recognize(canvas, 'spa');
        document.getElementById('rawInput').value = text;
        procesarTextoTOA();
    } catch (e) {
        mostrarToast("⚠️ Captura cancelada");
    }
}

function obtenerClienteData() {
    return {
        sot: document.getElementById('pvSOT').value.trim() || "S/N",
        telefono: document.getElementById('pvTel').value.trim() || "S/N",
        cliente: document.getElementById('pvCliente').value.trim() || "S/N",
        contrata: document.getElementById('pvContrata').value.trim() || "SAVAL",
        departamento: document.getElementById('pvDepartamento').value || "LIMA"
    };
}

function procesarTextoTOA() {
    const text = document.getElementById('rawInput').value;
    if (!text.trim()) return mostrarToast("⚠️ Pega el texto extraído de TOA");

    // Reiniciar reloj de actividad y cronómetro hablado productivo para esta nueva SOT
    horaInicioActividad = new Date().toISOString();
    reiniciarContadorVozSot();

    const sotMatch = text.match(/(?:SOT|Nro SOT|N° SOT|Orden)\s*[:\t\r\n]+\s*(\d+)/i) || text.match(/\b\d{8,9}\b/);
    const telMatch = text.match(/(?:Telefono|Teléfono|Contacto|Movil|Celular|Telefonos|telefonosiac)\s*[:\t\r\n]+\s*(\d{7,9})/i) || text.match(/\b9\d{8}\b/);

    let cliente = "S/N";
    const clienteMatch = text.match(/Nombre\s*[:\t\r\n]+\s*([\s\S]*?)(?=\s*(?:Tipo\s*de\s*Documento|Documento|Telefono|Teléfono|Direccion|Dirección))/i);
    if (clienteMatch && clienteMatch[1]) {
        cliente = clienteMatch[1].replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
    }
    if (/^(CLIENTE|NOMBRE|ABONADO|S\/N)$/i.test(cliente)) cliente = "S/N";

    let contrata = "SAVAL";
    const contrataMatch = text.match(/\b(?:INST|MANT|REVI|MANTENIMIENTO)\s+([A-Z0-9]+)/i);
    if (contrataMatch && contrataMatch[1]) contrata = contrataMatch[1].toUpperCase().trim();

    const fechaMatch = text.match(/(?:Fecha\s*de\s*Programacion|Fecha)\s*[:\t\r\n]+\s*(\d{1,2}\/\d{1,2}\/\d{2,4})/i) || text.match(/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/);
    if (fechaMatch && fechaMatch[1]) {
        const p = fechaMatch[1].split('/');
        if (p.length === 3) {
            fechaToaPorDefecto = `${p[2].length === 2 ? '20' + p[2] : p[2]}-${p[1].padStart(2, '0')}-${p[0].padStart(2, '0')}`;
        }
    } else {
        fechaToaPorDefecto = obtenerFechaLima();
    }

    const franjaMatch = text.match(/\b(AM0|AM1|AM2|PM1|PM2)\b/i);
    franjaToaPorDefecto = franjaMatch ? franjaMatch[1].toUpperCase() : "AM1";

    const planoMatch = text.match(/(?:Plano|Nodo)\s*[:\t\r\n]+\s*([A-Z0-9-]+)/i);
    planoExtraido = planoMatch ? planoMatch[1].trim() : "S/N";

    const subTipoMatch = text.match(/(?:Sub\s*Tipo\s*de\s*Orden|Subtipo)\s*[:\t\r\n]+\s*([^\r\n\t]+)/i);
    subTipoExtraido = subTipoMatch ? subTipoMatch[1].trim() : "S/N";

    const codClienteMatch = text.match(/(?:Código\s*de\s*Cliente|Codigo\s*de\s*Cliente|Customer\s*ID)\s*[:\t\r\n]+\s*(\d+)/i);
    codClienteExtraido = codClienteMatch ? codClienteMatch[1].trim() : "S/N";

    const lineas = text.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
    let dirEncontrada = "";
    let distEncontrado = "";
    for (let i = 0; i < lineas.length; i++) {
        if (/^(?:Direcci[oó]n|Domicilio)\s*:?$/i.test(lineas[i]) && lineas[i + 1]) dirEncontrada = lineas[i + 1];
        if (/^Distrito\s*:?$/i.test(lineas[i]) && lineas[i + 1]) distEncontrado = lineas[i + 1];
    }
    direccionExtraida = dirEncontrada || "S/N";
    distritoExtraido = distEncontrado || "S/N";

    const selectDepto = document.getElementById('pvDepartamento');
    const textoUpper = text.toUpperCase();
    for (let opt of selectDepto.options) {
        if (textoUpper.includes(opt.value)) { selectDepto.value = opt.value; break; }
    }

    document.getElementById('pvSOT').value = sotMatch ? (sotMatch[1] || sotMatch[0]) : "";
    document.getElementById('pvTel').value = telMatch ? (telMatch[1] || telMatch[0]) : "";
    document.getElementById('pvCliente').value = cliente;
    document.getElementById('pvContrata').value = contrata;

    renderizarCamposDinamicos();
    actualizarFormatoHabilitarFranja();
    reiniciarSeguimientoSpeech();
    sincronizarVentanaExterna('win-teleprompter');
    sincronizarVentanaExterna('win-habilitar-franja');
    mostrarToast("✅ Datos extraídos y cronómetro de voz reiniciado");
}

// ============================================================================
// CONTROL DE TIEMPO HABLADO PRODUCTIVO (POR VOZ + PALABRAS CLAVE)
// ============================================================================
function cerrarTramoProductivoActivo() {
    if (inicioTramoProductivoMs && ultimoPulsoProductivoMs) {
        // Suma la duración real del tramo hablado + hasta 4 seg de respuesta del cliente
        const duracionTramo = (ultimoPulsoProductivoMs - inicioTramoProductivoMs) / 1000 + 4;
        segundosHabladosSotActual += Math.max(2, Math.round(duracionTramo));
    }
    inicioTramoProductivoMs = null;
    ultimoPulsoProductivoMs = null;
}

function reiniciarContadorVozSot() {
    inicioTramoProductivoMs = null;
    ultimoPulsoProductivoMs = null;
    segundosHabladosSotActual = 0;
    actualizarIndicadorTiempoVozUI(false);
}

function obtenerSegundosProductivosSotActual() {
    let total = segundosHabladosSotActual;
    if (inicioTramoProductivoMs && ultimoPulsoProductivoMs) {
        const abierto = (Date.now() - inicioTramoProductivoMs) / 1000;
        if (abierto <= 12) total += Math.round(abierto);
        else total += Math.round((ultimoPulsoProductivoMs - inicioTramoProductivoMs) / 1000 + 4);
    }
    return Math.min(1500, total); // Tope de seguridad 25 min por SOT
}

function esFraseDeGestionProductiva(texto) {
    if (!texto || texto.length < 3) return false;
    const c = obtenerClienteData();
    // También valida si dice el apellido/nombre del cliente o el distrito de la SOT
    const palabrasCliente = (c.cliente || '').toLowerCase().split(/\s+/).filter(w => w.length >= 4 && w !== 's/n');
    const palabrasDistrito = (distritoExtraido || '').toLowerCase().split(/\s+/).filter(w => w.length >= 4 && w !== 's/n');

    return PALABRAS_CLAVE_PRODUCTIVAS.some(kw => texto.includes(kw)) ||
           palabrasCliente.some(w => texto.includes(w)) ||
           palabrasDistrito.some(w => texto.includes(w));
}

function registrarPulsoVozProductivo(texto) {
    const ahora = Date.now();
    if (esFraseDeGestionProductiva(texto)) {
        if (!inicioTramoProductivoMs) {
            inicioTramoProductivoMs = ahora;
        }
        ultimoPulsoProductivoMs = ahora;
        actualizarIndicadorTiempoVozUI(true);
    } else if (inicioTramoProductivoMs && (ahora - ultimoPulsoProductivoMs > 8000)) {
        // Si lleva más de 8 segundos hablando temas ajenos a la gestión, cierra el tramo productivo
        cerrarTramoProductivoActivo();
        actualizarIndicadorTiempoVozUI(false);
    }
}

function actualizarIndicadorTiempoVozUI(activo) {
    const segs = obtenerSegundosProductivosSotActual();
    const min = Math.floor(segs / 60);
    const sec = String(segs % 60).padStart(2, '0');
    const boxTrans = document.getElementById('teleprompter-transcripcion');
    if (boxTrans && escuchandoVoz) {
        const estadoTag = activo
            ? `<span style="background:#dcfce7; color:#15803d; padding:1px 6px; border-radius:4px;">● SUMANDO (${min}:${sec})</span>`
            : `<span style="background:#fef3c7; color:#92400e; padding:1px 6px; border-radius:4px;">⏸ PAUSA/CHARLA (${min}:${sec})</span>`;
        const textoPrevio = boxTrans.getAttribute('data-ultima-frase') || 'Escuchando llamada...';
        boxTrans.innerHTML = `${estadoTag} <span>🎙️ "${textoPrevio}"</span>`;
    }
}

// ============================================================================
// CONEXIÓN CON speeches.js (TELEPROMPTER, VOZ Y BIBLIOTECA)
// ============================================================================
function obtenerDatosParaSpeech() {
    const c = obtenerClienteData();
    return {
        asesor: usuarioActivo ? usuarioActivo.nombre_completo.toUpperCase() : "BARBARA DIAZ TINTAYA",
        cliente: c.cliente,
        direccion: direccionExtraida,
        distrito: distritoExtraido,
        subTipo: subTipoExtraido,
        fechaFranja: obtenerFechaYFranjaFormateada(),
        fechaHoy: new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })
    };
}

function inicializarSelectorSpeech() {
    const sel = document.getElementById('select-speech-guion');
    if (!sel || typeof SPEECH_COMPLETOS_CONFIG === 'undefined') return;
    sel.innerHTML = Object.entries(SPEECH_COMPLETOS_CONFIG)
        .map(([k, v]) => `<option value="${k}">${v.titulo}</option>`).join('');
}

function reiniciarSeguimientoSpeech() {
    parrafoActivoSpeech = 0;
    renderizarSpeechCompleto();
    sincronizarVentanaExterna('win-teleprompter');
}

function moverResaltadoSpeech(delta) {
    const sel = document.getElementById('select-speech-guion');
    if (typeof SPEECH_COMPLETOS_CONFIG === 'undefined') return;
    const config = SPEECH_COMPLETOS_CONFIG[sel.value];
    if (!config) return;
    parrafoActivoSpeech = Math.max(0, Math.min(config.parrafos.length - 1, parrafoActivoSpeech + delta));
    renderizarSpeechCompleto();
    sincronizarVentanaExterna('win-teleprompter');
}

function renderizarSpeechCompleto() {
    const sel = document.getElementById('select-speech-guion');
    const contenedor = document.getElementById('teleprompter-contenido');
    if (!sel || !contenedor || typeof SPEECH_COMPLETOS_CONFIG === 'undefined') return;

    const key = sel.value || "1.1_PM3";
    const config = SPEECH_COMPLETOS_CONFIG[key];
    if (!config) return;

    const datos = obtenerDatosParaSpeech();
    document.getElementById('teleprompter-etiqueta').innerText = `${config.categoria} — ${config.titulo}`;

    contenedor.innerHTML = `
        <div style="font-size:0.75rem; color:#475569; margin-bottom:8px; font-style:italic;">${config.descripcion}</div>
        ${config.parrafos.map((p, idx) => {
            const esActivo = idx === parrafoActivoSpeech;
            const yaLeido = idx < parrafoActivoSpeech;
            const estilo = esActivo
                ? 'background:#dcfce7; border-left:4px solid #15803d; padding:8px; border-radius:6px; margin-bottom:8px; box-shadow: 0 2px 6px rgba(21,128,61,0.18);'
                : yaLeido
                    ? 'opacity:0.65; padding:4px 8px; margin-bottom:6px; border-left:3px solid #86efac;'
                    : 'padding:4px 8px; margin-bottom:6px; border-left:3px solid transparent;';
            return `<div id="parrafo-speech-${idx}" style="${estilo}">${p.texto(datos)}</div>`;
        }).join('')}
    `;

    const elActivo = document.getElementById(`parrafo-speech-${parrafoActivoSpeech}`);
    if (elActivo) elActivo.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function mostrarAlertaRebate(rebateKeyPorDefecto) {
    if (typeof REBATES_OFICIALES === 'undefined') return;
    const box = document.getElementById('teleprompter-rebate-box');
    const chipsContainer = document.getElementById('rebate-chips-container');
    const textoActivo = document.getElementById('rebate-texto-activo');
    const datos = obtenerDatosParaSpeech();

    box.style.display = 'block';
    chipsContainer.innerHTML = Object.entries(REBATES_OFICIALES).map(([k, r]) =>
        `<button class="rebate-chip" onclick="seleccionarRebateChip('${k}')">${r.titulo}</button>`
    ).join('');

    const reb = REBATES_OFICIALES[rebateKeyPorDefecto] || REBATES_OFICIALES['4.6_REB_NO_SERVICIO'];
    textoActivo.innerHTML = `
        <div style="background:#fff; padding:10px; border-radius:8px; border:1px solid #fca5a5;">
            <strong style="color:#b91c1c; font-size:0.86rem;">${reb.titulo}</strong>
            <div style="font-size:0.74rem; color:#64748b; margin-bottom:6px;">${reb.subtitulo}</div>
            <div>${reb.texto(datos)}</div>
        </div>
    `;
    sincronizarVentanaExterna('win-teleprompter');
}

function seleccionarRebateChip(key) {
    if (typeof REBATES_OFICIALES === 'undefined') return;
    const datos = obtenerDatosParaSpeech();
    const reb = REBATES_OFICIALES[key];
    if (reb) {
        document.getElementById('rebate-texto-activo').innerHTML = `
            <div style="background:#fff; padding:10px; border-radius:8px; border:1px solid #fca5a5;">
                <strong style="color:#b91c1c; font-size:0.86rem;">${reb.titulo}</strong>
                <div style="font-size:0.74rem; color:#64748b; margin-bottom:6px;">${reb.subtitulo}</div>
                <div>${reb.texto(datos)}</div>
            </div>
        `;
        sincronizarVentanaExterna('win-teleprompter');
    }
}

async function alternarEscuchaSpeech() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
        return alert("⚠️ Este navegador no soporta reconocimiento de voz. Usa Google Chrome o Microsoft Edge actualizado.");
    }

    const btn = document.getElementById('btn-escucha-voz');
    const badgeMic = document.getElementById('badge-mic-estado');

    if (escuchandoVoz && reconocimientoVoz) {
        escuchandoVoz = false;
        cerrarTramoProductivoActivo();
        clearInterval(timerVerificacionVoz);
        try { reconocimientoVoz.stop(); } catch (e) {}
        if (btn) btn.innerText = "🎤 Iniciar Voz";
        if (badgeMic) badgeMic.style.display = 'none';
        sincronizarVentanaExterna('win-teleprompter');
        mostrarToast("⏹️ Micrófono detenido");
        return;
    }

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach(t => t.stop());
    } catch (err) {
        return alert("❌ No se pudo acceder al micrófono.\n\nHaz clic en el candado 🔒 junto a la dirección web y selecciona 'Permitir' en Micrófono.");
    }

    reconocimientoVoz = new SpeechRec();
    reconocimientoVoz.lang = 'es-PE';
    reconocimientoVoz.continuous = true;
    reconocimientoVoz.interimResults = true;

    let temporizadorAvance = null;

    reconocimientoVoz.onstart = () => {
        escuchandoVoz = true;
        if (btn) btn.innerText = "⏹️ Detener";
        if (badgeMic) badgeMic.style.display = 'inline-block';

        // Verifica cada 2 segundos si hubo silencio mayor a 8 seg para pausar el conteo productivo
        clearInterval(timerVerificacionVoz);
        timerVerificacionVoz = setInterval(() => {
            if (inicioTramoProductivoMs && ultimoPulsoProductivoMs && (Date.now() - ultimoPulsoProductivoMs > 8000)) {
                cerrarTramoProductivoActivo();
                actualizarIndicadorTiempoVozUI(false);
            } else if (inicioTramoProductivoMs) {
                actualizarIndicadorTiempoVozUI(true);
            }
        }, 2000);

        sincronizarVentanaExterna('win-teleprompter');
        mostrarToast("🎙️ Escuchando gestión en vivo");
    };

    reconocimientoVoz.onerror = (event) => {
        if (event.error === 'not-allowed') {
            alert("❌ Permiso de micrófono denegado. Habilítalo en el candado 🔒.");
            escuchandoVoz = false;
        }
    };

    reconocimientoVoz.onresult = (event) => {
        const ultimoIndice = event.results.length - 1;
        const resultado = event.results[ultimoIndice];
        const texto = resultado[0].transcript.toLowerCase().trim();

        const boxTrans = document.getElementById('teleprompter-transcripcion');
        if (boxTrans) boxTrans.setAttribute('data-ultima-frase', texto);

        // Evalúa si lo que dice el asesor corresponde a una gestión real
        registrarPulsoVozProductivo(texto);

        if (texto.includes('no deseo') || texto.includes('cancelar') || texto.includes('ya no quiero') || texto.includes('no vivo')) {
            mostrarAlertaRebate('4.6_REB_NO_SERVICIO');
        } else if (texto.includes('migración') || texto.includes('cambiar equipo')) {
            mostrarAlertaRebate('4.1_REB_MIGRA');
        } else if (texto.includes('instalación') && texto.includes('demora')) {
            mostrarAlertaRebate('4.2_REB_DEMORA_CAMPO');
        } else if (texto.includes('demora') || texto.includes('espera') || texto.includes('tarde')) {
            mostrarAlertaRebate('4.3_REB_DEMORA_VISITA');
        } else if (texto.includes('teléfono') || texto.includes('telefonía')) {
            mostrarAlertaRebate('4.4_REB_TELEFONIA');
        } else if (texto.includes('repetidor')) {
            mostrarAlertaRebate('4.5_REB_REPETIDOR');
        }

        if (resultado.isFinal && typeof SPEECH_COMPLETOS_CONFIG !== 'undefined') {
            const sel = document.getElementById('select-speech-guion');
            const config = SPEECH_COMPLETOS_CONFIG[sel.value];
            if (config && config.parrafos[parrafoActivoSpeech]) {
                const disparadores = config.parrafos[parrafoActivoSpeech].disparaFinal || [];
                if (disparadores.some(palabra => texto.includes(palabra)) && parrafoActivoSpeech < config.parrafos.length - 1) {
                    clearTimeout(temporizadorAvance);
                    temporizadorAvance = setTimeout(() => {
                        parrafoActivoSpeech++;
                        renderizarSpeechCompleto();
                        sincronizarVentanaExterna('win-teleprompter');
                    }, 2000);
                }
            }
        }
    };

    reconocimientoVoz.onend = () => {
        if (escuchandoVoz) {
            try { reconocimientoVoz.start(); } catch (e) {}
        }
    };

    try {
        reconocimientoVoz.start();
    } catch (e) {
        mostrarToast("⚠️ Error al iniciar voz: " + e.message);
    }
}

function filtrarBibliotecaSpeech(categoria) {
    const cont = document.getElementById('contenedor-biblioteca-speeches');
    if (!cont || typeof SPEECH_COMPLETOS_CONFIG === 'undefined') return;
    const datos = obtenerDatosParaSpeech();
    let html = "";

    if (categoria === 'TODOS' || categoria !== '4. Rebates ante un rechazo') {
        Object.entries(SPEECH_COMPLETOS_CONFIG).forEach(([key, item]) => {
            if (categoria !== 'TODOS' && item.categoria !== categoria) return;
            const cuerpo = item.parrafos.map(p => `<p style="margin:6px 0;">${p.texto(datos)}</p>`).join('');
            html += `
                <div style="border:1px solid #cbd5e1; border-radius:8px; padding:12px; background:var(--bg-body, #f8fafc);">
                    <div class="flex-between" style="margin-bottom:4px;">
                        <strong style="color:#15803d; font-size:0.92rem;">${item.titulo}</strong>
                        <button class="btn btn-sm btn-primary" onclick="usarSpeechEnVentana('${key}')">Usar con Voz</button>
                    </div>
                    <div style="font-size:0.75rem; color:#64748b; margin-bottom:8px; font-style:italic;">${item.descripcion}</div>
                    <div style="font-size:0.83rem; line-height:1.45;">${cuerpo}</div>
                </div>
            `;
        });
    }

    if ((categoria === 'TODOS' || categoria === '4. Rebates ante un rechazo') && typeof REBATES_OFICIALES !== 'undefined') {
        Object.entries(REBATES_OFICIALES).forEach(([key, reb]) => {
            html += `
                <div style="border:1.5px solid #dc2626; border-radius:8px; padding:12px; background:#fef2f2;">
                    <strong style="color:#b91c1c; display:block; font-size:0.9rem;">🛡️ ${reb.titulo}</strong>
                    <div style="font-size:0.75rem; color:#7f1d1d; margin-bottom:6px; font-style:italic;">${reb.subtitulo}</div>
                    <div style="font-size:0.83rem; color:#1e293b; line-height:1.45;">${reb.texto(datos)}</div>
                </div>
            `;
        });
    }

    cont.innerHTML = html;
}

function usarSpeechEnVentana(key) {
    document.getElementById('select-speech-guion').value = key;
    reiniciarSeguimientoSpeech();
    abrirVentanaFlotante('win-teleprompter');
    mostrarToast("✅ Speech cargado");
}

// ============================================================================
// CONTROLES DINÁMICOS Y PLANTILLAS EXACTAS OBLIGATORIAS (CON OBSERVACIÓN EN TODAS)
// ============================================================================
function actualizarSubcategorias() {
    const cat = document.getElementById('selectCategoria').value;
    const subSelect = document.getElementById('selectSubcategoria');
    subSelect.innerHTML = '';

    if (CATEGORIAS_CONFIG[cat]) {
        CATEGORIAS_CONFIG[cat].forEach(item => {
            const opt = document.createElement('option');
            opt.value = item.id;
            opt.textContent = item.nombre;
            subSelect.appendChild(opt);
        });
    }

    const mapaSpeech = { CONFIRMA: '1.2_D1', REPROGRAMAR: '2.2_REPRO_MESA', FUERA_TOA: '2.3_REPRO_CAMPO' };
    if (mapaSpeech[cat] && document.getElementById('select-speech-guion')) {
        document.getElementById('select-speech-guion').value = mapaSpeech[cat];
        reiniciarSeguimientoSpeech();
    }

    renderizarCamposDinamicos();
}

function renderizarCamposDinamicos() {
    const subcat = document.getElementById('selectSubcategoria').value;
    const contenedor = document.getElementById('contenedorDinamico');
    const bloqueFTOA2 = document.getElementById('bloque-fuera-toa-2');
    const lblPlantilla1 = document.getElementById('lbl-plantilla-1');

    if (bloqueFTOA2) {
        bloqueFTOA2.style.display = (subcat === 'FTOA_GENERAL') ? 'block' : 'none';
    }
    if (lblPlantilla1) {
        lblPlantilla1.innerText = (subcat === 'FTOA_GENERAL') ? 'Plantilla 1: Fuera de TOA' : 'Plantilla Generada';
    }

    let html = '<div class="form-grid-2">';

    if (subcat.startsWith('CONF_')) {
        html += `
            <div class="form-group"><label>Fecha de Visita</label><input type="date" id="inputFecha"></div>
            <div class="form-group"><label>Franja Horaria</label>
                <select id="selectFranja"><option value="AM0">AM0</option><option value="AM1">AM1</option><option value="AM2">AM2</option><option value="PM1">PM1</option><option value="PM2">PM2</option></select>
            </div>
            <div class="form-group"><label>ID Llamada</label><input type="text" id="inputIDLlamada" placeholder="Ej: 17909701296"></div>
            <div class="form-group"><label>Observación</label><input type="text" id="inputObs" placeholder="Observaciones..."></div>
        `;
    } else if (subcat === 'FTOA_GENERAL') {
        html += `
            <div class="form-group"><label>Fecha de Visita</label><input type="date" id="inputFecha"></div>
            <div class="form-group"><label>Franja Horaria</label>
                <select id="selectFranja"><option value="AM0">AM0</option><option value="AM1">AM1</option><option value="AM2">AM2</option><option value="PM1">PM1</option><option value="PM2">PM2</option></select>
            </div>
            <div class="form-group" style="grid-column: span 2;"><label>Motivo Reprogramación en Campo</label>
                <select id="inputMotivoDetalle">
                    <option value="# Cambios en las fechas y franjas solicitadas"># Cambios en las fechas y franjas solicitadas</option>
                    <option value="Facilidades del cliente">Facilidades del cliente</option>
                    <option value="Falta de contacto">Falta de contacto</option>
                    <option value="Ausente">Ausente</option>
                </select>
            </div>
            <div class="form-group"><label>ID Llamada</label><input type="text" id="inputIDLlamada" placeholder="Ej: 17909701296"></div>
            <div class="form-group"><label>Observación</label><input type="text" id="inputObs" placeholder="Observaciones..."></div>
        `;
    } else if (subcat === 'CICLO_CONTACTO') {
        html += `
            <div class="form-group"><label>Ciclo Nro</label><input type="text" id="inputCiclo" value="1"></div>
            <div class="form-group"><label>Cant. Llamadas</label><input type="text" id="inputCantLlamadas" value="4"></div>
            <div class="form-group"><label>Sub-Motivo</label>
                <select id="selectSubmotivo">
                    <option value="No contesta">No contesta</option>
                    <option value="Buzón de voz">Buzón de voz</option>
                    <option value="Número no existe">Número no existe</option>
                    <option value="Número incorrecto">Número incorrecto</option>
                    <option value="Llamada muda">Llamada muda</option>
                    <option value="Apagado">Apagado</option>
                    <option value="Corta llamada">Corta llamada</option>
                </select>
            </div>
            <div class="form-group"><label>ID Llamada</label><input type="text" id="inputIDLlamada" placeholder="Ej: 17909701296"></div>
            <div class="form-group" style="grid-column: span 2;"><label>Observación</label><input type="text" id="inputObs" placeholder="Observaciones del ciclo..."></div>
        `;
    } else if (subcat.startsWith('REPRO_')) {
        const esClaro = (subcat === 'REPRO_CLARO');
        html += `
            <div class="form-group" style="grid-column: span 2;"><label>Motivo Reprogramación</label>
                <select id="inputMotivoDetalle">
                    ${esClaro ? `
                        <option value="# Pérdida de fecha de agendamiento"># Pérdida de fecha de agendamiento</option>
                        <option value="Errores en la generación de la SOT">Errores en la generación de la SOT</option>
                        <option value="Inconvenientes con la contratista">Inconvenientes con la contratista</option>
                        <option value="Configuraciones de TOA (OFSC)">Configuraciones de TOA (OFSC)</option>
                    ` : `
                        <option value="# Cambios en las fechas y franjas solicitadas"># Cambios en las fechas y franjas solicitadas</option>
                        <option value="Facilidades del cliente">Facilidades del cliente</option>
                        <option value="Falta de contacto">Falta de contacto</option>
                        <option value="Ausente">Ausente</option>
                    `}
                </select>
            </div>
            <div class="form-group"><label>Nueva Fecha</label><input type="date" id="inputFecha"></div>
            <div class="form-group"><label>Nueva Franja</label>
                <select id="selectFranja"><option value="AM0">AM0</option><option value="AM1">AM1</option><option value="AM2">AM2</option><option value="PM1">PM1</option><option value="PM2">PM2</option></select>
            </div>
            <div class="form-group"><label>ID Llamada</label><input type="text" id="inputIDLlamada" placeholder="Ej: 17909701296"></div>
            <div class="form-group"><label>Observación</label><input type="text" id="inputObs" placeholder="Observaciones..."></div>
        `;
    } else if (subcat.startsWith('RECH_')) {
        const clienteData = obtenerClienteData();
        const opciones = SUBMOTIVOS_RECHAZO[subcat] || [];
        if (subcat === 'RECH_DUPLICIDAD') {
            html += `
                <div class="form-group"><label>SOT Duplicada Atendida / Referencia</label><input type="text" id="inputSotDuplicada" placeholder="Ej: 91501234"></div>
                <div class="form-group"><label>ID Llamada</label><input type="text" id="inputIDLlamada" placeholder="Ej: 17909701296"></div>
                <div class="form-group" style="grid-column: span 2;"><label>Submotivo de Rechazo</label><select id="selectSubmotivoRechazo">${opciones.map(s => `<option value="${s}">${s}</option>`).join('')}</select></div>
                <div class="form-group" style="grid-column: span 2;"><label>Observación</label><input type="text" id="inputObs" placeholder="Observaciones..."></div>
            `;
        } else if (subcat === 'RECH_DIRECCION') {
            html += `
                <div class="form-group"><label>Persona que Contesta</label><input type="text" id="inputPersonaContesta" value="${clienteData.cliente}"></div>
                <div class="form-group"><label>ID Llamada</label><input type="text" id="inputIDLlamada" placeholder="Ej: 17909701296"></div>
                <div class="form-group" style="grid-column: span 2;"><label>Dirección Correcta</label><input type="text" id="inputDireccionCorrecta" placeholder="Ingresa la dirección correcta..."></div>
                <div class="form-group" style="grid-column: span 2;"><label>Submotivo de Rechazo</label><select id="selectSubmotivoRechazo">${opciones.map(s => `<option value="${s}">${s}</option>`).join('')}</select></div>
                <div class="form-group" style="grid-column: span 2;"><label>Observación</label><input type="text" id="inputObs" placeholder="Observaciones..."></div>
            `;
        } else if (subcat === 'RECH_FRAUDE') {
            html += `
                <div class="form-group"><label>Persona que Contesta</label><input type="text" id="inputPersonaContesta" value="${clienteData.cliente}"></div>
                <div class="form-group"><label>ID Llamada</label><input type="text" id="inputIDLlamada"></div>
                <div class="form-group"><label>Customer ID / DNI</label><input type="text" id="inputCustomerID"></div>
                <div class="form-group"><label>Autorizado Por</label><input type="text" id="inputAutorizadoPor"></div>
                <div class="form-group" style="grid-column: span 2;"><label>Submotivo de Rechazo</label><select id="selectSubmotivoRechazo">${opciones.map(s => `<option value="${s}">${s}</option>`).join('')}</select></div>
                <div class="form-group" style="grid-column: span 2;"><label>Observación</label><input type="text" id="inputObs" placeholder="Observaciones..."></div>
            `;
        } else {
            html += `
                <div class="form-group"><label>Persona que Contesta</label><input type="text" id="inputPersonaContesta" value="${subcat === 'RECH_CONTACTO' ? 'NO RESPONDE / SIN CONTACTO' : clienteData.cliente}"></div>
                <div class="form-group"><label>ID Llamada</label><input type="text" id="inputIDLlamada" placeholder="Ej: 17909701296"></div>
                <div class="form-group" style="grid-column: span 2;"><label>Submotivo de Rechazo</label><select id="selectSubmotivoRechazo">${opciones.map(s => `<option value="${s}">${s}</option>`).join('')}</select></div>
                <div class="form-group" style="grid-column: span 2;"><label>Observación</label><input type="text" id="inputObs" placeholder="Observaciones..."></div>
            `;
        }
    }

    html += '</div>';
    contenedor.innerHTML = html;

    const inputFecha = document.getElementById('inputFecha');
    if (inputFecha) {
        inputFecha.value = fechaToaPorDefecto || obtenerFechaLima();
        inputFecha.addEventListener('change', renderizarSpeechCompleto);
    }
    const selectFranja = document.getElementById('selectFranja');
    if (selectFranja) {
        selectFranja.value = ['AM0','AM1','AM2','PM1','PM2'].includes(franjaToaPorDefecto) ? franjaToaPorDefecto : 'AM1';
        selectFranja.addEventListener('change', renderizarSpeechCompleto);
    }
}

function v(id) { const el = document.getElementById(id); return el ? el.value.trim() : ""; }

function obtenerFechaYFranjaFormateada() {
    const rawFecha = v('inputFecha') || fechaToaPorDefecto || obtenerFechaLima();
    const franja = v('selectFranja') || franjaToaPorDefecto || 'AM1';
    const p = rawFecha.split('-');
    return p.length === 3 ? `${p[2]}/${p[1]} ${franja}` : `${rawFecha} ${franja}`;
}

function formatearNombreCorto(nombreCompleto) {
    if (!nombreCompleto) return "ASESOR HITSS";
    const limpio = nombreCompleto.toUpperCase().trim();
    // Si viene con coma desde Forms: "RODRIGUEZ FIGEROA, ANDRE ALEXIS"
    if (limpio.includes(',')) {
        const [apellidos, nombres] = limpio.split(',').map(s => s.trim());
        const primerNombre = (nombres || '').split(/\s+/)[0] || '';
        const primerApellido = (apellidos || '').split(/\s+/)[0] || '';
        return `${primerNombre} ${primerApellido}`.trim();
    }
    // Si viene sin coma: "KELLY ADELIT CHACON COAQUIRA" -> "KELLY CHACON"
    const partes = limpio.split(/\s+/);
    if (partes.length >= 3) {
        return `${partes[0]} ${partes[partes.length - 2]}`;
    }
    return partes.join(' ');
}

function generarPlantillaSolo() {
    const clienteData = obtenerClienteData();
    if (!clienteData.sot || clienteData.sot === 'S/N') return mostrarToast("⚠️ Ingresa o extrae la SOT primero");

    const subcat = document.getElementById('selectSubcategoria').value;
    const idLlamada = v('inputIDLlamada') || "S/N";
    const fechaVisita = obtenerFechaYFranjaFormateada();
    const obsRaw = v('inputObs');
    const obs = obsRaw || "SIN OBSERVACIONES";
    const lineaObs = obsRaw ? `\nOBSERVACIÓN: ${obsRaw}` : "";
    const motivoDetalle = v('inputMotivoDetalle') || "# Cambios en las fechas y franjas solicitadas";
    const personaContesta = v('inputPersonaContesta') || clienteData.cliente;
    const submotivo = v('selectSubmotivoRechazo') || v('selectSubmotivo') || motivoDetalle;
    const nombreCorto = formatearNombreCorto(usuarioActivo.nombre_completo);
    const realizadorCompleto = `${nombreCorto} - ADP MULTISKILL HITSS`;

    let p = "";
    switch (subcat) {
        case 'FTOA_GENERAL':
            p = `*FUERA DE TOA*\n📌 SOT: ${clienteData.sot}\n⚙️ SUB TIPO: ${subTipoExtraido}\n🏡 DIRECCIÓN: ${direccionExtraida}\n📍 DISTRITO: ${distritoExtraido}\n🛠️ SERVICIO: FTTH\n🔑 PLANO: ${planoExtraido}\n👤 CLIENTE: ${clienteData.cliente}\n🔢 COD CLIENTE: ${codClienteExtraido}\n📱 CELULAR DEL CLIENTE: ${clienteData.telefono}\n📅 FECHA Y FRANJA: ${fechaVisita}${lineaObs}\n✍️ REALIZADO POR: ${realizadorCompleto}`;
            const elReproFTOA = document.getElementById('outputPlantillaReproFTOA');
            if (elReproFTOA) {
                elReproFTOA.value = `MESA MULTISKILL HITSS\nREPROGRAMADO EN CAMPO / REAGENDADO POR CLIENTE\nMOTIVO DE REPROGRAMACIÓN: CLIENTE ${motivoDetalle}\nCLIENTE: ${clienteData.cliente}\nTELÉFONO: ${clienteData.telefono}\nNUEVA FECHA Y FRANJA DE VISITA: ${fechaVisita}\nOBSERVACIÓN: ${obs}\nCONTRATA: ${clienteData.contrata}\nREALIZADO POR: ${usuarioActivo.nombre_completo.toUpperCase()}\nCÓD LLAMADA: ${idLlamada}`;
            }
            break;
        case 'CONF_LLAMADA':
            p = `MESA MULTISKILL HITSS - CONFIRMA VISITA\nSOT: ${clienteData.sot}\nDÍA Y FRANJA: ${fechaVisita}\nCLIENTE: ${clienteData.cliente}\nNUMERO: ${clienteData.telefono}\nCONTRATA: ${clienteData.contrata}${lineaObs}\nID DE LLAMADA: ${idLlamada}\nREALIZADO POR: ${usuarioActivo.nombre_completo.toUpperCase()}`;
            break;
        case 'CONF_ADELANTO':
            p = `MESA MULTISKILL HITSS - ADELANTA VISITA\nSOT: ${clienteData.sot}\nDÍA Y FRANJA: ${fechaVisita}\nCLIENTE: ${clienteData.cliente}\nNUMERO: ${clienteData.telefono}\nCONTRATA: ${clienteData.contrata}${lineaObs}\nID DE LLAMADA: ${idLlamada}\nREALIZADO POR: ${realizadorCompleto}`;
            break;
        case 'CONF_MANTIENE':
            p = `MESA MULTISKILL HITSS - MANTIENE FECHA DE VISITA\nSOT: ${clienteData.sot}\nDÍA Y FRANJA: ${fechaVisita}\nCLIENTE: ${clienteData.cliente}\nNUMERO: ${clienteData.telefono}\nCONTRATA: ${clienteData.contrata}${lineaObs}\nID DE LLAMADA: ${idLlamada}\nREALIZADO POR: ${usuarioActivo.nombre_completo.toUpperCase()}`;
            break;
        case 'CICLO_CONTACTO':
            p = `MESA MULTISKILL HITSS - CICLO DE LLAMADAS\nCICLO DE LLAMADA NRO: ${v('inputCiclo') || '1'}\nCANTIDAD DE LLAMADAS: ${v('inputCantLlamadas') || '4'}\nNUMERO: ${clienteData.telefono}\nMOTIVO: FALTA DE CONTACTO\nSUB-MOTIVO: ${v('selectSubmotivo')}${lineaObs}\nID DE LLAMADA: ${idLlamada}\nREALIZADO POR: ${realizadorCompleto}`;
            break;
        case 'REPRO_CLIENTE':
            p = `MESA MULTISKILL HITSS\nREPROGRAMADO EN MESA / REAGENDADO POR CLIENTE\nMOTIVO DE REPROGRAMACIÓN: CLIENTE ${motivoDetalle}\nCLIENTE: ${clienteData.cliente}\nTELÉFONO: ${clienteData.telefono}\nNUEVA FECHA Y FRANJA DE VISITA: ${fechaVisita}\nOBSERVACIÓN: ${obs}\nCONTRATA: ${clienteData.contrata}\nREALIZADO POR: ${realizadorCompleto}\nCÓD LLAMADA: ${idLlamada}`;
            break;
        case 'REPRO_CLARO':
            p = `MESA MULTISKILL HITSS\nREPROGRAMADO EN MESA / REAGENDADO POR CLARO\nMOTIVO DE REPROGRAMACIÓN: CLARO ${motivoDetalle}\nCLIENTE: ${clienteData.cliente}\nTELÉFONO: ${clienteData.telefono}\nNUEVA FECHA Y FRANJA DE VISITA: ${fechaVisita}\nOBSERVACIÓN: ${obs}\nCONTRATA: ${clienteData.contrata}\nREALIZADO POR: ${realizadorCompleto}\nCÓD LLAMADA: ${idLlamada}`;
            break;
        case 'RECH_NO_DESEA':
            p = `MESA MULTISKILL HITSS\nRECHAZO EN MESA / CAMPO: RECHAZADO EN MESA\nPERSONA QUE CONTESTA: ${personaContesta}\nNUMERO DE CONTACTO: ${clienteData.telefono}\nMOTIVO DEL RECHAZO: CLIENTE NO DESEA SERVICIO\nSUBMOTIVO DE RECHAZO: ${submotivo}${lineaObs}\nID DE LLAMADA: ${idLlamada}\nREALIZADO POR: ${realizadorCompleto}`;
            break;
        case 'RECH_DUPLICIDAD':
            p = `MESA MULTISKILL HITSS\nRECHAZO EN MESA / CAMPO: RECHAZADO EN MESA\nSOT ATENDIDA / DUPLICADA: ${v('inputSotDuplicada') || 'S/N'}\nMOTIVO DEL RECHAZO: POR DUPLICIDAD - MESA\nSUBMOTIVO DE RECHAZO: ${submotivo}${lineaObs}\nID DE LLAMADA: ${idLlamada}\nREALIZADO POR: ${realizadorCompleto}`;
            break;
        case 'RECH_FACILIDADES':
            p = `MESA MULTISKILL HITSS\nRECHAZO EN MESA / CAMPO: RECHAZADO EN MESA\nPERSONA QUE CONTESTA: ${personaContesta}\nNUMERO DE CONTACTO: ${clienteData.telefono}\nMOTIVO DEL RECHAZO: POR FACILIDADES TÉCNICAS DEL CLIENTE - MESA\nSUBMOTIVO DE RECHAZO: ${submotivo}${lineaObs}\nID DE LLAMADA: ${idLlamada}\nREALIZADO POR: ${realizadorCompleto}`;
            break;
        case 'RECH_CONTACTO':
            p = `MESA MULTISKILL HITSS\nRECHAZO EN MESA / CAMPO: RECHAZADO EN MESA\nPERSONA QUE CONTESTA: ${personaContesta}\nNUMERO DE CONTACTO: ${clienteData.telefono}\nMOTIVO DEL RECHAZO: POR FALTA DE CONTACTO - MESA\nSUBMOTIVO DE RECHAZO: ${submotivo}${lineaObs}\nID DE LLAMADA: ${idLlamada}\nREALIZADO POR: ${realizadorCompleto}`;
            break;
        case 'RECH_DIRECCION':
            p = `MESA MULTISKILL HITSS\nRECHAZO EN MESA / CAMPO: RECHAZADO EN MESA\nPERSONA QUE CONTESTA: ${personaContesta}\nNUMERO DE CONTACTO: ${clienteData.telefono}\nDIRECCIÓN CORRECTA: ${v('inputDireccionCorrecta') || 'S/N'}\nMOTIVO DEL RECHAZO: POR MAL INGRESO DE DIRECCIÓN - MESA\nSUBMOTIVO DE RECHAZO: ${submotivo}${lineaObs}\nID DE LLAMADA: ${idLlamada}\nREALIZADO POR: ${realizadorCompleto}`;
            break;
        case 'RECH_OFERTA':
            p = `MESA MULTISKILL HITSS\nRECHAZO EN MESA / CAMPO: RECHAZADO EN MESA\nPERSONA QUE CONTESTA: ${personaContesta}\nNUMERO DE CONTACTO: ${clienteData.telefono}\nMOTIVO DEL RECHAZO: POR MALA OFERTA - MESA\nSUBMOTIVO DE RECHAZO: ${submotivo}${lineaObs}\nID DE LLAMADA: ${idLlamada}\nREALIZADO POR: ${realizadorCompleto}`;
            break;
        case 'RECH_SISTEMA':
            p = `MESA MULTISKILL HITSS\nRECHAZO EN MESA / CAMPO: RECHAZADO EN MESA\nPERSONA QUE CONTESTA: ${personaContesta}\nNUMERO DE CONTACTO: ${clienteData.telefono}\nMOTIVO DEL RECHAZO: POR SOT CON ERRORES DE SISTEMA - MESA\nSUBMOTIVO DE RECHAZO: ${submotivo}${lineaObs}\nID DE LLAMADA: ${idLlamada}\nREALIZADO POR: ${realizadorCompleto}`;
            break;
        case 'RECH_FRAUDE':
            p = `MESA MULTISKILL HITSS\nRECHAZO EN MESA / CAMPO: RECHAZADO EN MESA\nPERSONA QUE CONTESTA: ${personaContesta}\nNUMERO DE CONTACTO: ${clienteData.telefono}\nCUSTOMER ID / DNI: ${v('inputCustomerID') || 'S/N'}\nAUTORIZADO POR: ${v('inputAutorizadoPor') || 'S/N'}\nMOTIVO DEL RECHAZO: POR POSIBLE FRAUDE - MESA\nSUBMOTIVO DE RECHAZO: ${submotivo}${lineaObs}\nID DE LLAMADA: ${idLlamada}\nREALIZADO POR: ${realizadorCompleto}`;
            break;
    }

    document.getElementById('outputPlantilla').value = p;
    mostrarToast("✅ Plantilla oficial generada");
}

async function guardarGestionEnBD() {
    const clienteData = obtenerClienteData();
    if (!clienteData.sot || clienteData.sot === 'S/N') return mostrarToast("⚠️ Ingresa la SOT primero");

    // Cierra y captura los segundos productivos hablados antes de guardar
    cerrarTramoProductivoActivo();
    const segundosHabladosFinal = obtenerSegundosProductivosSotActual();

    const cat = document.getElementById('selectCategoria').value;
    const subcat = document.getElementById('selectSubcategoria').value;
    const colaManual = document.getElementById('cola-manual').value;
    const idLlamada = v('inputIDLlamada') || "S/N";
    const submotivo = v('selectSubmotivoRechazo') || v('selectSubmotivo') || v('inputMotivoDetalle') || cat;

    let gestionBD = "CONFIRMO";
    if (subcat === 'CICLO_CONTACTO') gestionBD = "NO CONTESTA";
    else if (subcat.startsWith('REPRO_') || subcat === 'FTOA_GENERAL') gestionBD = "REPROGRAMADO";
    else if (subcat.startsWith('RECH_')) gestionBD = "RECHAZADO";

    const yaTieneGestionHoy = gestionesDelDiaLocal.some(g => g.sot === clienteData.sot) ? 'SI' : 'NO';
    const fechaDeseaCliente = v('inputFecha') || fechaToaPorDefecto || obtenerFechaLima();
    const franjaRaw = v('selectFranja') || franjaToaPorDefecto || 'AM1';
    const franjaBD = ['AM0','AM1','AM2','PM1','PM2'].includes(franjaRaw) ? franjaRaw : 'AM1';

    const { error } = await supabaseClient.from('gestiones_sot').insert([{
        usuario_e: usuarioActivo.codigo_e,
        sot: clienteData.sot,
        fecha_desea_cliente: fechaDeseaCliente,
        franja: franjaBD,
        hora_inicio: horaInicioActividad,
        hora_finalizacion: new Date().toISOString(),
        fecha_gestion: obtenerFechaLima(),
        intervalo: obtenerHoraLima(),
        gestion: gestionBD,
        submotivo: submotivo,
        departamento: clienteData.departamento,
        ya_tiene_gestion: yaTieneGestionHoy,
        sot_gestionada_manual: colaManual,
        id_llamada: idLlamada,
        cliente_nombre: clienteData.cliente,
        telefono_cliente: clienteData.telefono,
        contrata: clienteData.contrata,
        segundos_hablados: segundosHabladosFinal,
        enviado_forms: true
    }]);

    horaInicioActividad = new Date().toISOString();
    reiniciarContadorVozSot();

    if (error) return mostrarToast("❌ Error al guardar: " + error.message);

    mostrarToast(`💾 Guardado (${Math.round(segundosHabladosFinal / 60 * 10) / 10} min hablados)`);
    document.getElementById('adp-filtro-fecha-historial').value = obtenerFechaLima();
    cargarDatosPersonalesADP();
}

function abrirFormsAutocompletado() {
    window.open(URL_FORMS_PRELLENADA || URL_MICROSOFT_FORMS, '_blank');
}

function actualizarFormatoHabilitarFranja() {
    const c = obtenerClienteData();
    const sup = v('inputSupCargo') || "SUPERVISOR EN TURNO";
    document.getElementById('outputHabilitarFranja').value =
        `MESA MULTISKILL HITSS - FORMATO PARA HABILITAR FRANJA\n📥 SOT: ${c.sot}\n🪚 PLANO: ${planoExtraido}\n📅 FECHA Y FRANJA: ${obtenerFechaYFranjaFormateada()}\n📧 Motivo: SIN FRANJAS DISPONIBLES\n🚨 Sup acargo: ${sup}`;
}

function limpiarColumnas1y2() {
    ['rawInput', 'pvSOT', 'pvTel', 'pvCliente', 'pvContrata', 'outputPlantilla', 'outputPlantillaReproFTOA'].forEach(id => {
        const el = document.getElementById(id); if (el) el.value = '';
    });
    planoExtraido = subTipoExtraido = codClienteExtraido = direccionExtraida = distritoExtraido = "S/N";
    reiniciarContadorVozSot();
    mostrarToast("🧹 Campos y cronómetro limpiados");
}

// ============================================================================
// HISTORIAL DEL ASESOR Y CÁLCULO DE MINUTOS PRODUCTIVOS HABLADOS
// ============================================================================
function calcularMinutosHablados(lista) {
    return lista.reduce((total, g) => {
        // 1. Prioridad: tiempo real hablado en gestión capturado por micrófono productivo
        if (typeof g.segundos_hablados === 'number' && g.segundos_hablados > 0) {
            return total + (g.segundos_hablados / 60);
        }
        // 2. Respaldo para registros históricos del CSV o gestiones sin micrófono activo
        if (g.gestion === 'NO CONTESTA') return total + 0.3; // Timbrado / buzón corto (~18 seg)
        return total + 1.8; // Gestión efectiva sin micrófono
    }, 0);
}

async function cargarDatosPersonalesADP() {
    const fechaConsulta = document.getElementById('adp-filtro-fecha-historial')?.value || obtenerFechaLima();
    const { data: todasFecha, error } = await supabaseClient
        .from('gestiones_sot').select('*').eq('fecha_gestion', fechaConsulta).order('hora_finalizacion', { ascending: true });

    if (error) return console.error(error);

    gestionesDelDiaLocal = todasFecha.filter(g => g.usuario_e === usuarioActivo.codigo_e);
    const totalMio = gestionesDelDiaLocal.length;
    const estadoRend = evaluarEstadoRendimiento(totalMio, 1);
    const metaTiempo = METAS_TIEMPO_HABLADO[usuarioActivo.modalidad] || 150;
    const minHablados = Math.round(calcularMinutosHablados(gestionesDelDiaLocal));

    const conteo = {};
    todasFecha.forEach(g => { conteo[g.usuario_e] = (conteo[g.usuario_e] || 0) + 1; });
    const ranking = Object.entries(conteo).sort((a, b) => b[1] - a[1]);
    const pos = ranking.findIndex(i => i[0] === usuarioActivo.codigo_e) + 1;

    document.getElementById('adp-avance-hoy').innerText = `${totalMio} / 85 SOTs`;
    const elEstado = document.getElementById('adp-estado-rendimiento');
    elEstado.innerText = estadoRend.texto;
    elEstado.style.color = estadoRend.color;
    document.getElementById('adp-tiempo-hablado').innerText = `${minHablados} / ${metaTiempo} min`;
    document.getElementById('adp-ranking').innerText = pos > 0 ? `Puesto #${pos} de ${ranking.length}` : 'Sin ranking';

    const contenedorBloc = document.getElementById('lista-bloc');
    document.getElementById('contador-bloc').innerText = `Total: ${totalMio}`;

    if (totalMio === 0) {
        contenedorBloc.innerHTML = `<p class="empty-msg">No hay gestiones registradas el ${fechaConsulta}.</p>`;
        return;
    }

    contenedorBloc.innerHTML = gestionesDelDiaLocal.map((g, idx) => {
        const hora = new Date(g.hora_finalizacion).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
        const segTxt = g.segundos_hablados > 0 ? ` • 🎙️ ${Math.floor(g.segundos_hablados / 60)}m ${g.segundos_hablados % 60}s` : '';
        return `<div class="bloc-item"><strong>${idx + 1}. SOT: ${g.sot}</strong> [${hora}] • ${g.franja}${segTxt}\nEstado: <strong>${g.gestion}</strong> (${g.sot_gestionada_manual})\nMotivo: ${g.submotivo}\n************************************</div>`;
    }).join('');
}

function exportarBlocTXT() {
    if (!gestionesDelDiaLocal.length) return mostrarToast("⚠️ No hay registros");
    const fecha = document.getElementById('adp-filtro-fecha-historial').value;
    let txt = `REPORTE MESA MULTISKILL HITSS\nASESOR: ${usuarioActivo.nombre_completo} (${usuarioActivo.codigo_e})\nFECHA: ${fecha}\n====================================\n\n`;
    gestionesDelDiaLocal.forEach((g, i) => {
        txt += `${i + 1}. SOT: ${g.sot} | ${g.gestion} | ${g.franja} | ${g.departamento} | Cola: ${g.sot_gestionada_manual}\nMotivo: ${g.submotivo}\n************************************\n`;
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' }));
    a.download = `Historial_${usuarioActivo.codigo_e}_${fecha}.txt`;
    a.click();
}

function copiarTextoElemento(id) {
    const el = document.getElementById(id);
    if (!el || !el.value) return mostrarToast("⚠️ No hay texto para copiar");
    navigator.clipboard.writeText(el.value);
    mostrarToast("📋 Copiado al portapapeles");
}

function alternarTema() {
    document.body.classList.toggle('dark-mode');
    document.getElementById('btn-tema').innerText = document.body.classList.contains('dark-mode') ? '☀️ Claro' : '🌙 Oscuro';
}

function mostrarToast(msg) {
    const t = document.getElementById('toast');
    t.innerText = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3000);
}
