
import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';

// CREATE TRANSACTION
export const createTransaction = async (req, res) => {
  try {
    const {
      title,
      amount,
      type,
      category,
      date,
      description
    } = req.body;

    if (!title || !amount || !type || !category) {
      return res.status(400).json({
        message: 'Please provide all required fields'
      });
    }

    const transaction = await Transaction.create({
      user: req.user._id,
      title,
      amount,
      type,
      category,
      date,
      description
    });

    res.status(201).json({
      message: 'Transaction created successfully',
      transaction
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};

// GET ALL TRANSACTIONS
export const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      user: req.user._id
    }).sort({ date: -1 });

    res.status(200).json({
      count: transactions.length,
      transactions
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch transactions'
    });
  }
};

// UPDATE TRANSACTION
export const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid transaction ID'
      });
    }

    const allowedFields = [
      'title',
      'amount',
      'type',
      'category',
      'date',
      'description'
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: 'No valid fields provided for update'
      });
    }

    const transaction = await Transaction.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!transaction) {
      return res.status(404).json({
        message: 'Transaction not found'
      });
    }

    res.status(200).json({
      message: 'Transaction updated successfully',
      transaction
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};

// DELETE TRANSACTION
export const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid transaction ID'
      });
    }

    const transaction = await Transaction.findOneAndDelete({
      _id: id,
      user: req.user._id
    });

    if (!transaction) {
      return res.status(404).json({
        message: 'Transaction not found'
      });
    }

    res.status(200).json({
      message: 'Transaction deleted successfully'
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to delete transaction'
    });
  }
};
