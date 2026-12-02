// ============================================================================
// MÓDULO ADP: AUTENTICACIÓN, EXTRACTOR TOA/PREDICTIVO, TELEPROMPTER Y PLANTILLAS
// ============================================================================
const SUPABASE_URL = 'https://tjflvdvnsxmrkouleoyn.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_-1DlkWkPrU2UeogbcApIzQ_NUVR58_4';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const URL_MICROSOFT_FORMS = "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=CkbVXyW03kmb0PzSYnDTDHJyTl3EI1JImzWpf0AOFcFUQVRVUkRGUUlNNzhDUktCNjBSN0hQOVozWi4u";
const URL_FORMS_PRELLENADA = "";

const METAS_TIEMPO_HABLADO = { 'Full Time': 150, 'Part Time': 90 };

let usuarioActivo = null;
let usuarioTemporal = null;
let gestionesDelDiaLocal = [];
let horaInicioActividad = new Date().toISOString();
let fechaToaPorDefecto = "";
let franjaToaPorDefecto = "AM1";
let modoPredictivo = false;

// Estado Teleprompter y Voz
let pasoSpeechActual = 0;
let reconocimientoVoz = null;
let escuchandoVoz = false;
let pipWindowActiva = null;

// Variables extraídas de TOA/SGA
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

    const sesionGuardada = localStorage.getItem('sesion_hitss_v4');
    if (sesionGuardada) {
        usuarioActivo = JSON.parse(sesionGuardada);
        mostrarInterfazPorRol(usuarioActivo);
    }
});

// ============================================================================
// SISTEMA DE VENTANAS FLOTANTES CON LÍMITES Y VENTANA EXTERNA (ALWAYS ON TOP)
// ============================================================================
function habilitarArrastreVentana(winId, headerId) {
    const win = document.getElementById(winId);
    const header = document.getElementById(headerId);
    if (!win || !header) return;

    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    header.onmousedown = (e) => {
        if (e.target.closest('button')) return;
        e.preventDefault();
        pos3 = e.clientX;
        pos4 = e.clientY;
        document.onmouseup = () => { document.onmouseup = null; document.onmousemove = null; };
        document.onmousemove = (ev) => {
            ev.preventDefault();
            pos1 = pos3 - ev.clientX;
            pos2 = pos4 - ev.clientY;
            pos3 = ev.clientX;
            pos4 = ev.clientY;

            const maxLeft = Math.max(10, window.innerWidth - win.offsetWidth - 10);
            const maxTop = Math.max(10, window.innerHeight - 60);
            const nuevoTop = Math.min(maxTop, Math.max(10, win.offsetTop - pos2));
            const nuevoLeft = Math.min(maxLeft, Math.max(10, win.offsetLeft - pos1));

            win.style.top = nuevoTop + "px";
            win.style.left = nuevoLeft + "px";
            win.style.right = "auto";
            win.style.bottom = "auto";
        };
    };
}

function abrirVentanaFlotante(winId) {
    if (pipWindowActiva) {
        try { pipWindowActiva.close(); } catch (e) {}
        pipWindowActiva = null;
    }
    const win = document.getElementById(winId);
    if (!win) return;
    if (win.parentElement !== document.body) {
        document.body.appendChild(win);
    }
    win.classList.remove('oculto');
    win.style.position = 'fixed';
    win.style.display = 'flex';
    win.style.left = '20px';
    win.style.top = '75px';
    win.style.right = 'auto';
    win.style.bottom = 'auto';

    if (winId === 'win-habilitar-franja') actualizarFormatoHabilitarFranja();
    if (winId === 'win-teleprompter') renderizarPasoTeleprompter();
    if (winId === 'win-biblioteca-speech') filtrarBibliotecaSpeech('TODOS');
}

function cerrarVentanaFlotante(winId) {
    const win = document.getElementById(winId);
    if (pipWindowActiva) {
        const winEnPip = pipWindowActiva.document.getElementById(winId);
        if (winEnPip) {
            document.body.appendChild(winEnPip);
            try { pipWindowActiva.close(); } catch (e) {}
            pipWindowActiva = null;
        }
    }
    if (win) {
        if (win.parentElement !== document.body) document.body.appendChild(win);
        win.classList.add('oculto');
        win.style.display = 'none';
    }
}

