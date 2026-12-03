/** * Archivo de configuracion para los distintos entornos de trabajo: Produccion o Desarrollo */
require('./config/config');
const mongoose = require('mongoose');   /** *Librería de Mongoose para conexión y llamadas a la BD *@type {Mongoose} */
const express  = require('express');    /** *Libreria de express para manejo de servidor HTTP Rest Api *@type {express} */
const socketIO = require('socket.io');  /** *libreria de socket.io para manejo de eventos bidireccionales *@type {Server} */
const http     = require('http');
//const https = require('https');
const path     = require('path');
const fs = require('fs');

// const options = {
//     key: fs.readFileSync('./key.pem', 'utf8'),
//     cert: fs.readFileSync('./server.crt', 'utf8')
// };

const { handleError  } = require('./helpers/error'); /** * Destructuracion de la clase de manejo de errores */

const app  = express();                 /** * Inicialización del módulo de express @type {app} */
let server = http.createServer(app);    /** *Creacion del servidor Http @type {Server} */
//let httpsServer = https.createServer(options, app); /** *Creacion del servidor Https @type {httpServer} */

app.enable('trust proxy');

// app.use (function (req, res, next) {
//     if (req.secure || process.env.NODE_ENV === "dev") {
//         // request was via https, so do no special handling
//         next();
//     } else {
//         // request was via http, so redirect to https
//         res.redirect('https://' + req.headers.host + req.url);
//     }
// });

/** *PATH donde esta ubicado el front-end @type {string} */
const publicPath = path.resolve(__dirname, `${process.env.PUBLIC_PATH}`);

/** Configuracion global de routes */
app.use( require('./routes/index') );
/** Renderiza la carpeta publica para mostrar a los usuarios */
app.use(express.static(publicPath));

/**
 * Exporta el objeto de tipo socket.io - IO = esta es la comunicacion del backend
 * @type {Server|Object}
 */
module.exports.io = socketIO(server,{pingTimeout: 30000});
/** Se inicializa el modulo de socket-io */
require('./socket/socket-io.js');

// ******************  ******************
/**  Error-Handling Middleware (Middleware para el manejo de errores globales) */
app.use((err, req, res, next) => {
    handleError(err, res);
})

/** Coneccion a la Base de datos MongoDb dependiendo del environment: produccion, desarrollo  */
mongoose.connect(process.env.URLDB,{
    useCreateIndex: true,
    useNewUrlParser: true,
    useUnifiedTopology: true,
    useFindAndModify: false
},  (err, res) => {
    if (err) throw err;
    let db = mongoose.connection;
    db.collection('loguserlogins').deleteMany({}, ()=>{})

    console.log('DataBase SifeWeb is ONLINE')
});

/** Web Server  http escuchando por el puerto manejado por Config */
server.listen(process.env.PORT, process.env.IPV4ADDRESS,() =>{
    console.log('Escuchando en el puerto: ', process.env.PORT);
});

/** Web Server https escuchando por el puerto manejado por Config */
// httpsServer.listen(443, process.env.IPV4ADDRESS,() =>{
// console.log('Escuchando en el puerto: ', process.env.PORT);
// });
