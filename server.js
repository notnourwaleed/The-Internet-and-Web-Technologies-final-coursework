//loading .env
require("dotenv").config();

//importing app, db , and sql string tables
const {app} = require('./index.js');
const {db,
    createUsersTable,
    createSessionsTable,
    createItemsTable, 
    createLoansTable, 
    createAuthLogsTable } = require('./database/database.js') 

//tell sql to create the tables
 async function start_server() {
            
        try {
        //create tables
            await db.query(createUsersTable)
            await db.query(createSessionsTable)
            await db.query(createItemsTable)
            await db.query(createLoansTable)
            await db.query(createAuthLogsTable)
            console.log('Tables ready')
        //activating server and have it continue listening to keep the code running
            app.listen(process.env.PORT, () => {
                //confrim the running 
                console.log(`Running on port ${process.env.PORT}`)
            });

        } catch (error) {
            console.error('Could not start the server:', error.message);
        }
    }

//run the table creator function
start_server(); 

