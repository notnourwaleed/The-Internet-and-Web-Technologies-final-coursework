//importing db 
const {db} = require('../database/database.js');

//save logs onto sql table
async function log_auth_event(user_id, username_attempted, event, success,ip_address){
    try{
        await db.query(`INSERT INTO auth_logs (user_id, username_attempted, event, success, ip_address) VALUES (?, ?, ?, ?, ?)`,[user_id, username_attempted || 'unknown' , event, success, ip_address])
    } catch (error) {
        console.error(error);
    }
}

//exporting log_auth_event
module.exports = {log_auth_event};