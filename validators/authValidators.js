//my validation function: gets the request and the error list, gives back body()
function my_validation(req, errors) {

    //body(field) picks one input from req.body and gives back its checks
    function body(field) {
        let value = req.body[field]

        //if the input is missing or isn't text, treat it as empty text
        //numbers become text so they can be checked; anything else that isn't text becomes empty
        if (typeof value === 'number') {
            value = String(value)
        } else if (typeof value !== 'string') {
            value = ''
        }

        const chaining = {
            //trim remove the spaces on both ends
            trim() {
                value = value.trim()
                req.body[field] = value //save the cleaned value back
                return chaining
            },

            //check if its empty
            notEmpty(message) {
                //check if empty
                if (!value) {//if so then
                    errors.push({ field: field, message: message })
                }
                return chaining
            },

            //check its within the right length
            isLength(min, max, message) {
                if (value.length < min || value.length > max) {
                    errors.push({ field: field, message: message })
                }
                return chaining
            },

            //check if it looks like an email
            isEmail(message) {
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                    errors.push({ field: field, message: message })
                }
                return chaining
            },

            //check its only letters and numbers
            isAlphanumeric(message) {
                if (!/^[A-Za-z0-9]+$/.test(value)) {
                    errors.push({ field: field, message: message })
                }
                return chaining
            },

            //convert to capital letters
            toUpperCase() {
                value = value.toUpperCase()
                req.body[field] = value //save the changed value back
                return chaining
            },

            //check it matches a given pattern
            matches(pattern, message) {
                if (!pattern.test(value)) {
                    errors.push({ field: field, message: message })
                }
                return chaining
            }
        }

        return chaining
    }

    return body
}



    //rules for email, password, username, and college ID
function signup_rules(req, res, next) {
    //hold the errors
    const errors = [] 
    //make body() for this request
    const body = my_validation(req, errors)  

    //no space at both ends //not empty //is a valid email //is between 3-255
        body('email').trim().notEmpty('enter valid email').isEmail('enter valid email').isLength(3, 255, 'enter valid email');
    //not empty //between 8-50
        body('password').notEmpty('password cant be empty').isLength(8, 50, 'Password must be 8-50 characters');
    //no space at both ends //not empty //only made up of letters and numbers //between 3-20
        body('username').trim().notEmpty('username cant be empty').isAlphanumeric('Username can only contain letters and numbers, no space').isLength(3, 20, 'username cant be shorter than three or longer than 20 characters');
    //no space at both ends //not empty //uppercase all letters //must match the style of NN2400086
        body('college_id').trim().notEmpty('college ID cant be empty').toUpperCase().matches(/^[A-Z]{2}[0-9]{7}$/, 'college ID must look like NN2400086');

    //put the errors on req for the controller
    req.validation_errors = errors  
    //move on to the controller
    next()                          
}

    //rules for email, collegeID, password
function login_rules(req, res, next) {
    const errors = []
    const body = my_validation(req, errors)

    //no space at both ends //not empty //at most 255
        body('login_id').trim().notEmpty('enter valid email or collegeID').isLength(0, 255, 'enter valid email or collegeID');
    //not empty //at most 50
        body('password').notEmpty('password cant be empty').isLength(0, 50, 'password too long');

    req.validation_errors = errors
    next()
}

//replaces express-validator's validationResult, so the controller doesn't change
//I did all of this because I found out late validation-express was not allowed 
function validationResult(req) {
    return {
        isEmpty() { return req.validation_errors.length === 0 },
        array()   { return req.validation_errors }
    }
}

//exporting
module.exports = { signup_rules, login_rules, validationResult, my_validation };
