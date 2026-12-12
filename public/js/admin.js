//admin page: loans desk, user accounts and item stock


let admin = null          //the logged-in admin
let loans = []            //all loans from the API
let users = []            //all users from the API
let items = []            //all items from the API
let loan_filter = 'pending'
let user_filter = 'pending'
let editing_item_id = null  //null means the form adds a new item


//start: check this is an admin, then open the tab named in the address (#loans, #users or #items)
async function start() {
    admin = await load_user({ admin_only: true })
    if (!admin) return
    const first_panel = window.location.hash.slice(1) || 'loans'
    open_panel(['loans', 'users', 'items'].includes(first_panel) ? first_panel : 'loans')
}
start()


//----- tabs -----

const tab_buttons = document.querySelectorAll('.tab[data-panel]')
tab_buttons.forEach(button => {
    button.addEventListener('click', () => open_panel(button.dataset.panel))
})

//show one section, hide the others, and load its data
function open_panel(name) {
    tab_buttons.forEach(b => b.classList.toggle('active', b.dataset.panel === name))
    for (const panel of ['loans', 'users', 'items']) {
        document.getElementById('panel_' + panel).hidden = panel !== name
    }
    //remember the tab in the address so a refresh stays on it
    history.replaceState(null, '', '#' + name)

    if (name === 'loans') load_loans()
    if (name === 'users') load_users()
    if (name === 'items') load_items()
}


//build filter buttons with a count on each
function build_chips(holder, options, current, on_pick) {
    holder.replaceChildren(...options.map(option =>
        el('button', {
            class: 'chip' + (option.key === current ? ' active' : ''),
            onclick: () => on_pick(option.key)
        }, option.label, el('span', { class: 'count' }, option.count))
    ))
}


//run an admin action, show the result, then reload the list
async function admin_action(path, body, success_text, reload) {
    const result = await api(path, 'PATCH', body)
    if (result.ok) toast(success_text, 'success')
    else toast(error_text(result.data), 'error')
    await reload()
}


//----- loans -----

const loan_rows = document.getElementById('loan_rows')

//each filter is a test that a loan must pass
const loan_filters = [
    { key: 'pending', label: 'To approve', test: l => l.status === 'pending' },
    { key: 'approved', label: 'To hand over', test: l => l.status === 'approved' },
    { key: 'returns', label: 'Returns', test: l => l.status === 'return_requested' },
    { key: 'active', label: 'Borrowed', test: l => l.status === 'active' },
    { key: 'overdue', label: 'Overdue', test: l => is_overdue(l) },
    { key: 'all', label: 'All', test: () => true }
]

async function load_loans() {
    const result = await api('/loans')
    if (!result.ok) { toast(error_text(result.data), 'error'); return }
    loans = result.data.loans
    render_loans()
}

function render_loans() {
    const filter = loan_filters.find(f => f.key === loan_filter)
    const shown = loans.filter(filter.test)

    build_chips(
        document.getElementById('loan_filters'),
        loan_filters.map(f => ({ key: f.key, label: f.label, count: loans.filter(f.test).length })),
        loan_filter,
        key => { loan_filter = key; render_loans() }
    )

    loan_rows.replaceChildren(...shown.map(loan_row))
    document.getElementById('loans_empty').hidden = shown.length > 0
}

function loan_row(loan) {
    return el('tr', { class: is_overdue(loan) ? 'overdue_row' : '' },
        el('td', {}, loan.id),
        el('td', {}, el('strong', {}, loan.username), el('div', { class: 'muted small' }, loan.college_id)),
        el('td', {}, loan.item_name),
        el('td', {}, loan.quantity),
        el('td', {}, loan_badge(loan)),
        el('td', {}, format_date(loan.borrowed_at)),
        el('td', {}, format_date(loan.due_date)),
        el('td', { class: 'actions' }, ...loan_actions(loan))
    )
}

//the buttons depend on where the loan is in its journey
function loan_actions(loan) {
    const button = (label, style, path, done_text) =>
        el('button', {
            class: 'btn small ' + style,
            onclick: () => admin_action(`/loans/${loan.id}/${path}`, null, done_text, load_loans)
        }, label)

    if (loan.status === 'pending') return [
        button('Approve', 'primary', 'approve', 'Loan approved, stock reserved'),
        button('Reject', 'danger', 'reject', 'Loan rejected')
    ]
    if (loan.status === 'approved') return [
        button('Hand over', 'primary', 'pickup', 'Item handed over, due in 7 days')
    ]
    if (loan.status === 'active' || loan.status === 'return_requested') return [
        button('Confirm return', 'primary', 'confirm-return', 'Return confirmed, stock restored')
    ]
    return []
}


//----- users -----

const user_rows = document.getElementById('user_rows')

const user_filters = [
    { key: 'pending', label: 'Waiting for approval' },
    { key: 'approved', label: 'Approved' },
    { key: 'banned', label: 'Banned' },
    { key: 'all', label: 'All' }
]

