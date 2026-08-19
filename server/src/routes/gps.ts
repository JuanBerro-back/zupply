import { Router, Response } from 'express';
import { memoryDb } from '../db';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// Bucaramanga base reference points
// Cabecera: 7.1198, -73.1114
// San Pío: 7.1165, -73.1130
// Centro: 7.1250, -73.1280
// Zona Industrial: 7.1400, -73.1400

// GET /api/gps/vehicles
router.get('/vehicles', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  let vehicles = [...memoryDb.vehicles].filter(v => v.is_active);

  if (user.role_name === 'proveedor_admin' || user.role_name === 'domiciliario') {
    const supId = user.supplier_id || 1;
    vehicles = vehicles.filter(v => v.supplier_id === supId);
  }

  // Slightly jitter in-transit vehicles for live simulation effect
  vehicles = vehicles.map(v => {
    if (v.status === 'en_ruta') {
      const jitterLat = (Math.random() - 0.5) * 0.0008;
      const jitterLng = (Math.random() - 0.5) * 0.0008;
      return {
        ...v,
        current_lat: Number((v.current_lat + jitterLat).toFixed(6)),
        current_lng: Number((v.current_lng + jitterLng).toFixed(6)),
        last_location_update: new Date().toISOString()
      };
    }
    return v;
  });

  res.json(vehicles);
});

// PUT /api/gps/vehicle-location (Update vehicle GPS coordinates)
router.put('/vehicle-location', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { vehicle_id, lat, lng, status } = req.body;

  if (!vehicle_id || lat === undefined || lng === undefined) {
    res.status(400).json({ error: 'vehicle_id, lat y lng son obligatorios' });
    return;
  }

  const vehicle = memoryDb.vehicles.find(v => v.id === Number(vehicle_id));

  if (!vehicle) {
    res.status(404).json({ error: 'Vehículo no encontrado' });
    return;
  }

  vehicle.current_lat = Number(lat);
  vehicle.current_lng = Number(lng);
  vehicle.last_location_update = new Date().toISOString();
  if (status) {
    vehicle.status = status;
  }

  res.json({
    message: 'Ubicación GPS actualizada',
    vehicle
  });
});

export default router;
