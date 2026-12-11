
//importing JWT library
const jwt = require('jsonwebtoken')

//check if user has an authentic tokin and that it hasnt expired
function require_login(req, res, next) {
    const token = req.cookies.token;
    //check if they are logged in
    if (token){//if logged 
         
        try{ //check the token authentication and expiration 
            
        req.user = jwt.verify( token, process.env.JWT_SECRET)
        next();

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