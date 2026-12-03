const path = require('path');
const fs = require('fs/promises');
const { PDFDocument } = require('pdf-lib');

module.exports = async function fill_tranemitida(campos) {
    /* console.log('Llenando PDF RDC30 con campos:', campos); */
    const templatePath = path.join(__dirname, '..', '..', 'templates', 'ZZZ24_transemitida.pdf');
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
        // Datos del titular
        // Identificación visible en el PDF
        transferencia_numero: campos.transferencia_numero,
        cuenta_numero: campos.cuenta_numero,
        cuenta_agencia: campos.cuenta_agencia,
        cliente_razon_social: campos.cliente_razon_social,
        domicilio_direccion_completa: campos.domicilio_direccion_completa,
        domicilio_direccion_completa_2: campos.domicilio_direccion_completa_2,
        cuenta_divisa: campos.cuenta_divisa,
        cuenta_monto: campos.cuenta_monto,
        cuenta_monto_disponible: campos.cuenta_monto_disponible,
        transferencia_descripcion_comision: campos.transferencia_descripcion_comision,
        transferencia_comision: campos.transferencia_comision,
        transferencia_comision_intermediario: campos.transferencia_comision_intermediario,
        validador_1: campos.validador_1,
        validador_2: campos.validador_2,
        validador_3: campos.validador_3,
        validador_4: campos.validador_4,
        validador_5: campos.validador_5,
        validador_6: campos.validador_6,
        validador_7: campos.validador_7,
        validador_8: campos.validador_8,
        cuenta_pais_origen_1: campos.cuenta_pais_origen_1,
        transferencia_persona_confirma: campos.transferencia_persona_confirma,
        cuenta_fecha_apertura: campos.cuenta_fecha_apertura,
        cuenta_pais_destino_1: campos.cuenta_pais_destino_1,
        cuenta_fecha_apertura: campos.cuenta_fecha_apertura,
        transferencia_banco_intermediario: campos.transferencia_banco_intermediario,
        transferencia_banco_beneficiario: campos.transferencia_banco_beneficiario,
        transferencia_beneficiario_final: campos.transferencia_beneficiario_final,
        transferencia_direccion_final: campos.transferencia_direccion_final,
        transferencia_confirmado: campos.transferencia_confirmado,
        transferencia_persona_confirma: campos.transferencia_persona_confirma,
        transferencia_motivo: campos.transferencia_motivo,
        transferencia_funcionario: campos.transferencia_funcionario,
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