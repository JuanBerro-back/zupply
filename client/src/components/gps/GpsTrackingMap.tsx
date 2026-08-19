import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, Truck, RefreshCw, Radio } from 'lucide-react';
import { api } from '../../lib/api';
import { Vehicle } from '../../types';
import { formatDate } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

// Custom Map Pins for Leaflet
const motoIcon = new L.DivIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color:#10b981; color:white; padding:6px; border-radius:50%; border:2px solid white; box-shadow:0 4px 6px -1px rgba(0,0,0,0.3); font-size:14px; text-align:center; width:30px; height:30px; display:flex; align-items:center; justify-content:center;">🛵</div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15]
});

const truckIcon = new L.DivIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color:#0284c7; color:white; padding:6px; border-radius:50%; border:2px solid white; box-shadow:0 4px 6px -1px rgba(0,0,0,0.3); font-size:14px; text-align:center; width:30px; height:30px; display:flex; align-items:center; justify-content:center;">🚚</div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15]
});

export const GpsTrackingMap: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const fetchVehicles = async () => {
    try {
      const data = await api.get<Vehicle[]>('/gps/vehicles');
      setVehicles(data);
      if (data.length > 0 && !selectedVehicle) {
        setSelectedVehicle(data[0]);
      }
    } catch (error) {
      console.error('Error fetching GPS vehicles:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
    const interval = setInterval(fetchVehicles, 10000); // 10s auto-refresh
    return () => clearInterval(interval);
  }, []);

  const center: [number, number] = [7.12539, -73.1198]; // Bucaramanga centro

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <MapPin className="w-6 h-6 text-emerald-600" />
            <span>Monitoreo GPS en Tiempo Real (Bucaramanga)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Rastreo satelital de flotas de entrega y domiciliarios sobre OpenStreetMap (sin Google Maps).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold px-2.5 py-1 bg-emerald-50 rounded-lg border border-emerald-200">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            GPS Activo
          </span>
          <Button variant="outline" size="sm" onClick={fetchVehicles}>
            <RefreshCw className="w-3.5 h-3.5 mr-1" />
            Refrescar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Map Container */}
        <Card className="lg:col-span-8 overflow-hidden h-[500px] border border-slate-200 flex flex-col">
          <div className="flex-1 w-full h-full relative">
            <MapContainer
              center={center}
              zoom={13}
              scrollWheelZoom={true}
              style={{ width: '100%', height: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {vehicles.map((v) => (
                <Marker
                  key={v.id}
                  position={[v.current_lat || 7.1215, v.current_lng || -73.1189]}
                  icon={v.type === 'moto' ? motoIcon : truckIcon}
                >
                  <Popup>
                    <div className="p-1 text-xs">
                      <h4 className="font-bold text-slate-900">{v.name} ({v.plate})</h4>
                      <p className="text-slate-600 mt-0.5">Conductor: {v.driver_name}</p>
                      <p className="text-slate-600">Estado: <span className="font-semibold capitalize">{v.status.replace('_', ' ')}</span></p>
                      <p className="text-[10px] text-slate-400 font-mono mt-1">
                        GPS: {v.current_lat?.toFixed(4)}, {v.current_lng?.toFixed(4)}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </Card>

        {/* Vehicles Sidebar List */}
        <Card className="lg:col-span-4 flex flex-col h-[500px]">
          <CardHeader className="bg-slate-50/70 pb-3">
            <CardTitle className="text-sm">Flota de Distribución ({vehicles.length})</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-3 space-y-2">
            {loading ? (
              <div className="py-12 text-center text-slate-400">
                <RefreshCw className="w-5 h-5 animate-spin mx-auto text-emerald-600 mb-2" />
                <span className="text-xs">Buscando señales GPS...</span>
              </div>
            ) : (
              vehicles.map((vehicle) => {
                const isSelected = selectedVehicle?.id === vehicle.id;
                return (
                  <div
                    key={vehicle.id}
                    onClick={() => setSelectedVehicle(vehicle)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/50 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{vehicle.type === 'moto' ? '🛵' : '🚚'}</span>
                        <div>
                          <p className="font-bold text-xs text-slate-800">{vehicle.name}</p>
                          <p className="text-[10px] font-mono text-slate-500">{vehicle.plate}</p>
                        </div>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          vehicle.status === 'en_ruta'
                            ? 'bg-sky-100 text-sky-800 border-sky-200'
                            : vehicle.status === 'disponible'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            : 'bg-amber-100 text-amber-800 border-amber-200'
                        }`}
                      >
                        {vehicle.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="mt-2 text-[11px] text-slate-600 flex items-center justify-between border-t border-slate-100 pt-2">
                      <span>Conductor: <strong>{vehicle.driver_name}</strong></span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {vehicle.last_location_update ? 'En vivo' : 'En espera'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
