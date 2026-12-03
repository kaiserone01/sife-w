const express = require('express')
const fs = require('fs')
const { verifyTokenQueryString } = require('../middleware/Authentication');
const app = express()


const bodyParser = require('body-parser'); /** Libreria que permite hacer un mejor manejo del body que se envia en el POST */

/**
 * parse application/x-www-form-urlencoded
 */
app.use(bodyParser.urlencoded({ extended: false }));
/**
 * parse application/json
 */
app.use(bodyParser.json());

app.get('/video/:id', function(req, res) {
    const name = req.params.id
    const path = `./server/asset/${name}.MP4`
    if (fs.existsSync(path)){
        const stat = fs.statSync(path)
        const fileSize = stat.size
        const range = req.headers.range
        if (range) {
            const parts = range.replace(/bytes=/, "").split("-")
            const start = parseInt(parts[0], 10)
            const end = parts[1] ? parseInt(parts[1], 10) : fileSize-1
            const chunksize = (end-start)+1
            const file = fs.createReadStream(path, {start, end})
            const head = {
                'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunksize,
                'Content-Type': 'video/mp4',
            }
            res.writeHead(206, head)
            file.pipe(res)
        } else {
            const head = {
                'Content-Length': fileSize,
                'Content-Type': 'video/mp4',
            }
            res.writeHead(200, head)
            fs.createReadStream(path).pipe(res)
        }
    } else {
        return res.status(400).json({
            ok: false,
            err: {
                message: 'Video en construccion'
            }
        })
    }
})

module.exports = app
