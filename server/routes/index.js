const express = require('express');
const app = express();

console.log("index")
app.use( require('./auth') );
app.use( require('./screens') );
app.use( require('./video') );
app.use( require('./files') );
app.use( require('./pdf') );
app.use( require('./estadoCuenta') );


module.exports = app;
