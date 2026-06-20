// ==========================================
// CONFIGURATIONS (CATEGORIES & CURRENCIES)
// ==========================================
const CATEGORIES = {
  // Income Categories
  'salary': { label: 'Salary', icon: 'fa-solid fa-money-bill-wave', class: 'category-salary', color: '#10b981', type: 'income' },
  'freelance': { label: 'Freelance', icon: 'fa-solid fa-laptop-code', class: 'category-freelance', color: '#3b82f6', type: 'income' },
  'investments': { label: 'Investments', icon: 'fa-solid fa-chart-line', class: 'category-investments', color: '#a855f7', type: 'income' },
  'gifts': { label: 'Gifts', icon: 'fa-solid fa-gift', class: 'category-gifts', color: '#ec4899', type: 'income' },
  'other-income': { label: 'Other Income', icon: 'fa-solid fa-coins', class: 'category-other-income', color: '#14b8a6', type: 'income' },

  // Expense Categories
  'food': { label: 'Food & Dining', icon: 'fa-solid fa-utensils', class: 'category-food', color: '#f97316', type: 'expense' },
  'rent': { label: 'Rent & Utilities', icon: 'fa-solid fa-house', class: 'category-rent', color: '#f43f5e', type: 'expense' },
  'transportation': { label: 'Transportation', icon: 'fa-solid fa-car', class: 'category-transportation', color: '#06b6d4', type: 'expense' },
  'entertainment': { label: 'Entertainment', icon: 'fa-solid fa-gamepad', class: 'category-entertainment', color: '#818cf8', type: 'expense' },
  'shopping': { label: 'Shopping', icon: 'fa-solid fa-bag-shopping', class: 'category-shopping', color: '#ec4899', type: 'expense' },
  'healthcare': { label: 'Healthcare', icon: 'fa-solid fa-heart-pulse', class: 'category-healthcare', color: '#10b981', type: 'expense' },
  'education': { label: 'Education', icon: 'fa-solid fa-graduation-cap', class: 'category-education', color: '#6366f1', type: 'expense' },
  'travel': { label: 'Travel', icon: 'fa-solid fa-plane', class: 'category-travel', color: '#eab308', type: 'expense' },
  'other-expense': { label: 'Other Expense', icon: 'fa-solid fa-ellipsis', class: 'category-other-expense', color: '#94a3b8', type: 'expense' }
};

const CURRENCIES = {
  'INR': { symbol: '₹', locale: 'en-IN', code: 'INR', label: 'India - INR (₹)' },
  'USD': { symbol: '$', locale: 'en-US', code: 'USD', label: 'United States - USD ($)' },
  'GBP': { symbol: '£', locale: 'en-GB', code: 'GBP', label: 'United Kingdom - GBP (£)' },
  'EUR': { symbol: '€', locale: 'de-DE', code: 'EUR', label: 'Europe - EUR (€)' },
  'JPY': { symbol: '¥', locale: 'ja-JP', code: 'JPY', label: 'Japan - JPY (¥)' },
  'AED': { symbol: 'د.إ', locale: 'ar-AE', code: 'AED', label: 'UAE - AED (د.إ)' }
};

// ==========================================
// STATE MANAGEMENT
// ==========================================
let transactions = [];
let currentMonth = ''; // Format: YYYY-MM
let currentCurrencyCode = 'INR'; // Defaults to INR
let editingId = null;
let deletingId = null;
let expenseChart = null;

