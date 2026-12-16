const fs = require('fs');
const path = require('path');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');

const f2 = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Tabla lista para imprimir. Es la MISMA para PDF, CSV y Excel y se arma con las columnas que lleguen.
function tabla(edo) {
  const head = edo.columnas.slice();
  const filas = edo.filas.map((f) => f.slice());
  const extraIni = [], extraFin = [];
  if (edo.perfil === 'estado-cuenta') {
    const n = head.length, { deb, cre, sal } = edo.idx;
    const colsNum = [deb, cre, sal].filter((i) => i >= 0);
    const lab = edo.idx.desc >= 0 ? edo.idx.desc : Math.max(0, (colsNum.length ? Math.min(...colsNum) : 1) - 1);
    const a = Array(n).fill(''); a[lab] = 'SALDO ANTERIOR'; if (sal >= 0) a[sal] = f2(edo.saldoAnterior); extraIni.push(a);
    const t = Array(n).fill(''); t[lab] = 'TOTALES'; if (deb >= 0) t[deb] = f2(edo.tot.debitos); if (cre >= 0) t[cre] = f2(edo.tot.creditos); if (sal >= 0) t[sal] = f2(edo.tot.saldoFinal); extraFin.push(t);
  }
  return { head, filas, extraIni, extraFin, numericas: edo.numericas };
}

// Arma las filas del encabezado (para CSV y Excel) según el perfil del reporte
function encabezadoFilas(edo) {
  const filas = [];
  if (edo.perfil === 'estado-cuenta') {
    const tit = (edo.reporte && edo.reporte.titulo) || 'ESTADO DE CUENTA';
    filas.push([tit]);
    filas.push([edo.cliente.nombre]);
    filas.push([`Nro. Cliente: ${edo.cliente.codigo}`, `Agencia: ${edo.cliente.agencia}`, `Fecha de Proceso: ${edo.cliente.fechaCorte}`]);
    filas.push([`Cuenta: ${edo.cliente.cuenta}`, `Divisa: ${edo.cliente.divisa}`, `Mes: ${edo.cliente.mesCorte}`, `Año: ${edo.cliente.anoCorte}`]);
    if (edo.cliente.direccion) filas.push([`Dirección: ${edo.cliente.direccion}`]);
  } else {
    const tit = (edo.reporte && typeof edo.reporte === 'object') ? (edo.reporte.titulo || edo.reporte.reporte) : edo.reporte;
    const hoy = new Date();
    const fechaHoy = `${String(hoy.getDate()).padStart(2, '0')}/${String(hoy.getMonth() + 1).padStart(2, '0')}/${hoy.getFullYear()}`;
    filas.push([tit || 'Reporte', '', `Fecha: ${fechaHoy}`]);

    const IGNORAR = new Set(['tipo', 'REPORTE', 'reporte']);
    const listaE = (edo.encabezados && edo.encabezados.length)
      ? edo.encabezados
      : (edo.encabezado && Object.keys(edo.encabezado).length ? [edo.encabezado] : []);
    for (const reg of listaE) {
      const pares = Object.entries(reg)
        .filter(([k, v]) => !IGNORAR.has(k) && String(v ?? '').trim() !== '')
        .map(([k, v]) => `${k}: ${String(v).trim()}`);
      if (pares.length) filas.push(pares);
    }
  }
  filas.push([]); // línea en blanco antes de la tabla
  return filas;
}

// ---------- CSV (UTF-8 con BOM: Excel lo abre directo) ----------
function toCSV(edo) {
  const { head, filas, extraIni, extraFin, numericas } = tabla(edo);
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const limpio = (r) => r.map((v, i) => (numericas[i] && v !== '' ? v.replace(/,/g, '') : v));
  const rows = [...encabezadoFilas(edo), head, ...extraIni.map(limpio), ...filas.map(limpio), ...extraFin.map(limpio)];
  return Buffer.from('\uFEFF' + rows.map((r) => r.map(q).join(';')).join('\r\n'), 'utf8');
}

