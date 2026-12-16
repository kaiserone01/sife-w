// Lector GENÉRICO de ráfagas del AS400 (una línea = un registro).
//
// Tipos de línea:
//   H  nombre del reporte
//   E  datos de encabezado (cliente, cuenta, etc.)
//   C  nombres de las columnas      -> ["Dia","Oficina","Referencia",...]
//   D  una fila de datos            -> mismo orden que C
//   T  totales
//
// La cantidad de columnas se CUENTA de lo que llega (el arreglo más largo de las líneas D / C).
// Los nombres salen de la línea C; si no viene o es más corta, se usan "Columna 1", "Columna 2"...
// El AS400 envía los arreglos con "<+" / "-+" (abre) y "->" (cierra); se convierten en [ ].

class ErrorReporte extends Error {
  constructor(mensaje, codigo) { super(mensaje); this.codigo = codigo; }
}

const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();
const r2 = (x) => Math.round(x * 100) / 100;
const pad2 = (n) => String(n).padStart(2, '0');
const num = (v) => {
  if (v === undefined || v === null) return 0;
  const t = String(v).trim().replace(/,/g, '');
  return t === '' ? 0 : parseFloat(t);
};
// monto: tiene decimales (316,048.41 / 15.00). Un código o referencia entera NO es monto.
const esMonto = (v) => /^-?\d{1,3}(,\d{3})+(\.\d+)?$|^-?\d+\.\d+$/.test(v);

function limpiarLinea(linea) {
  let s = linea.trim().replace(/,$/, '');
  if (!s) return null;
  s = s.replace(/(?:-\+|<\+)/g, '[').replace(/->/g, ']');
  s = s.replace(/"data"\s*:\s*\{\s*\[/, '"data":[');     // {[  -> [
  s = s.replace(/\]\s*\}\s*\}\s*$/, ']}');                    // ]}} -> ]}
  // La línea C puede venir con llaves desbalanceadas: se reconstruye con sus textos
  if (/"tipo"\s*:\s*"C"/.test(s)) {
    const cols = (s.split('"data"')[1] || '').match(/"([^"]*)"/g) || [];
    s = '{"tipo":"C","data":[' + cols.join(',') + ']}';
  }
  return s;
}

