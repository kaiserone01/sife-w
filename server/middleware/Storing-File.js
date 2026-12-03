const multer  = require('multer');

let storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, './server/uploads')
    },
    filename: function (req, file, cb) {
        let dateNow = new Date();
        dateNow = `${dateNow.getDate()}-${dateNow.getMonth()}-${dateNow.getFullYear()}`
        cb(null, dateNow+ '-' +file.originalname)
    }
})

let upload = multer({ storage: storage })

module.exports = {
    upload
}
