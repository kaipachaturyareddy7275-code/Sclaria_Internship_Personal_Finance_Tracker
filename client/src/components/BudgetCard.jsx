
import { useEffect, useState } from 'react';
import {
  Wallet,
  Pencil,
  Check,
  X,
  AlertTriangle,
  TrendingUp
} from 'lucide-react';

import API from '../services/api';

function BudgetCard() {
  const getCurrentMonth = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  };

  const [month, setMonth] = useState(getCurrentMonth());
  const [budget, setBudget] = useState(null);
  const [summary, setSummary] = useState(null);

  const [amount, setAmount] = useState('');
  const [editing, setEditing] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchBudget = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await API.get('/budgets', {
        params: { month }
      });

      setBudget(response.data.budget);
      setSummary(response.data.summary);

      setAmount(
        response.data.budget?.amount?.toString() || ''
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load monthly budget.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudget();
  }, [month]);

  const handleSaveBudget = async (e) => {
    e.preventDefault();

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid budget greater than zero.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      await API.post('/budgets', {
        amount: numericAmount,
        month
      });

      setEditing(false);

      // Refresh budget information without clearing success message.
      const response = await API.get('/budgets', {
        params: { month }
      });

      setBudget(response.data.budget);
      setSummary(response.data.summary);
      setAmount(response.data.budget?.amount?.toString() || '');

      setSuccess('Monthly budget saved successfully!');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save monthly budget.'
      );
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value || 0);

  const percentage = summary?.percentageUsed || 0;
  const progress = Math.min(percentage, 100);
  const status = summary?.status || 'not_set';

  const progressColor =
    status === 'exceeded'
      ? 'bg-red-400'
      : status === 'warning'
        ? 'bg-amber-400'
        : 'bg-emerald-400';

  const statusText =
    status === 'exceeded'
      ? 'Budget exceeded'
      : status === 'warning'
        ? 'Approaching budget limit'
        : status === 'safe'
          ? 'Within budget'
          : 'Set your monthly budget';

  const statusColor =
    status === 'exceeded'
      ? 'text-red-400'
      : status === 'warning'
        ? 'text-amber-400'
        : 'text-emerald-400';

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 shadow-xl shadow-black/10 backdrop-blur-xl sm:p-7">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-cyan-400/10 p-3">
            <Wallet size={22} className="text-cyan-400" />
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              Monthly Budget
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Track your monthly spending limit
            </p>
          </div>
        </div>

        <input
          type="month"
          value={month}
          onChange={(e) => {
            setMonth(e.target.value);
            setSuccess('');
            setEditing(false);
          }}
          className="rounded-xl border border-white/10 bg-[#0b1222] px-3 py-2.5 text-sm text-slate-200 outline-none [color-scheme:dark] focus:border-cyan-400/40"
        />

      </div>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-400"
        >
          {error}
        </div>
      )}

      {/* Success message */}
      {success && (
        <div
          role="status"
          className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-sm text-emerald-400"
        >
          {success}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading budget information...
        </div>
      ) : (
        <>

          {/* Budget not set */}
          {!budget && !editing && (
            <div className="mt-7 rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-6 text-center">

              <Wallet
                size={30}
                className="mx-auto text-slate-500"
              />

              <h4 className="mt-3 font-semibold text-slate-200">
                No budget set for this month
              </h4>

              <p className="mt-2 text-sm text-slate-500">
                Set a spending limit to track your expenses.
              </p>

              <button
                type="button"
                onClick={() => {
                  setEditing(true);
                  setError('');
                }}
                className="mt-5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-2.5 text-sm font-semibold text-[#07111b] transition hover:brightness-110"
              >
                Set Monthly Budget
              </button>

            </div>
          )}

          {/* Budget form */}
          {editing && (
            <form
              onSubmit={handleSaveBudget}
              className="mt-7 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.04] p-5"
            >

              <label className="mb-2 block text-sm font-medium text-slate-300">
                Monthly spending limit (₹)
              </label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter your monthly budget"
                className="w-full rounded-xl border border-white/10 bg-[#0b1222] px-4 py-3 text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/40"
              />

              <div className="mt-4 flex flex-wrap gap-3">

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-2.5 text-sm font-semibold text-[#07111b] transition hover:brightness-110 disabled:opacity-50"
                >
                  <Check size={16} />
                  {saving ? 'Saving...' : 'Save Budget'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setError('');
                    setAmount(budget?.amount?.toString() || '');
                  }}
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl border border-white/10 px-5 py-2.5 text-sm text-slate-300 transition hover:bg-white/5"
                >
                  <X size={16} />
                  Cancel
                </button>

              </div>

            </form>
          )}

          {/* Existing budget summary */}
          {budget && summary && !editing && (
            <div className="mt-7">

              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <p className="text-sm text-slate-500">
                    Monthly Budget
                  </p>

                  <h2 className="mt-2 text-2xl font-bold text-white">
                    {formatCurrency(summary.budgetAmount)}
                  </h2>
                </div>

                <div>
                  <p className="text-sm text-slate-500">
                    Total Spent
                  </p>

                  <h2 className="mt-2 text-2xl font-bold text-violet-400">
                    {formatCurrency(summary.totalExpenses)}
                  </h2>
                </div>

              </div>

              {/* Budget progress */}
              <div className="mt-7">

                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">

                  <p className="text-sm font-medium text-slate-300">
                    Budget Usage
                  </p>

                  <p className={`text-sm font-semibold ${statusColor}`}>
                    {percentage.toFixed(1)}%
                  </p>

                </div>

                <div className="h-3 overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <span>₹0</span>
                  <span>{formatCurrency(summary.budgetAmount)}</span>
                </div>

              </div>

              {/* Remaining amount */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/5 bg-white/[0.025] p-4">

                <div>
                  <p className="text-xs text-slate-500">
                    {summary.remaining >= 0
                      ? 'Remaining Budget'
                      : 'Amount Over Budget'}
                  </p>

                  <h3
                    className={`mt-1 text-xl font-bold ${
                      summary.remaining >= 0
                        ? 'text-emerald-400'
                        : 'text-red-400'
                    }`}
                  >
                    {formatCurrency(Math.abs(summary.remaining))}
                  </h3>
                </div>

                <div className={`flex items-center gap-2 text-sm font-medium ${statusColor}`}>
                  {status === 'safe' ? (
                    <TrendingUp size={18} />
                  ) : (
                    <AlertTriangle size={18} />
                  )}

                  {statusText}
                </div>

              </div>

              {/* Warning alert */}
              {status === 'warning' && (
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm text-amber-300">

                  <AlertTriangle
                    size={19}
                    className="mt-0.5 shrink-0"
                  />

                  <p>
                    You've used at least 80% of your monthly budget.
                    Keep an eye on your remaining expenses.
                  </p>

                </div>
              )}

              {/* Exceeded alert */}
              {status === 'exceeded' && (
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-400">

                  <AlertTriangle
                    size={19}
                    className="mt-0.5 shrink-0"
                  />

                  <p>
                    Your monthly spending has exceeded your budget.
                    Review your expenses to stay on track.
                  </p>

                </div>
              )}

              {/* Edit budget */}
              <div className="mt-5 flex justify-end">

                <button
                  type="button"
                  onClick={() => {
                    setAmount(budget.amount.toString());
                    setEditing(true);
                    setError('');
                    setSuccess('');
                  }}
                  className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-400"
                >
                  <Pencil size={15} />
                  Edit Budget
                </button>

              </div>

            </div>
          )}

        </>
      )}

    </section>
  );
}

export default BudgetCard;