// ==========================================
// DOM ELEMENTS
// ==========================================
const elements = {
  themeToggle: document.getElementById('theme-toggle'),
  monthFilter: document.getElementById('month-filter'),
  currencySelect: document.getElementById('currency-select'),
  addBtn: document.getElementById('add-btn'),
  emptyAddBtn: document.getElementById('empty-add-btn'),
  
  // Metric elements
  totalBalance: document.getElementById('total-balance'),
  totalIncome: document.getElementById('total-income'),
  totalExpense: document.getElementById('total-expense'),
  savingsRate: document.getElementById('savings-rate'),
  topExpenseCategory: document.getElementById('top-expense-category'),

  // Filters & List
  searchInput: document.getElementById('search-input'),
  categoryFilter: document.getElementById('category-filter'),
  typeFilter: document.getElementById('type-filter'),
  transactionList: document.getElementById('transaction-list'),
  emptyState: document.getElementById('empty-state'),
  transactionCount: document.getElementById('transaction-count'),

  // Modals
  transactionModal: document.getElementById('transaction-modal'),
  modalTitle: document.getElementById('modal-title'),
  transactionForm: document.getElementById('transaction-form'),
  transactionId: document.getElementById('transaction-id'),
  typeExpense: document.getElementById('type-expense'),
  typeIncome: document.getElementById('type-income'),
  entryTitle: document.getElementById('entry-title'),
  entryAmount: document.getElementById('entry-amount'),
  entryDate: document.getElementById('entry-date'),
  entryCategory: document.getElementById('entry-category'),
  modalClose: document.getElementById('modal-close'),
  modalCancel: document.getElementById('modal-cancel'),

  // Delete Modal
  deleteModal: document.getElementById('delete-modal'),
  deleteCancel: document.getElementById('delete-cancel'),
  deleteConfirm: document.getElementById('delete-confirm'),

  // Reset Modal
  resetModal: document.getElementById('reset-modal'),
  resetCancel: document.getElementById('reset-cancel'),
  resetConfirm: document.getElementById('reset-confirm'),

  // Data tools
  exportBtn: document.getElementById('export-btn'),
  importFile: document.getElementById('import-file'),
  resetBtn: document.getElementById('reset-btn'),

  // Chart
  noChartData: document.getElementById('no-chart-data')
};

// ==========================================
// INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initCurrency();
  initDateFilter();
  loadTransactions();
  populateCategoryFilters();
  setupEventListeners();
  renderDashboard();
});

// ==========================================
// THEME MANAGEMENT
// ==========================================
function initTheme() {
  const savedTheme = localStorage.getItem('budgetwise_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('budgetwise_theme', newTheme);
  updateThemeIcon(newTheme);
  
  // Re-render chart to update colors based on theme
  if (expenseChart) {
    renderChart();
  }
}

function updateThemeIcon(theme) {
  const icon = elements.themeToggle.querySelector('i');
  if (theme === 'light') {
    icon.className = 'fa-solid fa-sun';
  } else {
    icon.className = 'fa-solid fa-moon';
  }
}

// ==========================================
// CURRENCY MANAGEMENT
// ==========================================
function initCurrency() {
  const savedCurrency = localStorage.getItem('budgetwise_currency');
  if (savedCurrency && CURRENCIES[savedCurrency]) {
    currentCurrencyCode = savedCurrency;
  } else {
    currentCurrencyCode = 'INR';
    localStorage.setItem('budgetwise_currency', 'INR');
  }
  elements.currencySelect.value = currentCurrencyCode;
  updateCurrencyLabels();
}

function updateCurrencyLabels() {
  const config = CURRENCIES[currentCurrencyCode] || CURRENCIES['INR'];
  document.getElementById('amount-currency-symbol').textContent = config.symbol;
  document.getElementById('form-currency-symbol').textContent = config.symbol;
}

// ==========================================
// DATE FILTER MANAGEMENT
// ==========================================
function initDateFilter() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  currentMonth = `${year}-${month}`;
  elements.monthFilter.value = currentMonth;
}

// ==========================================
// DATA LOADING & SEEDING (INR-DEFAULTS)
// ==========================================
function loadTransactions() {
  const stored = localStorage.getItem('budgetwise_transactions');
  if (stored) {
    transactions = JSON.parse(stored);
  } else {
    // Generate high quality seed data in Indian Rupees (INR)
    transactions = generateSeedData();
    saveToLocalStorage();
  }
}

function saveToLocalStorage() {
  localStorage.setItem('budgetwise_transactions', JSON.stringify(transactions));
}

function generateSeedData() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  
  // Helper to generate dates relative to current month
  const relativeDate = (day) => `${year}-${month}-${String(day).padStart(2, '0')}`;

  return [
    { id: 'seed-1', title: 'Monthly Salary Payoff', amount: 95000.00, type: 'income', category: 'salary', date: relativeDate(1) },
    { id: 'seed-2', title: 'Apartment Rent', amount: 22000.00, type: 'expense', category: 'rent', date: relativeDate(2) },
    { id: 'seed-3', title: 'Organic Groceries shopping', amount: 4850.50, type: 'expense', category: 'food', date: relativeDate(5) },
    { id: 'seed-4', title: 'Freelance Web Development', amount: 24000.00, type: 'income', category: 'freelance', date: relativeDate(10) },
    { id: 'seed-5', title: 'Electric & Wi-Fi Utilities', amount: 3200.00, type: 'expense', category: 'rent', date: relativeDate(12) },
    { id: 'seed-6', title: 'Dining Out with friends', amount: 2400.00, type: 'expense', category: 'food', date: relativeDate(15) },
    { id: 'seed-7', title: 'Metro Transit Card recharge', amount: 1500.00, type: 'expense', category: 'transportation', date: relativeDate(16) },
    { id: 'seed-8', title: 'Noise Cancelling Headphones', amount: 8999.00, type: 'expense', category: 'shopping', date: relativeDate(18) },
    { id: 'seed-9', title: 'Streaming Services Subscription', amount: 699.00, type: 'expense', category: 'entertainment', date: relativeDate(20) }
  ];
}

