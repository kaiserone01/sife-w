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
    const lab = edo.idx.desc >= 0 ? edo.idx.desc : Math.max(0, Math.min(deb, cre, sal) - 1);
    const a = Array(n).fill(''); a[lab] = 'SALDO ANTERIOR'; a[sal] = f2(edo.saldoAnterior); extraIni.push(a);
    const t = Array(n).fill(''); t[lab] = 'TOTALES'; t[deb] = f2(edo.tot.debitos); t[cre] = f2(edo.tot.creditos); t[sal] = f2(edo.tot.saldoFinal); extraFin.push(t);
  }
  return { head, filas, extraIni, extraFin, numericas: edo.numericas };
}

// ---------- CSV (UTF-8 con BOM: Excel lo abre directo) ----------
function toCSV(edo) {
  const { head, filas, extraIni, extraFin, numericas } = tabla(edo);
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const limpio = (r) => r.map((v, i) => (numericas[i] && v !== '' ? v.replace(/,/g, '') : v));
  const rows = [head, ...extraIni.map(limpio), ...filas.map(limpio), ...extraFin.map(limpio)];
  return Buffer.from('﻿' + rows.map((r) => r.map(q).join(';')).join('\r\n'), 'utf8');
}

// ---------- Excel (.xlsx real si existe exceljs; si no, cae a CSV) ----------
async function toXLSX(edo) {
  let ExcelJS;
  try { ExcelJS = require('exceljs'); } catch { return null; }
  const { head, filas, extraIni, extraFin, numericas } = tabla(edo);
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Reporte');
  if (edo.perfil === 'estado-cuenta') { ws.addRow([edo.cliente.nombre]); ws.addRow([`Cuenta ${edo.cliente.cuenta} (${edo.cliente.divisa})`]); }
  else ws.addRow([edo.reporte || 'Reporte']);
  ws.addRow([]);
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

// ---------- PDF ----------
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
    logoImg = await pdf.embedJpg(logoBytes); // si usas .jpg cambia embedPng por embedJpg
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

  let page, y, np = 0;
  const nueva = () => {
    page = pdf.addPage([W, H]); np++;

    if (edo.perfil === 'estado-cuenta') {
      // Logo a la izquierda
      if (logoImg) {
        const logoH = 36;
        const logoW = (logoImg.width / logoImg.height) * logoH;
        page.drawImage(logoImg, { x: M, y: H - M - logoH + 10, width: logoW, height: logoH });
      }

      // Título centrado y un poco más abajo (alineado con el centro del logo)
      const tit = safe((edo.reporte && edo.reporte.titulo) || 'ESTADO DE CUENTA');
      const tw = bold.widthOfTextAtSize(tit, 14);
      page.drawText(tit, { x: (W - tw) / 2, y: H - M - 14, size: 14, font: bold });

      // Nombre del cliente debajo del logo (sin que choque)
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

      // Recuadro exterior + línea horizontal + 2 divisiones verticales
      page.drawRectangle({
        x: M + 312, y: H - M - 66, width: avail - 312, height: 31,
        borderColor: rgb(0, 0, 0), borderWidth: 0.7,
      });
      page.drawLine({
        start: { x: M + 312, y: H - M - 50 }, end: { x: M + avail, y: H - M - 50 },
        thickness: 0.7,
      });
      page.drawLine({
        start: { x: M + 440, y: H - M - 66 }, end: { x: M + 440, y: H - M - 35 },
        thickness: 0.7,
      });
      page.drawLine({
        start: { x: M + 490, y: H - M - 66 }, end: { x: M + 490, y: H - M - 35 },
        thickness: 0.7,
      });
      cy -= 13;

      // Dirección en varias líneas ordenada
      for (const linea of wrap(edo.cliente.direccion, avail * 0.48, font, 7.5)) {
        page.drawText(linea, { x: M, y: cy, size: 7.5, font });
        cy -= 10;
      }

      // Fecha de corte
      page.drawText(safe(`Fecha de Proceso:  ${edo.cliente.fechaCorte}`), { x: M + 320, y: cy + 10, size: 8.5, font });
      //cy -= 10;

      // cuadro de texto de comentario
      const nota = 'Bienvenidos al BNC Sucursal Curazao. Para obtener información de sus cuentas comuníquese con nosotros al teléfono : 599-9-4636304/03, proximamente podrá consultar sus saldos a través de BNCNET';
      const notaLineas = wrap(nota, avail - 16, font, 7.5);
      const boxH = notaLineas.length * 10 + 10;
      const boxY = cy - boxH;

      page.drawRectangle({
        x: M,
        y: boxY,
        width: avail,
        height: boxH,
        borderColor: rgb(0, 0, 0),
        borderWidth: 0.7,
      });

      let ny = boxY + boxH - 12;
      for (const l of notaLineas) {
        page.drawText(l, { x: M + 8, y: ny, size: 7.5, font });
        ny -= 10;
      }
      y = boxY - 20;

      // y = cy - 8;
    } else {
      page.drawText(safe(edo.reporte.titulo || edo.reporte.reporte || 'Sin titulo'), { x: M, y: H - M, size: 14, font: bold });
      y = H - M - 28;
    }

    page.drawRectangle({ x: M, y: y - 3, width: avail, height: RH, color: rgb(0.88, 0.9, 0.95) });
    head.forEach((t, i) => cell(page, i, t, y, bold));
    y -= RH + 2;
  };
  nueva();
  const fila = (vals, f = font) => { vals.forEach((v, i) => cell(page, i, v, y, f)); y -= RH; };
  extraIni.forEach((r) => fila(r, bold));
  for (const r of filas) { if (y < M + 40) nueva(); fila(r); }
  if (edo.perfil === 'estado-cuenta') {
    if (y < M + 75) nueva();
    const cols = [
      { tit: 'Saldo Inicial', val: f2(edo.saldoAnterior), boldVal: false },
      { tit: 'Depósitos', val: '', boldVal: false },
      { tit: 'Cheques', val: '', boldVal: false },
      { tit: 'Otros Créditos', val: edo.tot.creditos ? f2(edo.tot.creditos) : '', boldVal: false },
      { tit: 'Otros Débitos', val: edo.tot.debitos ? f2(edo.tot.debitos) : '', boldVal: false },
      { tit: 'IDB Retenido', val: '', boldVal: false },
      { tit: 'Saldo Final', val: f2(edo.tot.saldoFinal), boldVal: true },
    ];
    const boxH = 44;
    const boxY = M + 14;
    const colW = avail / cols.length;
    page.drawRectangle({
      x: M, y: boxY, width: avail, height: boxH,
      borderColor: rgb(0, 0, 0), borderWidth: 0.7,
    });
    page.drawLine({ start: { x: M, y: boxY + 34 }, end: { x: M + avail, y: boxY + 34 }, thickness: 0.7 });
    page.drawLine({ start: { x: M, y: boxY + 20 }, end: { x: M + avail, y: boxY + 20 }, thickness: 0.7 });
    cols.forEach((c, i) => {
      const cx = M + i * colW;
      if (i > 0) {
        page.drawLine({ start: { x: cx, y: boxY }, end: { x: cx, y: boxY + 34 }, thickness: 0.7 });
      }
      const tw = bold.widthOfTextAtSize(safe(c.tit), 8);
      page.drawText(safe(c.tit), { x: cx + (colW - tw) / 2, y: boxY + 24, size: 8, font: bold });
      if (c.val) {
        const fnt = c.boldVal ? bold : font;
        const vw = fnt.widthOfTextAtSize(safe(c.val), 8);
        page.drawText(safe(c.val), { x: cx + (colW - vw) / 2, y: boxY + 7, size: 8, font: fnt });
      }
    });
  } else {
    if (extraFin.length) {
      if (y < M + 40) nueva();
      y -= 4; page.drawLine({ start: { x: M, y: y + RH - 2 }, end: { x: W - M, y: y + RH - 2 }, thickness: 0.7 });
      extraFin.forEach((r) => fila(r, bold));
    }
  }
  pdf.getPages().forEach((p, i) => p.drawText(`Página ${i + 1} de ${np}`, { x: W - M - 60, y: 20, size: 7, font }));
  return Buffer.from(await pdf.save());
}

module.exports = { toCSV, toXLSX, toPDF };
