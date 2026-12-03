const mongoose = require('mongoose');

let Schema = mongoose.Schema;


let userLoginSchema = new Schema({
    username: {
        type: String,
        required: [true, 'El nombre es necesario']
    },
    password: {
        type: String,
        required: [true, 'La contrasena es obligatoria']
    },
    dirIp: {
      type: String,
      required: false
    },
    asignport: {
        type: Number,
        required: false
    },
    token: {
        type: String,
        required: false
    }
});

userLoginSchema.methods.toJSON = function() {
    let user = this;
    let userObject = user.toObject();
    delete userObject.password;
    delete userObject.dirIp;
    delete  userObject.token;
    return userObject;
};

module.exports = mongoose.model( 'LogUserLogin', userLoginSchema );
