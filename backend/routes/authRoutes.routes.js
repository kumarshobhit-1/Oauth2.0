const router = require('express').Router();
const { googleLogin } = require('../controllers/auth.controllers.js');

router.get("/test", (req, res) =>{
    res.send("test pass")
});

router.get('/google', googleLogin)
module.exports = router;