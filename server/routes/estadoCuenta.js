const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/logUserLogin');
const DIR_REPORTE = path.join(__dirname, '..', 'data', 'reporte');
const { parseRafaga, validar, filtrar, resumen, ErrorReporte } = require('../helpers/estado-cuenta/parser');
const { toCSV, toXLSX, toPDF,toXLS } = require('../helpers/estado-cuenta/exportadores');


const router = express.Router();

// POST /estado-cuenta
// body: { RAFAGA?: "<texto del AS400>", ARCHIVO?: "nombre.txt en server/data/estados",
//         ultimos?: 10|20|30, mes?: "2026-02", formato: "pdf" | "csv" | "xlsx" | "json" }
router.post('/estado-cuenta', async (req, res) => {
  try {
    const { RAFAGA, ARCHIVO, ultimos, mes, formato = 'pdf' } = req.body || {};
    let texto = RAFAGA;
    if (!texto && ARCHIVO) {
      if (/[\\/]/.test(ARCHIVO)) return res.status(400).json({ error: 'Nombre de archivo inválido' });
      const buf = await fs.readFile(`${__dirname}/../data/estados/${ARCHIVO}`);
      texto = buf.toString('utf8');
      if (texto.includes('\uFFFD')) texto = buf.toString('latin1'); // archivo en latin1 (AS400)
    }
    if (!texto) return res.status(400).json({ error: 'Debe enviar RAFAGA o ARCHIVO' });

    const completo = parseRafaga(texto);
    if (!completo.filas.length) return res.status(422).json({ error: 'La ráfaga no contiene filas de datos (líneas D)', detalle: completo.errores });
    const edo = filtrar(completo, { ultimos, mes });
    const nombre = completo.perfil === 'estado-cuenta'
      ? `estado_cuenta_${(completo.cliente.cuenta || '').replace(/\W/g, '')}`
      : `reporte_${(completo.reporte || 'datos').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\W+/g, '_').replace(/^_|_$/g, '').toLowerCase()}`;

    if (formato === 'json') {
      return res.json({ ok: true, validacion: validar(completo), resumen: resumen(completo), columnas: completo.columnas,
                        filas: completo.filas.length, advertencias: completo.advertencias, errores: completo.errores });
    }
    if (formato === 'csv') {
      res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${nombre}.csv"` });
      return res.end(toCSV(edo));
    }
    if (formato === 'xlsx') {
      const buf = await toXLSX(edo);
      if (!buf) { // exceljs no instalado: se entrega CSV compatible con Excel
        res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${nombre}.csv"` });
        return res.end(toCSV(edo));
      }
      res.set({ 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': `attachment; filename="${nombre}.xlsx"` });
      return res.end(buf);
    }
    res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${nombre}.pdf"` });
    res.end(await toPDF(edo));
  } catch (err) {
    if (err instanceof ErrorReporte) return res.status(422).json({ error: err.message });
    if (err && err.code === 'ENOENT') return res.status(404).json({ error: 'Archivo no encontrado en server/data/estados' });
    console.error('Error estado de cuenta:', err);
    res.status(500).json({ error: 'Error al generar estado de cuenta' });
  }
});

// GET /estados-cuenta -> página aparte para imprimir estados de cuenta sin pasar por el AS400
router.get('/estados-cuenta', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'views', 'estados-cuenta.html'));
});

// GET /estado-cuenta/archivos -> lista los .txt de ráfaga guardados en server/data/estados
router.get('/estado-cuenta/archivos', async (req, res) => {
  try {
    const lista = (await fs.readdir(path.join(__dirname, '..', 'data', 'estados'))).filter((n) => /\.txt$/i.test(n)).sort();
    res.json(lista);
  } catch (err) {
    res.json([]);
  }
});

// ---------------------------------------------------------------------------------------------
// Archivo ZZED recibido del AS400 en server/data/reporte.
// El nombre empieza con los 20 caracteres del token (ID del socket) de la sesión que lo pidió.
// ---------------------------------------------------------------------------------------------
function sesionDelToken(req, res, next) {
    const t = req.get('Authorization') || req.query.jwt;
    jwt.verify(t, process.env.SEED, (err, dec) => {
      if (err || !dec || !dec.usuario) return res.status(401).send('Token no válido');
      Usuario.findById(dec.usuario._id, (e, u) => {
        if (e || !u) return res.status(401).send('Sesión no encontrada');
        req.usuarioDB = u;
        next();
      });
    });
  }
  
  // GET /estado-cuenta/recibido?archivo=<nombre>&formato=pdf|xlsx|csv|json
  router.get('/estado-cuenta/recibido', sesionDelToken, async (req, res) => {
    try {
      const archivo = String(req.query.archivo || '');
      const formato = String(req.query.formato || 'pdf');
      if (/[\\/]/.test(archivo) || !/^.{20}.+\.txt$/i.test(archivo)) return res.status(400).send('Nombre de archivo no válido');
      if (archivo.substring(0, 20) !== req.usuarioDB.token) return res.status(403).send('Este archivo no es de su sesión');
  
      const buf = await fs.readFile(path.join(DIR_REPORTE, archivo));
      console.log('recibido:', archivo, buf.length, 'bytes', JSON.stringify(buf.toString('latin1').slice(0, 200)));
      let texto = buf.toString('utf8');
      if (texto.includes('\uFFFD')) texto = buf.toString('latin1');
      const edo = parseRafaga(texto);
      if (!edo.filas.length && !edo.totales) return res.status(422).send('El archivo no contiene movimientos');
      
  
      const nombre = edo.perfil === 'estado-cuenta'
        ? `estado_cuenta_${(edo.cliente.cuenta || '').replace(/\W/g, '')}`
        : `reporte_${String(edo.reporte.titulo || 'datos').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\W+/g, '_').replace(/^_|_$/g, '').toLowerCase()}`;
  
        if (formato === 'json') return res.json({ ok: true, titulo: edo.reporte.titulo || '', resumen: resumen(edo), validacion: validar(edo), advertencias: edo.advertencias });
        if (formato === 'csv') {
        res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${nombre}.csv"` });
        return res.end(toCSV(edo));
      }
      if (formato === 'xlsx') {
        const x = await toXLSX(edo);
        if (!x) {
          res.set({ 'Content-Type': 'application/vnd.ms-excel; charset=utf-8', 'Content-Disposition': `attachment; filename="${nombre}.xls"` });
          return res.end(toXLS(edo));
        }
        res.set({ 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': `attachment; filename="${nombre}.xlsx"` });
        return res.end(x);
      }
      res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${nombre}.pdf"` });
      res.end(await toPDF(edo));
    } catch (err) {
      if (err && err.code === 'ENOENT') return res.status(404).send('El archivo ya no está disponible');
      console.error('Error estado de cuenta (recibido):', err);
      res.status(500).send('Error al generar el estado de cuenta');
    }
  });

module.exports = router;
