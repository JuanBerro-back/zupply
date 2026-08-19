import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Eye,
  Truck,
  CheckCircle2,
  Clock,
  ArrowUpDown
} from 'lucide-react';
import { api } from '../../lib/api';
import { Order, OrderStatus } from '../../types';
import { formatCOP, formatDate, getOrderStatusBadge } from '../../lib/utils';
import { useAuth } from '../../hooks/useAuth';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { CreateOrderModal } from './CreateOrderModal';
import { OrderDetailModal } from './OrderDetailModal';

export const PedidosList: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await api.get<Order[]>('/orders');
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId: number, newStatus: OrderStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      fetchOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch =
      order.order_code.toLowerCase().includes(search.toLowerCase()) ||
      (order.supplier_name && order.supplier_name.toLowerCase().includes(search.toLowerCase())) ||
      (order.restaurant_name && order.restaurant_name.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const isRestaurant = user?.role_name !== 'proveedor_admin' && user?.role_name !== 'domiciliario';

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-emerald-600" />
            <span>Gestión de Pedidos B2B</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isRestaurant ? 'Pedidos emitidos a proveedores de Bucaramanga' : 'Pedidos mayoristas recibidos para despacho'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchOrders}>
            <RefreshCw className="w-3.5 h-3.5 mr-1" />
            Refrescar
          </Button>

          {isRestaurant && (
            <Button size="sm" onClick={() => setIsCreateModalOpen(true)}>
              <Plus className="w-4 h-4 mr-1" />
              Nuevo Pedido a Proveedor
            </Button>
          )}
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por código (ZIA-101), proveedor o restaurante..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:ring-2 focus:ring-emerald-500 w-full sm:w-48 font-medium"
          >
            <option value="all">Todos los estados</option>
            <option value="nuevo">Nuevos</option>
            <option value="confirmado">Confirmados</option>
            <option value="preparando">En Preparación</option>
            <option value="despachado">Despachados</option>
            <option value="en_camino">En Camino (GPS)</option>
            <option value="entregado">Entregados</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="py-16 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
              <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
              <span className="text-xs">Cargando pedidos...</span>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <ShoppingCart className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-600">No se encontraron pedidos</p>
              <p className="text-xs text-slate-400 mt-1">Prueba cambiando los filtros de búsqueda.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-600 font-semibold uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Código</th>
                    <th className="px-5 py-3.5">Entidad</th>
                    <th className="px-5 py-3.5">Ítems</th>
                    <th className="px-5 py-3.5">Total COP</th>
                    <th className="px-5 py-3.5">Fecha</th>
                    <th className="px-5 py-3.5">Estado Ciclo</th>
                    <th className="px-5 py-3.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map(order => {
                    const badge = getOrderStatusBadge(order.status);
                    return (
                      <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-5 py-4 font-extrabold text-slate-900 font-mono">
                          {order.order_code}
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-bold text-slate-800">
                            {isRestaurant ? order.supplier_name : order.restaurant_name}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate max-w-xs">{order.delivery_address}</p>
                        </td>
                        <td className="px-5 py-4 text-slate-600 font-medium">
                          {(order.items || []).length} productos
                        </td>
                        <td className="px-5 py-4 font-black text-slate-900 text-sm">
                          {formatCOP(order.total)}
                        </td>
                        <td className="px-5 py-4 text-slate-500 font-mono text-[11px]">
                          {formatDate(order.created_at)}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badge.bg}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedOrder(order)}
                            className="h-7 text-xs px-2.5"
                          >
                            <Eye className="w-3.5 h-3.5 mr-1 text-slate-500" />
                            Ver Detalle
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <CreateOrderModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onOrderCreated={fetchOrders}
      />

      <OrderDetailModal
        order={selectedOrder}
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onUpdateStatus={handleUpdateStatus}
        userRole={user?.role_name || 'admin'}
      />
    </div>
  );
};
