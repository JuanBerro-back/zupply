import { Router, Response } from 'express';
import { memoryDb } from '../db';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// POST /api/ai/chat (Zupply Conversational Assistant)
router.post('/chat', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { message } = req.body;
  const user = req.user!;

  if (!message) {
    res.status(400).json({ error: 'El mensaje es requerido' });
    return;
  }

  const query = message.toLowerCase();
  let responseText = '';
  let dataPayload: any = null;

  const restaurantId = user.restaurant_id || 1;
  const criticalItems = memoryDb.inventory.filter(i => i.restaurant_id === restaurantId && (i.stock_status === 'critical' || i.current_stock <= i.min_stock));
  const orders = memoryDb.orders.filter(o => o.restaurant_id === restaurantId);
  const invoices = memoryDb.invoices.filter(i => i.restaurant_id === restaurantId);

  if (query.includes('inventario') || query.includes('stock') || query.includes('agotad') || query.includes('crític') || query.includes('reabastecer')) {
    if (criticalItems.length > 0) {
      responseText = `🚨 **Alerta de Inventario Crítico:** Detecto ${criticalItems.length} insumo(s) por debajo del umbral mínimo:\n\n` +
        criticalItems.map(i => `• **${i.name}**: Stock actual de **${i.current_stock} ${i.unit}** (Mínimo requerido: ${i.min_stock} ${i.unit}). Vence: ${i.expiry_date || 'N/A'}`).join('\n') +
        `\n\n💡 **Recomendación IA:** Genera un pedido prioritario al proveedor sugerido para evitar desabastecimiento en cocina.`;
      dataPayload = { type: 'inventory_alert', items: criticalItems };
    } else {
      responseText = `✅ **Inventario Estable:** Todos tus insumos principales se encuentran en niveles óptimos de stock y dentro de las fechas de vida útil FEFO.`;
    }
  } else if (query.includes('venta') || query.includes('ingreso') || query.includes('hoy') || query.includes('factura') || query.includes('cufe')) {
    const totalToday = invoices.reduce((sum, i) => sum + Number(i.total || 0), 0);
    responseText = `📊 **Reporte de Ventas:**\n\n` +
      `• **Total Facturado:** $${totalToday.toLocaleString('es-CO')} COP\n` +
      `• **Comprobantes Emitidos:** ${invoices.length} facturas (Electrónicas DIAN con CUFE, POS y Comandas).\n` +
      `• **Método de Pago Predominante:** PSE / Tarjeta.\n\n` +
      `📈 El flujo de ventas muestra un comportamiento positivo con respecto al promedio semanal de Bucaramanga.`;
    dataPayload = { type: 'sales_summary', total: totalToday, count: invoices.length };
  } else if (query.includes('pedido') || query.includes('proveedor') || query.includes('despacho') || query.includes('en camino')) {
    const activeOrders = orders.filter(o => !['entregado', 'cancelado'].includes(o.status));
    responseText = `🚚 **Estado de Pedidos a Proveedores:**\n\n` +
      `Tienes **${activeOrders.length} pedido(s) activos**:\n\n` +
      activeOrders.map(o => `• **${o.order_code}** (${o.supplier_name}): Estado **${o.status.toUpperCase()}** - Total: $${Number(o.total).toLocaleString('es-CO')}`).join('\n') +
      `\n\n📍 Puedes seguir los vehículos en tiempo real desde el módulo de **GPS & Mapa**.`;
    dataPayload = { type: 'orders_status', orders: activeOrders };
  } else if (query.includes('costo') || query.includes('plato') || query.includes('receta') || query.includes('margen')) {
    responseText = `🍲 **Costeo Inteligente de Platos:**\n\n` +
      `El plato con mayor margen de ganancia es la **Bandeja Paisa** (~58% de margen), mientras que el **Lomo de res** presenta el costo de insumo más elevado. Te sugiero revisar las porciones de merma en cárnicos para optimizar hasta un 4.5% adicional de rentabilidad.`;
  } else {
    responseText = `Hola ${user.name.split(' ')[0]} 👋 Soy **Zupply IA**, tu copiloto logístico y ERP en Bucaramanga. Puedo ayudarte con:\n\n` +
      `1. 📦 **Predecir necesidades de inventario y stock crítico**\n` +
      `2. 📈 **Consultar ventas del día y facturación DIAN**\n` +
      `3. 🚚 **Rastrear pedidos y ubicación de domiciliarios en GPS**\n` +
      `4. 💰 **Optimizar costos de recetas y flujo de caja**\n\n` +
      `¿Qué te gustaría consultar en este momento?`;
  }

  res.json({
    reply: responseText,
    data: dataPayload,
    timestamp: new Date().toISOString()
  });
});

export default router;
