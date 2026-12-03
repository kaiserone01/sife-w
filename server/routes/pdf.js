const express = require('express');
const mapearCampos = require('./../helpers/mapearCampos');
const path = require('path');
const fill_RDC30 = require('../helpers/pdf-fillers/fill_RDC30');
const fill_clientejur1y2 = require('../helpers/pdf-fillers/fill_clientejur1y2');

const router = express.Router();

// Mapa de planillas → función utilitaria correspondiente
const fillers = {
  ZZZ30: require('../helpers/pdf-fillers/fill_ZZZ30'),
  RDC30: require('../helpers/pdf-fillers/fill_RDC30'),
  RDP30: require('../helpers/pdf-fillers/fill_RDP30'),
  RDP40: require('../helpers/pdf-fillers/fill_RDP40'),
  CDP02: require('../helpers/pdf-fillers/fill_CDP02'),
  ZZZ24: require('../helpers/pdf-fillers/fill_transemitida'),
  ZZZ23: require('../helpers/pdf-fillers/fill_transrecibida'),
  DCEDO: require('../helpers/pdf-fillers/fill_DCEDO'),

  clientejur1y2: require('../helpers/pdf-fillers/fill_clientejur1y2'),
  clientenatu: require('../helpers/pdf-fillers/fill_clientenatu'),
  cuentajurid1y2: require('../helpers/pdf-fillers/fill_cuentajurid1y2'),
  cuentanatural: require('../helpers/pdf-fillers/fill_cuentanatural'),
  fichafirmanatural: require('../helpers/pdf-fillers/fill_fichafirmanatural'),
  FIR03_firmafichajuridico: require('../helpers/pdf-fillers/fill_firmafichajuridico'),
};

router.post('/generar', async (req, res) => {
  try {
    let rawData = req.body;
    console.log('Datos recibidos:', rawData);
    if (typeof rawData === 'string') rawData = JSON.parse(rawData);

    if (!rawData.FORMATO || !fillers[rawData.FORMATO]) {
      return res.status(400).json({ error: `Formato desconocido: ${rawData.FORMATO}` });
    }

    if (!rawData.DATA) {
      return res.status(400).json({ error: 'Datos no proporcionados' });
    }

    // Mapea los campos del JSON a los que necesita la plantilla
    const campos = mapearCampos(rawData.DATA);

    // Genera PDF segun el formato solicitado
    const pdfBuffer = await fillers[rawData.FORMATO](campos);

    // Responde con el PDF generado
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${rawData.FORMATO}.pdf"`);
    res.end(pdfBuffer);

  } catch (err) {
    console.error('Error generando PDF:', err);
    res.status(500).json({ error: 'Error al generar PDF' });
  }
});

module.exports = router;