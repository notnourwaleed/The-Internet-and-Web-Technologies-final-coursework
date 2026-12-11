//admin only controller

//importing db 
const {db} = require('../database/database.js');



async function list_users(req, res) {
    try{ 
        const [rows] = await db.query(`SELECT id, username, email, college_id, role, account_status, created_at FROM users ORDER BY created_at DESC`)

        //tell user
        res.status(300).json({ users: rows })

         
    }catch (error) { //something went wrong
        console.error(error)

        //tell the user
        return res.status(500).json({ message: "server error" })

    }
}


//exporting
module.exports = { list_users }