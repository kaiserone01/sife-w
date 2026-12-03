const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const net = require('net');
const LogUserLogin = require('../models/logUserLogin');
const {verifyToken, verifyAlreadyLogged} = require('../middleware/Authentication');
const { ErrorHandler } = require('../helpers/error')
const { arrayClientConnected } = require('../socket/clients')



const app = express();
const bodyParser = require('body-parser'); /** Libreria que permite hacer un mejor manejo del body que se envia en el POST */

/**
 * parse application/x-www-form-urlencoded
 */
app.use(bodyParser.urlencoded({ extended: false }));
/**
 * parse application/json
 */
app.use(bodyParser.json({ limit: '10mb' }));


/**
 * API Para realizar login de usuarios, tanto en el servidor como en el AS400
 * @method verifyAlreadyLogged Middleware que verifica si el usuario ya existe en la BD
 * @param req Request del usuario con los datos para el inicio de sesion
 * @param res Respuesta que se le enviara si hubo un inicio de sesion satisfacorio o un error en caso de no haberse podido inisicar sesion
 * @param next continua con la ejecucion del programa despues de ejecutarse un metodo
 */
app.post('/login', verifyAlreadyLogged , (req, res, next) =>{
    /** Se obtiene el ip address del cliente, remoto o local */
    let ipAddress = (req.headers['x-forwarded-for'] || '').split(',').pop().trim() || req.connection.remoteAddress
    let body = req.body;
    console.log(ipAddress)
    let msgAEnviar = `  ${body.testa};${ipAddress};;`;
    let logString = (msgAEnviar.length+5).toString();
    let usuPass = body.testa.split(';')
    let reconnectCount = 0;
    msgAEnviar = `${logString.padStart(5,'0')}${msgAEnviar}`;
    let completeData = '';
    let longParcial = 0;
    let client = new net.Socket();
    client.setTimeout(5000);
    /** Eveneto que se dispara una vez el cliente se logra conectar con el AS400 con el puerto inicial y la direccion inicial */
    client.on('connect', ()=>{
        client.setEncoding('latin1');
        client.write(msgAEnviar);
        client.end();
    })
    /** Evento que se dispara una vez el AS400 autentique al cliente y envie el menu de la app  */
    client.on('data', (data) =>{
        let resp = data;
        longParcial = longParcial + parseInt(data.length);
        completeData += resp;
        if (resp.substr(5,1) === 'E' && parseInt(completeData.substr(0,5)) === longParcial){
            client.destroy();
            return res.status(401).json({
                ok: false,
                err: {
                    statusText: 'No autorizado',
                    message: completeData.substr(220, completeData.length)
                }
            })
        }
        /** Se verifica que la cantidad de byte recibidos coincida con el que viene al principio del mensaje */
        if (parseInt(completeData.substr(0,5)) === longParcial) {

            let logUserLogin = new LogUserLogin({
                username: usuPass[0],
                password: bcrypt.hashSync(usuPass[1],10),
                dirIp: ipAddress,
                asignport: parseInt(completeData.substr(63, 5))
            });
            /** Se guarda el cliente en la BD y en caso de ocurrir un error se envia la respuesta al cliente */
            logUserLogin.save( (err, userDB) =>{
                if (err) {
                    try{
                        client.destroy();
                        throw new ErrorHandler(400, `${err}`)
                    }catch (e) {
                        next(e);
                    }
                }
                /** Se crea el jwt que necesitara el cliente para futuras peticiones al servidor */
                let token = jwt.sign({
                    usuario:userDB
                }, process.env.SEED, {expiresIn: process.env.CADUCIDAD_TOKEN});
                let connectionClient = new net.Socket();
                /** Se conecta el cliente al AS400 al puerto y direccion suministrada */
                console.log("userDB._id.toString() auth.ja-91", userDB._id.toString())
                connectionClient.connect(userDB.asignport, process.env.IPADDRESS, ()=>{
                    connectionClient.setEncoding('latin1');
                    connectionClient.id = userDB._id.toString();
                    connectionClient.on('error', (err1) => {
                        if (err1){
                            arrayClientConnected.getSessionByUserId(connectionClient.id).removeAllListeners();
                            arrayClientConnected.getSessionByUserId(connectionClient.id).destroy();
                            arrayClientConnected.removeByUserId(connectionClient.id);
                            LogUserLogin.findByIdAndRemove(connectionClient.id, (err2, userRem) => {
                            })
                        }
                    })
                    arrayClientConnected.add(connectionClient);
                })
                client.destroy();
                client.removeAllListeners();
                /** Una vez se reciba toda la pantalla del AS400, se procede a enviar la respuesta al cliente con un ok "true", el menu y el token que debe guardar el cliente */
                res.json({
                    ok: true,
                    menu: completeData.substr(220, completeData.length),
                    token
                });
            });
        }

    });
    /** En caso de existir un error en la transmisión este evento se disparará y enviara la respuesta error al cliente */
    client.on('error', (error)=>{
        if (error){
            if (error.code === 'ETIMEDOUT' && reconnectCount < 3) {
                reconnectCount++;
                client.connect(process.env.FIRSTPORT, process.env.IPADDRESS);

            }
            else{
                client.removeAllListeners();
                client.destroy();
                return res.status(503).json({
                    ok: false,
                    err: {
                        statusText: 'Service Unavailable',
                        message: 'No se logró establecer comunicación con el servidor por favor verifique su conexión. puede ser que el servidor de datos (i/Series) NO este arrancado'
                    }
                })
            }
        }
    });
    client.connect(process.env.FIRSTPORT, process.env.IPADDRESS);
});

/**
 * @method - Revisa que el jwt sea autentico
 * @param req el cliente para este API no envia nada
 * @param res La respuesta que se le enviara al cliente una vez se desconecte
 */
app.post('/logout', verifyToken, (req, res) => {

    let usuario = req.usuario;
    /** Se busca el usuario dentro de la base de datos y se elimina el registro */
    LogUserLogin.findByIdAndRemove(usuario._id, (err, userRem) =>{
        let client  = arrayClientConnected.getSessionByUserId(usuario._id)
        if (err){
            /** respuesta de error si ocurre algun problema */
            return res.status(400).json({
                ok: false,
                err
            })
        }

        if (userRem){
            client.destroy();
            arrayClientConnected.removeByUserId(usuario._id);
            /** Si el usuario se elimino satisfatoriamente se el notificara al cliente */
            res.status(200).json({
                ok: true,
                sendTotalMessage: `Usuario ${usuario.username} desconectado`
            })
        }
        else {
            /** En caso de que el usuario ya se haya desconectado se le enviara una respuesta que debe logearse nuevamente*/
            res.json({
                ok: false,
                sendTotalMessage: `Usuario ${usuario.username} ya esta desconectado intente conectarse nuevamente`
            })
        }
    })
});

module.exports = app
