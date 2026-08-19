import { Router, Response } from 'express';
import { memoryDb } from '../db';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';
import { Delivery } from '../types';

const router = Router();

// GET /api/deliveries
router.get('/', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const { status, vehicle_id } = req.query;

  let list = [...memoryDb.deliveries];

  if (user.role_name === 'domiciliario') {
    list = list.filter(d => d.driver_id === user.id || d.status === 'en_camino' || d.status === 'asignado');
  } else if (user.role_name === 'proveedor_admin') {
    const supId = user.supplier_id || 1;
    const supVehicles = memoryDb.vehicles.filter(v => v.supplier_id === supId).map(v => v.id);
    list = list.filter(d => d.vehicle_id && supVehicles.includes(d.vehicle_id));
  } else if (user.restaurant_id) {
    list = list.filter(d => d.restaurant_id === user.restaurant_id);
  }

  if (status) {
    list = list.filter(d => d.status === status);
  }

  if (vehicle_id) {
    list = list.filter(d => d.vehicle_id === Number(vehicle_id));
  }

  // Enrich with vehicle data
  const enriched = list.map(d => {
    const vehicle = memoryDb.vehicles.find(v => v.id === d.vehicle_id);
    return {
      ...d,
      vehicle
    };
  });

  res.json(enriched);
});

// POST /api/deliveries (Create delivery / dispatch)
router.post('/', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { order_id, vehicle_id, driver_id, scheduled_time, notes } = req.body;

  if (!order_id) {
    res.status(400).json({ error: 'order_id es obligatorio' });
    return;
  }

  const order = memoryDb.orders.find(o => o.id === Number(order_id));
  if (!order) {
    res.status(404).json({ error: 'Pedido no encontrado' });
    return;
  }

  const nextId = memoryDb.deliveries.length ? Math.max(...memoryDb.deliveries.map(d => d.id)) + 1 : 1;

  const newDelivery: Delivery = {
    id: nextId,
    delivery_code: `DESP-${8940 + nextId}`,
    order_id: order.id,
    vehicle_id: vehicle_id ? Number(vehicle_id) : 1,
    driver_id: driver_id ? Number(driver_id) : 5,
    restaurant_id: order.restaurant_id,
    restaurant_name: order.restaurant_name,
    delivery_address: order.delivery_address,
    dest_lat: 7.1198,
    dest_lng: -73.1114,
    status: 'asignado',
    scheduled_time: scheduled_time || new Date().toISOString(),
    notes: notes || order.notes,
    items: (order.items || []).map((it, idx) => ({
      id: idx + 1,
      delivery_id: nextId,
      product_name: it.name,
      quantity: it.quantity,
      unit: it.unit
    }))
  };

  memoryDb.deliveries.push(newDelivery);
  order.status = 'preparando';

  res.status(201).json(newDelivery);
});

// PATCH /api/deliveries/:id/status
router.patch('/:id/status', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);
  const { status } = req.body;

  const valid = ['asignado', 'en_camino', 'llegando', 'entregado', 'fallido'];
  if (!status || !valid.includes(status)) {
    res.status(400).json({ error: `Estado inválido. Opciones: ${valid.join(', ')}` });
    return;
  }

  const delivery = memoryDb.deliveries.find(d => d.id === id);
  if (!delivery) {
    res.status(404).json({ error: 'Despacho/Entrega no encontrada' });
    return;
  }

  delivery.status = status;

  if (status === 'entregado') {
    delivery.actual_delivery_time = new Date().toISOString();
    // Also update order
    const order = memoryDb.orders.find(o => o.id === delivery.order_id);
    if (order) {
      order.status = 'entregado';
      order.delivered_at = new Date().toISOString();
    }
  } else if (status === 'en_camino') {
    const order = memoryDb.orders.find(o => o.id === delivery.order_id);
    if (order) {
      order.status = 'en_camino';
    }
  }

  res.json({
    message: `Estado de entrega actualizado a ${status}`,
    delivery
  });
});

export default router;
