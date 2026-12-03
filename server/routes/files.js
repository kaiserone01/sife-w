const express = require('express');
const path = require('path')
const fs = require('fs')
const { upload } = require('../middleware/Storing-File');
const { verifyToken, verifyTokenQueryString } = require('../middleware/Authentication');

const app = express();
const bodyParser = require('body-parser'); /** Libreria que permite hacer un mejor manejo del body que se envia en el POST */

/**
 * parse application/x-www-form-urlencoded
 */
app.use(bodyParser.urlencoded({ extended: false }));
/**
 * parse application/json
 */
app.use(bodyParser.json());

app.post('/upload', verifyToken, upload.single('file'), (req, res) => {
    try {
        const file = req.file;
        if (!file) {
            return res.status(400).json({
                ok: false,
                err: {
                    statusText: 'Bad Request',
                    message: 'No se ha insertado ningun archivo para cargar, por favor seleccionar un archivo valido'
                },
            });
        }

        res.json({
            ok: true,
            message: 'El archivo se ha cargado satisfactoriamente en el servidor'
        });
    } catch (error) {
        return res.status(500).json({
            ok: false,
            err: {
                statusText: 'Internal Server Error',
                message: error.message
            },
        });
    }
});

app.get('/download/:file', (req, res) => {
    try {
        let file = req.params.file;
        file = `${path.join(__dirname, '../')}/data/reporte/${file}`;
        file = 'E:/SF-W-Dev/SF-W/server/data/reporte/' + file
        console.log("download - file", file)
        res.download(file);

        let file1 = 'E:/SF-W-Dev/SF-W/server/data/reporte/' + req.params.file
        const data = fs.readFileSync(file1, 'utf8') 
        res.json(data)
        console.log("/download - data", data)
        console.log('última línea del programa')

    } catch (error) {
        return res.status(500).json({
            ok: false,
            err: {
                statusText: 'Internal Server Error',
                message: error.message
            },
        });
    }
})

module.exports = app
