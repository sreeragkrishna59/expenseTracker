import express from 'express';
import { addExpense, getAnalytics, deleteExpense } from '../controllers/expenseController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, addExpense);
router.get('/analytics', protect, getAnalytics);
router.delete('/:id', protect, deleteExpense);

export default router;