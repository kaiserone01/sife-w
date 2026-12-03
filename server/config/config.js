
//================================
// Puerto
//================================
process.env.PORT = process.env.PORT || 5051;
//process.env.PORT = process.env.PORT || 3000; 

//================================
// IPV4 Produccion
//================================
process.env.IPV4ADDRESS = process.env.IPV4ADDRESS || '10.220.206.181';
//process.env.IPV4ADDRESS = process.env.IPV4ADDRESS || 'localhost; /* asi estaba*/

//================================
// Entorno
//================================
process.env.NODE_ENV = process.env.NODE_ENV || 'dev';

//================================
// Vencimiento del token 60 segundos, 60 minutos 24 horas
//================================
process.env.CADUCIDAD_TOKEN = '24h';

//================================
// SEED de autenticacion
//================================

process.env.SEED = process.env.SEED || 'sife-web-seed-desarrollo';

//================================
// PATH ruta de servicio de estaticos
//================================

process.env.PUBLIC_PATH = process.env.PUBLIC_PATH || '../public'

//================================
// Ip address y PORT
//================================
let firstPORT;
let ipAddress;

//================================
// DATA BASE
//================================

let urlDB;
if ( process.env.NODE_ENV === 'dev'){
    
    urlDB = 'mongodb://usrSIFEWeb:Poh%3Dm2H%3Ff%26RNJK5%5E@127.0.0.1:27017/sife?authSource=sife';
   // urlDB = 'mongodb+srv://Cesarebr:DLuFgVLylkfz7OT6@cluster0-xmvpc.mongodb.net/sife?retryWrites=true&w=majority'//para hacer  push comentar esta
    firstPORT = 8999;
    //<<as pr>>
    //ipAddress = '172.17.10.4' 
    //<<assife>>     
    //ipAddress = '192.168.70.4'  /*la original*/
     //<<asBNC>>     
    ipAddress = '10.220.212.19';
}
else {
    urlDB = process.env.MONGO_SIFE_URI;
    firstPORT = process.env.FIRST_PORT;
    ipAddress = process.env.IP_ADDRESS;
}
process.env.URLDB = urlDB;
process.env.IPADDRESS = ipAddress;
process.env.FIRSTPORT = firstPORT;

console.log("Modo Producción")
console.log("process.env.NODE_ENV:", process.env.NODE_ENV)
console.log("process.env.URLDB:", process.env.URLDB)
console.log("process.env.IPADDRESS:", process.env.IPADDRESS)
console.log("process.env.FIRSTPORT:", process.env.FIRSTPORT)