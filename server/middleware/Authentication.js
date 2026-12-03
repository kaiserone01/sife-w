const jwt = require('jsonwebtoken');
const Usuario = require('../models/logUserLogin');
const mongoose = require('mongoose');   /** *Librería de Mongoose para conexión y llamadas a la BD *@type {Mongoose} */

//================================
// Verificar token
//================================
/**
 * Middleware para verificar autenticidad del jwt del cliente
 * @param req - Intersepta el request del cliente para verficar el jwt
 * @param res - Respuesta en caso de ocurrir algun error
 * @param next - Continúa con la ejecución en caso de salir sin errores
 */
let verifyToken = (req, res, next) => {
  let token = req.get('Authorization');
  jwt.verify( token, process.env.SEED, (err, decode) =>{
      if (err) {
          if (err.name === 'TokenExpiredError') {
              const payload = decode.usuario;
              Usuario.findByIdAndRemove(payload.usuario._id, (error, userRem) =>{
                  if (error){
                      //****************** respuesta de error si ocurre algun problema ******************
                      return res.status(400).json({
                          ok: false,
                          err
                      })
                  }
              });
              return res.status(401).json({
                  ok: false,
                  err: {
                      message: 'El token ha expirado por favor inicie sesion nuevamente'
                  }
              })
          }else {
              return res.status(401).json({
                  ok: false,
                  err
              })
          }
      }

      req.usuario = decode.usuario;
          next();

  });
};
/**
 * Middleware para verficar si el usuario ya existe en BD y no duplicar registros
 * @param req Intercepta el request del cliente para obtener los datos del inicio de session
 * @param res Respuesta en caso de ocurrir un error
 * @param next Continúa con la ejecución en caso de que no ocurra ningún error
 */
let verifyAlreadyLogged = (req, res, next) => {
    let ipAddress = (req.headers['x-forwarded-for'] || '').split(',').pop().trim() || req.connection.remoteAddress
    let usuario = req.body;
    let usuPass = usuario.testa.split(';')
    Usuario.findOne({username: usuPass[0]}, (err, usuDB) => {
        if (err){
            //****************** respuesta de error si ocurre algun problema ******************
            return res.status(500).json({
                ok: false,
                err:{
                    message: err
                }
            })
        }
        if (usuDB){
            if(usuDB.dirIp === ipAddress){
                let dbIp = mongoose.connection;
                dbIp.collection('loguserlogins').findOneAndDelete({ dirIp: ipAddress }, () => { })
                return res.status(401).json({
                    ok: false,
                    err: {
                        statusText: 'No autorizado',
                        message: 'Ya posee una sesión iniciada en esta máquina, por favor cierre sesión y vuelva a intentarlo'
                    }
                })
            }
            else {
                next();
            }
        }
        else {
            next();
        }
    });

};

let verifyTokenQueryString = (req, res, next) =>{
    let Auth = req.query.jwt;

    jwt.verify( Auth, process.env.SEED, (err, decoded) => {

        if (err){
            return res.status(401).json({
                ok: false,
                err: {
                    message: 'Token no valido'
                }
            })
        }
        next();
    });
}

/**
 * Exportar middleware para ser usados en otros modulos
 */
module.exports = {
    verifyToken,
    verifyAlreadyLogged,
    verifyTokenQueryString
};
