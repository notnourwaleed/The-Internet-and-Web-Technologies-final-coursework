//items controller


//importing db 
const {db} = require('../database/database.js');


//importing item rules
const { validationResult } = require('../validators/authValidators.js');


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


//create item function
async function create_item(req, res) {
    const validation_error_list = validationResult(req)
    if (!validation_error_list.isEmpty()) {
        
        //tell the user
        return res.status(400).json({error : validation_error_list.array()})

        //if no input error
    } else {
        //get the item name , description ,price, and quantity from list
        const{ name, description, price, quantity_total} = req.body
    try {
            //insert info into the item table
            const [results] = await db.query(`INSERT INTO items (name, description, price, quantity_total, quantity_available) VALUES (?, ?, ?, ?, ? )`, [name, description, price, quantity_total, quantity_total])

            //send the all good
            res.status(201).json({ message :`${name} has been added`, id: results.insertId })
        
        //if an error accures
    } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "server error" });   
    }
}
}



//update item
async function update_item(req, res) {
    const validation_error_list = validationResult(req)
    if (!validation_error_list.isEmpty()) {
        
        //tell the user
        return res.status(400).json({error : validation_error_list.array()})

        //if no input error
    } else {
        //get the item name , description ,price, and quantity from list
        const{ name, description, price, quantity_total} = req.body
        //get item id
        const id = Number(req.params.id)
    try {
            //update info into the item table
            const [results] = await db.query(`
                UPDATE items
                SET name = ?, description = ?, price = ?,
                    quantity_available = quantity_available + (? - quantity_total),
                    quantity_total = ?
                WHERE id = ?`, 
                [name, description, price, quantity_total, quantity_total, id])

            
            if (results.affectedRows === 0) {return res.status(404).json({ message: "item not found" });}

            //send the all good
            res.status(200).json({ message :`${name} has updated`, id: id })
        
        //if an error accures
    } catch (error) {
        //check if item cant be lowered because more of said number is already borrowed
        if (error.errno === 3819) {return res.status(409).json({ message: "can't reduce below the amount currently borrowed" })}

        else{
    console.error(error);
    return res.status(500).json({ message: "server error" });   
    }
}
}
}


//update item
async function delete_item(req, res) {
        //get item id
        const id = Number(req.params.id)
    try {
            //delete item from table
            const [results] = await db.query(`DELETE FROM items WHERE id = ?`, [id])

            
            if (results.affectedRows === 0) {return res.status(404).json({ message: "item not found" });}

            //send the all good
            res.status(200).json({ message :`item "${id}" has deleted`, id: id })
        
        //if an error accures
    } catch (error) {
        //other rows point at this one
        if (error.errno === 1451) {return res.status(409).json({ message: "item has loan history and can't be deleted" })}

        else{
    console.error(error);
    return res.status(500).json({ message: "server error" });   
    }
}
}





//exporting
module.exports = { list_items, create_item, update_item, delete_item}