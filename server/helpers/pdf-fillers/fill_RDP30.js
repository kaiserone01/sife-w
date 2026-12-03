const path = require('path');
const fs = require('fs/promises');
const { PDFDocument } = require('pdf-lib');

module.exports = async function fill_RDP30(campos) {
  /* console.log('Llenando PDF RDP30 con campos:', campos); */
  const templatePath = path.join(__dirname, '..', '..', 'templates', 'cuentanatural.pdf');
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
    cliente_primer_apellido: campos.cliente_primer_apellido,
    cliente_segundo_apellido: campos.cliente_segundo_apellido,
    cliente_primer_nombre: campos.cliente_primer_nombre,
    cliente_segundo_nombre: campos.cliente_segundo_nombre,
    cliente_fecha_de_nacimiento: campos.cliente_fecha_de_nacimiento,
    cliente_numero_identificacion: campos.cliente_letra_nacionalidad + '-' + campos.cliente_numero_identificacion,
    cliente_estado_civil: campos.cliente_estado_civil,
    cliente_sexo_titular: campos.cliente_sexo_titular,
    cliente_pais: campos.cliente_pais,
    cliente_nacionalidad: campos.cliente_nacionalidad,
    cliente_ano_en_pais: campos.cliente_ano_en_pais,
    cliente_profesion: campos.cliente_profesion,

    // DIRECCION  DE DOMICILIO (DIRECCION 1)
    domicilio_sector: campos.domicilio_sector,
    domicilio_urbanizacion: campos.domicilio_urbanizacion,
    domicilio_ciudad: campos.domicilio_ciudad,
    domicilio_parroquia: campos.domicilio_parroquia,
    domicilio_municipio: campos.domicilio_municipio,
    domicilio_estado: campos.domicilio_estado,
    domicilio_apartado_postal: campos.domicilio_apartado_postal + '-' + campos.domicilio_nombre_apartado_postal,
    domicilio_condicion_inmueble: campos.domicilio_condicion_inmueble,
    domicilio_anos_residencia: campos.domicilio_anos_residencia,
    domicilio_couta_mensual: campos.domicilio_couta_mensual_1,
    domicilio_acreedor: campos.domicilio_acreedor_1,

    // ENVIO DE CORRESPONDENCIA
    correspondencia_dir_principal: campos.correspondencia_dir_principal,
    correspondencia_dir_otra: campos.correspondencia_dir_otra,
    correspondencia_agencia: campos.correspondencia_agencia,
  
    // DATOS DE LA CUENTA
    cliente_motivo_de_apertura: campos.cliente_motivo_de_apertura,
    cuenta_uso: campos.cuenta_uso,
    cliente_razon_social: campos.cliente_razon_social,
    cliente_ejecutivo: campos.cliente_ejecutivo,
    cuenta_origen_fondos: campos.cuenta_origen_fondos,
    cuenta_promedio_efectivo: campos.cuenta_promedio_efectivo,
    cuenta_promedio_cheque: campos.cuenta_promedio_cheque,
    cuenta_envia_si: campos.cuenta_envia_si,
    cuenta_envia_no: campos.cuenta_envia_no,
    cuenta_transaccion_mes: campos.cuenta_transaccion_mes,
    cuenta_pais_origen_1: campos.cuenta_pais_origen_1,
    cuenta_pais_origen_2: campos.cuenta_pais_origen_2,
    cuenta_pais_origen_3: campos.cuenta_pais_origen_3,
    cuenta_pais_destino_1: campos.cuenta_pais_destino_1,
    cuenta_pais_destino_2: campos.cuenta_pais_destino_2,
    cuenta_pais_destino_3: campos.cuenta_pais_destino_3,  
   
    
    // COTITULARES
    cotitular_2_apellido_1: campos.cotitular_2_apellido_1,
    cotitular_2_cedula: campos.cotitular_2_cedula,
    cotitular_2_apellido_2: campos.cotitular_2_apellido_2,
    cotitular_2_pais: campos.cotitular_2_pais,
    cotitular_2_nombre_1: campos.cotitular_2_nombre_1,
    cotitular_2_estado_civil: campos.cotitular_2_estado_civil,
    cotitular_2_sexo: campos.cotitular_2_sexo,
    cotitular_2_profesion: campos.cotitular_2_profesion,
    cotitular_2_nombre_2: campos.cotitular_2_nombre_2,
    citutular_2_nacionalidad: campos.cotitular_2_nacionalidad,
    cotitular_2_fecha_nacimiento: campos.cotitular_2_fecha_nacimiento,
    cotitular_2_ano_pais: campos.cotitular_2_ano_pais,

    cotitular_3_apellido_1: campos.cotitular_3_apellido_1,
    cotitular_3_cedula: campos.cotitular_3_cedula,
    cotitular_3_apellido_2: campos.cotitular_3_apellido_2,
    cotitular_3_pais: campos.cotitular_3_pais,
    cotitular_3_nombre_1: campos.cotitular_3_nombre_1,
    cotitular_3_estado_civil: campos.cotitular_3_estado_civil,
    cotitular_3_sexo: campos.cotitular_3_sexo,
    cotitular_3_profesion: campos.cotitular_3_profesion,
    cotitular_3_nombre_2: campos.cotitular_3_nombre_2,
    citutular_3_nacionalidad: campos.cotitular_3_nacionalidad,
    cotitular_3_fecha_nacimiento: campos.cotitular_3_fecha_nacimiento,
    cotitular_3_ano_pais: campos.cotitular_3_ano_pais,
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