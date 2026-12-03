const path = require('path');
const fs = require('fs/promises');
const { PDFDocument } = require('pdf-lib');

module.exports = async function fill_RDP40(campos) {
  /* console.log('Llenando PDF RDP40 con campos:', campos); */
  const templatePath = path.join(__dirname, '..', '..', 'templates', 'RDP40_apertura_cuenta_juridico.pdf');
  const pdfBytes = await fs.readFile(templatePath);

  const pdfDoc = await PDFDocument.load(pdfBytes);
  const form = pdfDoc.getForm();
  const fields = form.getFields();
  const fieldNames = new Set(fields.map(f => f.getName()));

  /* console.log('Campos detectados:', [...fieldNames]); */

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
    // Cabecera cliente
    cliente_fecha: campos.cliente_fecha,
    cliente_tipo_cuenta: campos.cliente_tipo_cuenta,
    cuenta_numero: campos.cuenta_numero,
    cliente_codigo: campos.cliente_codigo,

    // DATOS PERSONALES DEL TITULAR
    // Identificación visible en el PDF
    cliente_nacionalidad: campos.cliente_nacionalidad,
    cliente_rif: campos.cliente_letra_nacionalidad + '-' + campos.cliente_numero_identificacion,
    cliente_razon_social: campos.cliente_razon_social,
    cliente_ejecutivo: campos.cliente_ejecutivo + '=' + campos.cliente_nombre_ejecutivo,
    cliente_motivo_de_apertura: campos.cliente_motivo_de_apertura,
    cliente_uso_cuenta: campos.cuenta_uso,
    cliente_pais_destino_1: campos.cuenta_pais_destino_1,
    cliente_pais_destino_2: campos.cuenta_pais_destino_2,
    cliente_pais_destino_3: campos.cuenta_pais_destino_3,
    cliente_pais_origen_1: campos.cuenta_pais_origen_1,
    cliente_pais_origen_2: campos.cuenta_pais_origen_2,
    cliente_pais_origen_3: campos.cuenta_pais_origen_3,
    cliente_actividad_economica: campos.cliente_actividad_economica,

    // DIRECCION  DE DOMICILIO (DIRECCION 1)
    domicilio_edificio: campos.domicilio_edificio,
    domicilio_sector: campos.domicilio_sector,
    domicilio_urbanizacion: campos.domicilio_urbanizacion,
    domicilio_ciudad: campos.domicilio_ciudad,
    domicilio_parroquia: campos.domicilio_parroquia,
    domicilio_municipio: campos.domicilio_municipio,
    domicilio_estado: campos.domicilio_estado,
    domicilio_apartado_postal: campos.domicilio_apartado_postal + '-' + campos.domicilio_nombre_apartado_postal,

    // ENVIO DE CORRESPONDENCIA

    // DATOS DE LA CUENTA
    cuenta_origen_fondos: campos.cuenta_origen_fondos,
    cuenta_promedio_efectivo: campos.cuenta_promedio_efectivo,
    cuenta_promedio_cheque: campos.cuenta_promedio_cheque,
    cuenta_envia_si: campos.cuenta_envia_si,
    cuenta_envia_no: campos.cuenta_envia_no,
    cuenta_transaccion_mes: campos.cuenta_transaccion_mes,

    // Representante legal
    representante_apellido_1: campos.representante_apellido_1,
    representante_segundo_apellido_1: campos.representante_segundo_apellido_1,
    representante_pais_nacimiento_1: campos.representante_pais_nacimiento_1,
    representante_nacionalidad_1: campos.representante_nacionalidad_1,
    representante_cedula_1: campos.representante_cedula_1,
    representante_estado_civil_1: campos.representante_estado_civil_1,
    representante_sexo_1: campos.representante_sexo_1,
    representante_nombre_1: campos.representante_nombre_1,
    representante_segundo_nombre_1: campos.representante_segundo_nombre_1,
    representante_profesion_1: campos.representante_profesion_1,
    representante_nacimiento_1: campos.representante_nacimiento_1,
    representante_anos_1: campos.representante_anos_1,

    representante_apellido_2: campos.representante_apellido_2,
    representante_segundo_apellido_2: campos.representante_segundo_apellido_2,
    representante_pais_nacimiento_2: campos.representante_pais_nacimiento_2,
    representante_nacionalidad_2: campos.representante_nacionalidad_2,
    representante_cedula_2: campos.representante_cedula_2,
    representante_estado_civil_2: campos.representante_estado_civil_2,
    representante_sexo_2: campos.representante_sexo_2,
    representante_nombre_2: campos.representante_nombre_2,
    representante_segundo_nombre_2: campos.representante_segundo_nombre_2,
    representante_profesion_2: campos.representante_profesion_2,
    representante_nacimiento_2: campos.representante_nacimiento_2,
    representante_anos_2: campos.representante_anos_2,

    representante_apellido_3: campos.representante_apellido_3,
    representante_segundo_apellido_3: campos.representante_segundo_apellido_3,
    representante_pais_nacimiento_3: campos.representante_pais_nacimiento_3,
    representante_nacionalidad_3: campos.representante_nacionalidad_3,
    representante_cedula_3: campos.representante_cedula_3,
    representante_estado_civil_3: campos.representante_estado_civil_3,
    representante_sexo_3: campos.representante_sexo_3,
    representante_nombre_3: campos.representante_nombre_3,
    representante_segundo_nombre_3: campos.representante_segundo_nombre_3,
    representante_profesion_3: campos.representante_profesion_3,
    representante_nacimiento_3: campos.representante_nacimiento_3,
    representante_anos_3: campos.representante_anos_3,
    // FIN representante legal
  };

  const llenados = [];
  const saltos = [];
  for (const [pdfName, value] of Object.entries(mapping)) {
    const res = setIfExists(pdfName, value == null ? '' : String(value));
    if (res.ok) llenados.push(pdfName);
    else saltos.push({ pdfName, motivo: res.reason, valor: value });
  }

  const sinMapeo = [...fieldNames].filter(n => !(n in mapping));
  if (sinMapeo.length) console.log('Campos del PDF sin mapeo (revisa si debes llenarlos):', sinMapeo);
  if (saltos.length) console.log('No se pudieron llenar estos campos:', saltos);
  else console.log('Todos los campos mapeados fueron llenados.');

  // const pages = pdfDoc.getPages();
  // for (const page of pages) {
  //   const { width, height } = page.getSize();
  //   // Aqui se normalizan las canajas al tamaño completo
  //   if (page.setMediaBox) page.setMediaBox(0, 0, width, height);
  //   if (page.setCropBox) page.setCropBox(0, 0, width, height);
  //   if (page.setBleedBox) page.setBleedBox(0, 0, width, height);
  //   if (page.setTrimBox) page.setTrimBox(0, 0, width, height);
  //   if (page.setArtBox) page.setArtBox(0, 0, width, height);
  // }
  form.flatten(); // dejar el PDF sin campos editables
  return Buffer.from(await pdfDoc.save());
};