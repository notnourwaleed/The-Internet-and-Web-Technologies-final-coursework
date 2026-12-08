//loading .env
require("dotenv").config();

const {app} = require('./index.js');

app.listen(process.env.PORT, () =>{
    console.log(`running on port ${process.env.PORT}`)
});

