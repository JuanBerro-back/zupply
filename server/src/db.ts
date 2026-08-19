import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import {
  User, Restaurant, Branch, Supplier, ProductCategory, Product,
  InventoryItem, MenuProduct, RecipeItem, Order, OrderItem,
  Invoice, InvoiceItem, AccountingTransaction, Vehicle, Delivery,
  DeliveryItem
} from './types';

dotenv.config();

// Password hash for demo123
const DEMO_PASSWORD_HASH = bcrypt.hashSync('demo123', 10);

// Pool MySQL
export let pool: mysql.Pool | null = null;
export let isUsingMySQL = false;

// In-memory data store as fallback and fast reactive mock
export const memoryDb = {
  roles: [
    { id: 1, name: 'admin', display_name: 'Administrador', description: 'Acceso total al sistema' },
    { id: 2, name: 'gerente', display_name: 'Gerente', description: 'Gestión de pedidos, reportes y facturación' },
    { id: 3, name: 'empleado', display_name: 'Empleado', description: 'Acceso operativo a inventario y comandas' },
    { id: 4, name: 'proveedor_admin', display_name: 'Proveedor Admin', description: 'Catálogo digital, pedidos y despachos' },
    { id: 5, name: 'domiciliario', display_name: 'Domiciliario', description: 'Rutas asignadas, entregas y GPS' }
  ],
  restaurants: [
    { id: 1, name: 'Rancho Grande BGA', nit: '900123456-7', phone: '(607) 634-5678', email: 'info@ranchogrande.com', address: 'Cra 27 #45-32, Cabecera', city: 'Bucaramanga', department: 'Santander', is_active: 1 },
    { id: 2, name: 'Fogón Santandereano', nit: '900765432-1', phone: '(607) 634-1234', email: 'contacto@fogonsantandereano.com', address: 'Calle 35 #22-10, San Pío', city: 'Bucaramanga', department: 'Santander', is_active: 1 },
    { id: 3, name: 'La Castellana Grill', nit: '900987654-3', phone: '(607) 634-5679', email: 'admin@lacastellana.com', address: 'Cra 15 #48-20, Centro', city: 'Bucaramanga', department: 'Santander', is_active: 1 },
    { id: 4, name: 'Fritanguería Bonita', nit: '900345678-9', phone: '(607) 634-9876', email: 'ventas@fritangueria.com', address: 'Calle 50 #12-45, Concordia', city: 'Bucaramanga', department: 'Santander', is_active: 1 },
    { id: 5, name: 'El Corral BGA', nit: '900567890-1', phone: '(607) 634-4321', email: 'info@elcorralbga.com', address: 'Cra 30 #55-18, Cabecera', city: 'Bucaramanga', department: 'Santander', is_active: 1 }
  ] as Restaurant[],
  branches: [
    { id: 1, restaurant_id: 1, name: 'Sede Principal Cabecera', address: 'Cra 27 #45-32, Cabecera', is_main: 1, is_active: 1 },
    { id: 2, restaurant_id: 2, name: 'Sede San Pío', address: 'Calle 35 #22-10, San Pío', is_main: 1, is_active: 1 },
    { id: 3, restaurant_id: 3, name: 'Sede Centro', address: 'Cra 15 #48-20, Centro', is_main: 1, is_active: 1 },
    { id: 4, restaurant_id: 4, name: 'Sede Concordia', address: 'Calle 50 #12-45, Concordia', is_main: 1, is_active: 1 },
    { id: 5, restaurant_id: 5, name: 'Sede Cabecera Alta', address: 'Cra 30 #55-18, Cabecera', is_main: 1, is_active: 1 }
  ] as Branch[],
  users: [
    { id: 1, username: 'admin', password_hash: DEMO_PASSWORD_HASH, name: 'Carlos Rueda', email: 'admin@ranchogrande.com', phone: '3157891234', role_id: 1, role_name: 'admin', restaurant_id: 1, branch_id: 1, is_active: 1 },
    { id: 2, username: 'gerente', password_hash: DEMO_PASSWORD_HASH, name: 'Laura Vargas', email: 'gerente@ranchogrande.com', phone: '3164567890', role_id: 2, role_name: 'gerente', restaurant_id: 1, branch_id: 1, is_active: 1 },
    { id: 3, username: 'empleado', password_hash: DEMO_PASSWORD_HASH, name: 'Miguel Torres', email: 'empleado@ranchogrande.com', phone: '3181234567', role_id: 3, role_name: 'empleado', restaurant_id: 1, branch_id: 1, is_active: 1 },
    { id: 4, username: 'proveedor', password_hash: DEMO_PASSWORD_HASH, name: 'Pedro Mora', email: 'pedro@carneelpaisa.com', phone: '3109876543', role_id: 4, role_name: 'proveedor_admin', supplier_id: 1, is_active: 1 },
    { id: 5, username: 'domiciliario', password_hash: DEMO_PASSWORD_HASH, name: 'Jhon Díaz', email: 'jhon@carneelpaisa.com', phone: '3112345678', role_id: 5, role_name: 'domiciliario', supplier_id: 1, is_active: 1 }
  ] as User[],
  suppliers: [
    { id: 1, name: 'Carnes El Paisa S.A.S', nit: '900111222-3', category: 'Carnes', phone: '(607) 634-1111', email: 'ventas@carneelpaisa.com', address: 'Vía 40 #15-20, Zona Industrial', city: 'Bucaramanga', rating: 4.7, review_count: 45, is_active: 1 },
    { id: 2, name: 'Lácteos del Norte', nit: '900333444-5', category: 'Lácteos', phone: '(607) 634-2222', email: 'pedidos@lacteosnorte.com', address: 'Cra 8 #20-30, La Concordia', city: 'Bucaramanga', rating: 4.5, review_count: 32, is_active: 1 },
    { id: 3, name: 'Mariscos del Caribe', nit: '900555666-7', category: 'Mariscos', phone: '(607) 634-3333', email: 'ventas@mariscoscaribe.com', address: 'Calle 25 #10-15, San Francisco', city: 'Bucaramanga', rating: 4.8, review_count: 28, is_active: 1 },
    { id: 4, name: 'Verduras Frescas SAS', nit: '900777888-9', category: 'Verduras', phone: '(607) 634-4444', email: 'pedidos@verdurasfrescas.com', address: 'Vía 40 #25-40, Zona Industrial', city: 'Bucaramanga', rating: 4.3, review_count: 19, is_active: 1 },
    { id: 5, name: 'Distribuidora de Bebidas BGA', nit: '900999000-1', category: 'Bebidas', phone: '(607) 634-5555', email: 'ventas@distbebidass.com', address: 'Cra 12 #30-50, Centro', city: 'Bucaramanga', rating: 4.6, review_count: 37, is_active: 1 }
  ] as Supplier[],
  product_categories: [
    { id: 1, name: 'Carnes', icon: '🥩', sort_order: 1 },
    { id: 2, name: 'Pollo', icon: '🍗', sort_order: 2 },
    { id: 3, name: 'Cerdo', icon: '🐷', sort_order: 3 },
    { id: 4, name: 'Mariscos', icon: '🦐', sort_order: 4 },
    { id: 5, name: 'Lácteos', icon: '🧀', sort_order: 5 },
    { id: 6, name: 'Verduras', icon: '🥬', sort_order: 6 },
    { id: 7, name: 'Frutas', icon: '🍎', sort_order: 7 },
    { id: 8, name: 'Bebidas', icon: '🥤', sort_order: 8 },
    { id: 9, name: 'Granos', icon: '🫘', sort_order: 9 },
    { id: 10, name: 'Condimentos', icon: '🧂', sort_order: 10 }
  ] as ProductCategory[],
  products: [
    { id: 1, supplier_id: 1, category_id: 1, name: 'Carne de res 90/10', unit: 'kg', price_per_unit: 29000, min_order_qty: 5, stock_available: 500, is_active: 1 },
    { id: 2, supplier_id: 1, category_id: 1, name: 'Carne molida especial', unit: 'kg', price_per_unit: 22000, min_order_qty: 5, stock_available: 300, is_active: 1 },
    { id: 3, supplier_id: 1, category_id: 1, name: 'Costilla de res primera', unit: 'kg', price_per_unit: 18000, min_order_qty: 5, stock_available: 200, is_active: 1 },
    { id: 4, supplier_id: 1, category_id: 1, name: 'Lomo de res fino', unit: 'kg', price_per_unit: 37000, min_order_qty: 3, stock_available: 100, is_active: 1 },
    { id: 5, supplier_id: 1, category_id: 2, name: 'Pechuga de pollo fresca', unit: 'kg', price_per_unit: 11000, min_order_qty: 10, stock_available: 400, is_active: 1 },
    { id: 6, supplier_id: 1, category_id: 2, name: 'Muslo y contramuslo', unit: 'kg', price_per_unit: 8500, min_order_qty: 10, stock_available: 250, is_active: 1 },
    { id: 7, supplier_id: 1, category_id: 3, name: 'Chicharrón de cerdo carnudo', unit: 'kg', price_per_unit: 15000, min_order_qty: 5, stock_available: 150, is_active: 1 },
    { id: 8, supplier_id: 1, category_id: 3, name: 'Costilla cerdo ahumada', unit: 'kg', price_per_unit: 18000, min_order_qty: 5, stock_available: 100, is_active: 1 },
    { id: 9, supplier_id: 3, category_id: 4, name: 'Camarón tigre pelado y desvenado', unit: 'kg', price_per_unit: 45000, min_order_qty: 2, stock_available: 50, is_active: 1 },
    { id: 10, supplier_id: 2, category_id: 5, name: 'Queso costeño artesanal', unit: 'kg', price_per_unit: 14000, min_order_qty: 5, stock_available: 80, is_active: 1 },
    { id: 11, supplier_id: 2, category_id: 5, name: 'Mantequilla pasteurizada', unit: 'kg', price_per_unit: 12000, min_order_qty: 5, stock_available: 120, is_active: 1 },
    { id: 12, supplier_id: 4, category_id: 6, name: 'Cebolla cabezona roja/blanca', unit: 'kg', price_per_unit: 4500, min_order_qty: 10, stock_available: 200, is_active: 1 },
    { id: 13, supplier_id: 4, category_id: 6, name: 'Tomate chonto fresco', unit: 'kg', price_per_unit: 5000, min_order_qty: 10, stock_available: 180, is_active: 1 },
    { id: 14, supplier_id: 4, category_id: 6, name: 'Pimentón rojo grande', unit: 'kg', price_per_unit: 7000, min_order_qty: 5, stock_available: 100, is_active: 1 },
    { id: 15, supplier_id: 5, category_id: 8, name: 'Agua mineral 500ml (Caja x24)', unit: 'unidad', price_per_unit: 1500, min_order_qty: 24, stock_available: 1000, is_active: 1 },
    { id: 16, supplier_id: 5, category_id: 8, name: 'Gaseosa 350ml variada (Caja x24)', unit: 'unidad', price_per_unit: 2500, min_order_qty: 24, stock_available: 800, is_active: 1 },
    { id: 17, supplier_id: 5, category_id: 8, name: 'Jugo natural pulpa congelada', unit: 'litro', price_per_unit: 4000, min_order_qty: 10, stock_available: 200, is_active: 1 }
  ] as Product[],
  inventory: [
    { id: 1, restaurant_id: 1, branch_id: 1, name: 'Carne de res 90/10', category: 'Res', unit: 'kg', current_stock: 180, min_stock: 50, max_stock: 300, avg_daily_usage: 25, cost_per_unit: 29000, batch_date: '2026-08-10', expiry_date: '2026-08-25', stock_status: 'normal', supplier_id: 1, is_active: 1 },
    { id: 2, restaurant_id: 1, branch_id: 1, name: 'Carne molida especial', category: 'Res', unit: 'kg', current_stock: 95, min_stock: 30, max_stock: 200, avg_daily_usage: 15, cost_per_unit: 22000, batch_date: '2026-08-12', expiry_date: '2026-08-27', stock_status: 'normal', supplier_id: 1, is_active: 1 },
    { id: 3, restaurant_id: 1, branch_id: 1, name: 'Costilla de res primera', category: 'Res', unit: 'kg', current_stock: 60, min_stock: 20, max_stock: 150, avg_daily_usage: 10, cost_per_unit: 18000, batch_date: '2026-08-11', expiry_date: '2026-08-26', stock_status: 'normal', supplier_id: 1, is_active: 1 },
    { id: 4, restaurant_id: 1, branch_id: 1, name: 'Lomo de res fino', category: 'Res', unit: 'kg', current_stock: 14, min_stock: 15, max_stock: 100, avg_daily_usage: 6, cost_per_unit: 37000, batch_date: '2026-08-10', expiry_date: '2026-08-24', stock_status: 'critical', supplier_id: 1, is_active: 1 },
    { id: 5, restaurant_id: 1, branch_id: 1, name: 'Pechuga de pollo fresca', category: 'Pollo', unit: 'kg', current_stock: 120, min_stock: 40, max_stock: 250, avg_daily_usage: 18, cost_per_unit: 11000, batch_date: '2026-08-13', expiry_date: '2026-08-28', stock_status: 'normal', supplier_id: 1, is_active: 1 },
    { id: 6, restaurant_id: 1, branch_id: 1, name: 'Muslo y contramuslo', category: 'Pollo', unit: 'kg', current_stock: 85, min_stock: 30, max_stock: 200, avg_daily_usage: 12, cost_per_unit: 8500, batch_date: '2026-08-12', expiry_date: '2026-08-27', stock_status: 'normal', supplier_id: 1, is_active: 1 },
    { id: 7, restaurant_id: 1, branch_id: 1, name: 'Chicharrón de cerdo carnudo', category: 'Cerdo', unit: 'kg', current_stock: 22, min_stock: 20, max_stock: 100, avg_daily_usage: 8, cost_per_unit: 15000, batch_date: '2026-08-09', expiry_date: '2026-08-23', stock_status: 'low', supplier_id: 1, is_active: 1 },
    { id: 8, restaurant_id: 1, branch_id: 1, name: 'Costilla cerdo ahumada', category: 'Cerdo', unit: 'kg', current_stock: 18, min_stock: 15, max_stock: 80, avg_daily_usage: 5, cost_per_unit: 18000, batch_date: '2026-08-11', expiry_date: '2026-08-25', stock_status: 'low', supplier_id: 1, is_active: 1 },
    { id: 9, restaurant_id: 1, branch_id: 1, name: 'Camarón tigre pelado', category: 'Mariscos', unit: 'kg', current_stock: 8, min_stock: 10, max_stock: 50, avg_daily_usage: 3, cost_per_unit: 45000, batch_date: '2026-08-14', expiry_date: '2026-08-21', stock_status: 'critical', supplier_id: 3, is_active: 1 },
    { id: 10, restaurant_id: 1, branch_id: 1, name: 'Queso costeño x kg', category: 'Lácteos', unit: 'kg', current_stock: 45, min_stock: 15, max_stock: 100, avg_daily_usage: 7, cost_per_unit: 14000, batch_date: '2026-08-13', expiry_date: '2026-08-30', stock_status: 'normal', supplier_id: 2, is_active: 1 }
  ] as InventoryItem[],
  menu_products: [
    { id: 1, restaurant_id: 1, name: 'Mute Santandereano', category: 'Fuertes', price: 22000, description: 'Plato tradicional de Santander con carnes selectas, maíz y garbanzo.', is_active: 1 },
    { id: 2, restaurant_id: 1, name: 'Hamburguesa Especial Zupply', category: 'Fuertes', price: 18000, description: 'Carne artesanal 180g, queso costeño fundido y vegetales frescos.', is_active: 1 },
    { id: 3, restaurant_id: 1, name: 'Bandeja Paisa Completa', category: 'Fuertes', price: 28000, description: 'Chicharrón crujiente, carne molida, huevo, frijol, tajada y arepa.', is_active: 1 },
    { id: 4, restaurant_id: 1, name: 'Arepa con Huevo y Queso', category: 'Entradas', price: 8000, description: 'Arepa tradicional frita con huevo y abundante queso costeño.', is_active: 1 },
    { id: 5, restaurant_id: 1, name: 'Caldo de Costilla Criollo', category: 'Entradas', price: 16000, description: 'Costilla de res seleccionada, papa pastusa y cilantro fresco.', is_active: 1 },
    { id: 6, restaurant_id: 1, name: 'Sancocho de Gallina Criolla', category: 'Fuertes', price: 24000, description: 'Sancocho tradicional con presa de gallina, yuca y plátano.', is_active: 1 },
    { id: 7, restaurant_id: 1, name: 'Agua 500ml', category: 'Bebidas', price: 3000, description: 'Agua purificada 500ml.', is_active: 1 },
    { id: 8, restaurant_id: 1, name: 'Jugo Natural en Agua/Leche', category: 'Bebidas', price: 7000, description: 'Mora, maracuyá, lulo o mango en agua o leche.', is_active: 1 },
    { id: 9, restaurant_id: 1, name: 'Gaseosa 350ml', category: 'Bebidas', price: 4000, description: 'Bebida gaseosa en botella 350ml.', is_active: 1 },
    { id: 10, restaurant_id: 1, name: 'Café Americano Especial', category: 'Bebidas', price: 5000, description: 'Café de origen santandereano recién filtrado.', is_active: 1 }
  ] as MenuProduct[],
  recipes: [
    { id: 1, menu_product_id: 1, inventory_id: 3, quantity: 0.25, unit: 'kg', cost_per_unit: 18000, waste_pct: 5 }, // Costilla de res
    { id: 2, menu_product_id: 1, inventory_id: 1, quantity: 0.15, unit: 'kg', cost_per_unit: 29000, waste_pct: 3 }, // Carne de res
    { id: 3, menu_product_id: 2, inventory_id: 2, quantity: 0.20, unit: 'kg', cost_per_unit: 22000, waste_pct: 4 }, // Carne molida
    { id: 4, menu_product_id: 2, inventory_id: 10, quantity: 0.05, unit: 'kg', cost_per_unit: 14000, waste_pct: 0 }, // Queso costeño
    { id: 5, menu_product_id: 3, inventory_id: 7, quantity: 0.20, unit: 'kg', cost_per_unit: 15000, waste_pct: 8 }, // Chicharron
    { id: 6, menu_product_id: 3, inventory_id: 2, quantity: 0.15, unit: 'kg', cost_per_unit: 22000, waste_pct: 2 }, // Carne molida
    { id: 7, menu_product_id: 4, inventory_id: 10, quantity: 0.08, unit: 'kg', cost_per_unit: 14000, waste_pct: 0 }, // Queso costeño
    { id: 8, menu_product_id: 5, inventory_id: 3, quantity: 0.30, unit: 'kg', cost_per_unit: 18000, waste_pct: 5 } // Costilla
  ] as RecipeItem[],
  orders: [
    {
      id: 1,
      order_code: 'ZIA-101',
      restaurant_id: 1,
      restaurant_name: 'Rancho Grande BGA',
      supplier_id: 1,
      supplier_name: 'Carnes El Paisa S.A.S',
      status: 'en_camino',
      total: 580000,
      delivery_address: 'Cra 27 #45-32, Cabecera, Bucaramanga',
      notes: 'Entrega urgente para turno de almuerzo',
      created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
      items: [
        { id: 1, order_id: 1, product_id: 1, name: 'Carne de res 90/10', quantity: 10, unit: 'kg', unit_price: 29000, subtotal: 290000 },
        { id: 2, order_id: 1, product_id: 4, name: 'Lomo de res fino', quantity: 5, unit: 'kg', unit_price: 37000, subtotal: 185000 },
        { id: 3, order_id: 1, product_id: 5, name: 'Pechuga de pollo fresca', quantity: 9.54, unit: 'kg', unit_price: 11000, subtotal: 105000 }
      ]
    },
    {
      id: 2,
      order_code: 'ZIA-102',
      restaurant_id: 1,
      restaurant_name: 'Rancho Grande BGA',
      supplier_id: 2,
      supplier_name: 'Lácteos del Norte',
      status: 'confirmado',
      total: 280000,
      delivery_address: 'Cra 27 #45-32, Cabecera, Bucaramanga',
      notes: 'Pedido semanal de lácteos',
      created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
      items: [
        { id: 4, order_id: 2, product_id: 10, name: 'Queso costeño artesanal', quantity: 20, unit: 'kg', unit_price: 14000, subtotal: 280000 }
      ]
    },
    {
      id: 3,
      order_code: 'ZIA-103',
      restaurant_id: 1,
      restaurant_name: 'Rancho Grande BGA',
      supplier_id: 3,
      supplier_name: 'Mariscos del Caribe',
      status: 'despachado',
      total: 450000,
      delivery_address: 'Cra 27 #45-32, Cabecera, Bucaramanga',
      notes: 'Refrigeración continua requerida',
      created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
      items: [
        { id: 5, order_id: 3, product_id: 9, name: 'Camarón tigre pelado y desvenado', quantity: 10, unit: 'kg', unit_price: 45000, subtotal: 450000 }
      ]
    },
    {
      id: 4,
      order_code: 'ZIA-104',
      restaurant_id: 1,
      restaurant_name: 'Rancho Grande BGA',
      supplier_id: 5,
      supplier_name: 'Distribuidora de Bebidas BGA',
      status: 'entregado',
      total: 180000,
      delivery_address: 'Cra 27 #45-32, Cabecera, Bucaramanga',
      notes: 'Entregado en bodega principal',
      created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
      items: [
        { id: 6, order_id: 4, product_id: 15, name: 'Agua mineral 500ml (Caja x24)', quantity: 2, unit: 'unidad', unit_price: 36000, subtotal: 72000 },
        { id: 7, order_id: 4, product_id: 16, name: 'Gaseosa 350ml variada (Caja x24)', quantity: 2, unit: 'unidad', unit_price: 54000, subtotal: 108000 }
      ]
    }
  ] as Order[],
  invoices: [
    {
      id: 1,
      invoice_code: 'FE-9482',
      cufe: 'a8f192bce37841f92cd48102948271bb894721ab93041928374a91b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2',
      mode: 'electronica',
      restaurant_id: 1,
      restaurant_name: 'Rancho Grande BGA',
      client_name: 'Inversiones Santander SAS',
      client_id_number: '901234567-8',
      client_id_type: 'nit',
      client_email: 'contabilidad@invsantander.com',
      client_address: 'Calle 36 #19-40, Bucaramanga',
      subtotal: 180000,
      iva_rate: 19,
      iva_amount: 34200,
      impoconsumo_rate: 8,
      impoconsumo_amount: 0,
      total: 214200,
      payment_method: 'PSE',
      status: 'emitida',
      issued_at: new Date().toISOString(),
      items: [
        { id: 1, invoice_id: 1, description: 'Almuerzos ejecutivos empresariales x6', quantity: 6, unit_price: 30000, subtotal: 180000 }
      ]
    },
    {
      id: 2,
      invoice_code: 'POS-1049',
      cufe: 'c7d8e9f0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789',
      mode: 'pos',
      restaurant_id: 1,
      restaurant_name: 'Rancho Grande BGA',
      client_name: 'Juan Camilo Pérez',
      client_id_number: '1098765432',
      client_id_type: 'cedula',
      client_email: 'juan.perez@gmail.com',
      subtotal: 78000,
      iva_rate: 0,
      iva_amount: 0,
      impoconsumo_rate: 8,
      impoconsumo_amount: 6240,
      total: 84240,
      payment_method: 'Tarjeta',
      status: 'pagada',
      issued_at: new Date(Date.now() - 7200000).toISOString(),
      items: [
        { id: 2, invoice_id: 2, description: 'Mute Santandereano x2', quantity: 2, unit_price: 22000, subtotal: 44000 },
        { id: 3, invoice_id: 2, description: 'Bandeja Paisa', quantity: 1, unit_price: 28000, subtotal: 28000 },
        { id: 4, invoice_id: 2, description: 'Jugo Natural', quantity: 1, unit_price: 6000, subtotal: 6000 }
      ]
    },
    {
      id: 3,
      invoice_code: 'COM-0812',
      mode: 'comandas',
      restaurant_id: 1,
      restaurant_name: 'Rancho Grande BGA',
      mesa: 'Mesa 4',
      mesero: 'Miguel Torres',
      client_name: 'Cliente Mostrador Mesa 4',
      client_id_number: '222222222222',
      client_id_type: 'cedula',
      client_email: 'mostrador@ranchogrande.com',
      subtotal: 56000,
      iva_rate: 0,
      iva_amount: 0,
      impoconsumo_rate: 8,
      impoconsumo_amount: 4480,
      total: 60480,
      payment_method: 'Nequi',
      status: 'emitida',
      issued_at: new Date(Date.now() - 1800000).toISOString(),
      items: [
        { id: 5, invoice_id: 3, description: 'Hamburguesa Especial x2', quantity: 2, unit_price: 18000, subtotal: 36000 },
        { id: 6, invoice_id: 3, description: 'Caldo de Costilla', quantity: 1, unit_price: 16000, subtotal: 16000 },
        { id: 7, invoice_id: 3, description: 'Gaseosa 350ml', quantity: 1, unit_price: 4000, subtotal: 4000 }
      ]
    }
  ] as Invoice[],
  accounting_transactions: [
    { id: 1, restaurant_id: 1, type: 'ingreso', amount: 214200, description: 'Factura FE-9482 Inversiones Santander SAS', category: 'Ventas', reference_type: 'invoice', reference_id: 1, payment_method: 'PSE', transaction_date: '2026-08-18' },
    { id: 2, restaurant_id: 1, type: 'ingreso', amount: 84240, description: 'Venta POS Mesa 1 - Juan Pérez', category: 'Ventas', reference_type: 'invoice', reference_id: 2, payment_method: 'Tarjeta', transaction_date: '2026-08-18' },
    { id: 3, restaurant_id: 1, type: 'ingreso', amount: 60480, description: 'Comanda Mesa 4', category: 'Ventas', reference_type: 'invoice', reference_id: 3, payment_method: 'Nequi', transaction_date: '2026-08-18' },
    { id: 4, restaurant_id: 1, type: 'egreso', amount: 580000, description: 'Compra de carnes a proveedor Carnes El Paisa ZIA-101', category: 'Compras Insumos', reference_type: 'order', reference_id: 1, payment_method: 'Transferencia', transaction_date: '2026-08-18' },
    { id: 5, restaurant_id: 1, type: 'egreso', amount: 150000, description: 'Pago servicios públicos acueducto y energía', category: 'Servicios', reference_type: 'manual', payment_method: 'Bancolombia', transaction_date: '2026-08-17' },
    { id: 6, restaurant_id: 1, type: 'ingreso', amount: 950000, description: 'Cierre de ventas turno fin de semana', category: 'Ventas', reference_type: 'manual', payment_method: 'Efectivo/Datafono', transaction_date: '2026-08-17' }
  ] as AccountingTransaction[],
  vehicles: [
    { id: 1, supplier_id: 1, name: 'Moto Reparto 01', plate: 'BGA-45E', type: 'moto', driver_name: 'Jhon Díaz', status: 'en_ruta', current_lat: 7.1215, current_lng: -73.1189, last_location_update: new Date().toISOString(), is_active: 1 },
    { id: 2, supplier_id: 1, name: 'Furgón Refrigerado 02', plate: 'XMA-892', type: 'furgon', driver_name: 'Carlos Mendoza', status: 'en_ruta', current_lat: 7.1142, current_lng: -73.1258, last_location_update: new Date().toISOString(), is_active: 1 },
    { id: 3, supplier_id: 2, name: 'Camión Distribución 03', plate: 'WZK-123', type: 'camion', driver_name: 'Andrés Gil', status: 'disponible', current_lat: 7.1294, current_lng: -73.1341, last_location_update: new Date().toISOString(), is_active: 1 },
    { id: 4, supplier_id: 3, name: 'Camioneta Termoking 04', plate: 'KLP-741', type: 'camioneta', driver_name: 'Hernán Silva', status: 'cargando', current_lat: 7.1352, current_lng: -73.1211, last_location_update: new Date().toISOString(), is_active: 1 }
  ] as Vehicle[],
  deliveries: [
    {
      id: 1,
      delivery_code: 'DESP-8942',
      order_id: 1,
      vehicle_id: 1,
      driver_id: 5,
      restaurant_id: 1,
      restaurant_name: 'Rancho Grande BGA',
      delivery_address: 'Cra 27 #45-32, Cabecera, Bucaramanga',
      dest_lat: 7.1198,
      dest_lng: -73.1114,
      status: 'en_camino',
      scheduled_time: '2026-08-18 11:30:00',
      notes: 'Entrega en puerta de cocina por calle lateral',
      items: [
        { id: 1, delivery_id: 1, product_name: 'Carne de res 90/10', quantity: 10, unit: 'kg' },
        { id: 2, delivery_id: 1, product_name: 'Lomo de res fino', quantity: 5, unit: 'kg' }
      ]
    },
    {
      id: 2,
      delivery_code: 'DESP-8943',
      order_id: 3,
      vehicle_id: 2,
      driver_id: 4,
      restaurant_id: 1,
      restaurant_name: 'Rancho Grande BGA',
      delivery_address: 'Cra 27 #45-32, Cabecera, Bucaramanga',
      dest_lat: 7.1198,
      dest_lng: -73.1114,
      status: 'asignado',
      scheduled_time: '2026-08-18 14:00:00',
      notes: 'Mariscos congelados - Termoking',
      items: [
        { id: 3, delivery_id: 2, product_name: 'Camarón tigre pelado y desvenado', quantity: 10, unit: 'kg' }
      ]
    }
  ] as Delivery[],
  supplier_reviews: [
    { id: 1, supplier_id: 1, reviewer_name: 'Rancho Grande BGA', rating: 5, comment: 'Excelente calidad de los cortes y puntualidad en Bucaramanga.', created_at: '2026-08-15' },
    { id: 2, supplier_id: 1, reviewer_name: 'La Castellana Grill', rating: 4, comment: 'Muy buena carne, empaque al vacío impecable.', created_at: '2026-08-14' },
    { id: 3, supplier_id: 2, reviewer_name: 'Fogón Santandereano', rating: 5, comment: 'El queso costeño siempre fresco y a buen precio.', created_at: '2026-08-16' },
    { id: 4, supplier_id: 3, reviewer_name: 'Rancho Grande BGA', rating: 5, comment: 'Camarones de gran tamaño y cadena de frío garantizada.', created_at: '2026-08-17' }
  ]
};

// Initialize DB connection
export async function initDb(): Promise<void> {
  try {
    const host = process.env.DB_HOST || 'localhost';
    const port = Number(process.env.DB_PORT) || 3306;
    const user = process.env.DB_USER || 'root';
    const password = process.env.DB_PASSWORD || '';
    const database = process.env.DB_NAME || 'zupply_db';

    console.log(`[DB] Intentando conectar a MySQL en ${host}:${port}/${database}...`);
    
    // Test direct connection with timeout
    const testConnection = await mysql.createConnection({
      host,
      port,
      user,
      password,
      database,
      connectTimeout: 2000
    });

    await testConnection.ping();
    await testConnection.end();

    // Create pool if successful
    pool = mysql.createPool({
      host,
      port,
      user,
      password,
      database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    isUsingMySQL = true;
    console.log('✅ [DB] Conectado exitosamente a la base de datos MySQL.');
  } catch (error: any) {
    isUsingMySQL = false;
    console.log(`⚠️  [DB] MySQL no disponible (${error.message || 'sin conexión'}).`);
    console.log('⚡ [DB] Activando motor de datos reactivo Zupply Store con datos precargados de Bucaramanga.');
  }
}
