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
};

//show all loans
async function all_loans(req, res){
    try{
        //get info from table
        const [rows] = await db.query(`SELECT l.id, u.username, u.college_id, i.name AS item_name, l.quantity, l.status,
        l.borrowed_at, l.approved_at, l.picked_up_at, l.due_date, l.returned_at
        FROM loans l
        JOIN users u ON u.id = l.user_id
        JOIN items i ON i.id = l.item_id
        ORDER BY l.borrowed_at DESC`)

        //send to admin
        return res.status(200).json({ loans: rows })
    
    } catch (error) {
        
        console.error(error)
        return res.status(500).json({ message : "server error" })

    }

};

//reject loans
async function reject_loan(req, res){

    const id = Number(req.params.id)
    const admin_id = req.user.id

    try{

        //update status 
        const [result] = await db.query(`UPDATE loans SET status = 'rejected', approved_by = ? WHERE id = ? AND status = 'pending'`, [admin_id, id])

        //check if loan doesnt exist or is already approved/rejected or finished.
        if (result.affectedRows === 0) {return res.status(409).json({message :`only pending loans can be rejected`})} 

        //if no problems then reject it
        else{return res.status(200).json({ message : "loan rejected" })}


    } catch (error){
        
        //record error
        console.error(error)
        return res.status(500).json({ message : "server error" })

    }


};

//approve loans
async function approve_loan(req, res){

    //borrow the connection 
    const conn = await db.getConnection()

    //get id
    const id = Number(req.params.id)
    

    try {

        //start "all or nothing" line
        await conn.beginTransaction() 
        
        //find the pending loan
        const [loans] = await conn.query(`SELECT item_id, quantity FROM loans WHERE id = ? AND status = 'pending'`, [id])

        //get the loan
        const loan = loans[0]

        //if nothing pending then roll back 
        if (!loans.length) { await conn.rollback(); return res.status(409).json({ message: "only pending loans can be approved" }) }

        //take stock but only if there is enough
        const [stock] = await conn.query(`UPDATE items SET quantity_available = quantity_available - ? WHERE id = ? AND quantity_available >= ?`,[loan.quantity, loan.item_id, loan.quantity])

        //check if there was enoguh
        if (stock.affectedRows === 0) { await conn.rollback(); return res.status(409).json({ message: "not enough in stock" }) }

        //mark the loan approved
        await conn.query(`UPDATE loans SET status = 'approved', approved_by = ?, approved_at = NOW() WHERE id = ?`, [req.user.id, id])


        //save all three together
            await conn.commit()                  
            return res.status(200).json({ message: "loan approved" })

            //if an issue accures
        } catch (error) { //then reverse everything and give back connection 

            //undo everything
            await conn.rollback() 
            
            //collect error
            console.error(error)
            
            //tell user 
            return res.status(500).json({ message: "server error" })


        } finally { 
            
            //give back the connection
            conn.release()                       

        }
}

async function hand_over_loan(req, res){

    //get loan id
    const id = Number(req.params.id)

    try{
            //Change loan status to active 
            const [result] = await db.query(`UPDATE loans SET status = 'active', picked_up_at = NOW(), handed_over_by = ?,
             due_date = DATE_ADD(CURDATE(), INTERVAL 7 DAY) WHERE id = ? AND status = 'approved'`,
             [req.user.id, id])

        //check if loan was already approved (check any changes happened)
        if (result.affectedRows === 0) {return res.status(409).json({ message : "only approved loans can be handed over"})} 

        //if nothing is wrong then give the ok
        else {return res.status(200).json({ message : "item handed over" })}
        
    }catch (error){
        
        //record error
        console.error(error)
        return res.status(500).json({ message : "server error" })

    }

}

//user request return functiom
async function request_return(req, res) {

    //item id
    const id = Number(req.params.id)

    try{
        //AND user_id = ? is a security part. A member can only mark their own loans as returned, even if they change the id in the URL.
        const [results] = await db.query(`UPDATE loans SET status = 'return_requested' WHERE id = ? AND user_id = ? AND status = 'active'`, [id, req.user.id])

        //check if loan is already active (check any changes happened)
        if (results.affectedRows === 0) {return res.status(409).json({ message : "only your active loans can be returned"})} 

        //if nothing is wrong then give the ok
        else {return res.status(200).json({ message : "return requested" })}

    }catch (error){
        
        //record error
        console.error(error)
        return res.status(500).json({ message : "server error" })

    }

}

//return confirmed
async function confirm_return(req, res){

    //borrow the connection 
    const conn = await db.getConnection()

    //get id
    const id = Number(req.params.id)
    

    try {

        //start "all or nothing" line
        await conn.beginTransaction() 
        
        //find the borrowed loan
        const [loans] = await conn.query(`SELECT item_id, quantity FROM loans WHERE id = ? AND status IN ('active', 'return_requested')`, [id])

        //get the loan
        const loan = loans[0]

        //if nothing pending then roll back 
        if (!loans.length) { await conn.rollback(); return res.status(409).json({ message: "only borrowed items can be confirmed as returned" }) }

        //mark the loan returned
        await conn.query(`UPDATE loans SET status = 'returned', returned_at = NOW(), return_confirmed_by = ? WHERE id = ?`, [req.user.id, id])

        //give the stock back
        const [stock] = await conn.query(`UPDATE items SET quantity_available = quantity_available + ? WHERE id = ?`,[loan.quantity, loan.item_id])

        
        //save all three together
            await conn.commit()                  
            return res.status(200).json({ message: "confirm return" })

            //if an issue accures
        } catch (error) { //then reverse everything and give back connection 

            //undo everything
            await conn.rollback() 
            
            //collect error
            console.error(error)
            
            //tell user 
            return res.status(500).json({ message: "server error" })


        } finally { 
            
            //give back the connection
            conn.release()                       

        }
}


module.exports = { request_loan, my_loans, all_loans, reject_loan, approve_loan, hand_over_loan, request_return, confirm_return }