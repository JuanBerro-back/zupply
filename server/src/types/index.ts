export type UserRole = 'admin' | 'gerente' | 'empleado' | 'proveedor_admin' | 'domiciliario';

export interface User {
  id: number;
  username: string;
  password_hash: string;
  name: string;
  email: string;
  phone?: string;
  role_id: number;
  role_name: UserRole;
  restaurant_id?: number | null;
  branch_id?: number | null;
  supplier_id?: number | null;
  avatar_url?: string;
  is_active: boolean | number;
  last_login?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Role {
  id: number;
  name: UserRole;
  display_name: string;
  description?: string;
}

export interface Permission {
  id: number;
  name: string;
  description?: string;
}

export interface Restaurant {
  id: number;
  name: string;
  nit: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  department: string;
  logo_url?: string;
  is_active: boolean | number;
}

export interface Branch {
  id: number;
  restaurant_id: number;
  name: string;
  address: string;
  phone?: string;
  is_main: boolean | number;
  is_active: boolean | number;
}

export interface Supplier {
  id: number;
  name: string;
  nit: string;
  category: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  logo_url?: string;
  rating: number;
  review_count: number;
  is_active: boolean | number;
}

export interface ProductCategory {
  id: number;
  name: string;
  description?: string;
  icon?: string;
  sort_order?: number;
}

export interface Product {
  id: number;
  supplier_id: number;
  supplier_name?: string;
  category_id?: number;
  category_name?: string;
  name: string;
  description?: string;
  sku?: string;
  unit: string;
  price_per_unit: number;
  min_order_qty: number;
  stock_available: number;
  image_url?: string;
  is_active: boolean | number;
}

export interface InventoryItem {
  id: number;
  restaurant_id: number;
  branch_id?: number | null;
  name: string;
  category: string;
  unit: string;
  current_stock: number;
  min_stock: number;
  max_stock: number;
  avg_daily_usage: number;
  cost_per_unit: number;
  batch_date?: string;
  expiry_date?: string;
  stock_status: 'critical' | 'low' | 'normal';
  supplier_id?: number | null;
  supplier_name?: string;
  is_active: boolean | number;
}

export interface MenuProduct {
  id: number;
  restaurant_id: number;
  name: string;
  description?: string;
  category: string;
  price: number;
  is_active: boolean | number;
  cost?: number;
  margin?: number;
  recipes?: RecipeItem[];
}

export interface RecipeItem {
  id?: number;
  menu_product_id: number;
  inventory_id: number;
  inventory_name?: string;
  quantity: number;
  unit: string;
  cost_per_unit: number;
  waste_pct: number;
}

export type OrderStatus = 'nuevo' | 'confirmado' | 'preparando' | 'despachado' | 'en_camino' | 'entregado' | 'cancelado';

export interface Order {
  id: number;
  order_code: string;
  restaurant_id: number;
  restaurant_name?: string;
  branch_id?: number | null;
  supplier_id: number;
  supplier_name?: string;
  status: OrderStatus;
  total: number;
  notes?: string;
  delivery_address: string;
  requested_delivery_date?: string;
  confirmed_at?: string | null;
  dispatched_at?: string | null;
  delivered_at?: string | null;
  created_by?: number | null;
  created_at?: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id?: number;
  order_id: number;
  product_id?: number | null;
  inventory_id?: number | null;
  name: string;
  quantity: number;
  unit: string;
  unit_price: number;
  subtotal: number;
}

export interface Invoice {
  id: number;
  invoice_code: string;
  cufe?: string;
  mode: 'electronica' | 'pos' | 'comandas';
  restaurant_id: number;
  restaurant_name?: string;
  supplier_id?: number | null;
  order_id?: number | null;
  client_name: string;
  client_id_number: string;
  client_id_type: 'nit' | 'cedula' | 'email' | 'Pasaporte';
  client_email: string;
  client_address?: string;
  subtotal: number;
  iva_rate: number;
  iva_amount: number;
  impoconsumo_rate: number;
  impoconsumo_amount: number;
  total: number;
  payment_method: 'Efectivo' | 'Tarjeta' | 'Nequi' | 'PSE' | 'Daviplata' | 'Credito';
  status: 'borrador' | 'emitida' | 'pagada' | 'anulada';
  mesa?: string;
  mesero?: string;
  issued_at?: string;
  paid_at?: string | null;
  items?: InvoiceItem[];
}

export interface InvoiceItem {
  id?: number;
  invoice_id: number;
  description: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface AccountingTransaction {
  id: number;
  restaurant_id: number;
  type: 'ingreso' | 'egreso';
  amount: number;
  description: string;
  category: string;
  reference_type?: string;
  reference_id?: number;
  payment_method?: string;
  transaction_date: string;
  created_by?: number;
  created_at?: string;
}

export interface Vehicle {
  id: number;
  supplier_id: number;
  name: string;
  plate: string;
  type: 'moto' | 'furgon' | 'camion' | 'camioneta';
  driver_name: string;
  status: 'disponible' | 'en_ruta' | 'cargando' | 'mantenimiento';
  current_lat: number;
  current_lng: number;
  last_location_update?: string;
  is_active: boolean | number;
}

export interface Delivery {
  id: number;
  delivery_code: string;
  order_id: number;
  vehicle_id?: number | null;
  driver_id?: number | null;
  restaurant_id: number;
  restaurant_name?: string;
  delivery_address: string;
  dest_lat?: number;
  dest_lng?: number;
  status: 'asignado' | 'en_camino' | 'llegando' | 'entregado' | 'fallido';
  scheduled_time?: string;
  actual_delivery_time?: string | null;
  notes?: string;
  items?: DeliveryItem[];
  vehicle?: Vehicle;
}

export interface DeliveryItem {
  id?: number;
  delivery_id: number;
  product_name: string;
  quantity: number;
  unit?: string;
}

export interface InventoryPrediction {
  id: number;
  item_name: string;
  restaurant_id: number;
  current_stock: number;
  min_stock: number;
  avg_daily_usage: number;
  unit: string;
  expiry_date?: string;
  urgency: 'high' | 'medium' | 'low';
  recommended_order_qty: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  days_remaining: number;
}
