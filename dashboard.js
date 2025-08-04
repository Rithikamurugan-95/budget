// ----- SECTION NAVIGATION -----
function showSection(id) {
    document.querySelectorAll('section').forEach(sec => sec.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    if (id === 'dashboard') renderCharts();
}

// ----- TRANSACTIONS -----
const transactionDesc = document.getElementById('transactionDesc');
const transactionAmount = document.getElementById('transactionAmount');
const transactionDate = document.getElementById('transactionDate');
const addTransactionBtn = document.getElementById('addTransaction');
const transactionList = document.getElementById('transactionList');
const monthSelector = document.getElementById('monthSelector');

addTransactionBtn.addEventListener('click', () => {
    const desc = transactionDesc.value.trim();
    const amount = parseFloat(transactionAmount.value);
    const dateValue = transactionDate.value || new Date().toISOString().split('T')[0];

    if (!desc || isNaN(amount)) return alert('Enter valid details');

    let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    transactions.push({ desc, amount, date: dateValue });
    localStorage.setItem('transactions', JSON.stringify(transactions));

    transactionDesc.value = '';
    transactionAmount.value = '';
    transactionDate.value = '';
    showTransactions();
    renderCharts();
});

function showTransactions() {
    let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    transactionList.innerHTML = '';
    transactions.forEach((t, i) => {
        transactionList.innerHTML += `
            <div>
                <span>${t.desc} (${t.amount}) - ${t.date}</span>
                <button onclick="deleteTransaction(${i})">×</button>
            </div>`;
    });
}

function deleteTransaction(index) {
    let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    transactions.splice(index, 1);
    localStorage.setItem('transactions', JSON.stringify(transactions));
    showTransactions();
    renderCharts();
}

// ----- DASHBOARD CHARTS -----
let balanceChartInstance, incomeExpenseByMonthChartInstance, expenseBreakdownChartInstance;

function renderCharts() {
    let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    let selectedMonth = parseInt(monthSelector.value);

    // Prepare arrays
    let balancePerMonth = Array(12).fill(0);
    let incomePerMonth = Array(12).fill(0);
    let expensesPerMonth = Array(12).fill(0);
    let expenseCategories = {};

    transactions.forEach(t => {
        let d = new Date(t.date);
        let month = d.getMonth();

        if (t.amount >= 0) {
            incomePerMonth[month] += t.amount;
        } else {
            let expenseValue = Math.abs(t.amount);
            expensesPerMonth[month] += expenseValue;

            if (month === selectedMonth) {
                let category = t.desc || "Other";
                expenseCategories[category] = (expenseCategories[category] || 0) + expenseValue;
            }
        }

        balancePerMonth[month] = incomePerMonth[month] - expensesPerMonth[month];
    });

    // Destroy old charts
    if (balanceChartInstance) balanceChartInstance.destroy();
    if (incomeExpenseByMonthChartInstance) incomeExpenseByMonthChartInstance.destroy();
    if (expenseBreakdownChartInstance) expenseBreakdownChartInstance.destroy();

    // 1. Balance Chart
    balanceChartInstance = new Chart(document.getElementById('balanceChart'), {
        type: 'bar',
        data: {
            labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
            datasets: [{ label: 'Balance (Income - Expenses)', data: balancePerMonth, backgroundColor: '#2575fc' }]
        }
    });

    // 2. Income vs Expenses by Month
    incomeExpenseByMonthChartInstance = new Chart(document.getElementById('incomeExpenseByMonthChart'), {
        type: 'bar',
        data: {
            labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
            datasets: [
                { label: 'Income', data: incomePerMonth, backgroundColor: '#4caf50' },
                { label: 'Expenses', data: expensesPerMonth, backgroundColor: '#ff4757' }
            ]
        },
        options: { responsive: true, scales: { x: { stacked: false }, y: { beginAtZero: true } } }
    });

    // 3. Polar Area Chart for Expenses by Category
    expenseBreakdownChartInstance = new Chart(document.getElementById('expenseBreakdownChart'), {
        type: 'polarArea',
        data: {
            labels: Object.keys(expenseCategories),
            datasets: [{
                data: Object.values(expenseCategories),
                backgroundColor: [
                    '#ff6384', '#36a2eb', '#ffce56', '#4bc0c0',
                    '#9966ff', '#ff9f40', '#c9cbcf'
                ]
            }]
        }
    });
}

// ----- NOTES -----
const notesContainer = document.getElementById("notesContainer");
const noteText = document.getElementById("noteText");
const noteColor = document.getElementById("noteColor");
const addNoteBtn = document.getElementById("addNote");

addNoteBtn.addEventListener("click", () => {
    const text = noteText.value.trim();
    const color = noteColor.value;
    if (!text) return alert("Please enter a note");
    let notes = JSON.parse(localStorage.getItem("notes")) || [];
    notes.push({ text, color });
    localStorage.setItem("notes", JSON.stringify(notes));
    noteText.value = "";
    showNotes();
});

function showNotes() {
    let notes = JSON.parse(localStorage.getItem("notes")) || [];
    notesContainer.innerHTML = "";
    notes.forEach((note, index) => {
        notesContainer.innerHTML += `
            <div class="note" style="background:${note.color}">
                <p>${note.text}</p>
                <button onclick="deleteNote(${index})">×</button>
            </div>`;
    });
}

function deleteNote(index) {
    let notes = JSON.parse(localStorage.getItem("notes")) || [];
    notes.splice(index, 1);
    localStorage.setItem("notes", JSON.stringify(notes));
    showNotes();
}

// ----- TO-DO -----
const todoInput = document.getElementById("todoInput");
const addTodoBtn = document.getElementById("addTodo");
const searchTodos = document.getElementById("searchTodos");
const todoContainer = document.getElementById("todoContainer");

addTodoBtn.addEventListener("click", () => {
    const text = todoInput.value.trim();
    if (!text) return alert("Please enter a task");
    let todos = JSON.parse(localStorage.getItem("todos")) || [];
    todos.push({ text, completed: false });
    localStorage.setItem("todos", JSON.stringify(todos));
    todoInput.value = "";
    showTodos();
});

function showTodos() {
    let todos = JSON.parse(localStorage.getItem("todos")) || [];
    const filter = searchTodos.value.toLowerCase();
    todoContainer.innerHTML = "";
    todos.filter(t => t.text.toLowerCase().includes(filter)).forEach((todo, index) => {
        todoContainer.innerHTML += `
            <div class="todo">
                <div>
                    <input type="checkbox" ${todo.completed ? "checked" : ""} onclick="toggleTodo(${index})">
                    <span class="${todo.completed ? "completed" : ""}">${todo.text}</span>
                </div>
                <button onclick="deleteTodo(${index})">×</button>
            </div>`;
    });
}

function toggleTodo(index) {
    let todos = JSON.parse(localStorage.getItem("todos")) || [];
    todos[index].completed = !todos[index].completed;
    localStorage.setItem("todos", JSON.stringify(todos));
    showTodos();
}

function deleteTodo(index) {
    let todos = JSON.parse(localStorage.getItem("todos")) || [];
    todos.splice(index, 1);
    localStorage.setItem("todos", JSON.stringify(todos));
    showTodos();
}

searchTodos.addEventListener("input", showTodos);

// INITIAL LOAD
window.onload = () => {
    monthSelector.value = new Date().getMonth(); // Default to current month
    showTransactions();
    showNotes();
    showTodos();
    renderCharts();
};
