//routes for loans

//importing router functions
const express = require('express')
const router = express.Router()


//importing the two checks from authMiddleware
const { require_login , require_admin} = require('../middlewares/authMiddleware.js')

//importing the loan controllers
const { request_loan, my_loans, all_loans, reject_loan, approve_loan, hand_over_loan, request_return, confirm_return } = require('../controllers/loanController.js')

//importing the loan input rules
const { loan_rules } = require('../validators/loanValidators.js')

//everyone must be logged in to use any loan route
router.use(require_login)

//member requests to borrow an item
router.post('/', loan_rules, request_loan)

//member sees their own loans
router.get('/mine', my_loans)

//show all loans
router.get('/', require_admin, all_loans)

//reject loans
router.patch('/:id/reject', require_admin, reject_loan)

//approve loan
router.patch('/:id/approve', require_admin, approve_loan)

//hand over loan
router.patch('/:id/pickup', require_admin, hand_over_loan)

//user request return
router.patch('/:id/return', request_return)

//confirm return
router.patch('/:id/confirm-return', require_admin, confirm_return)


module.exports = { router }