//items page: browse items and request loans


const item_grid = document.getElementById('item_grid')
const search_box = document.getElementById('search')
const empty_note = document.getElementById('empty')
const message = document.getElementById('message')

let current_user = null
let all_items = []


//start the page: check the login, then load the items
async function start() {
    current_user = await load_user()
    if (!current_user) return
    await load_items()
}
start()


//get the items from the API (admins also receive price and total)
async function load_items() {
    const result = await api('/items')
    if (!result.ok) {
        show_message(message, error_text(result.data), 'error')
        return
    }
    all_items = result.data.items
    render_items()
}


//draw one card per item that matches the search box
function render_items() {
    const query = search_box.value.trim()
    const shown = all_items.filter(item => matches_search(item, query))

    item_grid.replaceChildren(...shown.map(item_card))
    empty_note.hidden = shown.length > 0
}
search_box.addEventListener('input', render_items)


//build the card for one item
function item_card(item) {
    const is_admin = current_user.role === 'admin'
    const available = item.quantity_available
    const out_of_stock = available === 0

    //small status message inside the card after pressing Borrow
    const card_message = el('p', { class: 'message', hidden: true })

    //how many to borrow (1 up to the number available)
    const quantity_input = el('input', {
        type: 'number', min: 1, max: Math.max(available, 1), value: 1,
        class: 'qty', 'aria-label': 'quantity', disabled: out_of_stock
    })

    const borrow_button = el('button', {
        class: 'btn primary', disabled: out_of_stock,
        onclick: () => request_loan(item, quantity_input, card_message)
    }, out_of_stock ? 'Out of stock' : 'Borrow')

    return el('article', { class: 'card item_card' },
        el('h3', {}, item.name),
        el('p', { class: 'muted' }, item.description || 'No description'),
        el('div', { class: 'stock_row' },
            el('span', { class: 'stock ' + (out_of_stock ? 'none' : available < 3 ? 'low' : 'ok') },
                is_admin ? `${available} of ${item.quantity_total} available` : `${available} available`),
            //only admins receive the price from the API
            is_admin ? el('span', { class: 'price' }, `Price ${item.price}`) : null
        ),
        el('div', { class: 'borrow_row' }, quantity_input, borrow_button),
        card_message
    )
}


//send the loan request
async function request_loan(item, quantity_input, card_message) {
    const quantity = Number(quantity_input.value)
    const result = await api('/loans', 'POST', { item_id: item.id, quantity: quantity })

    if (result.ok) {
        show_message(card_message, 'Requested. Track it in My loans.', 'success')
    } else {
        show_message(card_message, error_text(result.data), 'error')
    }
}


//lenient search: every word must appear, or be one typo away from a word in the item
//so "metor" still finds "motor"
function matches_search(item, query) {
    if (!query) return true

    const text = `${item.name} ${item.description || ''}`.toLowerCase()
    const item_words = text.split(/[^a-z0-9]+/).filter(Boolean)
    const search_words = query.toLowerCase().split(/\s+/).filter(Boolean)

    return search_words.every(word =>
        text.includes(word) || item_words.some(item_word => one_typo_apart(item_word, word))
    )
}


//true when two words differ by at most one letter (added, removed or changed)
function one_typo_apart(a, b) {
    //very short words would match too much, so they must match exactly
    if (b.length < 4 || Math.abs(a.length - b.length) > 1) return false
    return edit_distance(a, b) <= 1
}


//number of single-letter edits needed to turn word a into word b
function edit_distance(a, b) {
    const row = Array.from({ length: b.length + 1 }, (_, i) => i)
    for (let i = 1; i <= a.length; i++) {
        let previous = row[0]
        row[0] = i
        for (let j = 1; j <= b.length; j++) {
            const saved = row[j]
            row[j] = Math.min(
                row[j] + 1,                                   //delete
                row[j - 1] + 1,                               //insert
                previous + (a[i - 1] === b[j - 1] ? 0 : 1)    //change
            )
            previous = saved
        }
    }
    return row[b.length]
}
