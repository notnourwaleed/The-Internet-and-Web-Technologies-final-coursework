//items validator
const {my_validation} = require('./authValidators.js');




//rules for items: name, description, price, and quantity_total
function item_rules(req, res, next) {
    //hold the errors
    const errors = [] 
    //make body() for this request
    const body = my_validation(req, errors)  

    //no space at both ends //not empty //is between 1-100
        body('name').trim().notEmpty("name can't be empty").isLength(1, 100, 'name too long');
    //no space both ends //between 0-1000
        body('description').trim().isLength(0, 1000, 'description must be shorter than 1000 characters');
    //no space at both ends //not empty //only numbers //between 1-100,000,000 
        body('price').trim().notEmpty('price cant be empty').matches(/^\d+(\.\d{1,2})?$/, 'price must be a number like 25 or 25.50').isLength(1, 10, 'price too long')
    //no space at both ends //not empty  //must match the style of 25.00
        body('quantity_total').trim().notEmpty('quantity cant be left empty').matches(/^\d+$/, 'quantity must be a whole number');

    //put the errors on req for the controller
    req.validation_errors = errors  
    //move on to the controller
    next()                          
}

module.exports = {item_rules}