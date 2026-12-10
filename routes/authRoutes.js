//importing express
const express = require('express')
//importing router functions
const router = express.Router()
//importing signup from authController.js
const { signup , login} = require(`../controllers/authController.js`)
//importing signup_rules from authvalidators.js
const { signup_rules , login_rules} = require(`../validators/authValidators.js`)

//check the inputs with signup_rules, then create the user with signup
router.post('/signup', signup_rules, signup);

//log in route
router.post('/login', login_rules, login)

//exporting
module.exports = {router}
