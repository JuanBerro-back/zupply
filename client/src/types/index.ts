export type UserRole = 'admin' | 'gerente' | 'empleado' | 'proveedor_admin' | 'domiciliario';

export interface User {
  id: number;
  username: string;
  name: string;
  email: string;
  phone?: string;
  role_id: number;
  role_name: UserRole;
  restaurant_id?: number | null;
  restaurant_name?: string;
  branch_id?: number | null;
  supplier_id?: number | null;
  supplier_name?: string;
  avatar_url?: string;
  last_login?: string | null;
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
  rating: number;
  review_count: number;
  reviews?: SupplierReview[];
  products_count?: number;
}

export interface SupplierReview {
  id: number;
  supplier_id: number;
  reviewer_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface ProductCategory {
  id: number;
  name: string;
  icon?: string;
  sort_order?: number;
}

export interface Product {
  id: number;
  supplier_id: number;
  supplier_name?: string;
  category_id: number;
  category_name?: string;
  name: string;
  description?: string;
  unit: string;
  price_per_unit: number;
  min_order_qty: number;
  stock_available: number;
  image_url?: string;
  is_active?: boolean | number;
}

export interface InventoryItem {
  id: number;
  restaurant_id: number;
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
}

export type OrderStatus = 'nuevo' | 'confirmado' | 'preparando' | 'despachado' | 'en_camino' | 'entregado' | 'cancelado';

export interface Order {
  id: number;
  order_code: string;
  restaurant_id: number;
  restaurant_name?: string;
  supplier_id: number;
  supplier_name?: string;
  status: OrderStatus;
  total: number;
  notes?: string;
  delivery_address: string;
  created_at: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id?: number;
  order_id?: number;
  product_id?: number | null;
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
  issued_at: string;
  items?: InvoiceItem[];
}

export interface InvoiceItem {
  id?: number;
  invoice_id?: number;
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
  notes?: string;
  items?: { id: number; product_name: string; quantity: number; unit?: string }[];
  vehicle?: Vehicle;
}

export interface MenuProduct {
  id: number;
  restaurant_id: number;
  name: string;
  category: string;
  price: number;
  description?: string;
  calculated_cost?: number;
  margin_pct?: number;
  recipes?: RecipeDetail[];
}

export interface RecipeDetail {
  id?: number;
  menu_product_id: number;
  inventory_id: number;
  inventory_name?: string;
  quantity: number;
  unit: string;
  cost_per_unit: number;
  waste_pct: number;
  subtotal_cost?: number;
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