async function sacarVentanaFueraDePantalla(winId, titulo) {
    const winElement = document.getElementById(winId);
    if (!winElement) return;

    // Si ya está flotando afuera en PiP, pulsar 📌 de nuevo la devuelve a la página principal
    if (pipWindowActiva && pipWindowActiva.document.getElementById(winId)) {
        try { pipWindowActiva.close(); } catch (e) {}
        return;
    }

    if ('documentPictureInPicture' in window) {
        try {
            if (pipWindowActiva) {
                pipWindowActiva.close();
                pipWindowActiva = null;
            }
            const pipWindow = await window.documentPictureInPicture.requestWindow({
                width: 460,
                height: 360
            });
            pipWindowActiva = pipWindow;

            [...document.styleSheets].forEach((styleSheet) => {
                try {
                    const cssRules = [...styleSheet.cssRules].map((rule) => rule.cssText).join('');
                    const style = document.createElement('style');
                    style.textContent = cssRules;
                    pipWindow.document.head.appendChild(style);
                } catch (e) {
                    const link = document.createElement('link');
                    link.rel = 'stylesheet';
                    link.href = styleSheet.href;
                    pipWindow.document.head.appendChild(link);
                }
            });

            winElement.classList.remove('oculto');
            winElement.style.position = 'static';
            winElement.style.width = '100%';
            winElement.style.height = '100%';
            winElement.style.maxWidth = '100%';
            winElement.style.maxHeight = '100%';
            winElement.style.display = 'flex';
            pipWindow.document.body.style.margin = '0';
            pipWindow.document.body.append(winElement);

            // Re-vincular clics y cambios dentro de la mini-ventana externa
            pipWindow.document.querySelectorAll('[onclick]').forEach(el => {
                const code = el.getAttribute('onclick');
                el.onclick = () => new Function(code).call(window);
            });
            pipWindow.document.querySelectorAll('[onchange]').forEach(el => {
                const code = el.getAttribute('onchange');
                el.onchange = () => new Function(code).call(window);
            });

            // Al cerrar/desfijar la ventana externa, devolverla visible y operativa a la web
            pipWindow.addEventListener('pagehide', () => {
                pipWindowActiva = null;
                winElement.classList.remove('oculto');
                winElement.style.position = 'fixed';
                winElement.style.display = 'flex';
                winElement.style.width = winId === 'win-biblioteca-speech' ? '520px' : (winId === 'win-habilitar-franja' ? '400px' : '450px');
                winElement.style.height = 'auto';
                winElement.style.maxWidth = 'calc(100vw - 24px)';
                winElement.style.top = '75px';
                winElement.style.left = '20px';
                document.body.appendChild(winElement);

                // Re-vincular botones al regresar al documento principal
                winElement.querySelectorAll('[onclick]').forEach(el => {
                    const code = el.getAttribute('onclick');
                    el.onclick = () => new Function(code).call(window);
                });
            });

            mostrarToast(`📌 "${titulo}" fijado encima de todas tus ventanas`);
            return;
        } catch (err) {
            mostrarToast("⚠️ No se pudo abrir ventana externa: " + err.message);
        }
    } else {
        mostrarToast("⚠️ Tu navegador no soporta ventana externa Always-on-Top");
    }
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

    horaInicioActividad = new Date().toISOString();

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
    reiniciarPasosSpeech();
    mostrarToast("✅ Datos extraídos correctamente");
}

