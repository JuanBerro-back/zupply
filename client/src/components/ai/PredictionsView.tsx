import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Clock,
  ShoppingCart,
  RefreshCw,
  Zap,
  ArrowRight
} from 'lucide-react';
import { api } from '../../lib/api';
import { InventoryPrediction } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

interface PredictionsViewProps {
  onNavigateToOrders: () => void;
}

export const PredictionsView: React.FC<PredictionsViewProps> = ({ onNavigateToOrders }) => {
  const [predictions, setPredictions] = useState<InventoryPrediction[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPredictions = async () => {
    setLoading(true);
    try {
      const data = await api.get<{ predictions: InventoryPrediction[] }>('/inventory/predictions');
      setPredictions(data.predictions);
    } catch (error) {
      console.error('Error fetching predictions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-emerald-600" />
            <span>Predicciones de Demanda & Abastecimiento Inteligente</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Algoritmo predictivo de Zupply IA basado en el flujo de ventas histórico de Rancho Grande BGA.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchPredictions}>
            <RefreshCw className="w-3.5 h-3.5 mr-1" />
            Recalcular IA
          </Button>

          <Button size="sm" onClick={onNavigateToOrders}>
            <ShoppingCart className="w-4 h-4 mr-1" />
            Crear Pedido Sugerido
          </Button>
        </div>
      </div>

      {/* Predictions Table / Cards */}
      <Card>
        <CardHeader className="bg-slate-50/70 border-b border-slate-200">
          <CardTitle className="text-sm flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>Sugerencias de Reabastecimiento Automático</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="py-16 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
              <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
              <span className="text-xs">Ejecutando modelo predictivo...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold uppercase border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3.5">Insumo</th>
                    <th className="px-5 py-3.5 text-center">Stock Actual</th>
                    <th className="px-5 py-3.5 text-center">Consumo Diario</th>
                    <th className="px-5 py-3.5 text-center">Días Restantes</th>
                    <th className="px-5 py-3.5 text-center">Tendencia IA</th>
                    <th className="px-5 py-3.5 text-center">Urgencia</th>
                    <th className="px-5 py-3.5 text-right">Compra Sugerida</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {predictions.map(item => (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-4 font-bold text-slate-900">
                        {item.item_name}
                      </td>
                      <td className="px-5 py-4 text-center font-mono font-semibold text-slate-700">
                        {item.current_stock} {item.unit}
                      </td>
                      <td className="px-5 py-4 text-center text-slate-500">
                        ~{item.avg_daily_usage} {item.unit}/día
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span
                          className={`font-black font-mono ${
                            item.days_remaining <= 2
                              ? 'text-rose-600'
                              : item.days_remaining <= 5
                              ? 'text-amber-600'
                              : 'text-emerald-700'
                          }`}
                        >
                          {item.days_remaining} días
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            item.trend === 'increasing'
                              ? 'bg-purple-100 text-purple-800'
                              : item.trend === 'decreasing'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {item.trend === 'increasing' ? '▲ Alta Demanda' : item.trend === 'decreasing' ? '▼ Baja Demanda' : '● Estable'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            item.urgency === 'high'
                              ? 'bg-rose-100 text-rose-800 border-rose-200'
                              : item.urgency === 'medium'
                              ? 'bg-amber-100 text-amber-800 border-amber-200'
                              : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {item.urgency === 'high' ? 'Urgente' : item.urgency === 'medium' ? 'Moderada' : 'Baja'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right font-extrabold text-emerald-700 font-mono text-sm">
                        + {item.recommended_order_qty} {item.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
