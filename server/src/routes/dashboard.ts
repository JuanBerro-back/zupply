import { Router, Response } from 'express';
import { memoryDb } from '../db';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/dashboard/summary
router.get('/summary', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  
  if (user.role_name === 'proveedor_admin' || user.role_name === 'domiciliario') {
    // Provider Dashboard Summary
    const supplierId = user.supplier_id || 1;
    const supplier = memoryDb.suppliers.find(s => s.id === supplierId);
    const supplierOrders = memoryDb.orders.filter(o => o.supplier_id === supplierId);
    const pendingOrders = supplierOrders.filter(o => ['nuevo', 'confirmado', 'preparando'].includes(o.status));
    const inRouteDeliveries = memoryDb.deliveries.filter(d => ['en_camino', 'asignado'].includes(d.status));
    const activeVehicles = memoryDb.vehicles.filter(v => v.supplier_id === supplierId && v.is_active);

    const totalSales = supplierOrders
      .filter(o => o.status !== 'cancelado')
      .reduce((acc, curr) => acc + Number(curr.total || 0), 0);

    const recentOrders = supplierOrders.slice(0, 5);

    // Sales by day (last 7 days mock series)
    const salesChart = [
      { day: 'Lun', sales: 1250000, orders: 4 },
      { day: 'Mar', sales: 1980000, orders: 7 },
      { day: 'Mie', sales: 2450000, orders: 9 },
      { day: 'Jue', sales: 2100000, orders: 8 },
      { day: 'Vie', sales: 3850000, orders: 14 },
      { day: 'Sab', sales: 4200000, orders: 16 },
      { day: 'Dom', sales: 3100000, orders: 11 }
    ];

    res.json({
      role: user.role_name,
      supplier_name: supplier?.name || 'Carnes El Paisa S.A.S',
      rating: supplier?.rating || 4.7,
      review_count: supplier?.review_count || 45,
      total_sales: totalSales,
      pending_orders_count: pendingOrders.length,
      in_route_count: inRouteDeliveries.length,
      active_vehicles_count: activeVehicles.length,
      recent_orders: recentOrders,
      sales_chart: salesChart
    });
    return;
  }

  // Restaurant Dashboard Summary (Admin, Gerente, Empleado)
  const restaurantId = user.restaurant_id || 1;
  const restaurant = memoryDb.restaurants.find(r => r.id === restaurantId);
  const orders = memoryDb.orders.filter(o => o.restaurant_id === restaurantId);
  const invoices = memoryDb.invoices.filter(i => i.restaurant_id === restaurantId);
  const inventory = memoryDb.inventory.filter(i => i.restaurant_id === restaurantId && i.is_active);

  const todayRevenue = invoices.reduce((acc, curr) => acc + Number(curr.total || 0), 0);
  const criticalStockItems = inventory.filter(i => i.stock_status === 'critical' || i.current_stock <= i.min_stock);
  const lowStockItems = inventory.filter(i => i.stock_status === 'low' && i.current_stock > i.min_stock);

  // Weekly Revenue Chart
  const revenueChart = [
    { day: 'Lun', ingresos: 1450000, egresos: 850000 },
    { day: 'Mar', ingresos: 1890000, egresos: 920000 },
    { day: 'Mie', ingresos: 2150000, egresos: 1200000 },
    { day: 'Jue', ingresos: 1980000, egresos: 780000 },
    { day: 'Vie', ingresos: 3450000, egresos: 1950000 },
    { day: 'Sab', ingresos: 4890000, egresos: 2400000 },
    { day: 'Dom', ingresos: 3950000, egresos: 1600000 }
  ];

  // Category Distribution Chart
  const inventoryCategoryDistribution = [
    { name: 'Res', count: inventory.filter(i => i.category === 'Res').length, value: 45 },
    { name: 'Pollo', count: inventory.filter(i => i.category === 'Pollo').length, value: 25 },
    { name: 'Cerdo', count: inventory.filter(i => i.category === 'Cerdo').length, value: 15 },
    { name: 'Lácteos', count: inventory.filter(i => i.category === 'Lácteos').length, value: 10 },
    { name: 'Mariscos', count: inventory.filter(i => i.category === 'Mariscos').length, value: 5 }
  ];

  res.json({
    role: user.role_name,
    restaurant_name: restaurant?.name || 'Rancho Grande BGA',
    nit: restaurant?.nit || '900123456-7',
    today_revenue: todayRevenue,
    total_orders: orders.length,
    active_orders_count: orders.filter(o => !['entregado', 'cancelado'].includes(o.status)).length,
    critical_stock_count: criticalStockItems.length,
    low_stock_count: lowStockItems.length,
    total_inventory_items: inventory.length,
    active_suppliers_count: memoryDb.suppliers.filter(s => s.is_active).length,
    critical_stock_items: criticalStockItems.slice(0, 5),
    recent_orders: orders.slice(0, 5),
    top_suppliers: memoryDb.suppliers.slice(0, 4),
    revenue_chart: revenueChart,
    category_distribution: inventoryCategoryDistribution
  });
});

export default router;