// ============================================================================
// TELEPROMPTER FLOTANTE PASO A PASO + DETECTOR DE OBJECIONES/REBATES
// ============================================================================
function obtenerDatosParaSpeech() {
    const c = obtenerClienteData();
    return {
        asesor: usuarioActivo ? usuarioActivo.nombre_completo.toUpperCase() : "ASESOR HITSS",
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
    if (!sel || typeof SPEECH_PASOS_CONFIG === 'undefined') return;
    sel.innerHTML = Object.entries(SPEECH_PASOS_CONFIG)
        .map(([k, v]) => `<option value="${k}">${v.titulo}</option>`).join('');
}

function reiniciarPasosSpeech() {
    pasoSpeechActual = 0;
    const rebateBox = document.getElementById('teleprompter-rebate-box');
    if (rebateBox) rebateBox.style.display = 'none';
    renderizarPasoTeleprompter();
}

function cambiarPasoSpeech(delta) {
    const sel = document.getElementById('select-speech-guion');
    const config = SPEECH_PASOS_CONFIG[sel.value];
    if (!config) return;
    pasoSpeechActual = Math.max(0, Math.min(config.pasos.length - 1, pasoSpeechActual + delta));
    renderizarPasoTeleprompter();
}

function renderizarPasoTeleprompter() {
    const sel = document.getElementById('select-speech-guion');
    if (!sel || !SPEECH_PASOS_CONFIG[sel.value]) return;

    const config = SPEECH_PASOS_CONFIG[sel.value];
    const paso = config.pasos[pasoSpeechActual];
    const datos = obtenerDatosParaSpeech();

    document.getElementById('teleprompter-etiqueta').innerText = paso.etiqueta;
    document.getElementById('teleprompter-contenido').innerHTML = paso.texto(datos);

    const pills = document.querySelectorAll('#teleprompter-pills .step-pill');
    pills.forEach((p, i) => {
        p.classList.remove('active', 'done');
        if (i < pasoSpeechActual) p.classList.add('done');
        if (i === pasoSpeechActual) p.classList.add('active');
    });
}

function mostrarAlertaRebate(rebateKeyPorDefecto) {
    const box = document.getElementById('teleprompter-rebate-box');
    const chipsContainer = document.getElementById('rebate-chips-container');
    const textoActivo = document.getElementById('rebate-texto-activo');
    const datos = obtenerDatosParaSpeech();

    box.style.display = 'block';
    chipsContainer.innerHTML = Object.entries(REBATES_OFICIALES).map(([k, r]) =>
        `<button class="rebate-chip" onclick="seleccionarRebateChip('${k}')">${r.titulo}</button>`
    ).join('');

    const reb = REBATES_OFICIALES[rebateKeyPorDefecto] || REBATES_OFICIALES['4.6_REB_NO_SERVICIO'];
    textoActivo.innerHTML = `<strong>${reb.titulo}:</strong><br>${reb.texto(datos)}`;
}

function seleccionarRebateChip(key) {
    const datos = obtenerDatosParaSpeech();
    const reb = REBATES_OFICIALES[key];
    if (reb) {
        document.getElementById('rebate-texto-activo').innerHTML = `<strong>${reb.titulo}:</strong><br>${reb.texto(datos)}`;
    }
}

function alternarEscuchaSpeech() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) return mostrarToast("⚠️ Usa Google Chrome o Edge para reconocimiento de voz");

    const btn = document.getElementById('btn-escucha-voz');
    const badgeMic = document.getElementById('badge-mic-estado');

    if (escuchandoVoz && reconocimientoVoz) {
        reconocimientoVoz.stop();
        escuchandoVoz = false;
        btn.innerText = "🎤 Iniciar Voz";
        badgeMic.style.display = 'none';
        return;
    }

    reconocimientoVoz = new SpeechRec();
    reconocimientoVoz.lang = 'es-PE';
    reconocimientoVoz.continuous = true;
    reconocimientoVoz.interimResults = true;

    let temporizadorAvance = null;

    reconocimientoVoz.onresult = (event) => {
        const ultimoIndice = event.results.length - 1;
        const resultado = event.results[ultimoIndice];
        const texto = resultado[0].transcript.toLowerCase().trim();

        document.getElementById('teleprompter-transcripcion').innerText = `"${texto}"`;

        if (texto.includes('no deseo') || texto.includes('cancelar') || texto.includes('ya no quiero')) {
            mostrarAlertaRebate('4.6_REB_NO_SERVICIO');
        } else if (texto.includes('migración') || texto.includes('cambiar equipo')) {
            mostrarAlertaRebate('4.1_REB_MIGRA');
        } else if (texto.includes('demora') || texto.includes('tarde') || texto.includes('mucho tiempo')) {
            mostrarAlertaRebate('4.3_REB_DEMORA_VISITA');
        } else if (texto.includes('teléfono') || texto.includes('telefonía')) {
            mostrarAlertaRebate('4.4_REB_TELEFONIA');
        } else if (texto.includes('repetidor')) {
            mostrarAlertaRebate('4.5_REB_REPETIDOR');
        }

        if (resultado.isFinal) {
            const sel = document.getElementById('select-speech-guion');
            const config = SPEECH_PASOS_CONFIG[sel.value];
            if (config && config.pasos[pasoSpeechActual]) {
                const disparadoresFinales = config.pasos[pasoSpeechActual].disparaFinal || [];
                if (disparadoresFinales.some(palabra => texto.includes(palabra)) && pasoSpeechActual < config.pasos.length - 1) {
                    clearTimeout(temporizadorAvance);
                    temporizadorAvance = setTimeout(() => {
                        pasoSpeechActual++;
                        renderizarPasoTeleprompter();
                    }, 2000);
                }
            }
        }
    };

    reconocimientoVoz.onend = () => {
        if (escuchandoVoz) reconocimientoVoz.start();
    };

    reconocimientoVoz.start();
    escuchandoVoz = true;
    btn.innerText = "⏹️ Detener";
    badgeMic.style.display = 'inline-block';
    mostrarToast("🎙️ Teleprompter escuchando en vivo");
}