async function load_users() {
    const result = await api('/admin/users')
    if (!result.ok) { toast(error_text(result.data), 'error'); return }
    users = result.data.users
    render_users()
}

function render_users() {
    const shown = user_filter === 'all' ? users : users.filter(u => u.account_status === user_filter)

    build_chips(
        document.getElementById('user_filters'),
        user_filters.map(f => ({
            key: f.key, label: f.label,
            count: f.key === 'all' ? users.length : users.filter(u => u.account_status === f.key).length
        })),
        user_filter,
        key => { user_filter = key; render_users() }
    )

    user_rows.replaceChildren(...shown.map(user_row))
    document.getElementById('users_empty').hidden = shown.length > 0
}

function user_row(user) {
    return el('tr', {},
        el('td', {}, el('strong', {}, user.username)),
        el('td', {}, user.email),
        el('td', {}, user.college_id),
        el('td', {}, el('span', { class: 'role_tag ' + user.role }, user.role)),
        el('td', {}, el('span', { class: 'badge account_' + user.account_status }, user.account_status)),
        el('td', {}, format_date(user.created_at)),
        el('td', { class: 'actions' }, ...user_actions(user))
    )
}

//admins cannot change their own account (the API refuses it too)
function user_actions(user) {
    if (user.id === admin.id) return [el('span', { class: 'muted small' }, 'you')]

    const button = (label, style, status, done_text) =>
        el('button', {
            class: 'btn small ' + style,
            onclick: () => admin_action(`/admin/users/${user.id}/status`, { status: status }, done_text, load_users)
        }, label)

    const buttons = []
    if (user.account_status !== 'approved') buttons.push(button('Approve', 'primary', 'approved', `${user.username} approved`))
    if (user.account_status !== 'banned') buttons.push(button('Ban', 'danger', 'banned', `${user.username} banned and logged out`))
    if (user.account_status !== 'pending') buttons.push(button('Set pending', 'ghost', 'pending', `${user.username} set to pending`))
    return buttons
}


//----- items -----

const item_rows = document.getElementById('item_rows')
const item_form = document.getElementById('item_form')
const item_message = document.getElementById('item_message')

async function load_items() {
    const result = await api('/items')
    if (!result.ok) { toast(error_text(result.data), 'error'); return }
    items = result.data.items
    render_items()
}

function render_items() {
    item_rows.replaceChildren(...items.map(item =>
        el('tr', {},
            el('td', {}, el('strong', {}, item.name), el('div', { class: 'muted small' }, item.description || '')),
            el('td', {}, item.price),
            el('td', {}, `${item.quantity_available} / ${item.quantity_total}`),
            el('td', { class: 'actions' },
                el('button', { class: 'btn small ghost', onclick: () => start_edit(item) }, 'Edit'),
                el('button', { class: 'btn small danger', onclick: () => delete_item(item) }, 'Delete')
            )
        )
    ))
    document.getElementById('items_empty').hidden = items.length > 0
}

//fill the form with an item so it can be changed
function start_edit(item) {
    editing_item_id = item.id
    document.getElementById('item_name').value = item.name
    document.getElementById('item_description').value = item.description || ''
    document.getElementById('item_price').value = item.price
    document.getElementById('item_quantity').value = item.quantity_total
    document.getElementById('item_form_title').textContent = `Edit ${item.name}`
    document.getElementById('item_submit').textContent = 'Save changes'
    document.getElementById('item_cancel').hidden = false
    show_message(item_message, '')
    item_form.scrollIntoView({ behavior: 'smooth' })
}

//put the form back into "add" mode
function reset_item_form() {
    editing_item_id = null
    item_form.reset()
    document.getElementById('item_form_title').textContent = 'Add an item'
    document.getElementById('item_submit').textContent = 'Add item'
    document.getElementById('item_cancel').hidden = true
}
document.getElementById('item_cancel').addEventListener('click', () => {
    reset_item_form()
    show_message(item_message, '')
})

//add or save an item
item_form.addEventListener('submit', async (event) => {
    event.preventDefault()

    const item = {
        name: document.getElementById('item_name').value,
        description: document.getElementById('item_description').value,
        price: document.getElementById('item_price').value,
        quantity_total: document.getElementById('item_quantity').value
    }

    //PATCH when editing, POST when adding
    const result = editing_item_id
        ? await api(`/items/${editing_item_id}`, 'PATCH', item)
        : await api('/items', 'POST', item)

    if (result.ok) {
        toast(editing_item_id ? 'Item updated' : 'Item added', 'success')
        reset_item_form()
        show_message(item_message, '')
        await load_items()
    } else {
        show_message(item_message, error_text(result.data), 'error')
    }
})

//delete an item after asking first (items with loan history are refused by the API)
async function delete_item(item) {
    if (!confirm(`Delete ${item.name}? This cannot be undone.`)) return
    const result = await api(`/items/${item.id}`, 'DELETE')
    if (result.ok) toast(`${item.name} deleted`, 'success')
    else toast(error_text(result.data), 'error')
    await load_items()
}
