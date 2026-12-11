//admin only routes

//importing router functions
const express = require('express')
const router = express.Router()

//importing the two checks from authMiddleware
const { require_login, require_admin } = require('../middlewares/authMiddleware.js')

//importing list_user 
const { list_users , set_user_status} = require('../controllers/adminController.js')


//any routes that pass through here must first pass through
router.use(require_login, require_admin)

//move their request to list users (to get a list of all users)
router.get('/users', list_users);

//cmove admin's request to set user status (allow them to change user status)
router.patch('/users/:id/status', set_user_status)

module.exports = {router};