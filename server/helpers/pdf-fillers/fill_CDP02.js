const path = require('path');
const fs = require('fs/promises');
const { PDFDocument } = require('pdf-lib');

module.exports = async function fill_CDP02(campos) {
  const templatePath = path.join(__dirname, '..', '..', 'templates', 'CDP02_certificado.pdf');
  const pdfBytes = await fs.readFile(templatePath);

  const pdfDoc = await PDFDocument.load(pdfBytes);
  const form = pdfDoc.getForm();
  const fields = form.getFields();
  const fieldNames = new Set(fields.map(f => f.getName()));

  const setIfExists = (pdfName, value) => {
    if (!fieldNames.has(pdfName)) return { ok: false, reason: 'no-existe' };
    try {
      form.getTextField(pdfName).setText(value ?? '');
      return { ok: true };
    } catch {
      return { ok: false, reason: 'no-es-text' };
    }
  };

  // MAPEOS: tus claves -> campos del PDF
  const mapping = {
    // Datos de la plantilla 
    cuenta_numero: campos.cuenta_numero,
    cliente_oficina: campos.cliente_oficina,
    cuenta_divisa: campos.cuenta_divisa,
    cuenta_monto: campos.cuenta_monto,
    cuenta_fecha_apertura: campos.cuenta_fecha_apertura,
    cuenta_fecha_cancelacion: campos.cuenta_fecha_cancelacion,
    cliente_razon_social: campos.cliente_razon_social,
    cliente_identificacion: campos.cliente_nacionalidad + '-' + campos.cliente_numero_identificacion,
    cotitular_1_razon_social: campos.cotitular_1_razon_social,
    cotitular_1_identificacion: campos.cotitular_1_nacionalidad + '-' + campos.cotitular_1_cedula, 
    cotitular_2_razon_social:  campos.cotitular_2_razon_social,
    cotitular_2_identificacion: campos.cotitular_2_nacionalidad + '-' + campos.cotitular_2_cedula, 
    domicilio_direccion_completa: campos.cliente_nombre_oficina,
    cuenta_monto_escrito: campos.cuenta_monto_escrito,
    cuenta_plazo: campos.cuenta_plazo,
    cuenta_tasa: campos.cuenta_tasa,
    cuenta_debito_certificado: campos.cuenta_debito_certificado,
    cuenta_credito_certificado: campos.cuenta_credito_certificado,
  };

  const llenados = [];
  const saltos = [];
  for (const [pdfName, value] of Object.entries(mapping)) {
    // Evitar tratar checkboxes como campos de texto
    if (pdfName === 'Nacional' || pdfName === 'Extranjera') continue;

    const res = setIfExists(pdfName, value == null ? '' : String(value));
    if (res.ok) llenados.push(pdfName);
    else saltos.push({ pdfName, motivo: res.reason, valor: value });
  }

    const sinMapeo = [...fieldNames].filter(n => !(n in mapping));
  if (sinMapeo.length) console.log('Campos del PDF sin mapeo (revisa si debes llenarlos):', sinMapeo);
  if (saltos.length) console.log('No se pudieron llenar estos campos:', saltos);
  else console.log('Todos los campos mapeados fueron llenados.');

  form.flatten(); // dejar el PDF sin campos editables
  return Buffer.from(await pdfDoc.save());
};