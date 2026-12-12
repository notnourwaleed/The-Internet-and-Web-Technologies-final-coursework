//rate limiter middleware

const rate_limit = require('express-rate-limit');

//limits how many login/signup attempts one IP can make
const login_limiter = rate_limit({
    //15 minutes
    windowMs: 15 * 60 * 1000, 
    //10 attempts per IP in that window
    max: 10,                    

    // successful logins/signups don't count
    skipSuccessfulRequests: true, 

    //tell user
    message: { message: 'too many attempts, try again in 15 minutes' }
});

module.exports = { login_limiter };