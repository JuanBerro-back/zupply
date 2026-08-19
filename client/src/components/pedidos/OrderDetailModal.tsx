import React from 'react';
import { Package, Truck, CheckCircle, Clock, MapPin, AlertCircle } from 'lucide-react';
import { Order, OrderStatus } from '../../types';
import { formatCOP, formatDate, getOrderStatusBadge } from '../../lib/utils';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

interface OrderDetailModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (orderId: number, newStatus: OrderStatus) => void;
  userRole: string;
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  order,
  isOpen,
  onClose,
  onUpdateStatus,
  userRole
}) => {
  if (!order) return null;

  const badge = getOrderStatusBadge(order.status);

  const statuses: { key: OrderStatus; label: string }[] = [
    { key: 'nuevo', label: 'Nuevo' },
    { key: 'confirmado', label: 'Confirmado' },
    { key: 'preparando', label: 'Preparando' },
    { key: 'despachado', label: 'Despachado' },
    { key: 'en_camino', label: 'En Camino' },
    { key: 'entregado', label: 'Entregado' }
  ];

  const currentIdx = statuses.findIndex(s => s.key === order.status);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Detalle de Pedido: ${order.order_code}`} maxWidth="2xl">
      <div className="space-y-6">
        {/* Header Info */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs text-slate-500 block">Proveedor Asignado</span>
            <h3 className="text-base font-bold text-slate-900">{order.supplier_name}</h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Restaurante: <span className="font-semibold">{order.restaurant_name}</span>
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-500 block">Estado Actual</span>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border mt-0.5 ${badge.bg}`}>
              {badge.label}
            </span>
          </div>
        </div>

        {/* Lifecycle Stepper / Timeline */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Línea de Vida del Pedido
          </h4>
          <div className="grid grid-cols-6 gap-1 text-center">
            {statuses.map((s, idx) => {
              const isCompleted = idx <= currentIdx && order.status !== 'cancelado';
              const isCurrent = idx === currentIdx;

              return (
                <div key={s.key} className="flex flex-col items-center">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                      isCurrent
                        ? 'bg-emerald-600 border-emerald-600 text-white ring-4 ring-emerald-100'
                        : isCompleted
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-800'
                        : 'bg-slate-100 border-slate-300 text-slate-400'
                    }`}
                  >
                    {isCompleted && !isCurrent ? '✓' : idx + 1}
                  </div>
                  <span
                    className={`text-[10px] mt-1 font-semibold truncate w-full ${
                      isCurrent ? 'text-emerald-700 font-bold' : isCompleted ? 'text-slate-800' : 'text-slate-400'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Items List */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Productos Solicitados ({(order.items || []).length})
          </h4>
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100/80 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-3">Producto</th>
                  <th className="p-3 text-center">Cantidad</th>
                  <th className="p-3 text-right">Precio Unitario</th>
                  <th className="p-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(order.items || []).map(item => (
                  <tr key={item.id}>
                    <td className="p-3 font-semibold text-slate-800">{item.name}</td>
                    <td className="p-3 text-center text-slate-700 font-medium">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="p-3 text-right text-slate-600">{formatCOP(item.unit_price)}</td>
                    <td className="p-3 text-right font-bold text-slate-900">{formatCOP(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 border-t border-slate-200 font-bold">
                <tr>
                  <td colSpan={3} className="p-3 text-right text-slate-700">Total Pedido:</td>
                  <td className="p-3 text-right text-base text-emerald-700">{formatCOP(order.total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Delivery & Notes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-1.5 font-bold text-slate-700 mb-1">
              <MapPin className="w-4 h-4 text-slate-500" />
              <span>Dirección de Entrega</span>
            </div>
            <p className="text-slate-600">{order.delivery_address}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-1.5 font-bold text-slate-700 mb-1">
              <Clock className="w-4 h-4 text-slate-500" />
              <span>Fecha de Registro</span>
            </div>
            <p className="text-slate-600">{formatDate(order.created_at)}</p>
          </div>
        </div>

        {/* Status Transition Actions */}
        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Avanzar Estado:</span>
            {order.status === 'nuevo' && (
              <Button
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
                onClick={() => onUpdateStatus(order.id, 'confirmado')}
              >
                Confirmar Pedido
              </Button>
            )}
            {order.status === 'confirmado' && (
              <Button
                size="sm"
                className="bg-amber-600 hover:bg-amber-700 text-white"
                onClick={() => onUpdateStatus(order.id, 'preparando')}
              >
                Iniciar Preparación
              </Button>
            )}
            {order.status === 'preparando' && (
              <Button
                size="sm"
                className="bg-purple-600 hover:bg-purple-700 text-white"
                onClick={() => onUpdateStatus(order.id, 'despachado')}
              >
                Despachar
              </Button>
            )}
            {order.status === 'despachado' && (
              <Button
                size="sm"
                className="bg-sky-600 hover:bg-sky-700 text-white"
                onClick={() => onUpdateStatus(order.id, 'en_camino')}
              >
                Iniciar Ruta GPS
              </Button>
            )}
            {order.status === 'en_camino' && (
              <Button
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                onClick={() => onUpdateStatus(order.id, 'entregado')}
              >
                Marcar Entregado
              </Button>
            )}
          </div>

          <Button variant="outline" size="sm" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </div>
    </Modal>
  );
};