// ---------- Excel (.xls sin librerías externas: HTML con estilos que Excel abre directo) ----------
function toXLS(edo) {
  const { head, filas, extraIni, extraFin, numericas } = tabla(edo);
  const esc = (v) => String(v ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const encRows = encabezadoFilas(edo).map((r, idx) => {
    if (!r.length) return `<tr><td colspan="${head.length}">&nbsp;</td></tr>`;
    const b = idx <= 1 ? 'font-weight:bold;' : '';
    return `<tr>${r.map((c) => `<td style="${b}">${esc(c)}</td>`).join('')}</tr>`;
  }).join('');

  const headRow = `<tr>${head.map((t, i) =>
    `<th style="background:#E0E5F2;font-weight:bold;border:1px solid #999;text-align:${numericas[i] ? 'right' : 'left'}">${esc(t)}</th>`
  ).join('')}</tr>`;

  const renderRow = (r, negrita = false) => `<tr>${r.map((v, i) => {
    const esNum = numericas[i] && v !== '';
    const numVal = esNum ? v.replace(/,/g, '') : v;
    const style = [
      negrita ? 'font-weight:bold' : '',
      esNum ? "text-align:right;mso-number-format:'\\#\\,\\#\\#0\\.00'" : "text-align:left;mso-number-format:'\\@'",
    ].filter(Boolean).join(';');
    return `<td style="${style}">${esc(numVal)}</td>`;
  }).join('')}</tr>`;

  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"></head>
<body>
<table>
${encRows}
${headRow}
${extraIni.map((r) => renderRow(r, true)).join('')}
${filas.map((r) => renderRow(r, false)).join('')}
${extraFin.map((r) => renderRow(r, true)).join('')}
</table>
</body></html>`;

  return Buffer.from('\uFEFF' + html, 'utf8');
}

// ---------- Excel (.xlsx real si existe exceljs; si no, cae a CSV) ----------
async function toXLSX(edo) {
  let ExcelJS;
  try { ExcelJS = require('exceljs'); } catch { return null; }
  const { head, filas, extraIni, extraFin, numericas } = tabla(edo);
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Reporte');
  encabezadoFilas(edo).forEach((r, idx) => {
    const row = ws.addRow(r);
    if (idx <= 1) row.font = { bold: true };
  });
  const h = ws.addRow(head); h.font = { bold: true };
  const val = (r) => r.map((v, i) => (numericas[i] && v !== '' ? Number(v.replace(/,/g, '')) : v));
  extraIni.forEach((r) => ws.addRow(val(r)));
  filas.forEach((r) => ws.addRow(val(r)));
  extraFin.forEach((r) => ws.addRow(val(r)).font = { bold: true });
  head.forEach((t, i) => {
    const col = ws.getColumn(i + 1);
    if (numericas[i]) col.numFmt = '#,##0.00';
    const largo = Math.max(String(t).length, ...filas.map((r) => String(r[i]).length), 6);
    col.width = Math.min(Math.max(largo + 2, 10), 42);
  });
  return Buffer.from(await wb.xlsx.writeBuffer());
}

// ---------- Sub-rutinas PDF (encabezados y totales) ----------

// Común: Logo a la izquierda + Título centrado (+ Fecha del día opcional arriba a la derecha)
function dibujarLogoYTitulo(page, ctx, titulo, conFecha = false) {
  const { W, H, M, font, bold, logoImg, safe } = ctx;
  if (logoImg) {
    const logoH = 36;
    const logoW = (logoImg.width / logoImg.height) * logoH;
    page.drawImage(logoImg, { x: M, y: H - M - logoH + 10, width: logoW, height: logoH });
  }
  if (conFecha) {
    const hoy = new Date();
    const fTxt = `Fecha: ${String(hoy.getDate()).padStart(2, '0')}/${String(hoy.getMonth() + 1).padStart(2, '0')}/${hoy.getFullYear()}`;
    page.drawText(fTxt, { x: W - M - font.widthOfTextAtSize(fTxt, 8), y: H - M - 14, size: 8, font });
  }
  const tit = safe(titulo);
  page.drawText(tit, { x: (W - bold.widthOfTextAtSize(tit, 14)) / 2, y: H - M - 14, size: 14, font: bold });
}

// Encabezado especial: Estado de cuenta (DCEDO)
function encabezadoEstadoCuenta(page, edo, ctx) {
  const { H, M, avail, font, bold, safe, wrap } = ctx;
  const tit = (edo.reporte && edo.reporte.titulo) || 'ESTADO DE CUENTA';
  dibujarLogoYTitulo(page, ctx, tit, false);

  let cy = H - M - 44;
  page.drawText(safe(edo.cliente.nombre), { x: M, y: cy, size: 10, font: bold });
  cy -= 2;

  page.drawText(safe('Número de Cuenta'), { x: M + 318, y: cy, size: 8.5, font });
  page.drawText(safe(edo.cliente.divisa), { x: M + 398, y: cy, size: 8.5, font: bold });
  page.drawText(safe('Mes'), { x: M + 456, y: cy, size: 8.5, font });
  page.drawText(safe('Año'), { x: M + 506, y: cy, size: 8.5, font });
  cy -= 13;

  page.drawText(safe(`Nro. Cliente: ${edo.cliente.codigo}`), { x: M, y: cy, size: 8.5, font });
  page.drawText(safe(`Agencia: ${edo.cliente.agencia}`), { x: M + 100, y: cy, size: 8.5, font });
  page.drawText(safe(edo.cliente.cuenta), { x: M + 318, y: cy - 3, size: 8.5, font: bold });
  page.drawText(safe(edo.cliente.mesCorte), { x: M + 458, y: cy - 3, size: 8.5, font });
  page.drawText(safe(edo.cliente.anoCorte), { x: M + 504, y: cy - 3, size: 8.5, font });

  // Recuadro Cuenta / Mes / Año
  page.drawRectangle({ x: M + 312, y: H - M - 66, width: avail - 312, height: 31, borderColor: rgb(0, 0, 0), borderWidth: 0.7 });
  page.drawLine({ start: { x: M + 312, y: H - M - 50 }, end: { x: M + avail, y: H - M - 50 }, thickness: 0.7 });
  page.drawLine({ start: { x: M + 440, y: H - M - 66 }, end: { x: M + 440, y: H - M - 35 }, thickness: 0.7 });
  page.drawLine({ start: { x: M + 490, y: H - M - 66 }, end: { x: M + 490, y: H - M - 35 }, thickness: 0.7 });
  cy -= 13;

  // Dirección en varias líneas
  for (const linea of wrap(edo.cliente.direccion, avail * 0.48, font, 7.5)) {
    page.drawText(linea, { x: M, y: cy, size: 7.5, font });
    cy -= 10;
  }

  // Fecha de proceso alineada con última línea de dirección
  page.drawText(safe(`Fecha de Proceso:  ${edo.cliente.fechaCorte}`), { x: M + 320, y: cy + 10, size: 8.5, font });

  // Cuadro de nota informativa
  const nota = 'Bienvenidos al BNC Sucursal Curazao. Para obtener información de sus cuentas comuníquese con nosotros al teléfono : 599-9-4636304/03, proximamente podrá consultar sus saldos a través de BNCNET';
  const notaLineas = wrap(nota, avail - 16, font, 7.5);
  const boxH = notaLineas.length * 10 + 10;
  const boxY = cy - boxH;
  page.drawRectangle({ x: M, y: boxY, width: avail, height: boxH, borderColor: rgb(0, 0, 0), borderWidth: 0.7 });

  let ny = boxY + boxH - 12;
  for (const l of notaLineas) {
    page.drawText(l, { x: M + 8, y: ny, size: 7.5, font });
    ny -= 10;
  }
  return boxY - 20;
}

// Encabezado genérico: cualquier reporte estándar (lee dinámicamente todas las líneas "tipo": "E")
function encabezadoGenerico(page, edo, ctx) {
  const { H, M, avail, font, bold, safe } = ctx;
  const tit = (edo.reporte && (edo.reporte.titulo || edo.reporte.reporte)) || 'REPORTE';
  dibujarLogoYTitulo(page, ctx, tit, true);

  const IGNORAR = new Set(['tipo', 'REPORTE', 'reporte']);
  const listaE = (edo.encabezados && edo.encabezados.length)
    ? edo.encabezados
    : (edo.encabezado && Object.keys(edo.encabezado).length ? [edo.encabezado] : []);

  let cy = H - M - 44;
  for (const reg of listaE) {
    const pares = Object.entries(reg).filter(([k, v]) => !IGNORAR.has(k) && String(v ?? '').trim() !== '');
    if (!pares.length) continue;

    const cols = Math.min(pares.length, 3);
    const colW = avail / cols;
    for (let i = 0; i < pares.length; i += cols) {
      for (let j = 0; j < cols && i + j < pares.length; j++) {
        const [k, v] = pares[i + j];
        const xPos = M + j * colW;
        const lblTxt = safe(`${k}: `);
        page.drawText(lblTxt, { x: xPos, y: cy, size: 8.5, font: bold });
        page.drawText(safe(String(v).trim()), { x: xPos + bold.widthOfTextAtSize(lblTxt, 8.5), y: cy, size: 8.5, font });
      }
      cy -= 14;
    }
  }
  return cy - 8;
}

// Cuadro de totales al pie para Estado de cuenta
function totalesEstadoCuenta(page, edo, ctx) {
  const { M, avail, font, bold, safe } = ctx;
  const cols = [
    { tit: 'Saldo Inicial',  val: f2(edo.saldoAnterior), boldVal: false },
    { tit: 'Depósitos',      val: '', boldVal: false },
    { tit: 'Cheques',        val: '', boldVal: false },
    { tit: 'Otros Créditos', val: edo.tot.creditos ? f2(edo.tot.creditos) : '', boldVal: false },
    { tit: 'Otros Débitos',  val: edo.tot.debitos  ? f2(edo.tot.debitos)  : '', boldVal: false },
    { tit: 'IDB Retenido',   val: '', boldVal: false },
    { tit: 'Saldo Final',    val: f2(edo.tot.saldoFinal), boldVal: true },
  ];
  const boxH = 44, boxY = M + 14, colW = avail / cols.length;
  page.drawRectangle({ x: M, y: boxY, width: avail, height: boxH, borderColor: rgb(0, 0, 0), borderWidth: 0.7 });
  page.drawLine({ start: { x: M, y: boxY + 34 }, end: { x: M + avail, y: boxY + 34 }, thickness: 0.7 });
  page.drawLine({ start: { x: M, y: boxY + 20 }, end: { x: M + avail, y: boxY + 20 }, thickness: 0.7 });

  cols.forEach((c, i) => {
    const cx = M + i * colW;
    if (i > 0) page.drawLine({ start: { x: cx, y: boxY }, end: { x: cx, y: boxY + 34 }, thickness: 0.7 });
    page.drawText(safe(c.tit), { x: cx + (colW - bold.widthOfTextAtSize(safe(c.tit), 8)) / 2, y: boxY + 24, size: 8, font: bold });
    if (c.val) {
      const fnt = c.boldVal ? bold : font;
      page.drawText(safe(c.val), { x: cx + (colW - fnt.widthOfTextAtSize(safe(c.val), 8)) / 2, y: boxY + 7, size: 8, font: fnt });
    }
  });
}

// ---------- PDF (orquestador) ----------
async function toPDF(edo) {
  const { head, filas, extraIni, extraFin, numericas } = tabla(edo);
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const n = head.length;
  const horizontal = n > 10;                       // muchas columnas: hoja horizontal
  const W = horizontal ? 842 : 612, H = horizontal ? 595 : 792, M = 36, PAD = 6, MAXW = 230;
  const avail = W - 2 * M;
  const safe = (s) => String(s ?? '').replace(/[^\x20-\xFF]/g, '?');
  const todas = [...extraIni, ...filas, ...extraFin];
  const wrap = (txt, maxW, f, sz) => {
    const palabras = safe(txt).replace(/\s+/g, ' ').trim().split(' ');
    const lineas = []; let cur = '';
    for (const p of palabras) {
      const test = cur ? `${cur} ${p}` : p;
      if (f.widthOfTextAtSize(test, sz) <= maxW) cur = test;
      else { if (cur) lineas.push(cur); cur = p; }
    }
    if (cur) lineas.push(cur);
    return lineas;
  };

  let logoImg = null;
  try {
    const logoBytes = fs.readFileSync(path.join(__dirname, '../../../public/LogoCurazao.jpg'));
    logoImg = await pdf.embedJpg(logoBytes);
  } catch (_) { /* si no existe el archivo, imprime sin logo */ }

  // ancho natural de cada columna (a tamaño 8) según su título y su contenido más largo
  const base = head.map((t, i) => {
    let w = bold.widthOfTextAtSize(safe(t), 8);
    for (const r of todas) w = Math.max(w, font.widthOfTextAtSize(safe(r[i]), 8));
    return Math.min(w, MAXW);
  });
  const calc = (s) => base.map((b) => (b * s) / 8 + PAD);
  const suma = (a) => a.reduce((x, y) => x + y, 0);
  let size = 8, ancho = calc(size);
  while (suma(ancho) > avail && size > 5.5) { size -= 0.5; ancho = calc(size); }   // muchas columnas: letra más pequeña
  const total = suma(ancho);
  ancho = total > avail ? ancho.map((w) => (w * avail) / total)                      // aún no cabe: se recorta el texto
    : ancho.map((w) => w + ((avail - total) * w) / total);       // sobra: se reparte
  const xs = []; let acc = M; ancho.forEach((w) => { xs.push(acc); acc += w; });
  const RH = size + 6;

  const cell = (page, i, text, y, f = font) => {
    text = safe(text);
    while (text.length > 1 && f.widthOfTextAtSize(text, size) > ancho[i] - 3) text = text.slice(0, -1);
    const tw = f.widthOfTextAtSize(text, size);
    page.drawText(text, { x: numericas[i] ? xs[i] + ancho[i] - tw - 5 : xs[i], y, size, font: f });
  };

  const ctx = { W, H, M, avail, font, bold, logoImg, safe, wrap };
  let page, y, np = 0;

  const nueva = () => {
    page = pdf.addPage([W, H]); np++;

    switch (edo.perfil) {
      case 'estado-cuenta': y = encabezadoEstadoCuenta(page, edo, ctx); break;
      default:              y = encabezadoGenerico(page, edo, ctx);     break;
    }

    page.drawRectangle({ x: M, y: y - 3, width: avail, height: RH, color: rgb(0.88, 0.9, 0.95) });
    head.forEach((t, i) => cell(page, i, t, y, bold));
    y -= RH + 2;
  };

  nueva();
  const fila = (vals, f = font) => { vals.forEach((v, i) => cell(page, i, v, y, f)); y -= RH; };
  extraIni.forEach((r) => fila(r, bold));
  for (const r of filas) { if (y < M + 40) nueva(); fila(r); }

  switch (edo.perfil) {
    case 'estado-cuenta':
      if (y < M + 75) nueva();
      totalesEstadoCuenta(page, edo, ctx);
      break;
    default:
      if (extraFin.length) {
        if (y < M + 40) nueva();
        y -= 4; page.drawLine({ start: { x: M, y: y + RH - 2 }, end: { x: W - M, y: y + RH - 2 }, thickness: 0.7 });
        extraFin.forEach((r) => fila(r, bold));
      }
      break;
  }

  pdf.getPages().forEach((p, i) => p.drawText(`Página ${i + 1} de ${np}`, { x: W - M - 60, y: 20, size: 7, font }));
  return Buffer.from(await pdf.save());
}

module.exports = { toCSV, toXLSX, toPDF,toXLS };