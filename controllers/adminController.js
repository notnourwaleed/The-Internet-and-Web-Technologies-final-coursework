//admin only controller

//importing db 
const {db} = require('../database/database.js');


//give user list
async function list_users(req, res) {
    try{ 
        const [rows] = await db.query(`SELECT id, username, email, college_id, role, account_status, created_at FROM users ORDER BY created_at DESC`)

        //tell user
        res.status(200).json({ users: rows })

         
    }catch (error) { //something went wrong
        console.error(error)

        //tell the user
        return res.status(500).json({ message: "server error" })

    }
}


async function set_user_status(req, res) {

    //get user ID
    const id = (Number(req.params.id))
    const status = (req.body.status)

    //if user's status isnt 'approved', 'banned', 'pending' 
    if (!['approved', 'banned', 'pending'].includes(status)) {
        //then
        res.status(400).json({message : 'unfound status'})

        //make sure the admin isnt trying to change their own status
    } else if (req.user.id === id) {

        // if they are trying to change their own status then
        res.status(400).json({message : "you can't change your own status"})

    } else { //allow the change

        try {

            //change status
            const [result] = await db.query(`UPDATE users SET account_status = ? WHERE id = ?`, [status, id])

            //check if any rows changed. if none then user doesnt exitst
            if (result.affectedRows === 0) {return res.status(404).json({message : `user not found`})}

            //if user got banned then kick them
            if (status === 'banned') {await db.query(`DELETE FROM sessions WHERE user_id = ?` , [id])}

            //tell the admin
            res.status(200).json({message : `user ${id} is now ${status}`})


        } catch (error) {

            //error
            console.error(error)
            res.status(500).json({ message: "server error" })
            

        }
        

    }


}



//exporting
module.exports = { list_users, set_user_status }