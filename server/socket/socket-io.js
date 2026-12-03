const { io } = require('../server');
const jwt = require('jsonwebtoken');
const LogUserLogin = require('../models/logUserLogin');
const { arrayClientConnected } = require('../socket/clients')
const path = require('path');

const fs = require('fs'); /** Libreria filesystem para leer y escribir archivos */

const filePath = './server/data/rt50.txt'; /** PATH del archivo rt50.txt */

const directoryPath = './server/data/reporte'

let file;

let fsWait = false;

/**
 * Evento que ocurre si existe algun cambio en el archivo rt50.txt
 */
fs.watchFile(filePath, (curr, prev) => {
    if (filePath) {
        file = fs.readFileSync(filePath, 'latin1');
        io.sockets.emit('refreshRt50', { ok: true, RT: file })
    }
    else {
        console.log('El nombre del archivo no es correcto');
    }
});


const esperando = {};
fs.watch(directoryPath, (eventType, filename) => {
    if (!filename) return;
    if (esperando[filename]) clearTimeout(esperando[filename]);
    // espera 2 s sin cambios (el FTP terminó de escribir) y avisa una sola vez por archivo
    esperando[filename] = setTimeout(() => {
        delete esperando[filename];
        fs.stat(path.join(directoryPath, filename), (err, st) => {
            if (err || !st.isFile() || st.size === 0) return;
            const userId = filename.substring(0, 20);
            io.to(userId).emit('reports', { ok: true, file: filename });
        });
    }, 2000);
});
// *****************************************************************************************


/**
 * Evento que captura alguna conexion del cliente con el servidor e inicializa los eventos de abajo
 * Escuchando si el cliente los dispara
 */
io.on('connection', (client) => {

    /**
     * Evento que se dispara una vez el cliente se autentique y devuelve el contenido dentro del archivo rt50.txt
     */
    client.on('sendRt50', (token, callback) => {
        file = fs.readFileSync(filePath, 'latin1')
        if (file) {
            jwt.verify(token, process.env.SEED, (err, decode) => {
                if (err) {
                    callback({
                        ok: false,
                        RT: 'No se ha logrado autenticar al sifeWeb por favor reintente nuevamente si el problema persiste, comunicarse con soporte'
                    })

                }
                else {
                    let usuario = decode.usuario;
                    LogUserLogin.findByIdAndUpdate(usuario._id, { token: client.id }, { new: true }, (err, userUpdate) => { })
                    callback({
                        oK: true,
                        RT: file
                    })

                }
            })
        }
        else {
            callback({
                ok: false,
                RT: 'No se encontro archivo RT50 comunicarse con soporte'
            })
        }

    });

    /**
     * Evento que guarda el id de socket al cliente guardado en la BD
     */
    client.on('saveClient', (token, callback) => {
        file = fs.readFileSync(filePath, 'latin1')
        jwt.verify(token, process.env.SEED, (err, decode) => {
            let usuario = decode.usuario;
            LogUserLogin.findByIdAndUpdate(usuario._id, { token: client.id }, { new: true }, (err, userUpdate) => { })
            callback({
                ok: true,
                RT: file
            })
        })
    })

    /**
     * Evento que ocurre si algun cliente se desconecta o cierra el tab del browser
     */
    client.on('disconnect', () => {
        LogUserLogin.findOneAndRemove({ token: { $eq: client.id } }, (err, userRem) => {
            if (userRem) {
                if (arrayClientConnected.getSessionByUserId(userRem._id.toString())) {
                    let clientConnected = arrayClientConnected.getSessionByUserId(userRem._id.toString())
                    clientConnected.destroy();
                    arrayClientConnected.removeByUserId(userRem._id.toString())
                }
            }
        })
    })

})