// ============================================================================
// BIBLIOTECA FLOTANTE DE TODOS LOS SPEECHES
// ============================================================================
function filtrarBibliotecaSpeech(categoria) {
    const cont = document.getElementById('contenedor-biblioteca-speeches');
    if (!cont) return;
    const datos = obtenerDatosParaSpeech();
    let html = "";

    if (categoria === 'TODOS' || categoria !== '4. Rebates') {
        Object.entries(SPEECH_PASOS_CONFIG).forEach(([key, item]) => {
            if (categoria !== 'TODOS' && item.categoria !== categoria) return;
            const cuerpo = item.pasos.map(p => `<div style="margin-bottom:4px;"><strong>${p.etiqueta}</strong> ${p.texto(datos)}</div>`).join('');
            html += `
                <div style="border:1px solid #cbd5e1; border-radius:8px; padding:10px; background:var(--bg-body, #f8fafc);">
                    <div class="flex-between" style="margin-bottom:6px;">
                        <strong style="color:#15803d;">${item.titulo}</strong>
                        <button class="btn btn-sm btn-primary" onclick="usarSpeechEnTeleprompter('${key}')">Usar en Guía</button>
                    </div>
                    <div style="font-size:0.8rem; line-height:1.4;">${cuerpo}</div>
                </div>
            `;
        });
    }

    if (categoria === 'TODOS' || categoria === '4. Rebates') {
        Object.entries(REBATES_OFICIALES).forEach(([key, reb]) => {
            html += `
                <div style="border:1.5px solid #dc2626; border-radius:8px; padding:10px; background:#fef2f2;">
                    <strong style="color:#b91c1c; display:block; margin-bottom:4px;">🛡️ Rebate: ${reb.titulo}</strong>
                    <div style="font-size:0.8rem; color:#1e293b;">${reb.texto(datos)}</div>
                </div>
            `;
        });
    }

    cont.innerHTML = html;
}

function usarSpeechEnTeleprompter(key) {
    document.getElementById('select-speech-guion').value = key;
    reiniciarPasosSpeech();
    abrirVentanaFlotante('win-teleprompter');
    mostrarToast("✅ Speech cargado en el teleprompter");
}

// ============================================================================
// CONTROLES DINÁMICOS Y GENERACIÓN DE PLANTILLAS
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
        reiniciarPasosSpeech();
    }

    renderizarCamposDinamicos();
}

