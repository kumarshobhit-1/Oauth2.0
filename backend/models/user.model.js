const { mongoose } = require('mongoose');

const userSchema = new mongoose.Schema({
    name : {
        type : String
    },
    email : {
        type : String
    },
    image : {
        type : String
    }
});

const Usermodel = mongoose.model('Usermodel', userSchema);
module.exports = Usermodel