export const DEMO_USERS = [
  {
    username: 'admin',
    name: 'Carlos Rueda',
    role: 'Administrador (Admin)',
    entity: 'Rancho Grande BGA',
    description: 'Acceso total al sistema ERP, KPIs, compras y facturación DIAN',
    avatar: '👨‍💼',
    badge: 'bg-rose-100 text-rose-800'
  },
  {
    username: 'gerente',
    name: 'Laura Vargas',
    role: 'Gerente General',
    entity: 'Rancho Grande BGA',
    description: 'Gestión de compras, catálogo B2B, flujo de caja y facturación',
    avatar: '👩‍💼',
    badge: 'bg-purple-100 text-purple-800'
  },
  {
    username: 'empleado',
    name: 'Miguel Torres',
    role: 'Operativo / Cocina',
    entity: 'Rancho Grande BGA',
    description: 'Control de inventario diario, mermas y costeo de recetas',
    avatar: '👨‍🍳',
    badge: 'bg-blue-100 text-blue-800'
  },
  {
    username: 'proveedor',
    name: 'Pedro Mora',
    role: 'Proveedor Admin',
    entity: 'Carnes El Paisa S.A.S',
    description: 'Gestión de catálogo mayorista, despacho de pedidos y flota',
    avatar: '🥩',
    badge: 'bg-emerald-100 text-emerald-800'
  },
  {
    username: 'domiciliario',
    name: 'Jhon Díaz',
    role: 'Domiciliario / Flota',
    entity: 'Carnes El Paisa S.A.S',
    description: 'Consola logística de entregas y rastreo GPS en Bucaramanga',
    avatar: '🛵',
    badge: 'bg-amber-100 text-amber-800'
  }
];

export const BUCARAMANGA_COORDINATES = {
  lat: 7.12539,
  lng: -73.1198,
  zoom: 13
};

export const TAX_RATES = {
  IVA: 19,
  IMPOCONSUMO: 8
};
