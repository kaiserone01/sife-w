const path = require('path');
const fs = require('fs/promises');
const { PDFDocument } = require('pdf-lib');

module.exports = async function fill_ZZZ30(campos) {
  /* console.log('Llenando PDF ZZZ30 con campos:', campos); */
  const templatePath = path.join(__dirname, '..', '..', 'templates', 'clientenatu.pdf');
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

  const numeroId = (campos.cliente_letra_nacionalidad || '') + '-' + (campos.cliente_numero_identificacion || '');

  // MAPEOS: tus claves -> campos del PDF
  const mapping = {
    // Cabecera cliente
    cliente_fecha: campos.cliente_fecha,
    cliente_codigo: campos.cliente_codigo,
    cliente_ejecutivo: campos.cliente_ejecutivo + '=' + campos.cliente_nombre_ejecutivo, 
    cliente_nombre_oficina: campos.cliente_nombre_oficina,

    // Datos del titular
    // Identificación visible en el PDF
    numero_cedula_pasaporte: numeroId,
    cliente_primer_apellido: campos.cliente_primer_apellido,
    cliente_segundo_apellido: campos.cliente_segundo_apellido,
    cliente_primer_nombre: campos.cliente_primer_nombre,
    cliente_segundo_nombre: campos.cliente_segundo_nombre,
    cliente_fecha_de_nacimiento: campos.cliente_fecha_de_nacimiento,
    cliente_estado_civil: campos.cliente_estado_civil,
    cliente_sexo_titular: campos.cliente_sexo_titular,
    cliente_pais: campos.cliente_pais,
    cliente_nacionalidad: campos.cliente_nacionalidad,
    cliente_ano_en_pais: campos.cliente_ano_en_pais,
    cliente_profesion: campos.cliente_profesion,

    // Cónyuge
    primer_apellido_conyuge: campos.conyuge_primer_apellido,
    conyuge_segundo_apellido: campos.conyuge_segundo_apellido,
    conyuge_primer_nombre: campos.conyuge_primer_nombre,
    conyuge_segundo_nombre: campos.conyuge_segundo_nombre,
    conyuge_fecha_nacimiento: campos.conyuge_fecha_nacimiento,
    conyuge_estado_civil: campos.conyuge_estado_civil,
    conyuge_sexo: campos.conyuge_sexo,
    conyuge_pais_nacimiento: campos.conyuge_pais_nacimiento,
    conyuge_nacionalidad_pais: campos.conyuge_nacionalidad_pais,
    conyuge_anos_en_pais: campos.conyuge_anos_en_pais,
    conyuge_profesion: campos.conyuge_profesion,
    cedula_identidad_conyuge: campos.conyuge_nacionalidad + '-' + campos.conyuge_cedula,

    // Domicilio
    domicilio_edificio: campos.domicilio_edificio,
    domicilio_parroquia: campos.domicilio_parroquia,
    domicilio_sector: campos.domicilio_sector,
    domicilio_municipio: campos.domicilio_municipio,
    domicilio_urbanizacion: campos.domicilio_urbanizacion,
    domicilio_estado: campos.domicilio_estado,
    domicilio_ciudad: campos.domicilio_ciudad,
    domicilio_apartado_postal: campos.domicilio_apartado_postal + '=' + campos.domicilio_nombre_apartado_postal,
    
    domicilio_edificio_2: campos.domicilio_edificio_2,
    domicilio_parroquia_2: campos.domicilio_parroquia_2,
    domicilio_sector_2: campos.domicilio_sector_2,
    domicilio_municipio_2: campos.domicilio_municipio_2,
    domicilio_urbanizacion_2: campos.domicilio_urbanizacion_2,
    domicilio_estado_2: campos.domicilio_estado_2,
    domicilio_ciudad_2: campos.domicilio_ciudad_2,
    domicilio_apartado_postal_2: campos.domicilio_apartado_postal_2 + '=' + campos.domicilio_nombre_apartado_postal_2,
    
    domicilio_condicion_inmueble: campos.domicilio_condicion_inmueble,
    domicilio_anos_residencia: campos.domicilio_anos_residencia,
    domicilio_couta_mensual: campos.domicilio_couta_mensual,
    domicilio_acreedor: campos.domicilio_acreedor,

    // Empleo actual
    empleo_actual_nombre: campos.empleo_actual_nombre,
    empleo_actual_ramo: campos.empleo_actual_ramo,
    empleo_actual_cargo: campos.empleo_actual_cargo,
    empleo_actual_antiguedad: campos.empleo_actual_antiguedad,
    empleo_actual_ingreso: campos.empleo_actual_ingreso,
    empleo_actual_otros_ingresos: campos.empleo_actual_otros_ingresos,
    empleo_actual_mail: campos.empleo_actual_mail,
    empleo_actual_direccion: campos.empleo_actual_direccion,
    empleo_anterior_nombre: campos.empleo_anterior_nombre,
    empleo_anterior_ramo: campos.empleo_anterior_ramo,
    empleo_anterior_cargo: campos.empleo_anterior_cargo,
    empleo_anterior_antiguedad: campos.empleo_anterior_antiguedad,
    empleo_anterior_inmgreso: campos.empleo_anterior_inmgreso,
    empleo_anterior_otros_ingresos: campos.empleo_anterior_otros_ingresos,
    empleo_anterior_telefono: campos.empleo_anterior_area_telefono + '-' + campos.empleo_anterior_telefono,
    empleo_anterior_direccion: campos.empleo_anterior_direccion,
    empleo_anterior_supervisor: campos.empleo_anterior_supervisor,
    
    // Áreas / Fax (según nombres del PDF)
    area_telefono_empleo: campos.empleo_actual_area_telefono + '-' + campos.empleo_actual_telefono,
    area_de_fax_trabajo: campos.empleo_actual_area_de_fax + '-' + campos.empleo_actual_fax,

    // Contacto general
    contacto_telefono_1: campos.contacto_area_telefono_1 + '-' + campos.contacto_telefono_1,
    contacto_celular_1: campos.contacto_area_celular_1 + '-' + campos.contacto_celular_1,
    contacto_otro_telefonos: campos.contacto_area_otros_telefonos + '-' + campos.contacto_otros_telefonos,
    contacto_fax: campos.contacto_area_fax + '-' + campos.contacto_numero_fax,
    contacto_email_1: campos.contacto_email_1,
    contacto_email_secundario_1: campos.contacto_email_secundario_1,

    // Referencias bancarias
    bancaria_referencia_1: campos.bancaria_referencia_1,
    bancaria_antiguedad_1: campos.bancaria_antiguedad_1,
    bancaria_agencia_1: campos.bancaria_agencia_1,
    bancaria_numero_1: campos.bancaria_numero_1,
    bancaria_referencia_2: campos.bancaria_referencia_2,
    bancaria_antiguedad_2: campos.bancaria_antiguedad_2,
    bancaria_agencia_2: campos.bancaria_agencia_2,
    bancaria_numero_2: campos.bancaria_numero_2,

    // Tarjetas de crédito
    tarjeta_credito_referencia_1: campos.tarjeta_credito_referencia_1,
    tarjeta_credito_antiguedad_1: campos.tarjeta_credito_antiguedad_1,
    tarjeta_credito_agencia_1: campos.tarjeta_credito_agencia_1,
    tarjeta_credito_numero_1: campos.tarjeta_credito_numero_1,
    tarjeta_credito_referencia_2: campos.tarjeta_credito_referencia_2,
    tarjeta_credito_antiguedad_2: campos.tarjeta_credito_antiguedad_2,
    tarjeta_credito_agencia_2: campos.tarjeta_credito_agencia_2,
    tarjeta_credito_numero_2: campos.tarjeta_credito_numero_2,

    // Comerciales
    comercial_referencia_1: campos.comercial_referencia_1,
    comercial_antiguedad_1: campos.comercial_antiguedad_1,
    comercial_agencia_1: campos.comercial_agencia_1,
    comercial_numero_1: campos.comercial_numero_1,
    comercial_referencia_2: campos.comercial_referencia_2,
    comercial_antiguedad_2: campos.comercial_antiguedad_2,
    comercial_agencia_2: campos.comercial_agencia_2,
    comercial_numero_2: campos.comercial_numero_2,

    // Personales (el PDF solo muestra *_1)
    personal_referencia_1: campos.personal_referencia_1,
    personal_antiguedad_1: campos.personal_antiguedad_1,
    personal_agencia_1: campos.personal_agencia_1,
    personal_numero_1: campos.personal_numero_1,
    personal_referencia_2: campos.personal_referencia_2,
    personal_antiguedad_2: campos.personal_antiguedad_2,
    personal_agencia_2: campos.personal_agencia_2,
    personal_numero_2: campos.personal_numero_2,

    // Declaracion jurada
    declaracion_linea_1: campos.declaracion_linea_1,
    declaracion_linea_2: campos.declaracion_linea_2,
    declaracion_linea_3: campos.declaracion_linea_3,
    declaracion_linea_4: campos.declaracion_linea_4,
    declaracion_linea_5: campos.declaracion_linea_5,
    declaracion_linea_6: campos.declaracion_linea_6,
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