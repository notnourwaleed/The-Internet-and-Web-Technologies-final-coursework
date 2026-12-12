//login and signup page


//find the elements on the page
const login_tab = document.getElementById('login_tab')
const signup_tab = document.getElementById('signup_tab')
const login_form = document.getElementById('login_form')
const signup_form = document.getElementById('signup_form')
const message = document.getElementById('message')


//if the user is already logged in, skip this page
async function check_already_logged_in() {
    const result = await api('/auth/me')
    if (result.ok) window.location.href = 'items.html'
}
check_already_logged_in()


//switch between the login and signup forms
function show_tab(which) {
    const is_login = which === 'login'
    login_form.hidden = !is_login
    signup_form.hidden = is_login
    login_tab.classList.toggle('active', is_login)
    signup_tab.classList.toggle('active', !is_login)
    show_message(message, '')
}
login_tab.addEventListener('click', () => show_tab('login'))
signup_tab.addEventListener('click', () => show_tab('signup'))


//log in
login_form.addEventListener('submit', async (event) => {
    //stop the browser reloading the page
    event.preventDefault()

    //read what the user typed
    const login_id = document.getElementById('login_id').value
    const password = document.getElementById('login_password').value

    //send it to the API (the same request we tested in Postman)
    const result = await api('/auth/login', 'POST', { login_id, password })

    //success: the server has set the session cookie, so go to the items page
    if (result.ok) {
        window.location.href = 'items.html'
    }
    //failure: show why (invalid details, pending or banned account, validation)
    else {
        show_message(message, error_text(result.data), 'error')
    }
})


//sign up
signup_form.addEventListener('submit', async (event) => {
    event.preventDefault()

    //collect the four fields into one object
    const new_user = {
        username: document.getElementById('signup_username').value,
        email: document.getElementById('signup_email').value,
        college_id: document.getElementById('signup_college_id').value,
        password: document.getElementById('signup_password').value
    }

    const result = await api('/auth/signup', 'POST', new_user)

    //account created: go back to login with the email filled in
    if (result.ok) {
        signup_form.reset()
        show_tab('login')
        document.getElementById('login_id').value = new_user.email
        show_message(message, result.data.message, 'success')
    }
    else {
        show_message(message, error_text(result.data), 'error')
    }
})
