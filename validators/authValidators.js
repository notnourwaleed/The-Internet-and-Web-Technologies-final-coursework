//importing library
const { body } = require('express-validator')


    //rules for email, password, and username 
const signup_rules = [
    //no space at both ends //is a valid email //not empty //is between 3-255
        body('email').trim().isEmail().withMessage('enter valid email').notEmpty().withMessage('enter valid email').isLength({ min: 3, max: 255 }).withMessage('enter valid email'),
    //not empty //between 8-50 //
        body('password').notEmpty().withMessage('password cant be empty').isLength({ min: 8, max: 50}).withMessage('Password must be 8-50 characters'),
    //no space at both ends //only made up of letters and numhers //not empty //between 3-20 //
        body('username').trim().isAlphanumeric().withMessage('Username can only contain letters and numbers').notEmpty().withMessage('username cant be empty').isLength({ min: 3, max: 20 }).withMessage('username cant be shorter than three or longer than 20 characters'),

];


module.exports = {signup_rules};