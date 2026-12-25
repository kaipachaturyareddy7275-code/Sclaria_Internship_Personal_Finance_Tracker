
import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    title: {
      type: String,
      required: [true, 'Transaction title is required'],
      trim: true,
      maxlength: 100
    },

    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than zero']
    },

    type: {
      type: String,
      enum: ['income', 'expense'],
      required: true
    },

    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true
    },

    date: {
      type: Date,
      default: Date.now
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Helps retrieve a user's transactions efficiently
transactionSchema.index({ user: 1, date: -1 });

const Transaction = mongoose.model(
  'Transaction',
  transactionSchema
);

export default Transaction;

