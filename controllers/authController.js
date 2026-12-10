//importing validationResult functions from express-validator
const { validationResult } = require('express-validator')

//importing db , and sql string tables
const {db} = require('../database/database.js') 

//importing bcrypt library
const bcrypt = require('bcryptjs');


//sign up function
async function signup(req, res) {
    const validation_error_list = validationResult(req)
    if (!validation_error_list.isEmpty()) {
        return res.status(400).json({error : validation_error_list.array()})

        //if no input error
    } else {
        //get the username, email ,password, and college ID from list
        const { username , email , password , college_id} = req.body
    try {
        //check if that email, usernames, college ID already exist
        const [rows] = await db.query(`SELECT id FROM users WHERE email = ? OR username = ? OR college_id = ?`, [email, username, college_id]) 
        //check if rows is not empty
        if (rows.length){
            //if not empty then 
             return res.status(409).json({ message: "email, college ID, or username already taken" })
        } else { //if empty then
            //password hashing 
            const hashed_pass = await bcrypt.hash(password, 10);
            
            //insert info into the user table
            await db.query(`INSERT INTO users (username, email, password_hash, college_id) VALUES (?, ?, ?, ? )`, [username, email, hashed_pass, college_id])

            //send the all good
            res.status(201).json({ message : "account created, waiting for admin approval"})
        }
        //if an error accures
    } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "server error" });   
    }
}

};


module.exports = {signup}





