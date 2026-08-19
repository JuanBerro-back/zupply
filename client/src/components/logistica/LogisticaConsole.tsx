import React, { useState, useEffect } from 'react';
import {
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  RefreshCw,
  Navigation,
  CheckCircle,
  Package,
  AlertCircle
} from 'lucide-react';
import { api } from '../../lib/api';
import { Delivery, Vehicle } from '../../types';
import { formatDate } from '../../lib/utils';
import { useAuth } from '../../hooks/useAuth';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

export const LogisticaConsole: React.FC = () => {
  const { user } = useAuth();
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDeliveries = async () => {
    setLoading(true);
    try {
      const [delData, vehData] = await Promise.all([
        api.get<Delivery[]>('/deliveries'),
        api.get<Vehicle[]>('/gps/vehicles')
      ]);
      setDeliveries(delData);
      setVehicles(vehData);
    } catch (error) {
      console.error('Error fetching deliveries:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const handleUpdateDeliveryStatus = async (id: number, status: 'en_camino' | 'llegando' | 'entregado') => {
    try {
      await api.patch(`/deliveries/${id}/status`, { status });
      fetchDeliveries();
    } catch (error) {
      console.error('Error updating delivery status:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Truck className="w-6 h-6 text-emerald-600" />
            <span>Consola de Despachos & Logística</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Asignación de envíos, control de rutas y confirmación de entregas para domiciliarios.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchDeliveries}>
          <RefreshCw className="w-3.5 h-3.5 mr-1" />
          Refrescar
        </Button>
      </div>

      {/* Deliveries Cards Grid */}
      {loading ? (
        <div className="py-16 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
          <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
          <span className="text-xs">Cargando consola de logística...</span>
        </div>
      ) : deliveries.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <Truck className="w-10 h-10 mx-auto text-slate-300 mb-2" />
          <p className="text-sm font-semibold text-slate-600">No hay entregas asignadas actualmente</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {deliveries.map(delivery => (
            <Card key={delivery.id} className="border border-slate-200 shadow-xs hover:border-emerald-400 transition-all">
              <CardHeader className="bg-slate-50/70 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold font-mono text-sm text-slate-900">
                      {delivery.delivery_code}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        delivery.status === 'entregado'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : delivery.status === 'en_camino'
                          ? 'bg-sky-100 text-sky-800 border-sky-200'
                          : 'bg-amber-100 text-amber-800 border-amber-200'
                      }`}
                    >
                      {delivery.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-800 mt-1">
                    Destino: {delivery.restaurant_name}
                  </p>
                </div>

                <div className="text-right text-xs">
                  <span className="text-slate-400 block text-[10px]">Programado</span>
                  <span className="font-mono text-slate-700 font-semibold">
                    {formatDate(delivery.scheduled_time)}
                  </span>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-4">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1.5">
                  <div className="flex items-center gap-2 text-slate-700">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-medium truncate">{delivery.delivery_address}</span>
                  </div>
                  {delivery.vehicle && (
                    <div className="flex items-center gap-2 text-slate-600">
                      <Truck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        Vehículo: <strong>{delivery.vehicle.name}</strong> ({delivery.vehicle.plate}) • Conductor: {delivery.vehicle.driver_name}
                      </span>
                    </div>
                  )}
                </div>

                {/* Items to Deliver */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    Carga / Insumos
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(delivery.items || []).map((item, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[11px] font-medium border border-slate-200">
                        {item.quantity} {item.unit} - {item.product_name}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Status Action Buttons */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  {delivery.status === 'asignado' && (
                    <Button
                      size="sm"
                      onClick={() => handleUpdateDeliveryStatus(delivery.id, 'en_camino')}
                      className="w-full bg-sky-600 hover:bg-sky-700 text-white text-xs"
                    >
                      <Navigation className="w-3.5 h-3.5 mr-1" />
                      Iniciar Recorrido (En Camino)
                    </Button>
                  )}

                  {delivery.status === 'en_camino' && (
                    <div className="flex items-center gap-2 w-full">
                      <Button
                        size="sm"
                        onClick={() => handleUpdateDeliveryStatus(delivery.id, 'llegando')}
                        variant="outline"
                        className="flex-1 text-xs border-amber-300 text-amber-800 bg-amber-50 hover:bg-amber-100"
                      >
                        Notificar Llegada
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleUpdateDeliveryStatus(delivery.id, 'entregado')}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                      >
                        <CheckCircle className="w-3.5 h-3.5 mr-1" />
                        Marcar Entregado
                      </Button>
                    </div>
                  )}

                  {delivery.status === 'llegando' && (
                    <Button
                      size="sm"
                      onClick={() => handleUpdateDeliveryStatus(delivery.id, 'entregado')}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                    >
                      <CheckCircle className="w-3.5 h-3.5 mr-1" />
                      Confirmar Entrega en Cocina
                    </Button>
                  )}

                  {delivery.status === 'entregado' && (
                    <div className="w-full flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 py-2 rounded-lg border border-emerald-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Entrega Completada y Liquidada</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