function parseRafaga(texto) {
  const res = { reporte: '', encabezado: null, encabezados: [], columnas: [], filas: [], totales: null, errores: [] };
  // Se separa por registros ({"tipo":...) sin depender del salto de línea, se desescapan las comillas
  // (\"" -> ") y se descarta lo que venga después del último } (relleno y número de línea del AS400)
  String(texto).replace(/\u0000/g, '').replace(/\\""/g, '"').split(/(?=\{\s*"tipo"\s*:)/).forEach((raw, i) => {
    if (!/^\s*\{/.test(raw)) return;
    raw = raw.slice(0, raw.lastIndexOf('}') + 1);
    const l = limpiarLinea(raw);
    if (!l) return;
    let o;
    try { o = JSON.parse(l); } catch (e) { res.errores.push({ linea: i + 1, error: e.message }); return; }
    switch (o.tipo) {
      case 'H': res.reporte = o || ''; break;
      /* case 'E': res.encabezado = o; break; */
      /* case 'E': res.encabezado = Object.assign(res.encabezado || {}, o); break; */
      case 'E':
        res.encabezado = Object.assign(res.encabezado || {}, o);
        res.encabezados.push(o);
        break;
      case 'C': res.columnas = Array.isArray(o.data) ? o.data : []; break;
      case 'D':
        if (Array.isArray(o.data)) res.filas.push(o.data);
        else res.errores.push({ linea: i + 1, error: 'La línea D no trae un arreglo' });
        break;
      case 'T': res.totales = o; break;
    }
  });
  return construir(res);
}

function construir(res) {
  const advertencias = [];
  const maxFila = res.filas.reduce((m, f) => Math.max(m, f.length), 0);
  const n = Math.max(res.columnas.length, maxFila);
  if (res.columnas.length && maxFila && res.columnas.length !== maxFila) {
    advertencias.push(`La línea C trae ${res.columnas.length} columnas y las líneas D traen hasta ${maxFila}.`);
  }
  if (res.filas.some((f) => f.length !== maxFila)) {
    advertencias.push('No todas las líneas D tienen la misma cantidad de columnas; las que faltaban se completaron con vacío.');
  }
  const columnas = Array.from({ length: n }, (_, i) => String(res.columnas[i] ?? '').trim() || `Columna ${i + 1}`);
  const filas = res.filas.map((f) => Array.from({ length: n }, (_, i) => String(f[i] ?? '').trim()));
  const numericas = columnas.map((_, i) => {
    const v = filas.map((f) => f[i]).filter((x) => x !== '');
    return v.length > 0 && v.every(esMonto);
  });
  const edo = {
    reporte: res.reporte, encabezado: res.encabezado || {}, encabezados: res.encabezados, columnas, filas, numericas,
    totales: res.totales || {}, fechas: null, iFecha: -1, perfil: null, advertencias, errores: res.errores,
  };
  detectarReporte(edo);
  return edo;
}

// Clasifica el reporte según el código recibido en la línea H o E:
//   - DCEDO -> Estado de cuenta (diseño y validaciones bancarias)
//   - Cualquier otro -> Reporte genérico
function detectarReporte(edo) {
  const e = edo.encabezado, t = edo.totales;
  const h = edo.reporte && typeof edo.reporte === 'object' ? edo.reporte : {};
  const tipo = String((edo.reporte && edo.reporte.REPORTE) || '').trim().toUpperCase().slice(0, 5);

  switch (tipo) {
    case 'DCEDO':
      procesarEstadoCuenta(edo, e, t);
      break;
    default:
      procesarGenerico(edo);
      break;
  }
}

// Rutina especial 1: Estado de cuenta (DCEDO)
function procesarEstadoCuenta(edo, e, t) {
  const idx = (re) => edo.columnas.findIndex((c) => re.test(norm(c)));
  // Busca por nombre en la línea C (acepta sinónimos por si renombran columnas)
  const deb = idx(/^(debitos?|retiros?|cargos?)$/);
  const cre = idx(/^(creditos?|abonos?)$/);
  const sal = idx(/^(saldos?|monto\s*final)$/);

  edo.perfil = 'estado-cuenta';
  edo.idx = { deb, cre, sal, desc: idx(/^descripci/) };
  [deb, cre, sal].filter((i) => i >= 0).forEach((i) => { edo.numericas[i] = true; });
  edo.nums = edo.filas.map((f) => ({
    deb: deb >= 0 ? num(f[deb]) : 0,
    cre: cre >= 0 ? num(f[cre]) : 0,
    sal: sal >= 0 ? num(f[sal]) : 0,
  }));

  const s = (v) => String(v ?? '').trim();
  edo.cliente = {
    codigo: s(e.TOCLI), nombre: s(e.TONOM),
    direccion: [e.TODIR, e.TODI2, e.TODI3, e.TODI4, e.TODI5, e.TODI6].map(s).filter(Boolean).join(', '),
    agencia: s(e.TOAGN), cuenta: s(e.TOCTA), divisa: s(e.TODIV), fechaCorte: s(e.TOFEP),
    mesCorte: s(e.TOMES), anoCorte: s(e.TOANO),
  };
  edo.saldoAnterior = num(e.TOSAA);
  edo.totalesT = { creditos: num(t.TOCRE), debitos: num(t.TODEB), saldoFinal: num(t.TOSAF) };
  edo.tot = { ...edo.totalesT };
}

// Rutina estándar: cualquier otro reporte nuevo (Directorio, Listado, Balance, etc.)
function procesarGenerico(edo) {
  edo.perfil = 'generico';
}

// Verifica que las filas cuadren con la línea T (solo estados de cuenta). ok = null si no aplica.
function validar(edo) {
  if (edo.perfil !== 'estado-cuenta') return { ok: null };
  const cr = r2(edo.nums.reduce((a, m) => a + m.cre, 0));
  const db = r2(edo.nums.reduce((a, m) => a + m.deb, 0));
  const saldoCalculado = r2(edo.saldoAnterior + cr - db);
  const T = edo.totalesT;
  return { creditos: cr, debitos: db, saldoCalculado, ok: cr === T.creditos && db === T.debitos && saldoCalculado === T.saldoFinal };
}

// Filtros que pide el cliente: últimos N o un mes (YYYY-MM)
function filtrar(edo, { ultimos, mes } = {}) {
  let sel = edo.filas.map((_, i) => i);
  if (mes) {
    if (!edo.fechas) throw new ErrorReporte('Este reporte no tiene una columna de fecha para filtrar por mes', 'SIN_FECHA');
    const [a, m] = String(mes).split('-').map(Number);
    sel = sel.filter((i) => edo.fechas[i].ano === a && edo.fechas[i].mes === m);
  }
  if (ultimos) sel = sel.slice(-Number(ultimos));
  const out = { ...edo, filas: sel.map((i) => edo.filas[i]), fechas: edo.fechas ? sel.map((i) => edo.fechas[i]) : null };
  if (edo.perfil === 'estado-cuenta') {
    const nums = sel.map((i) => edo.nums[i]);
    out.nums = nums;
    out.saldoAnterior = nums.length ? r2(nums[0].sal - nums[0].cre + nums[0].deb) : edo.saldoAnterior;
    out.tot = {
      creditos: r2(nums.reduce((a, m) => a + m.cre, 0)),
      debitos: r2(nums.reduce((a, m) => a + m.deb, 0)),
      saldoFinal: nums.length ? nums[nums.length - 1].sal : out.saldoAnterior,
    };
  }
  return out;
}

// Líneas de texto para mostrar de un vistazo qué llegó
function resumen(edo) {
  const l = [];
  if (edo.perfil === 'estado-cuenta') {
    l.push(edo.cliente.nombre || edo.reporte);
    l.push(`Cuenta ${edo.cliente.cuenta} (${edo.cliente.divisa})`);
  } else {
    l.push(edo.reporte || 'Reporte');
  }
  const f = edo.fechas;
  /*  l.push(`${edo.filas.length} filas · ${edo.columnas.length} columnas` + (f && f.length ? ` · del ${edo.filas[0][edo.iFecha]} al ${edo.filas[edo.filas.length - 1][edo.iFecha]}` : ''));
   l.push('Columnas: ' + edo.columnas.join(', ')); */
  return l;
}

module.exports = { parseRafaga, validar, filtrar, resumen, ErrorReporte };