//routes for items


//importing the two checks from authMiddleware
const { require_login, require_admin } = require('../middlewares/authMiddleware.js')

//importing list items
const { list_items } = require('../controllers/itemController.js')

//importing router functions
const express = require('express')
const router = express.Router()



//require all to be logged in to enter this rout
router.use(require_login)

//view all items
router.get('/', list_items)



module.exports = {router};