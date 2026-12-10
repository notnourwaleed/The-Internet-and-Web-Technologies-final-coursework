//importing validationResult functions from express-validator
const { validationResult } = require('express-validator')

//importing db , and sql string tables
const {db} = require('../database/database.js') 

//importing bcrypt library
const bcrypt = require('bcryptjs');

//import log_auth_event
const { log_auth_event } = require('../utils/authLogger.js')



//sign up function
async function signup(req, res) {
    const validation_error_list = validationResult(req)
    if (!validation_error_list.isEmpty()) {
        //record the signup failer
        await log_auth_event(null, req.body.username, 'signup', false, req.ip);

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
            //record the signup failer
            await log_auth_event(null, username, 'signup', false, req.ip);

            //if not empty then 
                return res.status(409).json({ message: "email, college ID, or username already taken" })
        } else { //if empty then
            //password hashing 
            const hashed_pass = await bcrypt.hash(password, 10);
            
            //insert info into the user table
            const [results] = await db.query(`INSERT INTO users (username, email, password_hash, college_id) VALUES (?, ?, ?, ? )`, [username, email, hashed_pass, college_id])

            //log the all good (user_id, username_attempted, event, success,ip_address)
            await log_auth_event( results.insertId , username, 'signup', true, req.ip);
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

//log in Validation check
async function login(req, res) {
    const validation_error_list = validationResult(req)
    //check if validation list is not empty (nothing went wrong)
    if (!validation_error_list.isEmpty()) {
        //if something went wrong
        //log log in failer
         await log_auth_event(null, req.body.login_id, 'login', false, req.ip);
        
        //tell the user about the input erro
         return res.status(400).json({error : validation_error_list.array()})

    } else {
        //if no log in error continue then we check if user even exists
        //first, get the login_id(email, or collegeID),password , from list
        const { login_id, password } = req.body
    try {
        //check if that inputed email/collegeID already exist
        const [rows] = await db.query(`SELECT id, username, password_hash, role, account_status FROM users WHERE email = ? OR college_id = ?`, [login_id, login_id]) 
        //check if rows is empty (no matching ID or email was found)
        if (!rows.length){
            //log in the failer (user_id, username_attempted, event, success,ip_address)
            await log_auth_event( null , login_id, 'login', false, req.ip);
            
            //if is empty then 
                return res.status(401).json({ message: "invalid login details" })

        } else { //if a match was found
            
                return res.status(200).json({ message: "user found" })
        
        }
        

    //if an error accures
    } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "server error" });   
    }
    
    }
}

//exporting
module.exports = {signup, login}





