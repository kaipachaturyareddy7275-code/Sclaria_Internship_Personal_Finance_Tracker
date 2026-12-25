
import express from 'express';

import {
  createTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction
} from '../controllers/transactionController.js';

import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// All transaction routes require authentication
router.use(protect);

// Create transaction
router.post('/', createTransaction);

// Get all transactions
router.get('/', getTransactions);

// Update transaction
router.put('/:id', updateTransaction);

// Delete transaction
router.delete('/:id', deleteTransaction);

export default router;