// ==========================================
// CATEGORY HELPERS
// ==========================================
function populateCategoryFilters() {
  // Clear and add "All Categories" option
  elements.categoryFilter.innerHTML = '<option value="all">All Categories</option>';
  
  const incomeOptGroup = document.createElement('optgroup');
  incomeOptGroup.label = 'Income Categories';
  
  const expenseOptGroup = document.createElement('optgroup');
  expenseOptGroup.label = 'Expense Categories';

  Object.entries(CATEGORIES).forEach(([key, config]) => {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = config.label;
    if (config.type === 'income') {
      incomeOptGroup.appendChild(opt);
    } else {
      expenseOptGroup.appendChild(opt);
    }
  });

  elements.categoryFilter.appendChild(incomeOptGroup);
  elements.categoryFilter.appendChild(expenseOptGroup);
}

function updateModalCategoryOptions(type) {
  elements.entryCategory.innerHTML = '';
  Object.entries(CATEGORIES)
    .filter(([_, config]) => config.type === type)
    .forEach(([key, config]) => {
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = config.label;
      elements.entryCategory.appendChild(opt);
    });
}

// ==========================================
// FORMATTING HELPERS
// ==========================================
function formatCurrency(amount) {
  const config = CURRENCIES[currentCurrencyCode] || CURRENCIES['INR'];
  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.code
  }).format(amount);
}

// Custom date formatter
function formatDate(dateStr) {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  const [year, month, day] = dateStr.split('-');
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', options);
}

// ==========================================
// MAIN RENDERING LOGIC
// ==========================================
function renderDashboard() {
  const currentMonthTransactions = transactions.filter(t => t.date.startsWith(currentMonth));
  
  // Calculate summary metrics
  let totalIncomeValue = 0;
  let totalExpenseValue = 0;
  
  currentMonthTransactions.forEach(t => {
    if (t.type === 'income') {
      totalIncomeValue += t.amount;
    } else {
      totalExpenseValue += t.amount;
    }
  });

  const netBalanceValue = totalIncomeValue - totalExpenseValue;

  // Render metrics
  elements.totalIncome.textContent = formatCurrency(totalIncomeValue);
  elements.totalExpense.textContent = formatCurrency(totalExpenseValue);
  elements.totalBalance.textContent = formatCurrency(netBalanceValue);

  // Style Net Balance card color dynamically based on balance value
  const balanceCard = document.querySelector('.balance-card');
  if (netBalanceValue < 0) {
    balanceCard.style.borderColor = 'var(--color-danger)';
    elements.totalBalance.style.color = 'var(--color-danger)';
  } else {
    balanceCard.style.borderColor = 'var(--border-color)';
    elements.totalBalance.style.color = 'var(--text-primary)';
  }

  // Calculate Savings Rate
  let savingsRatePct = 0;
  if (totalIncomeValue > 0) {
    savingsRatePct = Math.max(0, Math.round((netBalanceValue / totalIncomeValue) * 100));
  }
  elements.savingsRate.textContent = `${savingsRatePct}%`;

  // Render Quick Insights (Top Expense Category)
  const expenseCategories = {};
  currentMonthTransactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      expenseCategories[t.category] = (expenseCategories[t.category] || 0) + t.amount;
    });

  let topCategoryKey = 'None';
  let topCategoryMax = 0;
  Object.entries(expenseCategories).forEach(([cat, val]) => {
    if (val > topCategoryMax) {
      topCategoryMax = val;
      topCategoryKey = cat;
    }
  });

  if (topCategoryKey !== 'None' && CATEGORIES[topCategoryKey]) {
    elements.topExpenseCategory.textContent = CATEGORIES[topCategoryKey].label;
  } else {
    elements.topExpenseCategory.textContent = 'No expenses';
  }

  // Render Charts & Log details
  renderChart(currentMonthTransactions);
  renderTransactionList(currentMonthTransactions);
}

