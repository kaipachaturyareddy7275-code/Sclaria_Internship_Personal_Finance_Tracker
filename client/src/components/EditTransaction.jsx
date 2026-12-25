
import { useState } from 'react';
import { X, Save } from 'lucide-react';
import API from '../services/api';

const categories = {
  income: [
    'Salary',
    'Freelance',
    'Business',
    'Investment',
    'Gift',
    'Other'
  ],
  expense: [
    'Food',
    'Shopping',
    'Transport',
    'Bills',
    'Entertainment',
    'Healthcare',
    'Education',
    'Travel',
    'Other'
  ]
};

function EditTransaction({ transaction, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    title: transaction.title || '',
    amount: transaction.amount || '',
    type: transaction.type || 'expense',
    category: transaction.category || 'Food',
    date: transaction.date
      ? new Date(transaction.date).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0],
    description: transaction.description || ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleTypeChange = (type) => {
    setFormData((previous) => ({
      ...previous,
      type,
      category: categories[type][0]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (
      !formData.title.trim() ||
      !formData.amount ||
      !formData.category ||
      !formData.date
    ) {
      setError('Please fill in all required fields.');
      return;
    }

    if (
      !Number.isFinite(Number(formData.amount)) ||
      Number(formData.amount) <= 0
    ) {
      setError('Enter a valid amount greater than zero.');
      return;
    }

    try {
      setLoading(true);

      await API.put(`/transactions/${transaction._id}`, {
        ...formData,
        title: formData.title.trim(),
        amount: Number(formData.amount)
      });

      await onSuccess();
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update transaction. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">

      <div className="my-auto w-full max-w-lg rounded-2xl border border-white/10 bg-[#111a2d] p-6 shadow-2xl sm:p-8">

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">

          <div>
            <h2 className="text-xl font-bold text-white">
              Edit Transaction
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Update your transaction details.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <X size={20} />
          </button>

        </div>

        {/* Income / Expense */}
        <div className="mb-6 grid grid-cols-2 gap-3">

          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={`rounded-xl border py-3 text-sm font-semibold transition ${
              formData.type === 'income'
                ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-400'
                : 'border-white/10 text-slate-400 hover:bg-white/5'
            }`}
          >
            Income
          </button>

          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`rounded-xl border py-3 text-sm font-semibold transition ${
              formData.type === 'expense'
                ? 'border-violet-400/40 bg-violet-400/10 text-violet-400'
                : 'border-white/10 text-slate-400 hover:bg-white/5'
            }`}
          >
            Expense
          </button>

        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Title */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Title *
            </label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Monthly Salary"
              required
              className="w-full rounded-xl border border-white/10 bg-[#080d1c] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400/50"
            />
          </div>

          {/* Amount */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Amount (₹) *
            </label>

            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="Enter amount"
              min="0.01"
              step="0.01"
              required
              className="w-full rounded-xl border border-white/10 bg-[#080d1c] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400/50"
            />
          </div>

          {/* Category */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Category *
            </label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-white/10 bg-[#080d1c] px-4 py-3 text-sm text-white outline-none focus:border-emerald-400/50"
            >
              {categories[formData.type].map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Date *
            </label>

            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-white/10 bg-[#080d1c] px-4 py-3 text-sm text-white outline-none focus:border-emerald-400/50"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Description
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Add a note (optional)"
              rows={3}
              className="w-full resize-none rounded-xl border border-white/10 bg-[#080d1c] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-400/50"
            />
          </div>

          {/* Error */}
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
            >
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 rounded-xl border border-white/10 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 py-3 text-sm font-bold text-[#07111b] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={17} />
              {loading ? 'Saving...' : 'Save Changes'}
            </button>

          </div>

        </form>

      </div>
    </div>
  );
}

export default EditTransaction;
