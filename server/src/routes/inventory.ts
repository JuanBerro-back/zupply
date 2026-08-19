import { Router, Response } from 'express';
import { memoryDb } from '../db';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';
import { InventoryItem } from '../types';

const router = Router();

// GET /api/inventory
router.get('/', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const restaurantId = user.restaurant_id || 1;
  const { status, category, search } = req.query;

  let list = memoryDb.inventory.filter(i => i.restaurant_id === restaurantId && i.is_active);

  if (status) {
    list = list.filter(i => i.stock_status === status);
  }

  if (category) {
    list = list.filter(i => i.category.toLowerCase() === String(category).toLowerCase());
  }

  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter(i => i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q));
  }

  // Calculate dynamic status and supplier name
  const enriched = list.map(item => {
    const supplier = memoryDb.suppliers.find(s => s.id === item.supplier_id);
    let calculatedStatus: 'critical' | 'low' | 'normal' = 'normal';
    
    if (Number(item.current_stock) <= Number(item.min_stock)) {
      calculatedStatus = 'critical';
    } else if (Number(item.current_stock) <= Number(item.min_stock) * 1.5) {
      calculatedStatus = 'low';
    }

    return {
      ...item,
      stock_status: calculatedStatus,
      supplier_name: supplier?.name
    };
  });

  res.json(enriched);
});

// POST /api/inventory (Add inventory item)
router.post('/', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { name, category, unit, current_stock, min_stock, max_stock, avg_daily_usage, cost_per_unit, expiry_date, supplier_id } = req.body;

  if (!name || !category || current_stock === undefined || !min_stock) {
    res.status(400).json({ error: 'Nombre, categoría, stock actual y stock mínimo son requeridos' });
    return;
  }

  const user = req.user!;
  const restaurantId = user.restaurant_id || 1;
  const nextId = memoryDb.inventory.length ? Math.max(...memoryDb.inventory.map(i => i.id)) + 1 : 1;

  const currentStockNum = Number(current_stock);
  const minStockNum = Number(min_stock);
  const status: 'critical' | 'low' | 'normal' = currentStockNum <= minStockNum ? 'critical' : (currentStockNum <= minStockNum * 1.5 ? 'low' : 'normal');

  const newItem: InventoryItem = {
    id: nextId,
    restaurant_id: restaurantId,
    branch_id: user.branch_id || 1,
    name,
    category,
    unit: unit || 'kg',
    current_stock: currentStockNum,
    min_stock: minStockNum,
    max_stock: Number(max_stock) || minStockNum * 3,
    avg_daily_usage: Number(avg_daily_usage) || 5,
    cost_per_unit: Number(cost_per_unit) || 0,
    batch_date: new Date().toISOString().split('T')[0],
    expiry_date: expiry_date || '2026-08-30',
    stock_status: status,
    supplier_id: supplier_id ? Number(supplier_id) : null,
    is_active: 1
  };

  memoryDb.inventory.push(newItem);
  res.status(201).json(newItem);
});

// PATCH /api/inventory/:id
router.patch('/:id', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);
  const item = memoryDb.inventory.find(i => i.id === id);

  if (!item) {
    res.status(404).json({ error: 'Item de inventario no encontrado' });
    return;
  }

  Object.assign(item, req.body);

  if (item.current_stock !== undefined && item.min_stock !== undefined) {
    item.stock_status = Number(item.current_stock) <= Number(item.min_stock) 
      ? 'critical' 
      : (Number(item.current_stock) <= Number(item.min_stock) * 1.5 ? 'low' : 'normal');
  }

  res.json(item);
});

// DELETE /api/inventory/:id
router.delete('/:id', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);
  const index = memoryDb.inventory.findIndex(i => i.id === id);

  if (index === -1) {
    res.status(404).json({ error: 'Item no encontrado' });
    return;
  }

  memoryDb.inventory[index].is_active = 0;
  res.json({ message: 'Item de inventario eliminado correctamente' });
});

export default router;
