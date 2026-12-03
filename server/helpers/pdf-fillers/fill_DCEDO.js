const path = require('path');
const fs = require('fs/promises');
const { PDFDocument } = require('pdf-lib');

module.exports = async function fill_DCEDO(campos) {
    const templatePath = path.join(__dirname, '..', '..', 'templates', 'DCEDO.pdf');
    const pdfBytes = await fs.readFile(templatePath);
    const pdfDoc = await PDFDocument.load(pdfBytes);
    let movimientos = [];

    // 1. Llenar los campos de cabecera estáticos (como ya lo tienes)
    const form = pdfDoc.getForm();
    try {
        if (campos.cuenta_numero) form.getTextField('numero_cuenta').setText(campos.cuenta_numero);
        // ... llenar el resto de la cabecera mapeada aquí ...
    } catch (e) {
        console.log("Error llenando cabecera estática:", e);
    }

    form.flatten(); // Aplanar el formulario ANTES de dibujar los movimientos

    // 2. Lógica para dibujar la tabla dinámica
    // Obtenemos la página donde empieza la tabla (por ejemplo, la primera)
    let pages = pdfDoc.getPages();
    let currentPage = pages[0]; // Ajusta si la tabla empieza en otra página

    // Configuración de coordenadas (Tendrás que medir tu PDF para encontrar los valores exactos)
    const START_Y = 550; // Posición Y donde empieza la primera fila debajo de los encabezados
    const LIMIT_Y = 50;  // Margen inferior (cuándo saltar a otra página)
    const ROW_HEIGHT = 15; // Altura de cada fila
    let currentY = START_Y;

    // Coordenadas X para cada columna
    const colX = {
        dia: 40,
        ofic: 80,
        referencia: 130,
        descripcion: 220,
        debitos: 400,
        creditos: 470,
        saldo: 530
    };

    // 3. Iterar sobre los movimientos que llegan del AS400
    for (let i = 0; i < movimientos.length; i++) {
        const mov = movimientos[i];

        // Verificar si necesitamos una nueva página
        if (currentY < LIMIT_Y) {
            // Copiar la primera página (plantilla) para mantener el formato y líneas,
            // o usar una página secundaria previamente diseñada.
            const [copiedPage] = await pdfDoc.copyPages(pdfDoc, [0]);
            currentPage = pdfDoc.addPage(copiedPage);

            currentY = 700; // Reiniciar Y en la parte superior de la nueva página (ajusta este valor)
        }

        // Dibujar los textos en la fila actual
        currentPage.drawText(String(mov.dia || ''), { x: colX.dia, y: currentY, size: 9 });
        currentPage.drawText(String(mov.ofic || ''), { x: colX.ofic, y: currentY, size: 9 });
        currentPage.drawText(String(mov.referencia || ''), { x: colX.referencia, y: currentY, size: 9 });
        currentPage.drawText(String(mov.descripcion || ''), { x: colX.descripcion, y: currentY, size: 9 });
        currentPage.drawText(String(mov.debitos || ''), { x: colX.debitos, y: currentY, size: 9 });
        currentPage.drawText(String(mov.creditos || ''), { x: colX.creditos, y: currentY, size: 9 });
        currentPage.drawText(String(mov.saldo || ''), { x: colX.saldo, y: currentY, size: 9 });

        // Bajar a la siguiente fila
        currentY -= ROW_HEIGHT;
    }

    return Buffer.from(await pdfDoc.save());
};
