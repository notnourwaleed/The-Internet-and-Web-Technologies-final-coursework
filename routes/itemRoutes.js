//routes for items


//importing the two checks from authMiddleware
const { require_login, require_admin } = require('../middlewares/authMiddleware.js')

//importing list items
const { list_items, create_item, update_item, delete_item} = require('../controllers/itemController.js')

//import item_rules
const {item_rules} = require('../validators/itemValidators.js')

//importing router functions
const express = require('express')
const router = express.Router()



//require all to be logged in to enter this rout
router.use(require_login)

//view all items
router.get('/', list_items)

//add items
router.post('/', require_admin, item_rules, create_item)

//update_items
router.patch('/:id', require_admin, item_rules, update_item)

//deleting items 
router.delete('/:id', require_admin, delete_item)

module.exports = {router};