function renderizarCamposDinamicos() {
    const subcat = document.getElementById('selectSubcategoria').value;
    const contenedor = document.getElementById('contenedorDinamico');
    const bloqueFTOA2 = document.getElementById('bloque-fuera-toa-2');
    const lblPlantilla1 = document.getElementById('lbl-plantilla-1');

    if (bloqueFTOA2) bloqueFTOA2.style.display = subcat === 'FTOA_GENERAL' ? 'block' : 'none';
    if (lblPlantilla1) lblPlantilla1.innerText = subcat === 'FTOA_GENERAL' ? 'Plantilla 1: Fuera de TOA' : 'Plantilla Generada';

    let html = '<div class="form-grid-2">';

    if (subcat.startsWith('CONF_') || subcat === 'FTOA_GENERAL') {
        html += `
            <div class="form-group"><label>Fecha de Visita</label><input type="date" id="inputFecha"></div>
            <div class="form-group"><label>Franja Horaria</label>
                <select id="selectFranja"><option value="AM0">AM0</option><option value="AM1">AM1</option><option value="AM2">AM2</option><option value="PM1">PM1</option><option value="PM2">PM2</option></select>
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
        const esClaro = subcat === 'REPRO_CLARO';
        html += `
            <div class="form-group" style="grid-column: span 2;"><label>Motivo Reprogramación</label>
                <select id="inputMotivoDetalle">
                    ${esClaro ? `
                        <option value="# Pérdida de fecha de agendamiento"># Pérdida de fecha de agendamiento</option>
                        <option value="Errores en la generación de la SOT">Errores en la generación de la SOT</option>
                        <option value="Inconvenientes con la contratista">Inconvenientes con la contratista</option>
                        <option value="Configuraciones de TOA (OFSC)">Configuraciones de TOA (OFSC)</option>
                    ` : `
                        <option value="# Cambios en las fechas y franjas solicitadas"># Cambios en fechas/franjas solicitadas</option>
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
                <div class="form-group"><label>SOT Duplicada Atendida</label><input type="text" id="inputSotDuplicada" placeholder="Ej: 91501234"></div>
                <div class="form-group"><label>ID Llamada</label><input type="text" id="inputIDLlamada" placeholder="Ej: 17909701296"></div>
                <div class="form-group" style="grid-column: span 2;"><label>Submotivo</label><select id="selectSubmotivoRechazo">${opciones.map(s => `<option value="${s}">${s}</option>`).join('')}</select></div>
            `;
        } else if (subcat === 'RECH_DIRECCION') {
            html += `
                <div class="form-group"><label>Persona que Contesta</label><input type="text" id="inputPersonaContesta" value="${clienteData.cliente}"></div>
                <div class="form-group"><label>ID Llamada</label><input type="text" id="inputIDLlamada" placeholder="Ej: 17909701296"></div>
                <div class="form-group" style="grid-column: span 2;"><label>Dirección Correcta</label><input type="text" id="inputDireccionCorrecta"></div>
                <div class="form-group" style="grid-column: span 2;"><label>Submotivo</label><select id="selectSubmotivoRechazo">${opciones.map(s => `<option value="${s}">${s}</option>`).join('')}</select></div>
            `;
        } else if (subcat === 'RECH_FRAUDE') {
            html += `
                <div class="form-group"><label>Persona que Contesta</label><input type="text" id="inputPersonaContesta" value="${clienteData.cliente}"></div>
                <div class="form-group"><label>ID Llamada</label><input type="text" id="inputIDLlamada"></div>
                <div class="form-group"><label>Customer ID / DNI</label><input type="text" id="inputCustomerID"></div>
                <div class="form-group"><label>Autorizado Por</label><input type="text" id="inputAutorizadoPor"></div>
            `;
        } else {
            html += `
                <div class="form-group"><label>Persona que Contesta</label><input type="text" id="inputPersonaContesta" value="${subcat === 'RECH_CONTACTO' ? 'NO RESPONDE / SIN CONTACTO' : clienteData.cliente}"></div>
                <div class="form-group"><label>ID Llamada</label><input type="text" id="inputIDLlamada"></div>
                <div class="form-group" style="grid-column: span 2;"><label>Submotivo</label><select id="selectSubmotivoRechazo">${opciones.map(s => `<option value="${s}">${s}</option>`).join('')}</select></div>
            `;
        }
    }

    html += '</div>';
    contenedor.innerHTML = html;

    const inputFecha = document.getElementById('inputFecha');
    if (inputFecha) { inputFecha.value = fechaToaPorDefecto || obtenerFechaLima(); inputFecha.addEventListener('change', renderizarPasoTeleprompter); }
    const selectFranja = document.getElementById('selectFranja');
    if (selectFranja) { selectFranja.value = ['AM0','AM1','AM2','PM1','PM2'].includes(franjaToaPorDefecto) ? franjaToaPorDefecto : 'AM1'; selectFranja.addEventListener('change', renderizarPasoTeleprompter); }
}

function v(id) { const el = document.getElementById(id); return el ? el.value.trim() : ""; }

