//admin only routes

//importing router functions
const express = require('express')
const router = express.Router()

//importing the two checks from authMiddleware
const { require_login, require_admin } = require('../middlewares/authMiddleware.js')

//importing list_user 
const { list_users } = require('../controllers/adminController.js')


//any routes that pass through here must first pass through
router.use(require_login, require_admin)


router.get('/users', list_users);

module.exports = {router};