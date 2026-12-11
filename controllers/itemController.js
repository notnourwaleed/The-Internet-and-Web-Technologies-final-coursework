//items controller


//importing db 
const {db} = require('../database/database.js');


//
async function list_items(req, res){

    //check if user is admin, 
    if (req.user.role === 'admin')
        //if admin then show them everything
        {
            try {
            //show everything
            const [items] = await db.query(`SELECT id, name, description, price, quantity_total, quantity_available FROM items ORDER BY name`)

            //tell the admin
            res.status(200).json({ items : items})

            }catch (error) {
                console.error(error)
                return res.status(500).json({ message: "server error" })
            }
        
        }

            //show limited
        else { //if not admin then dont show price or quantity total

            try{

            const [items] = await db.query(`SELECT id, name, description, quantity_available FROM items ORDER BY name`)
            //tell the user
            res.status(200).json({ items: items })

            }catch (error) {
                console.error(error)
                return res.status(500).json({ message : "server error" })
            }
        }
};


//exporting
module.exports = { list_items }