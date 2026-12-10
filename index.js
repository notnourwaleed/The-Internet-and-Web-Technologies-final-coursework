//loading express library and putting the basic commands inside app
const express = require('express');
const app = express();

//importing the auth router (signup routes)
const { router } = require('./routes/authRoutes.js')

//inserting express.json libraries
app.use(express.json());

//requiring cookie-parser
const cookieParser = require('cookie-parser')
app.use(cookieParser())

//check if API is running
app.get('/', (req, res) => {
    res.status(200).json({ message: "RoboStock API is running"})
});

// send every request that starts with /auth to the auth router 
app.use('/auth', router)

//exporting 
module.exports = {app};