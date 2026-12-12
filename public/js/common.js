//shared helpers used by every page (loaded before each page's own script)


//call the API and give back { ok, status, data }
//method and body are optional, so api('/items') is a simple GET
async function api(path, method = 'GET', body = null) {
    //build the request options
    const options = { method: method, headers: {} }

    //only send a JSON body when there is one
    if (body !== null) {
        options.headers['Content-Type'] = 'application/json'
        options.body = JSON.stringify(body)
    }

    try {
        //the browser sends the session cookie automatically (same origin)
        const res = await fetch(path, options)

        //every API answer is JSON, but guard against an empty answer
        let data = {}
        try { data = await res.json() } catch { data = {} }

        return { ok: res.ok, status: res.status, data: data }

    } catch {
        //the server is off or the network failed
        return { ok: false, status: 0, data: { message: 'cannot reach the server' } }
    }
}


//create an HTML element safely
//text always goes in as text (never as HTML), which protects against XSS
//example: el('button', { class: 'btn', onclick: do_something }, 'Save')
function el(tag, props = {}, ...children) {
    const node = document.createElement(tag)

    for (const [key, value] of Object.entries(props)) {
        if (value === false || value === null || value === undefined) continue
        if (key === 'class') node.className = value
        else if (key === 'text') node.textContent = value
        else if (key.startsWith('on')) node.addEventListener(key.slice(2), value)
        else if (value === true) node.setAttribute(key, '')
        else node.setAttribute(key, value)
    }

    for (const child of children) {
        if (child === null || child === undefined || child === false) continue
        //strings and numbers become text nodes, elements are added as they are
        node.append(typeof child === 'object' ? child : String(child))
    }
    return node
}


//turn an API error answer into one readable sentence
//validation errors come as { error: [ { field, message } ] }, others as { message }
function error_text(data) {
    if (Array.isArray(data.error)) {
        return data.error.map(e => e.message).join(' · ')
    }
    return data.message || 'something went wrong'
}


//show a coloured message in a message box (type: success, error or info)
function show_message(box, text, type = 'info') {
    box.textContent = text
    box.className = 'message ' + type
    box.hidden = !text
}


//short popup message in the corner, used after admin actions
function toast(text, type = 'success') {
    let holder = document.getElementById('toast_holder')
    if (!holder) {
        holder = el('div', { id: 'toast_holder' })
        document.body.append(holder)
    }
    const note = el('div', { class: 'toast ' + type }, text)
    holder.append(note)
    //remove it after a few seconds
    setTimeout(() => note.remove(), 3500)
}


//readable date, or a dash when there is no date yet
function format_date(value) {
    if (!value) return '—'
    return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}


//a borrowed item is overdue when its due date has passed and it has not been handed back
function is_overdue(loan) {
    if (loan.status !== 'active' || !loan.due_date) return false
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return new Date(loan.due_date) < today
}


//friendly names for the loan statuses stored in the database
const loan_status_labels = {
    pending: 'Pending approval',
    approved: 'Approved, ready to collect',
    rejected: 'Rejected',
    expired: 'Expired',
    active: 'Borrowed',
    return_requested: 'Return being processed',
    returned: 'Returned'
}


//coloured badge for a loan status (overdue loans get their own red badge)
function loan_badge(loan) {
    if (is_overdue(loan)) return el('span', { class: 'badge overdue' }, 'Overdue')
    return el('span', { class: 'badge ' + loan.status }, loan_status_labels[loan.status] || loan.status)
}


//check who is logged in, build the navigation bar, and protect the page
//admin_only pages send members back to the items page
async function load_user({ admin_only = false } = {}) {
    const result = await api('/auth/me')

    //not logged in (or the session expired), so go to the login page
    if (!result.ok) {
        window.location.href = 'index.html'
        return null
    }

    const user = result.data.user

    //a member opened an admin page
    if (admin_only && user.role !== 'admin') {
        window.location.href = 'items.html'
        return null
    }

    build_nav(user)
    return user
}


//top navigation bar, the Admin link only shows for admins
function build_nav(user) {
    const header = document.getElementById('site_header')
    if (!header) return

    //which page are we on, so its link can be highlighted
    const page = window.location.pathname.split('/').pop() || 'index.html'

    const link = (href, label) =>
        el('a', { href: href, class: page === href ? 'active' : '' }, label)

    const logout_button = el('button', { class: 'btn ghost small', onclick: logout }, 'Log out')

    header.replaceChildren(
        el('a', { href: 'items.html', class: 'logo' }, el('span', { class: 'logo_mark' }, 'R'), 'RoboStock'),
        el('nav', {},
            link('items.html', 'Items'),
            link('my-loans.html', 'My loans'),
            user.role === 'admin' ? link('admin.html', 'Admin') : null
        ),
        el('div', { class: 'user_box' },
            el('span', { class: 'user_name' }, user.username),
            el('span', { class: 'role_tag ' + user.role }, user.role),
            logout_button
        )
    )
}


//end the session on the server, then go back to the login page
async function logout() {
    await api('/auth/logout', 'POST')
    window.location.href = 'index.html'
}
