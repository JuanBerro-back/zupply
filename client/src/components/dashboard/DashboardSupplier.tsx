import React, { useState, useEffect } from 'react';
import {
  Truck,
  ShoppingCart,
  DollarSign,
  Star,
  MapPin,
  RefreshCw,
  Clock,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { api } from '../../lib/api';
import { formatCOP, formatDate, getOrderStatusBadge } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

interface DashboardSupplierProps {
  onNavigate: (tab: string) => void;
}

export const DashboardSupplier: React.FC<DashboardSupplierProps> = ({ onNavigate }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchSummary = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard/summary');
      setData(res);
    } catch (error) {
      console.error('Error fetching supplier summary:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  if (loading || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">Cargando métricas de proveedor...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Panel Mayorista B2B
            </span>
            <span className="text-xs text-slate-400">Bucaramanga, Santander</span>
          </div>
          <h2 className="text-2xl font-extrabold text-white mt-1">
            {data.supplier_name}
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Recepción de pedidos mayoristas, control de flota de reparto y trazabilidad en vivo.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
            onClick={() => onNavigate('gps')}
          >
            <MapPin className="w-3.5 h-3.5 mr-1" />
            Monitoreo GPS
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="bg-slate-800/80 border-slate-700 text-white hover:bg-slate-700"
            onClick={() => onNavigate('logistica')}
          >
            <Truck className="w-3.5 h-3.5 mr-1" />
            Consola Logística
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Ventas Totales */}
        <Card className="border-l-4 border-l-indigo-500">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Facturación B2B</span>
              <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-2">
              <p className="text-2xl font-extrabold text-slate-900">{formatCOP(data.total_sales)}</p>
              <p className="text-xs font-medium text-indigo-600 mt-1">
                Restaurantes clientes
              </p>
            </div>
          </CardContent>
        </Card>

        {/* KPI 2: Pedidos por Despachar */}
        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Por Despachar</span>
              <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-2">
              <p className="text-2xl font-extrabold text-amber-600">{data.pending_orders_count}</p>
              <p className="text-xs font-medium text-slate-500 mt-1">
                Pendientes de preparación
              </p>
            </div>
          </CardContent>
        </Card>

        {/* KPI 3: Envíos en Ruta */}
        <Card className="border-l-4 border-l-sky-500">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Envíos en Ruta</span>
              <div className="p-2 rounded-xl bg-sky-100 text-sky-700">
                <Truck className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-2">
              <p className="text-2xl font-extrabold text-sky-600">{data.in_route_count}</p>
              <p className="text-xs font-medium text-slate-500 mt-1">
                Con seguimiento GPS activo
              </p>
            </div>
          </CardContent>
        </Card>

        {/* KPI 4: Calificación B2B */}
        <Card className="border-l-4 border-l-emerald-500">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Calificación Proveedor</span>
              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                <Star className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-2">
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-extrabold text-slate-900">{data.rating}</span>
                <span className="text-amber-500 text-lg">★</span>
              </div>
              <p className="text-xs font-medium text-slate-500 mt-1">
                Basado en {data.review_count} calificaciones
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sales Chart */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Ventas B2B Semanales</CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">Facturación y volumen de pedidos despachados</p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.sales_chart} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} />
                  <YAxis
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={(val) => `$${(val / 1000000).toFixed(1)}M`}
                  />
                  <Tooltip
                    formatter={(val: any) => formatCOP(val)}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.5rem', color: '#fff' }}
                  />
                  <Bar dataKey="sales" name="Ventas COP" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Recent Orders List */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Últimos Pedidos Recibidos</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('pedidos')}>
              Ver Todos
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.recent_orders.map((order: any) => {
              const badge = getOrderStatusBadge(order.status);
              return (
                <div
                  key={order.id}
                  className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-indigo-50/30 transition-all flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900">{order.order_code}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.bg}`}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">{order.restaurant_name}</p>
                    <p className="text-[10px] text-slate-400">{formatDate(order.created_at)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-extrabold text-slate-800">{formatCOP(order.total)}</p>
                    <span className="text-[10px] text-indigo-600 font-medium">
                      {(order.items || []).length} ítems
                    </span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