function obtenerFechaYFranjaFormateada() {
    const rawFecha = v('inputFecha') || fechaToaPorDefecto || obtenerFechaLima();
    const franja = v('selectFranja') || franjaToaPorDefecto || 'AM1';
    const p = rawFecha.split('-');
    return p.length === 3 ? `${p[2]}/${p[1]} ${franja}` : `${rawFecha} ${franja}`;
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
    const realizadorCompleto = `${usuarioActivo.nombre_completo.toUpperCase()} - ADP MULTISKILL HITSS`;

    let p = "";
    switch (subcat) {
        case 'FTOA_GENERAL':
            p = `*FUERA DE TOA*\n📌 SOT: ${clienteData.sot}\n⚙️ SUB TIPO: ${subTipoExtraido}\n🏡 DIRECCIÓN: ${direccionExtraida}\n📍 DISTRITO: ${distritoExtraido}\n🛠️ SERVICIO: FTTH\n🔑 PLANO: ${planoExtraido}\n👤 CLIENTE: ${clienteData.cliente}\n🔢 COD CLIENTE: ${codClienteExtraido}\n📱 CELULAR DEL CLIENTE: ${clienteData.telefono}\n📅 FECHA Y FRANJA: ${fechaVisita}\n✍️ REALIZADO POR: ${realizadorCompleto}`;
            document.getElementById('outputPlantillaReproFTOA').value = `MESA MULTISKILL HITSS\nREPROGRAMADO EN CAMPO / REAGENDADO POR CLIENTE\nMOTIVO DE REPROGRAMACIÓN: CLIENTE ${motivoDetalle}\nCLIENTE: ${clienteData.cliente}\nTELÉFONO: ${clienteData.telefono}\nNUEVA FECHA Y FRANJA DE VISITA: ${fechaVisita}\nOBSERVACIÓN: ${obs}\nCONTRATA: ${clienteData.contrata}\nREALIZADO POR: ${usuarioActivo.nombre_completo.toUpperCase()}\nCÓD LLAMADA: ${idLlamada}`;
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
        case 'RECH_FACILIDADES':
            p = `MESA MULTISKILL HITSS\nRECHAZO EN MESA / CAMPO: RECHAZADO EN MESA\nPERSONA QUE CONTESTA: ${personaContesta}\nNUMERO DE CONTACTO: ${clienteData.telefono}\nMOTIVO DEL RECHAZO: FACILIDADES TÉCNICAS DEL CLIENTE\nSUBMOTIVO DE RECHAZO: ${submotivo}\nID DE LLAMADA: ${idLlamada}\nREALIZADO POR: ${realizadorCompleto}`;
            break;
        default:
            p = `MESA MULTISKILL HITSS\nRECHAZO EN MESA / CAMPO: RECHAZADO EN MESA\nPERSONA QUE CONTESTA: ${personaContesta}\nNUMERO DE CONTACTO: ${clienteData.telefono}\nMOTIVO DEL RECHAZO: ${subcat}\nSUBMOTIVO DE RECHAZO: ${submotivo}\nID DE LLAMADA: ${idLlamada}\nREALIZADO POR: ${realizadorCompleto}`;
            break;
    }

    document.getElementById('outputPlantilla').value = p;
    mostrarToast("✅ Plantilla generada");
}

async function guardarGestionEnBD() {
    const clienteData = obtenerClienteData();
    if (!clienteData.sot || clienteData.sot === 'S/N') return mostrarToast("⚠️ Ingresa la SOT primero");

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
        enviado_forms: true
    }]);

    horaInicioActividad = new Date().toISOString();
    if (error) return mostrarToast("❌ Error al guardar: " + error.message);

    mostrarToast("💾 Gestión guardada en BD");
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
    mostrarToast("🧹 Campos limpiados");
}

// ============================================================================
// HISTORIAL DEL ASESOR
// ============================================================================
function calcularMinutosHablados(lista) {
    return lista.reduce((total, g) => {
        if (g.hora_inicio && g.hora_finalizacion) {
            const diff = (new Date(g.hora_finalizacion) - new Date(g.hora_inicio)) / 60000;
            if (diff > 0.2 && diff <= 25) return total + diff;
        }
        return total + (g.gestion === 'NO CONTESTA' ? 0.8 : 2.3);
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
        return `<div class="bloc-item"><strong>${idx + 1}. SOT: ${g.sot}</strong> [${hora}] • ${g.franja}\nEstado: <strong>${g.gestion}</strong> (${g.sot_gestionada_manual})\nMotivo: ${g.submotivo}\n************************************</div>`;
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
