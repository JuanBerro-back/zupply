import { Router, Response } from 'express';
import { memoryDb } from '../db';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';
import { InventoryPrediction } from '../types';

const router = Router();

// GET /api/inventory/predictions (AI Demand & Stock Forecasting)
router.get('/', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const restaurantId = user.restaurant_id || 1;

  const inventory = memoryDb.inventory.filter(i => i.restaurant_id === restaurantId && i.is_active);

  const predictions: InventoryPrediction[] = inventory.map(item => {
    const dailyUsage = Number(item.avg_daily_usage) || 1;
    const currentStock = Number(item.current_stock);
    const minStock = Number(item.min_stock);

    const daysRemaining = Math.max(0, Number((currentStock / dailyUsage).toFixed(1)));

    let urgency: 'high' | 'medium' | 'low' = 'low';
    if (daysRemaining <= 2 || currentStock <= minStock) {
      urgency = 'high';
    } else if (daysRemaining <= 5 || currentStock <= minStock * 1.5) {
      urgency = 'medium';
    }

    // Suggested replenishment for 7-10 days
    const recommendedQty = Math.round(dailyUsage * 7 + (minStock - currentStock > 0 ? (minStock - currentStock) : 0));

    let trend: 'increasing' | 'decreasing' | 'stable' = 'stable';
    if (dailyUsage >= 20) trend = 'increasing';
    else if (dailyUsage <= 5) trend = 'decreasing';

    return {
      id: item.id,
      item_name: item.name,
      restaurant_id: item.restaurant_id,
      current_stock: currentStock,
      min_stock: minStock,
      avg_daily_usage: dailyUsage,
      unit: item.unit,
      expiry_date: item.expiry_date,
      urgency,
      recommended_order_qty: Math.max(recommendedQty, 5),
      trend,
      days_remaining: daysRemaining
    };
  });

  // Sort by urgency (high first)
  const urgencyWeight = { high: 1, medium: 2, low: 3 };
  predictions.sort((a, b) => urgencyWeight[a.urgency] - urgencyWeight[b.urgency]);

  res.json({
    generated_at: new Date().toISOString(),
    total_analyzed: predictions.length,
    high_urgency_count: predictions.filter(p => p.urgency === 'high').length,
    predictions
  });
});

export default router;
