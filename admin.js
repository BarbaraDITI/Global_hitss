// ============================================================================
// MÓDULO ADMINISTRADOR / SUPERVISOR (BLINDADO CONTRA ELEMENTOS FALTANTES)
// ============================================================================
let chartHorasInstance = null;
let chartGestionesInstance = null;
let canalRealtimeSupervisor = null;

function iniciarRealtimeSupervisor() {
    if (canalRealtimeSupervisor) return;
    canalRealtimeSupervisor = supabaseClient
        .channel('cambios-gestiones-sot')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'gestiones_sot' }, () => {
            cargarDashboardSupervisor();
        })
        .subscribe();
}

function cambiarModoFiltroAdmin() {
    const elModo = document.getElementById('admin-modo-filtro');
    const modo = elModo ? elModo.value : 'dia';
    const elFecha = document.getElementById('admin-filtro-fecha');
    const elMes = document.getElementById('admin-filtro-mes');
    if (elFecha) elFecha.style.display = modo === 'dia' ? 'inline-block' : 'none';
    if (elMes) elMes.style.display = modo === 'mes' ? 'inline-block' : 'none';
    cargarDashboardSupervisor();
}

function calcularMesesAntiguedad(fechaIngresoStr) {
    if (!fechaIngresoStr) return '0 m';
    const ingreso = new Date(fechaIngresoStr);
    const hoy = new Date();
    const meses = (hoy.getFullYear() - ingreso.getFullYear()) * 12 + (hoy.getMonth() - ingreso.getMonth());
    return `${Math.max(0, meses)} m`;
}

async function obtenerTodasLasGestionesFiltradas(modo) {
    let todas = [];
    let desde = 0;
    const paso = 1000;

    const fechaFiltro = document.getElementById('admin-filtro-fecha')?.value || obtenerFechaLima();
    const mesFiltro = document.getElementById('admin-filtro-mes')?.value || fechaFiltro.slice(0, 7);

    while (true) {
        let q = supabaseClient.from('gestiones_sot').select('*').range(desde, desde + paso - 1);
        if (modo === 'dia') {
            q = q.eq('fecha_gestion', fechaFiltro);
        } else if (modo === 'mes') {
            q = q.gte('fecha_gestion', `${mesFiltro}-01`).lte('fecha_gestion', `${mesFiltro}-31`);
        }

        const { data, error } = await q;
        if (error || !data || data.length === 0) break;
        todas = todas.concat(data);
        if (data.length < paso) break;
        desde += paso;
    }
    return todas;
}

