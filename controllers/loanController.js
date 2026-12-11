//loan controller

//importing db 
const {db} = require('../database/database.js');


//importing item rules
const { validationResult } = require('../validators/authValidators.js');






//request loan function
async function request_loan(req, res) {
    const validation_error_list = validationResult(req)
    if (!validation_error_list.isEmpty()) {
        
        //tell the user
        return res.status(400).json({error : validation_error_list.array()})

        //if no input error
    } else {
        //get the item name , description ,price, and quantity from list
        const item_id = Number(req.body.item_id)
        const quantity = Number(req.body.quantity)
    try {
            //insert info into the item table
            const [results] = await db.query(`SELECT quantity_available FROM items WHERE id = ?`, [ item_id ])

            //if changes happen then nothing was found
            if (results.length === 0) {return res.status(404).json({ message: "item not found" });}

            //check if there is enough quantity
            else if (results[0].quantity_available < quantity) {return res.status(409).json({ message: "not enough in stock" });}

            //no issues found
           const [result] = await db.query(` INSERT INTO loans (user_id, item_id, quantity) VALUES (?, ?, ?) `, [req.user.id, item_id, quantity])

            //send the all good
            res.status(201).json({ message:` loan requested `, id: result.insertId})
        
        //if an error accures
    } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "server error" });   
    }
}
}

//show user's loans
async function my_loans(req, res) {
    try {
            //retrieve info from the item table
            const [results] = await db.query(`
                SELECT l.id, i.name AS item_name, l.quantity, l.status, l.borrowed_at, l.due_date, l.picked_up_at, l.returned_at
                FROM loans l JOIN items i ON i.id = l.item_id
                WHERE l.user_id = ?
                ORDER BY l.borrowed_at DESC`,
                [req.user.id])

            //send the all good
            res.status(200).json({ loans: results })
        
        //if an error accures
    } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "server error" });   
    }
}



module.exports = { request_loan, my_loans}