// ==========================================
// CHART.JS INTEGRATION
// ==========================================
function renderChart(filteredTransactions = null) {
  if (!filteredTransactions) {
    filteredTransactions = transactions.filter(t => t.date.startsWith(currentMonth));
  }

  const expenses = filteredTransactions.filter(t => t.type === 'expense');
  const canvas = document.getElementById('expense-chart');
  
  if (expenses.length === 0) {
    elements.noChartData.classList.remove('hidden');
    canvas.classList.add('hidden');
    if (expenseChart) {
      expenseChart.destroy();
      expenseChart = null;
    }
    return;
  }

  elements.noChartData.classList.add('hidden');
  canvas.classList.remove('hidden');

  // Sum categories
  const categoriesSum = {};
  expenses.forEach(e => {
    categoriesSum[e.category] = (categoriesSum[e.category] || 0) + e.amount;
  });

  const labels = [];
  const data = [];
  const colors = [];

  Object.entries(categoriesSum).forEach(([key, value]) => {
    if (CATEGORIES[key]) {
      labels.push(CATEGORIES[key].label);
      data.push(value);
      colors.push(CATEGORIES[key].color);
    }
  });

  const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
  const labelColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)';

  if (expenseChart) {
    expenseChart.destroy();
  }

  expenseChart = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: colors,
        borderWidth: isDark ? 2 : 1,
        borderColor: isDark ? '#120e26' : '#ffffff',
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: labelColor,
            font: {
              family: "'Plus Jakarta Sans', sans-serif",
              size: 11,
              weight: '600'
            },
            padding: 15,
            usePointStyle: true,
            pointStyle: 'circle'
          }
        },
        tooltip: {
          backgroundColor: isDark ? '#120e26' : '#ffffff',
          titleColor: isDark ? '#ffffff' : '#0f172a',
          bodyColor: isDark ? '#f8fafc' : '#475569',
          borderColor: gridColor,
          borderWidth: 1,
          padding: 10,
          bodyFont: {
            family: "'Plus Jakarta Sans', sans-serif",
            size: 12
          },
          callbacks: {
            label: function(context) {
              const val = context.raw;
              return ` ${context.label}: ${formatCurrency(val)}`;
            }
          }
        }
      },
      cutout: '65%'
    }
  });
}

// ==========================================
// TRANSACTION LIST RENDERING
// ==========================================
function renderTransactionList(filteredTransactions = null) {
  if (!filteredTransactions) {
    filteredTransactions = transactions.filter(t => t.date.startsWith(currentMonth));
  }

  // Get active query parameters
  const searchQuery = elements.searchInput.value.toLowerCase().trim();
  const activeCategory = elements.categoryFilter.value;
  const activeType = elements.typeFilter.value;

  // Filter transactions list
  let renderedList = filteredTransactions.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery);
    const matchesCategory = activeCategory === 'all' || t.category === activeCategory;
    const matchesType = activeType === 'all' || t.type === activeType;
    return matchesSearch && matchesCategory && matchesType;
  });

  // Sort: Date descending
  renderedList.sort((a, b) => new Date(b.date) - new Date(a.date));

  // Update count badge
  elements.transactionCount.textContent = `${renderedList.length} transaction${renderedList.length === 1 ? '' : 's'}`;

  // Clear list items
  elements.transactionList.innerHTML = '';

  if (renderedList.length === 0) {
    elements.emptyState.classList.remove('hidden');
    return;
  }

  elements.emptyState.classList.add('hidden');

  renderedList.forEach(t => {
    const config = CATEGORIES[t.category] || { label: 'Other', icon: 'fa-solid fa-wallet', class: 'category-other-expense', color: '#94a3b8' };
    const amountVal = formatCurrency(t.amount);
    
    const item = document.createElement('div');
    item.className = 'transaction-item';
    
    const sign = t.type === 'income' ? '+' : '-';
    const amountClass = t.type === 'income' ? 'income' : 'expense';

    item.innerHTML = `
      <div class="item-left">
        <div class="category-icon-box ${config.class}">
          <i class="${config.icon}"></i>
        </div>
        <div class="item-info">
          <span class="item-title" title="${escapeHTML(t.title)}">${escapeHTML(t.title)}</span>
          <div class="item-meta">
            <span>${config.label}</span>
            <div class="meta-divider"></div>
            <span>${formatDate(t.date)}</span>
          </div>
        </div>
      </div>
      <div class="item-right">
        <span class="item-amount ${amountClass}">${sign}${amountVal}</span>
        <div class="item-actions">
          <button class="btn-action edit" data-id="${t.id}" title="Edit Transaction">
            <i class="fa-solid fa-pen"></i>
          </button>
          <button class="btn-action delete" data-id="${t.id}" title="Delete Transaction">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    `;

    // Connect interactions
    item.querySelector('.btn-action.edit').addEventListener('click', () => openEditModal(t.id));
    item.querySelector('.btn-action.delete').addEventListener('click', () => openDeleteModal(t.id));

    elements.transactionList.appendChild(item);
  });
}

