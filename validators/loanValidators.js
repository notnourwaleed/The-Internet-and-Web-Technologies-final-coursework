//loan validators 

//importing my validator
const {my_validation} = require('./authValidators.js');







//rules for items: item id, quantity
function loan_rules(req, res, next) {
    //hold the errors
    const errors = [] 
    //make body() for this request
    const body = my_validation(req, errors)  

    //
        body('item_id').matches(/^\d+$/, 'invalid item');
    //
        body('quantity').matches(/^[1-9]\d*$/, 'quantity must be at least 1').isLength(1, 3, 'quantity too large');

    //put the errors on req for the controller
    req.validation_errors = errors  
    //move on to the controller
    next()                          
}


module.exports = {loan_rules}