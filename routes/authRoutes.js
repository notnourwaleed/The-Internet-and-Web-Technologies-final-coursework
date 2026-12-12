//importing express
const express = require('express')
//importing router functions
const router = express.Router()
//importing signup from authController.js and me function
const { signup , login, me, logout} = require(`../controllers/authController.js`)
//importing signup_rules from authvalidators.js
const { signup_rules , login_rules} = require(`../validators/authValidators.js`)
//reguire l"require login"
const { require_login } = require('../middlewares/authMiddleware.js')
//require rate limiter
const { login_limiter } = require('../middlewares/rate_limit');


//check the inputs with signup_rules, then create the user with signup
router.post('/signup', login_limiter, signup_rules, signup);

//log in route
router.post('/login', login_limiter, login_rules, login)

//show "me"
router.get('/me', require_login, me);

//log out
router.post('/logout', require_login, logout)

//exporting
module.exports = {router}

