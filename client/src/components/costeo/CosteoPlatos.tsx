import React, { useState, useEffect } from 'react';
import {
  UtensilsCrossed,
  Plus,
  TrendingUp,
  Percent,
  RefreshCw,
  Layers,
  Sparkles,
  DollarSign
} from 'lucide-react';
import { api } from '../../lib/api';
import { MenuProduct } from '../../types';
import { formatCOP } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { AddPlateModal } from './AddPlateModal';

export const CosteoPlatos: React.FC = () => {
  const [dishes, setDishes] = useState<MenuProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchMenu = async () => {
    setLoading(true);
    try {
      const data = await api.get<MenuProduct[]>('/menu');
      setDishes(data);
    } catch (error) {
      console.error('Error fetching menu recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <UtensilsCrossed className="w-6 h-6 text-emerald-600" />
            <span>Escandallos & Costeo de Platos</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cálculo dinámico de costo por porción, % de merma en cárnicos y margen bruto de ganancia sobre el PVP.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchMenu}>
            <RefreshCw className="w-3.5 h-3.5 mr-1" />
            Refrescar
          </Button>

          <Button size="sm" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />
            Nuevo Plato / Receta
          </Button>
        </div>
      </div>

      {/* Dishes Cards Grid */}
      {loading ? (
        <div className="py-16 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
          <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
          <span className="text-xs">Cargando recetas y escandallos...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {dishes.map(dish => {
            const cost = Number(dish.calculated_cost || 0);
            const price = Number(dish.price || 0);
            const margin = Number(dish.margin_pct || 0);
            const profit = price - cost;

            return (
              <Card key={dish.id} className="border border-slate-200 shadow-xs hover:border-emerald-300 transition-all">
                <CardHeader className="bg-slate-50/70 pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                      {dish.category}
                    </span>
                    <CardTitle className="text-base mt-2">{dish.name}</CardTitle>
                    <p className="text-xs text-slate-500 line-clamp-1">{dish.description}</p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-semibold text-slate-400 block">PVP Venta</span>
                    <span className="text-lg font-black text-slate-900">{formatCOP(dish.price)}</span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 pt-4">
                  {/* Financial Metrics Bar */}
                  <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                    <div>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase block">Costo Porción</span>
                      <span className="text-sm font-extrabold text-rose-600 font-mono">{formatCOP(cost)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase block">Ganancia Bruta</span>
                      <span className="text-sm font-extrabold text-emerald-600 font-mono">{formatCOP(profit)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase block">Margen %</span>
                      <span className={`text-sm font-black ${margin >= 50 ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {margin}%
                      </span>
                    </div>
                  </div>

                  {/* Recipe Ingredients Breakdown */}
                  <div>
                    <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-slate-400" />
                      <span>Ingredientes & Mermas</span>
                    </h4>

                    {(dish.recipes || []).length === 0 ? (
                      <p className="text-xs text-slate-400 italic">No hay ingredientes asociados aún.</p>
                    ) : (
                      <div className="space-y-1.5 border border-slate-100 rounded-lg p-2 bg-slate-50/50">
                        {dish.recipes!.map((rec, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs text-slate-700">
                            <div>
                              <span className="font-semibold">{rec.inventory_name}</span>
                              <span className="text-[11px] text-slate-400 ml-1">
                                ({rec.quantity} {rec.unit} • {rec.waste_pct}% merma)
                              </span>
                            </div>
                            <span className="font-mono text-slate-600 font-medium">
                              {formatCOP(rec.subtotal_cost)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add Modal */}
      <AddPlateModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onPlateAdded={fetchMenu}
      />
    </div>
  );
};
