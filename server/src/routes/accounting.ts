import { Router, Response } from 'express';
import { memoryDb } from '../db';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';
import { AccountingTransaction } from '../types';

const router = Router();

// GET /api/accounting/transactions
router.get('/transactions', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const restaurantId = user.restaurant_id || 1;
  const { type, category, startDate, endDate } = req.query;

  let list = memoryDb.accounting_transactions.filter(t => t.restaurant_id === restaurantId);

  if (type) {
    list = list.filter(t => t.type === type);
  }

  if (category) {
    list = list.filter(t => t.category.toLowerCase() === String(category).toLowerCase());
  }

  if (startDate) {
    list = list.filter(t => t.transaction_date >= String(startDate));
  }

  if (endDate) {
    list = list.filter(t => t.transaction_date <= String(endDate));
  }

  list.sort((a, b) => new Date(b.transaction_date).getTime() - new Date(a.transaction_date).getTime());

  res.json(list);
});

// GET /api/accounting/summary
router.get('/summary', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const restaurantId = user.restaurant_id || 1;

  const transactions = memoryDb.accounting_transactions.filter(t => t.restaurant_id === restaurantId);

  const totalIngresos = transactions
    .filter(t => t.type === 'ingreso')
    .reduce((acc, curr) => acc + Number(curr.amount || 0), 0);

  const totalEgresos = transactions
    .filter(t => t.type === 'egreso')
    .reduce((acc, curr) => acc + Number(curr.amount || 0), 0);

  const balanceNeto = totalIngresos - totalEgresos;

  // Breakdown by category
  const categories: { [cat: string]: number } = {};
  transactions.forEach(t => {
    const cat = t.category || 'Otros';
    categories[cat] = (categories[cat] || 0) + Number(t.amount);
  });

  res.json({
    total_ingresos: totalIngresos,
    total_egresos: totalEgresos,
    balance_neto: balanceNeto,
    transactions_count: transactions.length,
    category_breakdown: categories
  });
});

// POST /api/accounting/transactions
router.post('/transactions', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { type, amount, description, category, payment_method, transaction_date } = req.body;

  if (!type || !amount || !description) {
    res.status(400).json({ error: 'Tipo, monto y descripción son requeridos' });
    return;
  }

  const user = req.user!;
  const restaurantId = user.restaurant_id || 1;

  const newTx: AccountingTransaction = {
    id: memoryDb.accounting_transactions.length + 1,
    restaurant_id: restaurantId,
    type,
    amount: Number(amount),
    description,
    category: category || (type === 'ingreso' ? 'Ventas' : 'Operativos'),
    payment_method: payment_method || 'Efectivo',
    transaction_date: transaction_date || new Date().toISOString().split('T')[0],
    created_by: user.id,
    created_at: new Date().toISOString()
  };

  memoryDb.accounting_transactions.unshift(newTx);
  res.status(201).json(newTx);
});

export default router;
