//importing validationResult functions from express-validator
const { validationResult } = require('express-validator')




//sign up function
async function signup(req, res) {
    const validation_error_list = validationResult(req)
    if (!validation_error_list.isEmpty()) {
        return res.status(400).json({error : validation_error_list.array()})
    } else {
        res.status(201).json({ message : "signup passed validation"})
    }
};


module.exports = {signup}