
//importing JWT library
const jwt = require('jsonwebtoken')
const crypto = require('crypto')

//importing db
const {db} = require('../database/database.js')

//check if user has an authentic tokin and that it hasnt expired
async function require_login(req, res, next) {
    const token = req.cookies.token;
    //check if they are logged in
    if (token){//if logged 
        
         
        try{ //check the token authentication and expiration 
            
        const decoded = jwt.verify( token, process.env.JWT_SECRET)

        //check if session is avilible
        const [rows] = await db.query(`
            SELECT s.ip_address, u.username, u.role, u.account_status
            FROM sessions s JOIN users u ON u.id = s.user_id
            WHERE s.id = ? AND s.expires_at > NOW()`, [decoded.sid])

        //take out the array first
        const row = rows[0];

            //if rows is empty
            if (!row) { return res.status(401).json({ message: "session expired, please log in again" })}

            //check if a diffrent IP is connected
            else if (row.ip_address !== req.ip) 
                {
                    //delete session
                    await db.query(`DELETE FROM sessions WHERE id = ?`, [decoded.sid])

                    //tell the user
                    return res.status(401).json({ message: "security: network changed, please log in again" })
                    
                }

            //check the token is used from the same browser it was made in
            else if (decoded.bh !== crypto.createHash('sha256').update(req.get('user-agent') || '').digest('hex'))
                {
                    await db.query(`DELETE FROM sessions WHERE id = ?`, [decoded.sid])
                    return res.status(401).json({ message: "security: different browser, please log in again" })
                }

            //check if user is banned
            else if (row.account_status !== 'approved') { return res.status(403).json({ message: "account not approved or banned" })}

            else{//allow user

                req.user = { id: decoded.id, username: row.username, role: row.role, sid: decoded.sid }

                //push the timelimit back
                await db.query(`UPDATE sessions SET expires_at = DATE_ADD(NOW(), INTERVAL 2 HOUR) WHERE id = ?`,[decoded.sid])
                next();
            }



        

        } catch { //if any issue arises then ask them to relog in

            return res.status(401).json({ message: "session expired, please log in again" })
        }


    }else{//if not logged in

        //tell them to log in
        return res.status(401).json({ message: "please log in" })

    }
}

//only let admins through
function require_admin(req, res, next){
    const role = req.user.role 
    //check if user is admin
    if (role === 'admin') { 
        //if user is admin then
        next()
    } else { //if user not admin
        //tell the user they arent admin
        return res.status(403).json({ message: "admins only" })
    }

}

module.exports = { require_login, require_admin }