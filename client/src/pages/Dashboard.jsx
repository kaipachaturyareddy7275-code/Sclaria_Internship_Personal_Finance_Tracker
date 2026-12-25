
import { useEffect, useMemo, useState } from 'react';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  LogOut,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  LayoutDashboard,
  Search,
  Filter,
  X
} from 'lucide-react';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from 'recharts';

import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import AddTransaction from '../components/AddTransaction';
import EditTransaction from '../components/EditTransaction';
import BudgetCard from '../components/BudgetCard';

function Dashboard() {
  const { user, logout } = useAuth();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [deletingTransactionId, setDeletingTransactionId] = useState(null);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  // Fetch transactions
  const fetchTransactions = async () => {
    try {
      setError('');

      const response = await API.get('/transactions');
      setTransactions(response.data.transactions || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load transactions.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  // Delete transaction
  const handleDeleteTransaction = async (transaction) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete "' +
      transaction.title +
      '"? This action cannot be undone.'
    );

    if (!confirmed) return;

    try {
      setError('');
      setDeletingTransactionId(transaction._id);

      await API.delete(`/transactions/${transaction._id}`);
      await fetchTransactions();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete transaction. Please try again.'
      );
    } finally {
      setDeletingTransactionId(null);
    }
  };

  // Calculate income, expenses and balance
  const totals = useMemo(() => {
    const income = transactions
      .filter((item) => item.type === 'income')
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const expenses = transactions
      .filter((item) => item.type === 'expense')
      .reduce((sum, item) => sum + Number(item.amount), 0);

    return {
      income,
      expenses,
      balance: income - expenses
    };
  }, [transactions]);

  // Prepare monthly income and expense data for charts
  const chartData = useMemo(() => {
    const months = {};

    transactions.forEach((item) => {
      const date = new Date(item.date);
      if (Number.isNaN(date.getTime())) return;

      const year = date.getFullYear();
      const monthIndex = date.getMonth();
      const key = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;

      const label = date.toLocaleDateString('en-IN', {
        month: 'short',
        year: '2-digit'
      });

      if (!months[key]) {
        months[key] = {
          month: label,
          income: 0,
          expenses: 0
        };
      }

      if (item.type === 'income') {
        months[key].income += Number(item.amount) || 0;
      } else if (item.type === 'expense') {
        months[key].expenses += Number(item.amount) || 0;
      }
    });

    return Object.keys(months)
      .sort()
      .slice(-6)
      .map((key) => months[key]);
  }, [transactions]);

  // Prepare category-wise expense data for the pie chart
  const expenseCategoryData = useMemo(() => {
    const categoryTotals = {};

    transactions.forEach((item) => {
      if (item.type !== 'expense') return;

      const category = item.category?.trim() || 'Other';
      categoryTotals[category] =
        (categoryTotals[category] || 0) + (Number(item.amount) || 0);
    });

    return Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const chartColors = [
    '#34d399',
    '#22d3ee',
    '#a78bfa',
    '#fbbf24',
    '#fb7185',
    '#60a5fa',
    '#c084fc',
    '#2dd4bf'
  ];

  // Get available categories
  const categories = useMemo(() => {
    return [
      ...new Set(
        transactions
          .map((item) => item.category)
          .filter(Boolean)
      )
    ].sort();
  }, [transactions]);

  // Filter and sort transactions
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((item) => {
        const search = searchTerm.trim().toLowerCase();

        const matchesSearch =
          !search ||
          item.title?.toLowerCase().includes(search) ||
          item.category?.toLowerCase().includes(search) ||
          item.description?.toLowerCase().includes(search);

        const matchesType =
          typeFilter === 'all' ||
          item.type === typeFilter;

        const matchesCategory =
          categoryFilter === 'all' ||
          item.category === categoryFilter;

        const itemDate = new Date(item.date);
        const localDate = [
          itemDate.getFullYear(),
          String(itemDate.getMonth() + 1).padStart(2, '0'),
          String(itemDate.getDate()).padStart(2, '0')
        ].join('-');

        const matchesDate =
          !dateFilter || localDate === dateFilter;

        return (
          matchesSearch &&
          matchesType &&
          matchesCategory &&
          matchesDate
        );
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [
    transactions,
    searchTerm,
    typeFilter,
    categoryFilter,
    dateFilter
  ]);

  // Check whether any filters are active
  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    dateFilter !== '';

  // Reset filters
  const clearFilters = () => {
    setSearchTerm('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setDateFilter('');
  };

  // Currency formatting
  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);

  // Compact labels keep chart axes clean while tooltips show exact values.
  const formatCompactCurrency = (amount) => {
    const value = Number(amount) || 0;
    if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
    if (value >= 1000) return `₹${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
    return `₹${value}`;
  };

  // Date formatting
  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });

  // Logout
  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  // Dashboard summary cards
  const stats = [
    {
      title: 'Total Balance',
      value: totals.balance,
      icon: Wallet,
      color: 'text-cyan-400',
      bg: 'bg-cyan-400/10',
      border: 'border-cyan-400/20'
    },
    {
      title: 'Total Income',
      value: totals.income,
      icon: TrendingUp,
      color: 'text-emerald-400',
      bg: 'bg-emerald-400/10',
      border: 'border-emerald-400/20'
    },
    {
      title: 'Total Expenses',
      value: totals.expenses,
      icon: TrendingDown,
      color: 'text-violet-400',
      bg: 'bg-violet-400/10',
      border: 'border-violet-400/20'
    }
  ];

  return (
    <div className="min-h-screen bg-[#080d1c] text-white">

      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-white/5 bg-[#0b1222] p-6 lg:flex">

        <div className="mb-12 flex items-center gap-3">
          <div className="rounded-xl bg-emerald-400/10 p-2.5">
            <Wallet className="text-emerald-400" size={24} />
          </div>

          <h1 className="text-xl font-bold">
            Finance<span className="text-emerald-400">Flow</span>
          </h1>
        </div>

        <nav className="space-y-2">
          <div className="flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-emerald-400">
            <LayoutDashboard size={19} />
            <span className="text-sm font-medium">Dashboard</span>
          </div>
        </nav>

        <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="truncate text-sm font-semibold">
            {user?.name || 'User'}
          </p>

          <p className="mt-1 truncate text-xs text-slate-500">
            {user?.email}
          </p>

          <button
            onClick={handleLogout}
            className="mt-5 flex w-full items-center gap-2 text-sm text-slate-400 transition hover:text-red-400"
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:pl-64">

        {/* Header */}
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-white/5 bg-[#080d1c]/90 px-5 py-5 backdrop-blur-xl sm:px-8">

          <div>
            <h2 className="text-xl font-semibold sm:text-2xl">
              Dashboard
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Your financial overview at a glance.
            </p>
          </div>

          <div className="flex items-center gap-3">

            <button
              onClick={() => setShowAddTransaction(true)}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-4 py-2.5 text-sm font-semibold text-[#07111b] transition hover:brightness-110"
            >
              <Plus size={18} />
              <span className="hidden sm:inline">
                Add Transaction
              </span>
            </button>

            <button
              onClick={fetchTransactions}
              aria-label="Refresh transactions"
              className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-slate-400 transition hover:text-emerald-400"
            >
              <RefreshCw size={18} />
            </button>

            <div className="hidden h-10 w-10 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10 font-semibold text-emerald-400 sm:flex">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>

            <button
              onClick={handleLogout}
              aria-label="Sign out"
              className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-slate-400 hover:text-red-400 lg:hidden"
            >
              <LogOut size={18} />
            </button>

          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8">

          {/* Welcome */}
          <section>
            <p className="text-sm text-slate-400">
              Welcome back,
            </p>

            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
              {user?.name || 'User'} 👋
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Here's how your finances are looking.
            </p>
          </section>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
            >
              {error}
            </div>
          )}

          {/* Summary Cards */}
          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className={`rounded-2xl border ${stat.border} bg-white/[0.035] p-6 shadow-xl shadow-black/10 backdrop-blur-xl transition hover:-translate-y-1 hover:bg-white/[0.055]`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-400">
                      {stat.title}
                    </p>

                    <div className={`rounded-xl ${stat.bg} p-3`}>
                      <Icon size={21} className={stat.color} />
                    </div>
                  </div>

                  <h3 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
                    {loading ? '...' : formatCurrency(stat.value)}
                  </h3>

                  <p className="mt-2 text-xs text-slate-500">
                    Based on your recorded transactions
                  </p>
                </div>
              );
            })}

          </section>

          {/* Monthly Budget */}
          <BudgetCard />

          {/* Financial Activity Chart */}
          <section className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#111b30]/95 to-[#0b1222]/95 p-5 shadow-2xl shadow-black/20 sm:p-7">
            <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee]" />
                  <h3 className="text-lg font-semibold tracking-tight">Financial Activity</h3>
                </div>
                <p className="mt-1.5 text-sm text-slate-400">
                  Track how your income and spending change over time
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-emerald-300">Income</span>
                <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-violet-300">Expenses</span>
              </div>
            </div>

            {chartData.length === 0 ? (
              <div className="flex h-72 items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 text-center text-sm text-slate-500">
                Add transactions to see your financial activity.
              </div>
            ) : (
              <div className="h-72 w-full sm:h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 12, left: 2, bottom: 0 }}>
                    <defs>
                      <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#34d399" stopOpacity={0.32} />
                        <stop offset="95%" stopColor="#34d399" stopOpacity={0.015} />
                      </linearGradient>
                      <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#a78bfa" stopOpacity={0.015} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#ffffff10" vertical={false} strokeDasharray="4 6" />
                    <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={false} dy={10} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={formatCompactCurrency} width={58} />
                    <Tooltip
                      cursor={{ stroke: '#94a3b8', strokeDasharray: '4 4', strokeOpacity: 0.35 }}
                      contentStyle={{ backgroundColor: '#101a2d', border: '1px solid #ffffff1c', borderRadius: '14px', boxShadow: '0 12px 32px #0008', color: '#fff', padding: '10px 14px' }}
                      labelStyle={{ color: '#cbd5e1', fontWeight: 600, marginBottom: 6 }}
                      itemStyle={{ color: '#e2e8f0', fontSize: 12, paddingTop: 3 }}
                      formatter={(value) => formatCurrency(value)}
                    />
                    <Area type="monotone" dataKey="income" name="Income" stroke="#34d399" fill="url(#incomeGradient)" strokeWidth={3} activeDot={{ r: 5, strokeWidth: 0 }} dot={false} />
                    <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#a78bfa" fill="url(#expenseGradient)" strokeWidth={3} activeDot={{ r: 5, strokeWidth: 0 }} dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          {/* Expense Breakdown and Monthly Comparison */}
          <section className="grid gap-6 xl:grid-cols-2">
            {/* Category-wise Expense Donut */}
            <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#111b30]/95 to-[#0b1222]/95 p-5 shadow-2xl shadow-black/20 sm:p-7">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">Expense Breakdown</h3>
                  <p className="mt-1.5 text-sm text-slate-400">Your spending by category</p>
                </div>
                <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-xs font-medium text-violet-300">By category</span>
              </div>

              {expenseCategoryData.length === 0 ? (
                <div className="flex h-72 items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 text-center text-sm text-slate-500">
                  Add expense transactions to see your category breakdown.
                </div>
              ) : (
                <div className="grid min-h-[18rem] grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(130px,0.8fr)]">
                  <div className="relative mx-auto h-64 w-full max-w-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={expenseCategoryData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius="64%"
                          outerRadius="88%"
                          paddingAngle={3}
                          cornerRadius={5}
                          stroke="none"
                        >
                          {expenseCategoryData.map((entry, index) => (
                            <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value, name) => [formatCurrency(value), name]}
                          contentStyle={{ backgroundColor: '#101a2d', border: '1px solid #ffffff1c', borderRadius: '14px', boxShadow: '0 12px 32px #0008', color: '#fff', padding: '10px 14px' }}
                          itemStyle={{ color: '#e2e8f0', fontSize: 12 }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">Total spent</span>
                      <span className="mt-1 max-w-[145px] truncate text-xl font-bold tracking-tight text-white">{formatCompactCurrency(totals.expenses)}</span>
                      <span className="mt-1 text-[11px] text-slate-500">{expenseCategoryData.length} categories</span>
                    </div>
                  </div>
                  <div className="space-y-3 px-1 pb-2 sm:pr-1">
                    {expenseCategoryData.slice(0, 7).map((entry, index) => {
                      const percentage = totals.expenses > 0 ? (entry.value / totals.expenses) * 100 : 0;
                      return (
                        <div key={entry.name} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-3 text-xs">
                            <div className="flex min-w-0 items-center gap-2">
                              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: chartColors[index % chartColors.length] }} />
                              <span className="truncate text-slate-300">{entry.name}</span>
                            </div>
                            <span className="shrink-0 font-medium tabular-nums text-slate-400">{percentage.toFixed(0)}%</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                            <div className="h-full rounded-full" style={{ width: `${percentage}%`, backgroundColor: chartColors[index % chartColors.length] }} />
                          </div>
                          <p className="text-right text-[11px] tabular-nums text-slate-500">{formatCurrency(entry.value)}</p>
                        </div>
                      );
                    })}
                    {expenseCategoryData.length > 7 && (
                      <p className="pt-1 text-[11px] text-slate-500">+ {expenseCategoryData.length - 7} more categories shown in chart</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Monthly Income vs Expense Bar Chart */}
            <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#111b30]/95 to-[#0b1222]/95 p-5 shadow-2xl shadow-black/20 sm:p-7">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">Monthly Comparison</h3>
                  <p className="mt-1.5 text-sm text-slate-400">Income versus expenses across recent months</p>
                </div>
                <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-xs font-medium text-cyan-300">6 months</span>
              </div>

              {chartData.length === 0 ? (
                <div className="flex h-72 items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 text-center text-sm text-slate-500">
                  Add transactions to see your monthly comparison.
                </div>
              ) : (
                <div className="h-72 w-full sm:h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 12, right: 8, left: 2, bottom: 4 }} barGap={7}>
                      <CartesianGrid stroke="#ffffff10" vertical={false} strokeDasharray="4 6" />
                      <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={false} dy={10} />
                      <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={formatCompactCurrency} width={58} />
                      <Tooltip
                        cursor={{ fill: '#ffffff08' }}
                        formatter={(value) => formatCurrency(value)}
                        contentStyle={{ backgroundColor: '#101a2d', border: '1px solid #ffffff1c', borderRadius: '14px', boxShadow: '0 12px 32px #0008', color: '#fff', padding: '10px 14px' }}
                        labelStyle={{ color: '#cbd5e1', fontWeight: 600, marginBottom: 6 }}
                        itemStyle={{ color: '#e2e8f0', fontSize: 12, paddingTop: 3 }}
                      />
                      <Legend verticalAlign="bottom" height={34} iconType="circle" iconSize={8} formatter={(value) => <span className="ml-1 text-xs text-slate-400">{value === 'income' ? 'Income' : 'Expenses'}</span>} />
                      <Bar dataKey="income" name="income" fill="#34d399" radius={[6, 6, 2, 2]} maxBarSize={30} />
                      <Bar dataKey="expenses" name="expenses" fill="#a78bfa" radius={[6, 6, 2, 2]} maxBarSize={30} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </section>

          {/* Transactions Section */}
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] shadow-xl shadow-black/10">

            <div className="border-b border-white/5 p-5 sm:p-7">

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold">
                    Transactions
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Search and manage your financial activity
                  </p>
                </div>

                <span className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-400">
                  {filteredTransactions.length} results
                </span>
              </div>

              {/* Search */}
              <div className="relative mt-6">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by title, category or description..."
                  className="w-full rounded-xl border border-white/10 bg-[#0b1222] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400/40"
                />
              </div>

              {/* Filters */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

                {/* Type Filter */}
                <div>
                  <label className="mb-2 block text-xs font-medium text-slate-400">
                    Transaction Type
                  </label>

                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#0b1222] px-3 py-3 text-sm text-slate-200 outline-none focus:border-emerald-400/40"
                  >
                    <option value="all">All Transactions</option>
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                  </select>
                </div>

                {/* Category Filter */}
                <div>
                  <label className="mb-2 block text-xs font-medium text-slate-400">
                    Category
                  </label>

                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#0b1222] px-3 py-3 text-sm text-slate-200 outline-none focus:border-emerald-400/40"
                  >
                    <option value="all">All Categories</option>

                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date Filter */}
                <div>
                  <label className="mb-2 block text-xs font-medium text-slate-400">
                    Transaction Date
                  </label>

                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#0b1222] px-3 py-3 text-sm text-slate-200 outline-none [color-scheme:dark] focus:border-emerald-400/40"
                  />
                </div>

                {/* Reset Filters */}
                <div className="flex flex-col justify-end">
                  <label className="mb-2 block text-xs font-medium text-slate-400">
                    Reset
                  </label>

                  <button
                    type="button"
                    onClick={clearFilters}
                    disabled={!hasActiveFilters}
                    className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-300 transition hover:border-red-400/30 hover:bg-red-400/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <X size={16} />
                    Clear Filters
                  </button>
                </div>

              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                <Filter size={14} />
                <span>
                  {hasActiveFilters
                    ? 'Filters are currently applied.'
                    : 'Showing all your transactions.'}
                </span>
              </div>

            </div>

            {/* Transaction Results */}
            {loading ? (
              <div className="p-10 text-center text-sm text-slate-500">
                Loading transactions...
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="p-10 text-center">

                <Wallet
                  size={30}
                  className="mx-auto text-slate-600"
                />

                <p className="mt-3 font-medium text-slate-300">
                  {transactions.length === 0
                    ? 'No transactions yet'
                    : 'No matching transactions'}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {transactions.length === 0
                    ? 'Your transactions will appear here once you add them.'
                    : 'Try changing your search or filters.'}
                </p>

                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="mt-4 text-sm font-medium text-emerald-400 hover:text-emerald-300"
                  >
                    Clear all filters
                  </button>
                )}

              </div>
            ) : (
              <div className="divide-y divide-white/5">

                {filteredTransactions.map((transaction) => {
                  const isIncome = transaction.type === 'income';
                  const isDeleting =
                    deletingTransactionId === transaction._id;

                  return (
                    <div
                      key={transaction._id}
                      className="flex items-center justify-between gap-3 px-5 py-4 transition hover:bg-white/[0.025] sm:px-7"
                    >

                      <div className="flex min-w-0 items-center gap-3">

                        <div
                          className={`rounded-xl p-3 ${
                            isIncome
                              ? 'bg-emerald-400/10 text-emerald-400'
                              : 'bg-violet-400/10 text-violet-400'
                          }`}
                        >
                          {isIncome ? (
                            <ArrowDownRight size={20} />
                          ) : (
                            <ArrowUpRight size={20} />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-200">
                            {transaction.title}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {transaction.category} · {formatDate(transaction.date)}
                          </p>
                        </div>

                      </div>

                      <div className="flex shrink-0 items-center gap-2 sm:gap-3">

                        <p
                          className={`text-sm font-semibold ${
                            isIncome
                              ? 'text-emerald-400'
                              : 'text-violet-400'
                          }`}
                        >
                          {isIncome ? '+' : '-'}
                          {formatCurrency(transaction.amount)}
                        </p>

                        {/* Edit Button */}
                        <button
                          type="button"
                          onClick={() => setEditingTransaction(transaction)}
                          aria-label={`Edit ${transaction.title}`}
                          className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-emerald-400/30 hover:bg-emerald-400/10 hover:text-emerald-400"
                        >
                          <Pencil size={16} />
                        </button>

                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => handleDeleteTransaction(transaction)}
                          disabled={isDeleting}
                          aria-label={`Delete ${transaction.title}`}
                          title="Delete transaction"
                          className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-red-400/30 hover:bg-red-400/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isDeleting ? (
                            <RefreshCw
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>

                      </div>

                    </div>
                  );
                })}

              </div>
            )}

          </section>

          {/* Mobile Logout */}
          <div className="pb-4 text-center lg:hidden">
            <button
              onClick={handleLogout}
              className="text-sm text-slate-500 transition hover:text-red-400"
            >
              Sign out
            </button>
          </div>

        </div>

        {/* Add Transaction Modal */}
        {showAddTransaction && (
          <AddTransaction
            onClose={() => setShowAddTransaction(false)}
            onSuccess={fetchTransactions}
          />
        )}

        {/* Edit Transaction Modal */}
        {editingTransaction && (
          <EditTransaction
            transaction={editingTransaction}
            onClose={() => setEditingTransaction(null)}
            onSuccess={fetchTransactions}
          />
        )}

      </main>
    </div>
  );
}

export default Dashboard;