function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}

// ==========================================
// MODAL & HANDLERS
// ==========================================
function openAddModal() {
  editingId = null;
  elements.modalTitle.textContent = 'Add Transaction';
  elements.transactionForm.reset();
  elements.transactionId.value = '';
  
  // Set default modal parameters
  elements.typeExpense.checked = true;
  updateModalCategoryOptions('expense');
  
  const today = new Date().toISOString().split('T')[0];
  elements.entryDate.value = today;

  elements.transactionModal.classList.add('active');
  elements.entryTitle.focus();
}

function openEditModal(id) {
  const transaction = transactions.find(t => t.id === id);
  if (!transaction) return;

  editingId = id;
  elements.modalTitle.textContent = 'Edit Transaction';
  elements.transactionId.value = id;
  elements.entryTitle.value = transaction.title;
  elements.entryAmount.value = transaction.amount;
  elements.entryDate.value = transaction.date;

  if (transaction.type === 'income') {
    elements.typeIncome.checked = true;
  } else {
    elements.typeExpense.checked = true;
  }

  updateModalCategoryOptions(transaction.type);
  elements.entryCategory.value = transaction.category;

  elements.transactionModal.classList.add('active');
  elements.entryTitle.focus();
}

function closeTransactionModal() {
  elements.transactionModal.classList.remove('active');
  elements.transactionForm.reset();
  editingId = null;
}

function openDeleteModal(id) {
  deletingId = id;
  elements.deleteModal.classList.add('active');
}

function closeDeleteModal() {
  elements.deleteModal.classList.remove('active');
  deletingId = null;
}

// ==========================================
// CRUD ACTIONS & SUBMITS
// ==========================================
function handleFormSubmit(e) {
  e.preventDefault();

  const id = elements.transactionId.value;
  const type = elements.typeIncome.checked ? 'income' : 'expense';
  const title = elements.entryTitle.value.trim();
  const amount = parseFloat(elements.entryAmount.value);
  const date = elements.entryDate.value;
  const category = elements.entryCategory.value;

  if (!title || isNaN(amount) || amount <= 0 || !date || !category) {
    return;
  }

  const transactionData = {
    id: id || Date.now().toString(),
    title,
    amount,
    type,
    category,
    date
  };

  if (editingId) {
    const index = transactions.findIndex(t => t.id === editingId);
    if (index !== -1) {
      transactions[index] = transactionData;
    }
  } else {
    transactions.push(transactionData);
  }

  saveToLocalStorage();
  closeTransactionModal();
  
  // Adjust month selector automatically if from a different month
  const transMonth = date.substring(0, 7);
  if (transMonth !== currentMonth) {
    currentMonth = transMonth;
    elements.monthFilter.value = currentMonth;
  }

  renderDashboard();
}

function confirmDeleteTransaction() {
  if (!deletingId) return;

  transactions = transactions.filter(t => t.id !== deletingId);
  saveToLocalStorage();
  closeDeleteModal();
  renderDashboard();
}

