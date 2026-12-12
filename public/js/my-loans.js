//my loans page: see your own loans and return items


const loan_rows = document.getElementById('loan_rows')
const empty_note = document.getElementById('empty')
const message = document.getElementById('message')
const filter_buttons = document.querySelectorAll('#filters .chip')

let my_loans = []
let current_filter = 'current'

//which statuses belong to each filter
const filter_groups = {
    current: ['pending', 'approved', 'active', 'return_requested'],
    history: ['returned', 'rejected', 'expired'],
    all: null
}


async function start() {
    const user = await load_user()
    if (!user) return
    await load_loans()
}
start()


//get this user's loans from the API
async function load_loans() {
    const result = await api('/loans/mine')
    if (!result.ok) {
        show_message(message, error_text(result.data), 'error')
        return
    }
    my_loans = result.data.loans
    render_loans()
}


//draw the table rows for the chosen filter
function render_loans() {
    const allowed = filter_groups[current_filter]
    const shown = allowed ? my_loans.filter(loan => allowed.includes(loan.status)) : my_loans

    loan_rows.replaceChildren(...shown.map(loan_row))
    empty_note.hidden = shown.length > 0
}


//one table row for one loan
function loan_row(loan) {
    //only borrowed items can be returned
    const action = loan.status === 'active'
        ? el('button', { class: 'btn small', onclick: () => return_loan(loan) }, 'Return')
        : null

    return el('tr', { class: is_overdue(loan) ? 'overdue_row' : '' },
        el('td', {}, el('strong', {}, loan.item_name)),
        el('td', {}, loan.quantity),
        el('td', {}, loan_badge(loan)),
        el('td', {}, format_date(loan.borrowed_at)),
        el('td', {}, format_date(loan.picked_up_at)),
        el('td', {}, format_date(loan.due_date)),
        el('td', {}, format_date(loan.returned_at)),
        el('td', { class: 'actions' }, action)
    )
}


//mark a borrowed item as being returned
async function return_loan(loan) {
    const result = await api(`/loans/${loan.id}/return`, 'PATCH')
    if (result.ok) {
        show_message(message, `Return started for ${loan.item_name}. Put it in the return box and an admin will confirm it.`, 'success')
        await load_loans()
    } else {
        show_message(message, error_text(result.data), 'error')
    }
}


//filter buttons
filter_buttons.forEach(button => {
    button.addEventListener('click', () => {
        current_filter = button.dataset.filter
        filter_buttons.forEach(b => b.classList.toggle('active', b === button))
        render_loans()
    })
})
