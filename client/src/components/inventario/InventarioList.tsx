import React, { useState, useEffect } from 'react';
import {
  Boxes,
  Plus,
  Search,
  AlertTriangle,
  RefreshCw,
  TrendingDown,
  Calendar,
  Layers,
  Sparkles,
  Edit2,
  Trash2
} from 'lucide-react';
import { api } from '../../lib/api';
import { InventoryItem } from '../../types';
import { formatCOP, getInventoryStatusBadge } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { AddInventoryModal } from './AddInventoryModal';

interface InventarioListProps {
  onOpenPredictions?: () => void;
}

export const InventarioList: React.FC<InventarioListProps> = ({ onOpenPredictions }) => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const data = await api.get<InventoryItem[]>('/inventory');
      setItems(data);
    } catch (error) {
      console.error('Error fetching inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Seguro que deseas eliminar este insumo del inventario?')) return;
    try {
      await api.delete(`/inventory/${id}`);
      fetchInventory();
    } catch (error) {
      console.error('Error deleting inventory item:', error);
    }
  };

  const filteredItems = items.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'all' || item.stock_status === statusFilter;
    const matchesCat = categoryFilter === 'all' || item.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCat;
  });

  const criticalCount = items.filter(i => i.stock_status === 'critical').length;
  const lowCount = items.filter(i => i.stock_status === 'low').length;

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Boxes className="w-6 h-6 text-emerald-600" />
            <span>Control de Inventario & FEFO</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Gestión de materias primas con rotación First Expired, First Out para cocina.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onOpenPredictions && (
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenPredictions}
              className="border-emerald-300 text-emerald-700 bg-emerald-50/50 hover:bg-emerald-100"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1 text-emerald-600" />
              Predicciones IA
            </Button>
          )}

          <Button size="sm" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />
            Agregar Insumo
          </Button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 rounded-lg bg-emerald-100 text-emerald-700">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Insumos Registrados</p>
            <p className="text-xl font-extrabold text-slate-900">{items.length} ítems</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 rounded-lg bg-amber-100 text-amber-700">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Stock Bajo (Precaución)</p>
            <p className="text-xl font-extrabold text-amber-600">{lowCount} insumos</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-rose-200 bg-rose-50/40 shadow-xs flex items-center gap-3">
          <div className="p-3 rounded-lg bg-rose-100 text-rose-700">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-rose-700">Stock Crítico (Urgente)</p>
            <p className="text-xl font-extrabold text-rose-600">{criticalCount} insumos</p>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar insumo (ej. Carne, Lomo, Tomate)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">Todas las categorías</option>
            <option value="Res">Res</option>
            <option value="Pollo">Pollo</option>
            <option value="Cerdo">Cerdo</option>
            <option value="Mariscos">Mariscos</option>
            <option value="Lácteos">Lácteos</option>
            <option value="Verduras">Verduras</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">Todos los niveles</option>
            <option value="critical">Crítico</option>
            <option value="low">Bajo</option>
            <option value="normal">Óptimo</option>
          </select>
        </div>
      </div>

      {/* Inventory Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="py-16 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
              <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
              <span className="text-xs">Cargando inventario...</span>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <Boxes className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-600">No hay insumos registrados con este criterio</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-600 font-semibold uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Insumo</th>
                    <th className="px-5 py-3.5">Categoría</th>
                    <th className="px-5 py-3.5 text-center">Stock Actual</th>
                    <th className="px-5 py-3.5 text-center">Mínimo</th>
                    <th className="px-5 py-3.5">Costo Unitario</th>
                    <th className="px-5 py-3.5">Caducidad FEFO</th>
                    <th className="px-5 py-3.5">Nivel</th>
                    <th className="px-5 py-3.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredItems.map(item => {
                    const badge = getInventoryStatusBadge(item.stock_status);
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-5 py-3.5 font-bold text-slate-900">
                          {item.name}
                          {item.supplier_name && (
                            <span className="block text-[10px] text-slate-400 font-normal">
                              Prov: {item.supplier_name}
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">{item.category}</td>
                        <td className="px-5 py-3.5 text-center font-extrabold text-slate-900">
                          <span className={item.stock_status === 'critical' ? 'text-rose-600' : ''}>
                            {item.current_stock} {item.unit}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-center text-slate-500">
                          {item.min_stock} {item.unit}
                        </td>
                        <td className="px-5 py-3.5 font-mono font-medium text-slate-700">
                          {formatCOP(item.cost_per_unit)}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-[11px] text-slate-600">
                          {item.expiry_date || '2026-08-30'}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badge.bg}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                            title="Eliminar insumo"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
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

      {/* Add Modal */}
      <AddInventoryModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onItemAdded={fetchInventory}
      />
    </div>
  );
};
