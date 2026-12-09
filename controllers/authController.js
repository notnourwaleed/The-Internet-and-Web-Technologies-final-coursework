//importing validationResult functions from express-validator
const { validationResult } = require('express-validator')

//importing db , and sql string tables
const {db} = require('../database/database.js') 


//sign up function
async function signup(req, res) {
    const validation_error_list = validationResult(req)
    if (!validation_error_list.isEmpty()) {
        return res.status(400).json({error : validation_error_list.array()})

        //if no input error
    } else {
        //get the username, email and password from list
        const { username , email , password } = req.body
    try {
        //check if that email and usernames exist
        const [rows] = await db.query(`SELECT id FROM users WHERE email = ? OR username = ?`, [email, username ]) 
        //check if rows is not empty
        if (rows.length){
            //if not empty then 
             return res.status(409).json({ message: "email or username already taken" })
        } else { //if empty then
            res.status(201).json({ message : "signup passed validation"})
        }
        //if an error accures
    } catch {return res.status(500).json({ message : 'error with checking username, and email'}) } 
       
    }

};


module.exports = {signup}





