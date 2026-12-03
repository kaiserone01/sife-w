const path = require('path');
const fs = require('fs/promises');
const { PDFDocument } = require('pdf-lib');

module.exports = async function fill_firmafichajuridico(campos) {
  /* console.log('Llenando PDF RDC30 con campos:', campos); */
  const templatePath = path.join(__dirname, '..', '..', 'templates', 'RDC30_base_unica_cliente_juridico.pdf');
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
    cliente_codigo: campos.cliente_codigo,
    cliente_ejecutivo: campos.cliente_ejecutivo + '=' + campos.cliente_nombre_ejecutivo,

    // Datos del titular
    // Identificación visible en el PDF
    numero_cedula_pasaporte: (campos.cliente_letra_nacionalidad || '') + '-' + (campos.cliente_numero_identificacion || ''),
    cliente_numero_nit: campos.cliente_numero_nit,
    cliente_razon_social: campos.cliente_razon_social,
    cliente_sector_economico: campos.cliente_sector_economico,
    cliente_actividad_economica: campos.cliente_actividad_economica,
    cliente_cantidad_empleado: campos.cliente_cantidad_empleado,
    cliente_capital_pagado: campos.cliente_capital_pagado,
    cliente_capital_suscrito: campos.cliente_capital_suscrito,
    cliente_patrimonio: campos.cliente_patrimonio,
    cliente_promedio_venta: campos.cliente_promedio_venta,
    cliente_declaracion_islr: campos.cliente_declaracion_islr,
    cliente_codigo_tesoro: campos.cliente_codigo_tesoro,
    cliente_registro_agricola: campos.cliente_registro_agricola,
    cliente_registro_tierra: campos.cliente_registro_tierra,
    cliente_registro_turismo: campos.cliente_registro_turismo,
    cliente_grupo_econimico: campos.cliente_grupo_economico,
    cliente_motivo_de_apertura: campos.cliente_motivo_de_apertura,
    cliente_tipo_de_persona: campos.cliente_tipo_de_persona,
    cliente_oficina: campos.cliente_oficina + '=' + campos.cliente_nombre_oficina,
    Nacional: campos.cliente_procedencia_nacional,
    Extranjera: campos.cliente_procedencia_extranjera,
    cliente_persona_conocida: campos.cliente_persona_conocida,
    cliente_organizacion_conocida: campos.cliente_organizacion_conocida,
    cliente_servcios_prestados: campos.cliente_servcios_prestados,

    // Representantes
    representante_nombre_1: campos.representante_nombre_1,
    representante_cedula_1: campos.representante_nacionalidad_1 + '-' + campos.representante_cedula_1,
    representante_cargo_1: campos.representante_cargo_1,
    representante_cliente_1: campos.representante_cliente_1,
    representante_nombre_2: campos.representante_nombre_2,
    representante_cedula_2: campos.representante_nacionalidad_2 + '-' + campos.representante_cedula_2,
    representante_cargo_2: campos.representante_cargo_2,
    representante_cliente_2: campos.representante_cliente_2,
    representante_nombre_3: campos.representante_nombre_3,
    representante_cedula_3: campos.representante_nacionalidad_3 + '-' + campos.representante_cedula_3,
    representante_cargo_3: campos.representante_cargo_3,
    representante_cliente_3: campos.representante_cliente_3,

    // Domicilio
    domicilio_edificio: campos.domicilio_edificio,
    domicilio_parroquia: campos.domicilio_parroquia,
    domicilio_sector: campos.domicilio_sector,
    domicilio_municipio: campos.domicilio_municipio,
    domicilio_urbanizacion: campos.domicilio_urbanizacion,
    domicilio_estado: campos.domicilio_estado,
    domicilio_ciudad: campos.domicilio_ciudad,
    domicilio_condicion_inmueble: campos.domicilio_condicion_inmueble,
    domicilio_anos_residencia: campos.domicilio_anos_residencia,
    domicilio_couta_mensual: campos.domicilio_couta_mensual,
    domicilio_acreedor: campos.domicilio_acreedor,
    domicilio_apartado_postal: campos.domicilio_apartado_postal + '=' + campos.domicilio_nombre_apartado_postal,

    // Personas contacto
    referencia_persona_conocida: campos.toobs,
    referencia_persona_recomienda: campos.toob1,
    referencia_producto_ofrecidos: campos.t2960,

    // Referencias bancarias
    bancaria_referencia_1: campos.bancaria_referencia_1,
    bancaria_antiguedad_1: campos.bancaria_antiguedad_1,
    bancaria_agencia_1: campos.bancaria_agencia_1,
    bancaria_numero_1: campos.bancaria_numero_1,
    bancaria_referencia_2: campos.bancaria_referencia_2,
    bancaria_antiguedad_2: campos.bancaria_antiguedad_2,
    bancaria_agencia_2: campos.bancaria_agencia_2,
    bancaria_numero_2: campos.bancaria_numero_2,

    // Referencia comercial
    comercial_referencia_1: campos.comercial_referencia_1,
    comercial_antiguedad_1: campos.comercial_antiguedad_1,
    comercial_agencia_1: campos.comercial_agencia_1,
    comercial_numero_1: campos.comercial_numero_1,
    comercial_referencia_2: campos.comercial_referencia_2,
    comercial_antiguedad_2: campos.comercial_antiguedad_2,
    comercial_agencia_2: campos.comercial_agencia_2,
    comercial_numero_2: campos.comercial_numero_2,

    // Persona contactar
    contacto_nombre_1: campos.contacto_nombre_1,
    contacto_cargo_1: campos.contacto_cargo_1,
    contacto_telefono_1:  campos.contacto_telefono_1,
    contacto_celular_1: campos.contacto_celular_1,
    contacto_email_1: campos.contacto_email_1,
    contacto_nombre_2: campos.contacto_nombre_2,
    contacto_cargo_2: campos.contacto_cargo_2,
    contacto_telefono_2: campos.contacto_telefono_2,
    contacto_celular_2:  campos.contacto_celular_2,
    contacto_email_2: campos.contacto_email_2,
    contacto_area_master: campos.contacto_area_master + '-' + campos.contacto_master,
    contacto_email: campos.contacto_email,
    contacto_area_fax: campos.contacto_area_fax + '-' + campos.contacto_numero_fax,

    // Empresas relacionadas en el banco
    empresa_relacionada_1: campos.empresa_relacionada_1,
    empresa_relacionada_2: campos.empresa_relacionada_2,
    empresa_relacionada_3: campos.empresa_relacionada_3,
    empresa_relacionada_4: campos.empresa_relacionada_4,
    empresa_relacionada_5: campos.empresa_relacionada_5,
    empresa_relacionada_6: campos.empresa_relacionada_6,
    empresa_relacionada_7: campos.empresa_relacionada_7,
    empresa_relacionada_8: campos.empresa_relacionada_8,
    empresa_relacionada_9: campos.empresa_relacionada_9,
    empresa_relacionada_10: campos.empresa_relacionada_10,
    empresa_relacionada_11: campos.empresa_relacionada_11,
    empresa_otras_relacionada_1: campos.empresa_otras_relacionada_1,
    empresa_otras_relacionada_2: campos.empresa_otras_relacionada_2,
    empresa_otras_relacionada_3: campos.empresa_otras_relacionada_3,
    empresa_otras_relacionada_4: campos.empresa_otras_relacionada_4,
    empresa_otras_relacionada_5: campos.empresa_otras_relacionada_5,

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

  // === CHECKBOX procedencia ===
  // Marcar exclusivamente "Nacional" o "Extranjera" si existen como checkboxes
  try {
    const toBool = (v) => {
      if (v === undefined || v === null) return false;
      if (typeof v === 'boolean') return v;
      if (typeof v === 'number') return v !== 0;
      const s = String(v).trim().toLowerCase();
      return s === 'x' || s === '1' || s === 'si' || s === 'sí' || s === 'true' || s === 'on' || s === 'checked';
    };

    const isNac = toBool(campos.cliente_procedencia_nacional);
    const isExt = toBool(campos.cliente_procedencia_extranjera);

    // Exclusión mutua:
    if (fieldNames.has('Nacional')) {
      const cbN = form.getCheckBox('Nacional');
      if (isNac && !isExt) cbN.check(); else cbN.uncheck();
    }
    if (fieldNames.has('Extranjera')) {
      const cbE = form.getCheckBox('Extranjera');
      if (isExt && !isNac) cbE.check(); else cbE.uncheck();
    }

    // Si llegan ambos verdaderos, prioriza Nacional (ajusta si prefieres lo contrario)
    if (isNac && isExt) {
      if (fieldNames.has('Nacional')) form.getCheckBox('Nacional').check();
      if (fieldNames.has('Extranjera')) form.getCheckBox('Extranjera').uncheck();
    }
  } catch (e) {
    console.log('No se pudieron marcar las casillas Nacional/Extranjera como checkbox:', e?.message || e);
  }
  // === FIN CHECKBOX procedencia ===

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