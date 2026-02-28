import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [transactions, setTransactions] = useState([]);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');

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

  const balance = transactions.reduce((acc, curr) => curr.type === 'income' ? acc + curr.amount : acc - curr.amount, 0);
  const income = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);

  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (!title || !amount) return;

    const newTransaction = {
      id: crypto.randomUUID(),
      title,
      amount: parseFloat(amount),
      type,
      date: new Date().toISOString()
    };

    setTransactions([newTransaction, ...transactions]);
    setTitle('');
    setAmount('');
  };

  const handleDelete = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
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
            <h2 className="text-lg font-medium opacity-90 mb-2 relative z-10">Total Balance</h2>
            <h1 className="text-4xl md:text-5xl font-bold relative z-10">${balance.toFixed(2)}</h1>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-[#191b24b3] backdrop-blur-md border border-white/10 rounded-3xl p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_40px_0_rgba(0,0,0,0.4)] flex flex-row items-center gap-6 justify-start">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-emerald-500/15 text-emerald-500">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
              </div>
              <div>
                <h3 className="text-base text-slate-400 font-medium">Income</h3>
                <p className="text-2xl font-semibold text-emerald-500">${income.toFixed(2)}</p>
              </div>
            </div>

            <div className="bg-[#191b24b3] backdrop-blur-md border border-white/10 rounded-3xl p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_40px_0_rgba(0,0,0,0.4)] flex flex-row items-center gap-6 justify-start">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-rose-500/15 text-rose-500">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline><polyline points="17 18 23 18 23 12"></polyline></svg>
              </div>
              <div>
                <h3 className="text-base text-slate-400 font-medium">Expense</h3>
                <p className="text-2xl font-semibold text-rose-500">${expense.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-8 items-start">
          {/* Add Transaction Form */}
          <section className="bg-[#191b24b3] backdrop-blur-md border border-white/10 rounded-3xl p-6 md:p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] animate-[slideRight_0.8s_ease-out]">
            <h3 className="text-xl text-slate-100 mb-6 border-b border-white/10 pb-3">Add New Transaction</h3>
            <form onSubmit={handleAddTransaction}>
              <div className="mb-6">
                <label className="block mb-2 text-sm font-medium text-slate-400">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Groceries"
                  required
                  className="w-full p-3.5 rounded-xl border border-white/10 bg-black/20 text-slate-100 text-base transition-all duration-300 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20"
                />
              </div>

              <div className="mb-6">
                <label className="block mb-2 text-sm font-medium text-slate-400">Amount</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  step="0.01"
                  min="0.01"
                  required
                  className="w-full p-3.5 rounded-xl border border-white/10 bg-black/20 text-slate-100 text-base transition-all duration-300 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20"
                />
              </div>

              <div className="flex gap-2 mb-6 bg-black/20 p-1.5 rounded-xl border border-white/10">
                <button
                  type="button"
                  className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${type === 'expense' ? 'bg-rose-500 text-white shadow-[0_4px_12px_rgba(239,68,68,0.3)]' : 'bg-transparent text-slate-400'}`}
                  onClick={() => setType('expense')}
                >
                  Expense
                </button>
                <button
                  type="button"
                  className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${type === 'income' ? 'bg-emerald-500 text-white shadow-[0_4px_12px_rgba(16,185,129,0.3)]' : 'bg-transparent text-slate-400'}`}
                  onClick={() => setType('income')}
                >
                  Income
                </button>
              </div>

              <button type="submit" className="w-full p-4 rounded-xl border-none bg-gradient-to-br from-indigo-500 to-violet-500 text-white text-base font-semibold cursor-pointer transition-all duration-300 shadow-[0_4px_15px_rgba(99,102,241,0.3)] hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(99,102,241,0.4)] active:translate-y-0">
                Add Transaction
              </button>
            </form>
          </section>

          {/* Transaction History */}
          <section className="bg-[#191b24b3] backdrop-blur-md border border-white/10 rounded-3xl p-6 md:p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] animate-[slideLeft_0.8s_ease-out]">
            <h3 className="text-xl text-slate-100 mb-6 border-b border-white/10 pb-3">Recent Transactions</h3>
            {transactions.length === 0 ? (
              <div className="text-center p-8 text-slate-400 italic">
                <p>No transactions yet. Start adding some!</p>
              </div>
            ) : (
              <ul className="flex flex-col gap-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {transactions.map(t => (
                  <li key={t.id} className="group flex justify-between items-center p-5 bg-black/20 rounded-2xl border border-white/10 transition-all duration-300 relative overflow-hidden hover:bg-white/5 hover:translate-x-1 hover:border-white/10">
                    <div className={`absolute left-0 top-0 bottom-0 w-1 ${t.type === 'income' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                    <div>
                      <h4 className="text-lg font-medium mb-1 text-slate-100">{t.title}</h4>
                      <span className="text-xs text-slate-400">{new Date(t.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`font-semibold text-lg ${t.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                      </span>
                      <button
                        className="bg-rose-500/10 text-rose-500 border-none w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 opacity-0 group-hover:opacity-100 hover:bg-rose-500 hover:text-white"
                        onClick={() => handleDelete(t.id)}
                        title="Delete Transaction"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
