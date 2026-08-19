import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  RefreshCw,
  Calendar,
  Wallet,
  PieChart
} from 'lucide-react';
import { api } from '../../lib/api';
import { AccountingTransaction } from '../../types';
import { formatCOP, formatDate } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { AddTransactionModal } from './AddTransactionModal';

export const ContabilidadModule: React.FC = () => {
  const [transactions, setTransactions] = useState<AccountingTransaction[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchAccounting = async () => {
    setLoading(true);
    try {
      const [txs, sum] = await Promise.all([
        api.get<AccountingTransaction[]>('/accounting/transactions'),
        api.get('/accounting/summary')
      ]);
      setTransactions(txs);
      setSummary(sum);
    } catch (error) {
      console.error('Error fetching accounting data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounting();
  }, []);

  const filteredTransactions = transactions.filter(t => {
    if (typeFilter === 'all') return true;
    return t.type === typeFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-emerald-600" />
            <span>Flujo de Caja & Contabilidad</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Registro y balance de ingresos y egresos de Rancho Grande BGA.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchAccounting}>
            <RefreshCw className="w-3.5 h-3.5 mr-1" />
            Refrescar
          </Button>

          <Button size="sm" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />
            Registrar Movimiento
          </Button>
        </div>
      </div>

      {/* Financial KPIs */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="border-l-4 border-l-emerald-500">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">Ingresos Totales</span>
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                  <ArrowUpRight className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-2">
                <p className="text-2xl font-extrabold text-emerald-700">{formatCOP(summary.total_ingresos)}</p>
                <p className="text-xs text-slate-500 mt-1">Facturas y cobros registrados</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-rose-500">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">Egresos Totales</span>
                <div className="p-2 rounded-xl bg-rose-100 text-rose-700">
                  <ArrowDownRight className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-2">
                <p className="text-2xl font-extrabold text-rose-600">{formatCOP(summary.total_egresos)}</p>
                <p className="text-xs text-slate-500 mt-1">Compras a proveedores y gastos</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-sky-500">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">Balance Neto en Caja</span>
                <div className="p-2 rounded-xl bg-sky-100 text-sky-700">
                  <Wallet className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-2">
                <p className={`text-2xl font-black ${summary.balance_neto >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                  {formatCOP(summary.balance_neto)}
                </p>
                <p className="text-xs text-slate-500 mt-1">Flujo disponible</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setTypeFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            typeFilter === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Todos los movimientos ({transactions.length})
        </button>
        <button
          onClick={() => setTypeFilter('ingreso')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            typeFilter === 'ingreso' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Ingresos ({transactions.filter(t => t.type === 'ingreso').length})
        </button>
        <button
          onClick={() => setTypeFilter('egreso')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            typeFilter === 'egreso' ? 'bg-rose-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Egresos ({transactions.filter(t => t.type === 'egreso').length})
        </button>
      </div>

      {/* Transactions Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="py-16 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
              <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
              <span className="text-xs">Cargando movimientos contables...</span>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <DollarSign className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-600">No hay movimientos registrados</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-600 font-semibold uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Fecha</th>
                    <th className="px-5 py-3.5">Tipo</th>
                    <th className="px-5 py-3.5">Concepto / Descripción</th>
                    <th className="px-5 py-3.5">Categoría</th>
                    <th className="px-5 py-3.5">Medio de Pago</th>
                    <th className="px-5 py-3.5 text-right">Monto COP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTransactions.map(tx => (
                    <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-4 font-mono text-[11px] text-slate-500">
                        {tx.transaction_date}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            tx.type === 'ingreso'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                              : 'bg-rose-100 text-rose-800 border-rose-200'
                          }`}
                        >
                          {tx.type === 'ingreso' ? '+ Ingreso' : '- Egreso'}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-bold text-slate-800">
                        {tx.description}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {tx.category}
                      </td>
                      <td className="px-5 py-4 text-slate-500">
                        {tx.payment_method || 'Efectivo'}
                      </td>
                      <td className="px-5 py-4 text-right font-black text-sm">
                        <span className={tx.type === 'ingreso' ? 'text-emerald-700' : 'text-rose-600'}>
                          {tx.type === 'ingreso' ? '+' : '-'} {formatCOP(tx.amount)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Modal */}
      <AddTransactionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onTransactionAdded={fetchAccounting}
      />
    </div>
  );
};
