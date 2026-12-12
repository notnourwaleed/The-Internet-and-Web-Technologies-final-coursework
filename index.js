//loading express library and putting the basic commands inside app
const express = require('express');
const app = express();

//importing the auth router (signup routes)
const { router: auth_router } = require('./routes/authRoutes.js')
//admin router
const { router: admin_router } = require('./routes/adminRoutes.js')
//items router
const { router: item_router } = require('./routes/itemRoutes.js')
//loans router
const { router: loans_router } = require('./routes/loanRoutes.js')

//inserting express.json libraries
app.use(express.json());

//requiring cookie-parser
const cookieParser = require('cookie-parser')
app.use(cookieParser())


//* front end code

//serve the web pages in the public folder
app.use(express.static('public'))


//*end of front end code


//check if API is running
app.get('/', (req, res) => {
    res.status(200).json({ message: "RoboStock API is running"})
});

// send every request that starts with /auth to the auth router 
app.use('/auth', auth_router)

//send every request that is for admin to admin_router
app.use('/admin', admin_router)

//send every request that is for items to items_router
app.use('/items', item_router)

//send every request that is for loans to /loans
app.use('/loans', loans_router)








//failures go to the error handler below
app.use((req, res) => {
    //tell the user
    res.status(404).json({message: "route not found" })
});

//the error handler
app.use((err, req, res, next) => {

    //catch the error
    console.error(err)

    if (err.type === 'entity.parse.failed'){

        

        //tell the user
        res.status(400).json({ message: "invalid input"})
        
    } else {//if not a json error then its a server error
        res.status(500).json({ message: "server error"})

    }

    
});

//exporting 
module.exports = {app};