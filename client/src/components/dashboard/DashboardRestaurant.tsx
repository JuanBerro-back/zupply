import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  ShoppingCart,
  AlertTriangle,
  Users,
  TrendingUp,
  ArrowUpRight,
  Sparkles,
  Package,
  PlusCircle,
  FilePlus,
  RefreshCw
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { api } from '../../lib/api';
import { formatCOP, formatDate, getOrderStatusBadge, getInventoryStatusBadge } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

interface DashboardRestaurantProps {
  onNavigate: (tab: string) => void;
}

export const DashboardRestaurant: React.FC<DashboardRestaurantProps> = ({ onNavigate }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchSummary = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard/summary');
      setData(res);
    } catch (error) {
      console.error('Error fetching dashboard summary:', error);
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
        <p className="text-sm font-medium text-slate-500">Cargando métricas de Rancho Grande BGA...</p>
      </div>
    );
  }

  const COLORS = ['#10b981', '#0284c7', '#8b5cf6', '#f59e0b', '#ec4899'];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Panel Ejecutivo
            </span>
            <span className="text-xs text-slate-400">Bucaramanga, Santander</span>
          </div>
          <h2 className="text-2xl font-extrabold text-white mt-1">
            {data.restaurant_name}
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            NIT: {data.nit} • Control operativo en tiempo real e inteligencia logística.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="bg-slate-800/80 border-slate-700 text-white hover:bg-slate-700"
            onClick={fetchSummary}
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1" />
            Actualizar
          </Button>
          <Button
            size="sm"
            className="bg-emerald-500 hover:bg-emerald-600 text-white"
            onClick={() => onNavigate('ia')}
          >
            <Sparkles className="w-3.5 h-3.5 mr-1" />
            Zupply IA
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Ventas del Día */}
        <Card className="border-l-4 border-l-emerald-500">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Facturación de Hoy</span>
              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-2">
              <p className="text-2xl font-extrabold text-slate-900">{formatCOP(data.today_revenue)}</p>
              <p className="text-xs font-medium text-emerald-600 flex items-center gap-1 mt-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+14.2% vs semana anterior</span>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* KPI 2: Pedidos Activos */}
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Pedidos Activos B2B</span>
              <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                <ShoppingCart className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-2">
              <p className="text-2xl font-extrabold text-slate-900">{data.active_orders_count}</p>
              <p className="text-xs font-medium text-slate-500 mt-1">
                De {data.total_orders} pedidos totales
              </p>
            </div>
          </CardContent>
        </Card>

        {/* KPI 3: Stock Crítico */}
        <Card className="border-l-4 border-l-rose-500">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Alertas Stock Crítico</span>
              <div className="p-2 rounded-xl bg-rose-100 text-rose-700">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-2">
              <p className="text-2xl font-extrabold text-rose-600">{data.critical_stock_count}</p>
              <p className="text-xs font-medium text-rose-500 mt-1">
                Requieren reabastecimiento urgente
              </p>
            </div>
          </CardContent>
        </Card>

        {/* KPI 4: Proveedores Activos */}
        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Proveedores Aliados</span>
              <div className="p-2 rounded-xl bg-purple-100 text-purple-700">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-2">
              <p className="text-2xl font-extrabold text-slate-900">{data.active_suppliers_count}</p>
              <p className="text-xs font-medium text-slate-500 mt-1">
                En Bucaramanga y área metro
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Revenue Flow Area Chart */}
        <Card className="lg:col-span-8">
          <CardHeader>
            <div>
              <CardTitle>Flujo de Ingresos vs Egresos Semanales</CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">Comportamiento financiero en Pesos Colombianos (COP)</p>
            </div>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
              Semana Actual
            </span>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.revenue_chart} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorEgresos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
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
                  <Area type="monotone" dataKey="ingresos" name="Ingresos" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorIngresos)" />
                  <Area type="monotone" dataKey="egresos" name="Egresos" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorEgresos)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Categories Bar Chart */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Insumos por Categoría</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('inventario')}>
              Ver Todo
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.category_distribution} layout="vertical" margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} width={65} />
                  <Tooltip
                    formatter={(val: any) => [`${val}% de stock`, 'Proporción']}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.5rem', color: '#fff' }}
                  />
                  <Bar dataKey="value" name="Distribución" radius={[0, 6, 6, 0]}>
                    {data.category_distribution.map((_: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grid: Critical Alerts & Top Suppliers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Critical Stock Alert Table */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-500" />
              <CardTitle>Alertas de Inventario & Control FEFO</CardTitle>
            </div>
            <Button variant="outline" size="sm" onClick={() => onNavigate('inventario')}>
              Gestionar Stock
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-600 uppercase font-semibold">
                  <tr>
                    <th className="px-4 py-3">Insumo</th>
                    <th className="px-4 py-3">Stock Actual</th>
                    <th className="px-4 py-3">Mínimo</th>
                    <th className="px-4 py-3">Caducidad (FEFO)</th>
                    <th className="px-4 py-3">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.critical_stock_items.map((item: any) => {
                    const badge = getInventoryStatusBadge(item.stock_status);
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-4 py-3 font-bold text-slate-800 flex items-center gap-2">
                          <Package className="w-3.5 h-3.5 text-slate-400" />
                          {item.name}
                        </td>
                        <td className="px-4 py-3 font-semibold text-rose-600">
                          {item.current_stock} {item.unit}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {item.min_stock} {item.unit}
                        </td>
                        <td className="px-4 py-3 text-slate-600 font-mono">
                          {item.expiry_date || 'N/A'}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.bg}`}>
                            {badge.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Top Suppliers Directory */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600" />
              <CardTitle>Proveedores Destacados B2B</CardTitle>
            </div>
            <Button variant="outline" size="sm" onClick={() => onNavigate('proveedores')}>
              Catálogo
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.top_suppliers.map((supplier: any) => (
              <div
                key={supplier.id}
                className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-emerald-50/40 hover:border-emerald-200 transition-all flex items-center justify-between"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{supplier.name}</h4>
                  <p className="text-[11px] text-slate-500">{supplier.category} • {supplier.city}</p>
                  <p className="text-[10px] text-emerald-600 font-medium">{supplier.phone}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-lg text-xs font-bold">
                    <span>★</span>
                    <span>{supplier.rating}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    {supplier.review_count} reseñas
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
