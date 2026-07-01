document.getElementById('year').textContent = new Date().getFullYear();

const STORAGE_KEY = 'finance-tracker-transactions';

const txForm = document.getElementById('txForm');
const txDesc = document.getElementById('txDesc');
const txAmount = document.getElementById('txAmount');
const txType = document.getElementById('txType');
const txCategory = document.getElementById('txCategory');
const txList = document.getElementById('txList');
const emptyRow = document.getElementById('emptyRow');
const clearAllBtn = document.getElementById('clearAllBtn');

const balanceValue = document.getElementById('balanceValue');
const incomeValue = document.getElementById('incomeValue');
const expenseValue = document.getElementById('expenseValue');

let transactions = loadTransactions();
let categoryChart = null;

function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatCurrency(amount) {
  return '$' + Math.abs(amount).toFixed(2);
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function render() {
  renderSummary();
  renderList();
  renderChart();
}

function renderSummary() {
  const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const balance = income - expense;

  balanceValue.textContent = (balance < 0 ? '-' : '') + formatCurrency(balance);
  incomeValue.textContent = formatCurrency(income);
  expenseValue.textContent = formatCurrency(expense);
}

function renderList() {
  txList.querySelectorAll('.tx-row').forEach(row => row.remove());

  if (transactions.length === 0) {
    emptyRow.style.display = 'block';
    return;
  }
  emptyRow.style.display = 'none';

  const sorted = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));

  sorted.forEach(t => {
    const li = document.createElement('li');
    li.className = 'tx-row';
    li.innerHTML = `
      <div class="tx-info">
        <span class="tx-desc">${escapeHtml(t.desc)}</span>
        <span class="tx-meta">${escapeHtml(t.category)} · ${formatDate(t.date)}</span>
      </div>
      <div class="tx-right">
        <span class="tx-amount ${t.type}">${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}</span>
        <button class="tx-delete" title="Delete" data-id="${t.id}"><i class="fa-solid fa-xmark"></i></button>
      </div>
    `;
    txList.appendChild(li);
  });
}

function renderChart() {
  const expenses = transactions.filter(t => t.type === 'expense');
  const byCategory = {};
  expenses.forEach(t => {
    byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
  });

  const labels = Object.keys(byCategory);
  const data = Object.values(byCategory);
  const colors = ['#4f46e5', '#22d3ee', '#f97316', '#16a34a', '#dc2626', '#a855f7', '#eab308', '#0ea5e9'];

  const ctx = document.getElementById('categoryChart');

  if (categoryChart) {
    categoryChart.destroy();
  }

  categoryChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels.length ? labels : ['No expenses yet'],
      datasets: [{
        data: data.length ? data : [1],
        backgroundColor: labels.length ? colors : ['#e4e7ee'],
        borderWidth: 0,
      }],
    },
    options: {
      plugins: {
        legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } },
      },
    },
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

txForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const amount = parseFloat(txAmount.value);
  if (!txDesc.value.trim() || isNaN(amount) || amount <= 0) return;

  transactions.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    desc: txDesc.value.trim(),
    amount,
    type: txType.value,
    category: txCategory.value,
    date: new Date().toISOString(),
  });

  saveTransactions();
  render();
  txForm.reset();
  txType.value = 'expense';
  txDesc.focus();
});

txList.addEventListener('click', (e) => {
  const btn = e.target.closest('.tx-delete');
  if (!btn) return;
  const id = btn.dataset.id;
  transactions = transactions.filter(t => t.id !== id);
  saveTransactions();
  render();
});

clearAllBtn.addEventListener('click', () => {
  if (transactions.length === 0) return;
  if (!confirm('Clear all transactions? This cannot be undone.')) return;
  transactions = [];
  saveTransactions();
  render();
});

render();
