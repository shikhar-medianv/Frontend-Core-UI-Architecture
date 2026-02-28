import { useState, useEffect, useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import './App.css';

const EXPENSE_CATEGORIES = ['Food & Dining', 'Transportation', 'Utilities', 'Entertainment', 'Health & Fitness', 'Shopping', 'Other'];
const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investments', 'Gifts', 'Other'];

const CHART_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981', '#14b8a6', '#06b6d4'];

function App() {
  const [transactions, setTransactions] = useState([]);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [editId, setEditId] = useState(null); // Tracking edits

  // Filtering and Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all', 'income', 'expense'

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('expenses_data');
    if (saved) {
      try {
        setTransactions(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse local storage data", e);
      }
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('expenses_data', JSON.stringify(transactions));
  }, [transactions]);

  // Handle Category default when switching Types dynamically
  useEffect(() => {
    if (!editId) {
      if (type === 'expense') setCategory(EXPENSE_CATEGORIES[0]);
      else setCategory(INCOME_CATEGORIES[0]);
    }
  }, [type, editId]);

  const balance = transactions.reduce((acc, curr) => curr.type === 'income' ? acc + curr.amount : acc - curr.amount, 0);
  const income = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);

  const handleSubmitTransaction = (e) => {
    e.preventDefault();
    if (!title || !amount || !category) return;

    if (editId) {
      // Update existing transaction
      setTransactions(transactions.map(t =>
        t.id === editId
          ? { ...t, title, amount: parseFloat(amount), type, category }
          : t
      ));
      setEditId(null);
    } else {
      // Add new transaction
      const newTransaction = {
        id: crypto.randomUUID(),
        title,
        amount: parseFloat(amount),
        type,
        category,
        date: new Date().toISOString()
      };
      setTransactions([newTransaction, ...transactions]);
    }

    // Reset Form
    setTitle('');
    setAmount('');
  };

  const handleEdit = (transaction) => {
    setEditId(transaction.id);
    setTitle(transaction.title);
    setAmount(transaction.amount.toString());
    setType(transaction.type);
    setCategory(transaction.category);
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
    if (editId === id) cancelEdit();
  };

  const cancelEdit = () => {
    setEditId(null);
    setTitle('');
    setAmount('');
    setType('expense');
  };

  const handleClearAll = () => {
    if (window.confirm("Are you sure you want to delete all transactions? This cannot be undone.")) {
      setTransactions([]);
      cancelEdit();
    }
  };

  const exportCSV = () => {
    if (transactions.length === 0) return;

    // Create CSV Header
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Type,Category,Title,Amount,Date\n";

    // Append Data
    transactions.forEach(row => {
      const date = new Date(row.date).toLocaleDateString();
      const escapedTitle = `"${row.title.replace(/"/g, '""')}"`;
      csvContent += `${row.type},${row.category},${escapedTitle},${row.amount},${date}\n`;
    });

    // Create Download Link dynamically
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `expenses_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link); // Required for FF
    link.click();
    document.body.removeChild(link);
  };

  // Filter Logic
  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || t.type === filterType;
    return matchesSearch && matchesType;
  });

  // Chart Data Processing (Memoized for performance)
  const expenseChartData = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const categoryTotals = expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {});

    return Object.keys(categoryTotals).map(key => ({
      name: key,
      value: categoryTotals[key]
    })).sort((a, b) => b.value - a.value); // Sort biggest first
  }, [transactions]);

  // Custom Recharts Tooltip styled for dark mode
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#191b24] border border-white/10 p-3 rounded-lg shadow-xl backdrop-blur-md">
          <p className="text-slate-100 font-medium mb-1">{payload[0].name}</p>
          <p className="text-rose-400 font-bold">${payload[0].value.toFixed(2)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="max-w-[1200px] w-full p-4 md:p-8 mx-auto min-h-screen flex flex-col gap-8">
      <header className="text-center mb-4 animate-[slideDown_0.6s_ease-out]">
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-slate-100 to-indigo-500 bg-clip-text text-transparent mb-2 tracking-tight">
          Expense Tracker
        </h1>
        <p className="text-slate-400 text-lg">Manage your finances beautifully</p>
      </header>

      <main className="flex flex-col gap-8 w-full">
        {/* Balance & Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-6 animate-[fadeIn_0.8s_ease-out]">
          <div className="relative overflow-hidden bg-gradient-to-br from-indigo-500 to-violet-500 text-white rounded-3xl p-6 md:p-8 flex flex-col justify-center border-none shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_40px_0_rgba(0,0,0,0.4)]">
            <div className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-[radial-gradient(circle,rgba(255,255,255,0.1)_0%,transparent_60%)] animate-[spin_20s_linear_infinite]" />
            <h2 className="text-lg font-medium opacity-90 mb-2 relative z-10 w-full flex justify-between">
              Total Balance
              {transactions.length > 0 && (
                <button
                  onClick={exportCSV}
                  className="bg-white/20 hover:bg-white/30 text-white text-xs px-3 py-1.5 rounded-lg backdrop-blur-sm transition-all flex items-center gap-1.5 font-semibold"
                  title="Export to CSV"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                  Export
                </button>
              )}
            </h2>
            <h1 className="text-4xl md:text-5xl font-bold relative z-10">${balance.toFixed(2)}</h1>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-[#191b24b3] backdrop-blur-md border border-white/10 rounded-3xl p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] transition-all duration-300 flex flex-row items-center gap-6 justify-start">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-emerald-500/15 text-emerald-500">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base text-slate-400 font-medium">Income</h3>
                <p className="text-2xl font-semibold text-emerald-500 truncate">${income.toFixed(2)}</p>
              </div>
            </div>

            <div className="bg-[#191b24b3] backdrop-blur-md border border-white/10 rounded-3xl p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] transition-all duration-300 flex flex-row items-center gap-6 justify-start">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-rose-500/15 text-rose-500">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline><polyline points="17 18 23 18 23 12"></polyline></svg>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base text-slate-400 font-medium">Expense</h3>
                <p className="text-2xl font-semibold text-rose-500 truncate">${expense.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Dynamic Analytics Dashboard (Only shows if there are expenses) */}
        {expenseChartData.length > 0 && (
          <section className="bg-[#191b24b3] backdrop-blur-md border border-white/10 rounded-3xl p-6 md:p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] animate-[slideDown_0.8s_ease-out]">
            <h3 className="text-xl text-slate-100 mb-2 font-semibold text-center md:text-left border-b border-white/10 pb-3">Expense Breakdown</h3>
            <div className="h-[250px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {expenseChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="middle" align="right" layout="vertical" wrapperStyle={{ color: '#94a3b8', fontSize: '13px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_2fr] gap-8 items-start">
          {/* Add/Edit Transaction Form */}
          <section className="bg-[#191b24b3] backdrop-blur-md border border-white/10 rounded-3xl p-6 md:p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] animate-[slideRight_0.8s_ease-out]">
            <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-3">
              <h3 className="text-xl text-slate-100 font-semibold">{editId ? 'Edit Transaction' : 'Add Transaction'}</h3>
              {editId && (
                <button
                  onClick={cancelEdit}
                  className="text-xs text-slate-400 hover:text-slate-200 bg-white/5 py-1 px-2.5 rounded-lg border border-white/10 transition-colors"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmitTransaction}>
              <div className="flex gap-2 mb-6 bg-black/20 p-1.5 rounded-xl border border-white/10">
                <button
                  type="button"
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${type === 'expense' ? 'bg-rose-500 text-white shadow-[0_4px_12px_rgba(239,68,68,0.3)]' : 'bg-transparent text-slate-400 hover:text-slate-200'}`}
                  onClick={() => setType('expense')}
                >
                  Expense
                </button>
                <button
                  type="button"
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${type === 'income' ? 'bg-emerald-500 text-white shadow-[0_4px_12px_rgba(16,185,129,0.3)]' : 'bg-transparent text-slate-400 hover:text-slate-200'}`}
                  onClick={() => setType('income')}
                >
                  Income
                </button>
              </div>

              <div className="mb-5">
                <label className="block mb-2 text-sm font-medium text-slate-400">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Groceries"
                  required
                  className="w-full p-3 rounded-xl border border-white/10 bg-black/20 text-slate-100 text-base transition-all duration-300 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 placeholder:text-slate-600"
                />
              </div>

              <div className="mb-5">
                <label className="block mb-2 text-sm font-medium text-slate-400">Amount</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  step="0.01"
                  min="0.01"
                  required
                  className="w-full p-3 rounded-xl border border-white/10 bg-black/20 text-slate-100 text-base transition-all duration-300 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 placeholder:text-slate-600"
                />
              </div>

              <div className="mb-6">
                <label className="block mb-2 text-sm font-medium text-slate-400">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                  className="w-full p-3 rounded-xl border border-white/10 bg-black/20 text-slate-100 text-base transition-all duration-300 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 [&>option]:bg-slate-800"
                >
                  {type === 'expense'
                    ? EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)
                    : INCOME_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)
                  }
                </select>
              </div>

              <button type="submit" className={`w-full py-3.5 rounded-xl border-none text-white text-base font-semibold cursor-pointer transition-all duration-300 shadow-lg hover:-translate-y-0.5 active:translate-y-0 ${editId ? 'bg-gradient-to-br from-amber-500 to-orange-500 shadow-amber-500/30' : 'bg-gradient-to-br from-indigo-500 to-violet-500 shadow-indigo-500/30'}`}>
                {editId ? 'Save Changes' : 'Add Transaction'}
              </button>
            </form>
          </section>

          {/* Transaction History & Filters */}
          <section className="bg-[#191b24b3] backdrop-blur-md border border-white/10 rounded-3xl p-6 md:p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] animate-[slideLeft_0.8s_ease-out] flex flex-col min-h-full">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 border-b border-white/10 pb-4">
              <h3 className="text-xl text-slate-100 font-semibold whitespace-nowrap">Recent Transactions</h3>
              {transactions.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="text-sm px-3 py-1.5 rounded-lg text-rose-400 bg-rose-500/10 hover:bg-rose-500 hover:text-white transition-all duration-200 border border-transparent hover:border-rose-500/50"
                  disabled={editId !== null}
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                </div>
                <input
                  type="text"
                  placeholder="Search title or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/10 bg-black/20 text-slate-100 text-sm transition-all duration-300 focus:outline-none focus:border-indigo-500 placeholder:text-slate-600 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div className="flex gap-2 sm:w-auto overflow-x-auto pb-1 sm:pb-0 custom-scrollbar shrink-0">
                <button
                  onClick={() => setFilterType('all')}
                  className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-all duration-200 ${filterType === 'all' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-black/20 text-slate-400 border border-white/10 hover:bg-white/5 hover:text-slate-200'}`}
                >All</button>
                <button
                  onClick={() => setFilterType('income')}
                  className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-all duration-200 ${filterType === 'income' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-black/20 text-slate-400 border border-white/10 hover:bg-white/5 hover:text-slate-200'}`}
                >Income</button>
                <button
                  onClick={() => setFilterType('expense')}
                  className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-all duration-200 ${filterType === 'expense' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-black/20 text-slate-400 border border-white/10 hover:bg-white/5 hover:text-slate-200'}`}
                >Expense</button>
              </div>
            </div>

            {/* List */}
            <div className="flex-1 min-h-[max(300px,auto)]">
              {transactions.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center p-8 text-slate-500 italic">
                  <svg className="w-16 h-16 mb-4 opacity-20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
                  <p>No transactions yet. Start adding some!</p>
                </div>
              ) : filteredTransactions.length === 0 ? (
                <div className="text-center p-8 text-slate-500 italic">
                  <p>No transactions match your filters.</p>
                </div>
              ) : (
                <ul className="flex flex-col gap-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                  {filteredTransactions.map(t => (
                    <li key={t.id} className={`group flex justify-between items-center p-4 bg-black/20 rounded-2xl border transition-all duration-300 relative overflow-hidden hover:bg-white/5 hover:translate-x-1 ${editId === t.id ? 'border-amber-500/50 bg-amber-500/5' : 'border-white/10 hover:border-white/20'}`}>
                      <div className={`absolute left-0 top-0 bottom-0 w-1 ${t.type === 'income' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      <div className="flex items-center gap-4 pl-2">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${t.type === 'income' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                          {t.type === 'income' ? (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
                          ) : (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline><polyline points="17 18 23 18 23 12"></polyline></svg>
                          )}
                        </div>
                        <div className="flex flex-col overflow-hidden">
                          <h4 className="text-[1.05rem] font-medium text-slate-100 truncate w-full sm:max-w-[150px] md:max-w-[200px]">{t.title}</h4>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[0.7rem] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">{t.category}</span>
                            <span className="text-xs text-slate-500">{new Date(t.date).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 sm:gap-3">
                        <span className={`font-semibold text-base sm:text-lg whitespace-nowrap ${t.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                        </span>

                        <div className="flex items-center flex-col sm:flex-row gap-1">
                          {/* Edit Button */}
                          <button
                            className="bg-amber-500/10 text-amber-500 border-none w-8 h-8 rounded-full flex gap-1 items-center justify-center cursor-pointer transition-all duration-200 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-amber-500 hover:text-white shrink-0"
                            onClick={() => handleEdit(t)}
                            title="Edit Transaction"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                          </button>

                          {/* Delete Button */}
                          <button
                            className="bg-rose-500/10 text-rose-500 border-none w-8 h-8 rounded-full flex gap-1 items-center justify-center cursor-pointer transition-all duration-200 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-rose-500 hover:text-white shrink-0"
                            onClick={() => handleDelete(t.id)}
                            title="Delete Transaction"
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