// ==========================================
// EVENT LISTENERS BINDING
// ==========================================
function setupEventListeners() {
  // Theme Toggle listener
  elements.themeToggle.addEventListener('click', toggleTheme);

  // Country/Currency Selector listener
  elements.currencySelect.addEventListener('change', (e) => {
    currentCurrencyCode = e.target.value;
    localStorage.setItem('budgetwise_currency', currentCurrencyCode);
    updateCurrencyLabels();
    renderDashboard();
  });

  // Month Picker Filter
  elements.monthFilter.addEventListener('change', (e) => {
    currentMonth = e.target.value;
    renderDashboard();
  });

  // Search & Controls Inputs
  elements.searchInput.addEventListener('input', () => {
    const currentMonthTransactions = transactions.filter(t => t.date.startsWith(currentMonth));
    renderTransactionList(currentMonthTransactions);
  });
  
  elements.categoryFilter.addEventListener('change', () => {
    const currentMonthTransactions = transactions.filter(t => t.date.startsWith(currentMonth));
    renderTransactionList(currentMonthTransactions);
  });
  
  elements.typeFilter.addEventListener('change', () => {
    const currentMonthTransactions = transactions.filter(t => t.date.startsWith(currentMonth));
    renderTransactionList(currentMonthTransactions);
  });

  // Modals actions
  elements.addBtn.addEventListener('click', openAddModal);
  elements.emptyAddBtn.addEventListener('click', openAddModal);
  elements.modalClose.addEventListener('click', closeTransactionModal);
  elements.modalCancel.addEventListener('click', closeTransactionModal);
  elements.deleteCancel.addEventListener('click', closeDeleteModal);

  // Modal Submissions
  elements.transactionForm.addEventListener('submit', handleFormSubmit);
  elements.deleteConfirm.addEventListener('click', confirmDeleteTransaction);

  // Form type radio switch updates category list options
  elements.typeExpense.addEventListener('change', () => updateModalCategoryOptions('expense'));
  elements.typeIncome.addEventListener('change', () => updateModalCategoryOptions('income'));

  // Data tools
  elements.exportBtn.addEventListener('click', exportTransactions);
  elements.importFile.addEventListener('change', importTransactions);
  elements.resetBtn.addEventListener('click', () => elements.resetModal.classList.add('active'));
  elements.resetCancel.addEventListener('click', () => elements.resetModal.classList.remove('active'));
  elements.resetConfirm.addEventListener('click', confirmResetData);

  // Close modals clicking outside card content
  window.addEventListener('click', (e) => {
    if (e.target === elements.transactionModal) closeTransactionModal();
    if (e.target === elements.deleteModal) closeDeleteModal();
    if (e.target === elements.resetModal) elements.resetModal.classList.remove('active');
  });

  // Modal Escape key support
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeTransactionModal();
      closeDeleteModal();
      elements.resetModal.classList.remove('active');
    }
  });
}

// ==========================================
// TOAST NOTIFICATION SYSTEM
// ==========================================
function showToast(message, type = 'success', duration = 3000) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.4s';
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

// ==========================================
// EXPORT / IMPORT / RESET
// ==========================================
function exportTransactions() {
  if (transactions.length === 0) {
    showToast('No transactions to export.', 'info');
    return;
  }

  const exportData = {
    exportedAt: new Date().toISOString(),
    currency: currentCurrencyCode,
    count: transactions.length,
    transactions: transactions
  };

  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `budgetwise-export-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`Exported ${transactions.length} transactions.`, 'success');
}

function importTransactions(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (evt) => {
    try {
      const parsed = JSON.parse(evt.target.result);

      // Accept both plain array and our export wrapper format
      let imported = [];
      if (Array.isArray(parsed)) {
        imported = parsed;
      } else if (parsed.transactions && Array.isArray(parsed.transactions)) {
        imported = parsed.transactions;
        // Restore currency if available
        if (parsed.currency && CURRENCIES[parsed.currency]) {
          currentCurrencyCode = parsed.currency;
          localStorage.setItem('budgetwise_currency', currentCurrencyCode);
          elements.currencySelect.value = currentCurrencyCode;
          updateCurrencyLabels();
        }
      } else {
        throw new Error('Unrecognized format');
      }

      // Validate each record has required fields
      const valid = imported.filter(t =>
        t.id && t.title && typeof t.amount === 'number' &&
        ['income', 'expense'].includes(t.type) && t.category && t.date
      );

      if (valid.length === 0) {
        showToast('No valid transactions found in file.', 'error');
        return;
      }

      // Merge: skip duplicates by id
      const existingIds = new Set(transactions.map(t => t.id));
      const newOnes = valid.filter(t => !existingIds.has(t.id));
      transactions = [...transactions, ...newOnes];
      saveToLocalStorage();
      renderDashboard();
      showToast(`Imported ${newOnes.length} new transaction(s).`, 'success');
    } catch (err) {
      showToast('Invalid JSON file. Please check the format.', 'error');
    }
    // Reset file input so the same file can be re-imported
    e.target.value = '';
  };
  reader.readAsText(file);
}

function confirmResetData() {
  elements.resetModal.classList.remove('active');
  // Wipe localStorage keys
  localStorage.removeItem('budgetwise_transactions');
  // Reload fresh seed data
  transactions = generateSeedData();
  saveToLocalStorage();
  renderDashboard();
  showToast('All data has been reset to demo data.', 'info');
}
