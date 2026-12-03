const express = require('express');
const net = require('net');
const Usuario = require('../models/logUserLogin');
const fs = require("fs");
const { verifyToken } = require('../middleware/Authentication');
const { arrayClientConnected } = require('../socket/clients')


const app = express();
let client;

/**
 * API devuelve la pantalla requerida por el cliente
 * @method verifyToken - Revisa que el jwt sea autentico
 * @param req Request del cliente
 * @param res Respuesta que se le enviara al cliente
 */
app.post('/normal', verifyToken, (req, res) => {

    let screen = req.body;
    let usuario = req.usuario;
    let logString = '';
    let completeChunk = '';
    let sendTotalMessage = '';
    let longParcial = 0;
    logString = (screen.campo1.length+5).toString();
    screen = `${logString.padStart(5,'0')}${screen.campo1}`;
    console.log("SCREEN: ", screen)
    Usuario.findById(usuario._id, (err, userDB) => {
        if (err){
            /** respuesta de error si ocurre algun problema en la busqueda a la BD*/
            return res.status(500).json({
                ok: false,
                err
            })
        }
        if (!userDB){
            /** respuesta de error si no existe el usario en la BD*/
            return res.status(400).json({
                ok: false,
                err:{
                    message: `El usuario no esta logeado por favor logearse e intente de nuevo`
                }
            })
        }

        /** Si no ocurre ningun incoveniente se procede a realizar la peticion al AS400 de la pantalla requerida por el cliente */
        else {

            if (screen.length > 162){
                screen = screen.substring(0, 142) + userDB.token + screen.substring(162);
            }

            /** Se verifica si el cliente posee una conexion con el AS400 en caso de que no sea asi se crea la conexion y se le asigna un identificador  */
            if (arrayClientConnected.getSessionByUserId(usuario._id)){
                /** Evento que se dispara una vez el AS400 envie la pantalla requerida por el cliente */
                arrayClientConnected.getSessionByUserId(userDB._id.toString()).on('data', (data)=>{
                    let resp = data;
                    longParcial = longParcial + parseInt(data.length)
                    completeChunk += resp;
                    /** Se verifica que la cantidad de byte recibidos coincida con el que viene al principio del mensaje */
                    if (parseInt(completeChunk.substr(0,5)) === longParcial) {
                        sendTotalMessage +=  completeChunk;
                        completeChunk = '';
                        sendTotalMessage = sendTotalMessage.replace(/'/g, "\'");
                        sendTotalMessage = sendTotalMessage.replace(/"/g, '\"');
                        sendTotalMessage = sendTotalMessage.replace(/\|/g, " ");
                        let tutorial = sendTotalMessage.substr(132, 10).replace(/ /g,'')
                        if (tutorial !== ''){
                            if (fs.existsSync(`./server/asset/${tutorial}.MP4`))
                            {
                                sendTotalMessage = sendTotalMessage.substr(0,23) + '1' + sendTotalMessage.substr(23 + '1'.length);
                            }
                            else {
                                sendTotalMessage = sendTotalMessage.substr(0,23) + '0' + sendTotalMessage.substr(23 + '1'.length);
                            }
                        }
                        arrayClientConnected.getSessionByUserId(userDB._id.toString()).removeAllListeners('data');
                        /** Una vez se reciba toda la pantalla del AS400, se procede a enviar la respuesta al cliente con un ok "true" y el mensaje total */
                        return res.json({
                            ok: true,
                            sendTotalMessage
                        })
                    }
                });

                /** En caso de existir un error en la transmisión este evento se disparará y cerrara sesión del cliente con AS400 y notificará al cliente */
                // arrayClientConnected.getSessionByUserId(userDB._id.toString()).on('error', (error) => {
                //     if (error){
                //         arrayClientConnected.removeByUserId(userDB._id.toString());
                //         arrayClientConnected.getSessionByUserId(userDB._id.toString()).removeAllListeners();
                //         arrayClientConnected.getSessionByUserId(userDB._id.toString()).destroy();
                //         /** Se envía la respuesta cliente de que ocurrio un problema en la transmisión entre el servidor y AS400 */
                //         return res.status(504).json({
                //             ok: false,
                //             err: {
                //                 message: 'Se cerró la comunicación por inactividad con el servidor, intente conectarse nuevamente'
                //             }
                //         })
                //     }
                // })

                /** Evento que envia la pantalla requerida por el cliente */
                arrayClientConnected.getSessionByUserId(userDB._id.toString()).write(screen, 'latin1');
            }
            else {
                return res.status(504).json({
                    ok: false,
                    err: {
                        message: 'Se cerró la comunicación inesperadamente con el servidor, intente conectarse nuevamente'
                    }
                })
            }
        }
    });
});
app.post('/descragaFile', verifyToken, (req, res) => {
    console.log('req.url', req.url)
    console.log('req.filename', req.filename)
    fs.readFileSync(req.url, (error, datos) => {
        if (error) console.log(error)
        else console.log(datos.toString())
    })
    console.log('fin del download')
    return res.json(data)
});
module.exports = app;

