import mongoose from 'mongoose';
import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';

// CREATE OR UPDATE MONTHLY BUDGET
export const setBudget = async (req, res) => {
  try {
    const { amount, month } = req.body;

    if (!amount || !month) {
      return res.status(400).json({
        message: 'Please provide budget amount and month'
      });
    }

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return res.status(400).json({
        message: 'Invalid month format. Use YYYY-MM'
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({
        message: 'Budget amount must be greater than zero'
      });
    }

    const budget = await Budget.findOneAndUpdate(
      {
        user: req.user._id,
        month
      },
      {
        amount: Number(amount)
      },
      {
        upsert: true,
        returnDocument: 'after',
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    res.status(200).json({
      message: 'Monthly budget saved successfully',
      budget
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};

// GET MONTHLY BUDGET AND EXPENSE SUMMARY
export const getBudget = async (req, res) => {
  try {
    const { month } = req.query;

    if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return res.status(400).json({
        message: 'Provide a valid month in YYYY-MM format'
      });
    }

    const budget = await Budget.findOne({
      user: req.user._id,
      month
    });

    const startDate = new Date(`${month}-01T00:00:00.000Z`);
    const [year, monthNumber] = month.split('-').map(Number);
    const endDate = new Date(Date.UTC(year, monthNumber, 1));

    const expenseResult = await Transaction.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user._id),
          type: 'expense',
          date: {
            $gte: startDate,
            $lt: endDate
          }
        }
      },
      {
        $group: {
          _id: null,
          totalExpenses: { $sum: '$amount' }
        }
      }
    ]);

    const totalExpenses = expenseResult[0]?.totalExpenses || 0;
    const budgetAmount = budget?.amount || 0;
    const remaining = budgetAmount - totalExpenses;

    const percentageUsed = budgetAmount > 0
      ? (totalExpenses / budgetAmount) * 100
      : 0;

    res.status(200).json({
      budget,
      summary: {
        budgetAmount,
        totalExpenses,
        remaining,
        percentageUsed: Number(percentageUsed.toFixed(2)),
        status: budgetAmount === 0
          ? 'not_set'
          : percentageUsed >= 100
            ? 'exceeded'
            : percentageUsed >= 80
              ? 'warning'
              : 'safe'
      }
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch monthly budget',
      error: error.message
    });
  }
};