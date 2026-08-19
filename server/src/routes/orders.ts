import { Router, Response } from 'express';
import { memoryDb } from '../db';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';
import { Order, OrderStatus } from '../types';

const router = Router();

// GET /api/orders
router.get('/', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { status, supplier_id, restaurant_id } = req.query;
  const user = req.user!;

  let list = [...memoryDb.orders];

  // Filter based on user role and context
  if (user.role_name === 'proveedor_admin' || user.role_name === 'domiciliario') {
    const supId = user.supplier_id || 1;
    list = list.filter(o => o.supplier_id === supId);
  } else if (user.restaurant_id) {
    list = list.filter(o => o.restaurant_id === user.restaurant_id);
  }

  if (status) {
    list = list.filter(o => o.status === status);
  }

  if (supplier_id) {
    list = list.filter(o => o.supplier_id === Number(supplier_id));
  }

  if (restaurant_id) {
    list = list.filter(o => o.restaurant_id === Number(restaurant_id));
  }

  // Sort descending by created_at
  list.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());

  res.json(list);
});

// GET /api/orders/:id
router.get('/:id', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);
  const order = memoryDb.orders.find(o => o.id === id);

  if (!order) {
    res.status(404).json({ error: 'Pedido no encontrado' });
    return;
  }

  res.json(order);
});

// POST /api/orders (Create order)
router.post('/', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { supplier_id, delivery_address, notes, items } = req.body;

  if (!supplier_id || !items || !Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'Proveedor e items son obligatorios para crear el pedido' });
    return;
  }

  const user = req.user!;
  const restaurantId = user.restaurant_id || req.body.restaurant_id || 1;
  const restaurant = memoryDb.restaurants.find(r => r.id === restaurantId);
  const supplier = memoryDb.suppliers.find(s => s.id === Number(supplier_id));

  const nextId = memoryDb.orders.length ? Math.max(...memoryDb.orders.map(o => o.id)) + 1 : 1;
  const orderCode = `ZIA-${100 + nextId}`;

  let total = 0;
  const formattedItems = items.map((item: any, idx: number) => {
    const qty = Number(item.quantity || 1);
    const price = Number(item.unit_price || item.price_per_unit || 0);
    const subtotal = qty * price;
    total += subtotal;

    return {
      id: idx + 1,
      order_id: nextId,
      product_id: item.product_id || null,
      name: item.name || 'Producto',
      quantity: qty,
      unit: item.unit || 'kg',
      unit_price: price,
      subtotal
    };
  });

  const newOrder: Order = {
    id: nextId,
    order_code: orderCode,
    restaurant_id: restaurantId,
    restaurant_name: restaurant?.name || 'Rancho Grande BGA',
    supplier_id: Number(supplier_id),
    supplier_name: supplier?.name || 'Proveedor B2B',
    status: 'nuevo',
    total,
    notes: notes || '',
    delivery_address: delivery_address || restaurant?.address || 'Bucaramanga',
    created_by: user.id,
    created_at: new Date().toISOString(),
    items: formattedItems
  };

  memoryDb.orders.unshift(newOrder);

  res.status(201).json(newOrder);
});

// PATCH /api/orders/:id/status (Lifecycle transitions)
router.patch('/:id/status', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);
  const { status } = req.body;

  const validStatuses: OrderStatus[] = ['nuevo', 'confirmado', 'preparando', 'despachado', 'en_camino', 'entregado', 'cancelado'];

  if (!status || !validStatuses.includes(status)) {
    res.status(400).json({ error: `Estado inválido. Opciones: ${validStatuses.join(', ')}` });
    return;
  }

  const order = memoryDb.orders.find(o => o.id === id);

  if (!order) {
    res.status(404).json({ error: 'Pedido no encontrado' });
    return;
  }

  order.status = status;

  if (status === 'confirmado') {
    order.confirmed_at = new Date().toISOString();
  } else if (status === 'despachado' || status === 'en_camino') {
    order.dispatched_at = new Date().toISOString();
    
    // Auto-create or link delivery if not present
    const existingDelivery = memoryDb.deliveries.find(d => d.order_id === order.id);
    if (!existingDelivery) {
      const nextDelivId = memoryDb.deliveries.length ? Math.max(...memoryDb.deliveries.map(d => d.id)) + 1 : 1;
      memoryDb.deliveries.push({
        id: nextDelivId,
        delivery_code: `DESP-${8900 + nextDelivId}`,
        order_id: order.id,
        vehicle_id: 1,
        driver_id: 5,
        restaurant_id: order.restaurant_id,
        restaurant_name: order.restaurant_name,
        delivery_address: order.delivery_address,
        dest_lat: 7.1198,
        dest_lng: -73.1114,
        status: status === 'en_camino' ? 'en_camino' : 'asignado',
        scheduled_time: new Date().toISOString(),
        items: (order.items || []).map((it, idx) => ({
          id: idx + 1,
          delivery_id: nextDelivId,
          product_name: it.name,
          quantity: it.quantity,
          unit: it.unit
        }))
      });
    }
  } else if (status === 'entregado') {
    order.delivered_at = new Date().toISOString();
    
    // Update inventory if order delivered
    if (order.items && order.items.length > 0) {
      order.items.forEach(item => {
        const invItem = memoryDb.inventory.find(i => 
          i.restaurant_id === order.restaurant_id && 
          i.name.toLowerCase().includes(item.name.toLowerCase().slice(0, 5))
        );
        if (invItem) {
          invItem.current_stock += item.quantity;
          invItem.stock_status = invItem.current_stock <= invItem.min_stock ? 'critical' : (invItem.current_stock <= invItem.min_stock * 1.5 ? 'low' : 'normal');
        }
      });
    }
  }

  res.json({
    message: `Estado actualizado a ${status}`,
    order
  });
});

export default router;
