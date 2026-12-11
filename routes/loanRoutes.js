//routes for loans

//importing router functions
const express = require('express')
const router = express.Router()

//importing the login check
const { require_login } = require('../middlewares/authMiddleware.js')

//importing the loan controllers
const { request_loan, my_loans } = require('../controllers/loanController.js')

//importing the loan input rules
const { loan_rules } = require('../validators/loanValidators.js')

//everyone must be logged in to use any loan route
router.use(require_login)

//member requests to borrow an item
router.post('/', loan_rules, request_loan)

//member sees their own loans
router.get('/mine', my_loans)

module.exports = { router }