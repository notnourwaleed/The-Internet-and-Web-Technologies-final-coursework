//importing validationResult functions from my own validator function
const { validationResult } = require('../validators/authValidators.js')

//importing db , and sql string tables
const {db} = require('../database/database.js') 

//importing bcrypt library
const bcrypt = require('bcrypt');

//import log_auth_event
const { log_auth_event } = require('../utils/authLogger.js')

//importing JWT library
const jwt = require('jsonwebtoken')

//requiring crypto
const crypto = require('crypto')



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
    //check if validation list is not empty (something went wrong)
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
            //take the login info out of [rows]
                const user = rows[0]
            
        //compare the password inputed to the existing one
        if (await bcrypt.compare(password, user.password_hash)){
            //if true then 
            //check the account is approved yet
            if (user.account_status === 'approved') {

                //creating a session ID
                const session_id = crypto.randomBytes(32).toString('hex')

                //save the session in session table
                await db.query(`INSERT INTO sessions (id, user_id, ip_address, expires_at) VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 2 HOUR))`, [session_id, user.id, req.ip])
                
                //creat the token for the user
                const browser_hash = crypto.createHash('sha256').update(req.get('user-agent') || '').digest('hex')
                const token = jwt.sign( { id: user.id, username: user.username, role: user.role , sid: session_id, bh: browser_hash}, process.env.JWT_SECRET, { expiresIn: '3d' } )

                //give the user their cookie
                res.cookie( 'token', token, { httpOnly: true, sameSite: 'lax', maxAge: 3 * 24 * 60 * 60 * 1000})

                //log in the successful login
                await log_auth_event( user.id , login_id, 'login', true, req.ip);

                //then allow user access
                return res.status(200).json({ message: "Welcome to Robostock" })
                
            }else {

                //check if user is banned
                if (user.account_status === 'banned') {
                    //if banned then tell the user and log the attempt
                    //log the failer
                    await log_auth_event( user.id , login_id, 'login', false, req.ip);

                    //tell the user
                    return res.status(403).json({ message: "This account has been banned" })
                        

                } else { //if not banned then tell them they are still pending

                //log the failer
                await log_auth_event( user.id , login_id, 'login', false, req.ip);

                //tell the user
                return res.status(403).json({ message: "account hasn't been approved yet" })
                }
                
            }
            
            

        } else {
            //if not true then
            //log in the attempt (user_id, username_attempted, event, success,ip_address)
            await log_auth_event( user.id , login_id, 'login', false, req.ip);

            //tell the user something is wrong 
                return res.status(401).json({ message: "invalid login details" })

        }
        
        }
        

    //if an error accures
    } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "server error" });   
    }
    
    }
}

//logout
async function logout(req, res) {
    //log the user logging out
    await log_auth_event( req.user.id , req.user.username, 'logout', true, req.ip);

    //clear the session
    await db.query(`DELETE FROM sessions WHERE id = ?`, [req.user.sid])

    //clear the cookie
    res.clearCookie('token', { httpOnly: true, sameSite: 'lax' }) 
    
    //confirm for userend
    return res.status(200).json({ message: "logged out" })
};


//send my info
function me( req, res){
    return res.status(200).json({ user: req.user }); 
};




//exporting
module.exports = {signup, login, me, logout}





