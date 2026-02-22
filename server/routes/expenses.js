const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .post(expenseController.addExpense);

router.get('/trip/:tripId', expenseController.getExpensesByTrip);
router.get('/analytics/:tripId', expenseController.getExpenseAnalytics);

router.route('/:id')
  .put(expenseController.updateExpense)
  .delete(expenseController.deleteExpense);

module.exports = router;
