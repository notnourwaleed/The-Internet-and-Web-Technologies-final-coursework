//loading express library and putting the basic commands inside app
const express = require('express');
const app = express();

//inserting express.json libraries
app.use(express.json());

app.get('/', (req, res) => {
    res.status(200).json({ message: "RoboStock API is running"})
});

//exporting 
module.exports = {app};