async function cargarDashboardSupervisor() {
    iniciarRealtimeSupervisor();

    const modo = document.getElementById('admin-modo-filtro')?.value || 'dia';
    const filtroArea = document.getElementById('admin-filtro-area')?.value || 'TODAS';

    let queryAsesores = supabaseClient.from('usuarios').select('*').eq('rol', 'ADP').eq('activo', true);
    if (filtroArea !== 'TODAS') queryAsesores = queryAsesores.eq('area', filtroArea);
    const { data: asesores } = await queryAsesores;

    const gestiones = await obtenerTodasLasGestionesFiltradas(modo);

    const filasProcesadas = (asesores || []).map(adp => {
        const susGestiones = gestiones
            .filter(g => g.usuario_e === adp.codigo_e)
            .sort((a, b) => new Date(a.hora_finalizacion) - new Date(b.hora_finalizacion));

        const total = susGestiones.length;
        const diasDelAsesor = modo === 'dia' ? 1 : Math.max(1, new Set(susGestiones.map(g => g.fecha_gestion)).size);
        const estadoRend = evaluarEstadoRendimiento(total, diasDelAsesor);

        const metaMin = (METAS_TIEMPO_HABLADO[adp.modalidad] || 150) * diasDelAsesor;
        const minHablados = Math.round(calcularMinutosHablados(susGestiones));

        let cadenciaMin = null;
        if (total > 1) {
            const diffMin = (new Date(susGestiones[total - 1].hora_finalizacion) - new Date(susGestiones[0].hora_finalizacion)) / 60000;
            if (diffMin > 0) cadenciaMin = (diffMin / (total - 1)).toFixed(1);
        }

        const horas = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map(h => susGestiones.filter(g => g.intervalo === h).length);
        horas.push(susGestiones.filter(g => g.intervalo >= 20).length);

        const conf = susGestiones.filter(g => g.gestion === 'CONFIRMO').length;
        const noCont = susGestiones.filter(g => g.gestion === 'NO CONTESTA').length;
        const rech = susGestiones.filter(g => g.gestion === 'RECHAZADO').length;
        const repro = susGestiones.filter(g => g.gestion === 'REPROGRAMADO').length;

        return { adp, total, estadoRend, minHablados, metaMin, cadenciaMin, horas, conf, noCont, rech, repro };
    }).sort((a, b) => b.total - a.total);

    const totalMesa = filasProcesadas.reduce((acc, f) => acc + f.total, 0);
    const totalConf = filasProcesadas.reduce((acc, f) => acc + f.conf, 0);
    const totalNoCont = filasProcesadas.reduce((acc, f) => acc + f.noCont, 0);
    const totalRech = filasProcesadas.reduce((acc, f) => acc + f.rech, 0);
    const totalRepro = filasProcesadas.reduce((acc, f) => acc + f.repro, 0);
    const totalContactados = totalConf + totalRech + totalRepro;

    const pctConf = totalMesa > 0 ? Math.round((totalConf / totalMesa) * 100) : 0;
    const pctContactabilidad = totalMesa > 0 ? Math.round((totalContactados / totalMesa) * 100) : 0;
    const totalCumplenMeta = filasProcesadas.filter(f => f.estadoRend.texto === 'CUMPLE LA META').length;
    const totalMedio = filasProcesadas.filter(f => f.estadoRend.texto === 'RENDIMIENTO MEDIO').length;
    const promMinHablados = filasProcesadas.length > 0
        ? Math.round(filasProcesadas.reduce((a, f) => a + f.minHablados, 0) / filasProcesadas.length)
        : 0;

    const setTexto = (id, val) => { const el = document.getElementById(id); if (el) el.innerText = val; };
    setTexto('kpi-global-sots', totalMesa.toLocaleString('es-PE'));
    setTexto('kpi-global-efectividad', `${pctConf}% / ${pctContactabilidad}%`);
    setTexto('kpi-global-cumplen', `${totalCumplenMeta} Meta / ${totalMedio} Medio`);
    setTexto('kpi-global-cadencia', `${promMinHablados} min prom.`);

    renderizarGraficasAdmin(filasProcesadas, { totalConf, totalNoCont, totalRech, totalRepro });

    const tbody = document.getElementById('tabla-admin-body');
    if (tbody) {
        tbody.innerHTML = filasProcesadas.map((f, idx) => `
            <tr>
                <td><strong>#${idx + 1}</strong></td>
                <td>${f.adp.nombre_completo}</td>
                <td>${calcularMesesAntiguedad(f.adp.fecha_ingreso)}</td>
                <td>${f.adp.modalidad === 'Full Time' ? 'FT' : 'PT'}</td>
                <td>${f.adp.area}</td>
                ${f.horas.map(c => `<td>${c > 0 ? c : ''}</td>`).join('')}
                <td><strong>${f.conf}</strong></td>
                <td>${f.noCont}</td>
                <td>${f.rech}</td>
                <td>${f.repro}</td>
                <td><strong>${f.total}</strong> / ${f.estadoRend.metaReferencia}</td>
                <td><strong>${f.minHablados}</strong> / ${f.metaMin}m</td>
                <td><span style="background:${f.estadoRend.color}20; color:${f.estadoRend.color}; padding:3px 7px; border-radius:5px; font-weight:700;">${f.estadoRend.texto}</span></td>
                <td>${f.cadenciaMin ? `${f.cadenciaMin}m` : '-'}</td>
            </tr>
        `).join('');
    }
}

function renderizarGraficasAdmin(filas, totalesGestion) {
    if (typeof Chart === 'undefined') return;
    const etiquetasHoras = ['07h','08h','09h','10h','11h','12h','13h','14h','15h','16h','17h','18h','19h','20h+'];
    const sumaPorHora = etiquetasHoras.map((_, i) => filas.reduce((acc, f) => acc + f.horas[i], 0));

    const canvasHoras = document.getElementById('grafico-horas');
    if (canvasHoras) {
        if (chartHorasInstance) chartHorasInstance.destroy();
        chartHorasInstance = new Chart(canvasHoras.getContext('2d'), {
            type: 'bar',
            data: { labels: etiquetasHoras, datasets: [{ label: 'SOTs por Hora', data: sumaPorHora, backgroundColor: '#14532d', borderRadius: 5 }] },
            options: { responsive: true, maintainAspectRatio: false, plugins: { title: { display: true, text: '🎄 Producción por Franja Horaria' } } }
        });
    }

    const canvasGest = document.getElementById('grafico-gestiones');
    if (canvasGest) {
        if (chartGestionesInstance) chartGestionesInstance.destroy();
        chartGestionesInstance = new Chart(canvasGest.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: ['CONFIRMO', 'NO CONTESTA', 'RECHAZADO', 'REPROGRAMADO'],
                datasets: [{ data: [totalesGestion.totalConf, totalesGestion.totalNoCont, totalesGestion.totalRech, totalesGestion.totalRepro], backgroundColor: ['#15803d', '#d97706', '#b91c1c', '#2563eb'] }]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { title: { display: true, text: '📊 Distribución de Resultados' } } }
        });
    }
}

function exportarReporteAdminCSV() {
    const tabla = document.getElementById('tabla-reporte-admin');
    if (!tabla) return;
    let csv = [];
    for (let row of tabla.rows) {
        csv.push(Array.from(row.cells).map(c => `"${c.innerText.replace(/\n/g, ' ')}"`).join(','));
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(["\uFEFF" + csv.join('\n')], { type: 'text/csv;charset=utf-8;' }));
    a.download = `Reporte_Productividad_HITSS_${obtenerFechaLima()}.csv`;
    a.click();
}
