-- ============================================================
-- ZUPPLY IA - Esquema de Base de Datos MySQL
-- Plataforma B2B ERP / Ecosistema Logístico con IA
-- Surtesoft - v2.0
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
-- TABLA: roles
-- Roles del sistema (RBAC)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `roles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(50) NOT NULL UNIQUE COMMENT 'admin, gerente, empleado, proveedor_admin, domiciliario',
  `display_name` VARCHAR(100) NOT NULL,
  `description` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: permissions
-- Permisos del sistema
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `permissions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL UNIQUE COMMENT 'dashboard, pedidos, inventario, inventario:write, etc.',
  `description` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: role_permissions
-- Relación N:N entre roles y permisos
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `role_permissions` (
  `role_id` INT NOT NULL,
  `permission_id` INT NOT NULL,
  PRIMARY KEY (`role_id`, `permission_id`),
  FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`permission_id`) REFERENCES `permissions`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: restaurants
-- Restaurantes (clientes del B2B)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `restaurants` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(200) NOT NULL,
  `nit` VARCHAR(20) UNIQUE COMMENT 'NIT colombiano',
  `phone` VARCHAR(20),
  `email` VARCHAR(200),
  `address` VARCHAR(500),
  `city` VARCHAR(100) DEFAULT 'Bucaramanga',
  `department` VARCHAR(100) DEFAULT 'Santander',
  `logo_url` VARCHAR(500),
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: branches
-- Sucursales del restaurante
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `branches` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `restaurant_id` INT NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `address` VARCHAR(500),
  `phone` VARCHAR(20),
  `is_main` TINYINT(1) DEFAULT 0,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: users
-- Usuarios del sistema
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `email` VARCHAR(200),
  `phone` VARCHAR(20),
  `role_id` INT NOT NULL,
  `restaurant_id` INT COMMENT 'NULL si es proveedor',
  `branch_id` INT COMMENT 'Sucursal asignada',
  `supplier_id` INT COMMENT 'NULL si es restaurante',
  `avatar_url` VARCHAR(500),
  `is_active` TINYINT(1) DEFAULT 1,
  `last_login` TIMESTAMP NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`),
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`branch_id`) REFERENCES `branches`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: suppliers
-- Proveedores
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `suppliers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(200) NOT NULL,
  `nit` VARCHAR(20) UNIQUE,
  `category` VARCHAR(100) COMMENT 'Carnes, Lacteos, Mariscos, Verduras, Bebidas, etc.',
  `phone` VARCHAR(20),
  `email` VARCHAR(200),
  `address` VARCHAR(500),
  `city` VARCHAR(100) DEFAULT 'Bucaramanga',
  `logo_url` VARCHAR(500),
  `rating` DECIMAL(2,1) DEFAULT 0.0 COMMENT 'Rating promedio 1.0-5.0',
  `review_count` INT DEFAULT 0,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: product_categories
-- Categorias de productos del catalogo B2B
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `product_categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL UNIQUE,
  `description` TEXT,
  `icon` VARCHAR(50),
  `sort_order` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: products
-- Productos del catalogo B2B (proveedores)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `supplier_id` INT NOT NULL,
  `category_id` INT,
  `name` VARCHAR(200) NOT NULL,
  `description` TEXT,
  `sku` VARCHAR(50),
  `unit` VARCHAR(30) NOT NULL DEFAULT 'kg' COMMENT 'kg, litro, unidad, libra, etc.',
  `price_per_unit` DECIMAL(12,2) NOT NULL,
  `min_order_qty` DECIMAL(10,2) DEFAULT 1,
  `stock_available` DECIMAL(10,2) DEFAULT 0,
  `image_url` VARCHAR(500),
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`supplier_id`) REFERENCES `suppliers`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`category_id`) REFERENCES `product_categories`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: inventory
-- Inventario del restaurante (insumos/ingredientes)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `inventory` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `restaurant_id` INT NOT NULL,
  `branch_id` INT,
  `name` VARCHAR(200) NOT NULL,
  `category` VARCHAR(100) COMMENT 'Res, Pollo, Cerdo, Mariscos, Lacteos, Verduras, etc.',
  `unit` VARCHAR(30) NOT NULL DEFAULT 'kg',
  `current_stock` DECIMAL(10,2) DEFAULT 0,
  `min_stock` DECIMAL(10,2) DEFAULT 0 COMMENT 'Umbral minimo para alertas',
  `max_stock` DECIMAL(10,2) DEFAULT 0,
  `avg_daily_usage` DECIMAL(10,2) DEFAULT 0 COMMENT 'Consumo promedio diario',
  `cost_per_unit` DECIMAL(12,2) DEFAULT 0,
  `batch_date` DATE COMMENT 'Fecha de lote/compra',
  `expiry_date` DATE COMMENT 'Fecha de caducidad (FEFO)',
  `stock_status` ENUM('critical', 'low', 'normal') DEFAULT 'normal',
  `supplier_id` INT COMMENT 'Proveedor asociado',
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`branch_id`) REFERENCES `branches`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`supplier_id`) REFERENCES `suppliers`(`id`) ON DELETE SET NULL,
  INDEX `idx_inventory_restaurant` (`restaurant_id`),
  INDEX `idx_inventory_stock_status` (`stock_status`),
  INDEX `idx_inventory_expiry` (`expiry_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: menu_products
-- Platos/menu del restaurante
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `menu_products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `restaurant_id` INT NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `description` TEXT,
  `category` VARCHAR(100) COMMENT 'Entradas, Fuertes, Bebidas, Postres, etc.',
  `price` DECIMAL(12,2) NOT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: recipes
-- Recetas (relacion plato con ingredientes)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `recipes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `menu_product_id` INT NOT NULL,
  `inventory_id` INT NOT NULL,
  `quantity` DECIMAL(10,4) NOT NULL COMMENT 'Cantidad del ingrediente',
  `unit` VARCHAR(30) NOT NULL,
  `cost_per_unit` DECIMAL(12,2) DEFAULT 0,
  `waste_pct` DECIMAL(5,2) DEFAULT 0 COMMENT 'Porcentaje de merma',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`menu_product_id`) REFERENCES `menu_products`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`inventory_id`) REFERENCES `inventory`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: orders
-- Pedidos restaurantes <-> proveedores
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_code` VARCHAR(20) NOT NULL UNIQUE COMMENT 'ZIA-101, ZIA-102, etc.',
  `restaurant_id` INT NOT NULL,
  `branch_id` INT,
  `supplier_id` INT NOT NULL,
  `status` ENUM('nuevo', 'confirmado', 'preparando', 'despachado', 'en_camino', 'entregado', 'cancelado') DEFAULT 'nuevo',
  `total` DECIMAL(12,2) DEFAULT 0,
  `notes` TEXT,
  `delivery_address` VARCHAR(500),
  `requested_delivery_date` DATETIME,
  `confirmed_at` DATETIME NULL,
  `dispatched_at` DATETIME NULL,
  `delivered_at` DATETIME NULL,
  `created_by` INT COMMENT 'Usuario que creo el pedido',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`),
  FOREIGN KEY (`branch_id`) REFERENCES `branches`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`supplier_id`) REFERENCES `suppliers`(`id`),
  FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  INDEX `idx_orders_status` (`status`),
  INDEX `idx_orders_restaurant` (`restaurant_id`),
  INDEX `idx_orders_supplier` (`supplier_id`),
  INDEX `idx_orders_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: order_items
-- Detalles de cada pedido
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `product_id` INT,
  `inventory_id` INT,
  `name` VARCHAR(200) NOT NULL,
  `quantity` DECIMAL(10,2) NOT NULL,
  `unit` VARCHAR(30) NOT NULL,
  `unit_price` DECIMAL(12,2) DEFAULT 0,
  `subtotal` DECIMAL(12,2) DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`inventory_id`) REFERENCES `inventory`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: invoices
-- Facturacion electronica (DIAN/CUFE)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `invoices` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `invoice_code` VARCHAR(30) NOT NULL UNIQUE COMMENT 'FE-xxxxx o FV-xxxxx',
  `cufe` VARCHAR(100) COMMENT 'Codigo Unico de Facturacion Electronica',
  `mode` ENUM('electronica', 'pos', 'comandas') DEFAULT 'electronica',
  `restaurant_id` INT NOT NULL,
  `supplier_id` INT,
  `order_id` INT,
  `client_name` VARCHAR(200),
  `client_id_number` VARCHAR(30),
  `client_id_type` ENUM('nit', 'cedula', 'email', 'Pasaporte') DEFAULT 'cedula',
  `client_email` VARCHAR(200),
  `client_address` VARCHAR(500),
  `subtotal` DECIMAL(12,2) DEFAULT 0,
  `iva_rate` DECIMAL(5,2) DEFAULT 19.00 COMMENT 'IVA colombiano 19%',
  `iva_amount` DECIMAL(12,2) DEFAULT 0,
  `impoconsumo_rate` DECIMAL(5,2) DEFAULT 8.00,
  `impoconsumo_amount` DECIMAL(12,2) DEFAULT 0,
  `total` DECIMAL(12,2) DEFAULT 0,
  `payment_method` ENUM('Efectivo', 'Tarjeta', 'Nequi', 'PSE', 'Daviplata', 'Credito') DEFAULT 'Efectivo',
  `status` ENUM('borrador', 'emitida', 'pagada', 'anulada') DEFAULT 'borrador',
  `mesa` VARCHAR(10) COMMENT 'Numero de mesa (modo comandas)',
  `mesero` VARCHAR(100) COMMENT 'Nombre del mesero (modo comandas)',
  `issued_at` DATETIME NULL,
  `paid_at` DATETIME NULL,
  `created_by` INT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`),
  FOREIGN KEY (`supplier_id`) REFERENCES `suppliers`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  INDEX `idx_invoices_status` (`status`),
  INDEX `idx_invoices_restaurant` (`restaurant_id`),
  INDEX `idx_invoices_date` (`issued_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: invoice_items
-- Detalles de factura
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `invoice_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `invoice_id` INT NOT NULL,
  `description` VARCHAR(300) NOT NULL,
  `quantity` DECIMAL(10,2) NOT NULL,
  `unit_price` DECIMAL(12,2) NOT NULL,
  `subtotal` DECIMAL(12,2) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`invoice_id`) REFERENCES `invoices`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: supplier_reviews
-- Resenas/calificaciones de proveedores
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `supplier_reviews` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `supplier_id` INT NOT NULL,
  `reviewer_name` VARCHAR(200),
  `rating` TINYINT NOT NULL CHECK (`rating` BETWEEN 1 AND 5),
  `comment` TEXT,
  `created_by` INT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`supplier_id`) REFERENCES `suppliers`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: accounting_transactions
-- Movimientos contables (flujo de caja)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `accounting_transactions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `restaurant_id` INT NOT NULL,
  `type` ENUM('ingreso', 'egreso') NOT NULL,
  `amount` DECIMAL(12,2) NOT NULL,
  `description` VARCHAR(500),
  `category` VARCHAR(100) COMMENT 'Ventas, Compras, Nomina, Servicios, etc.',
  `reference_type` VARCHAR(50) COMMENT 'invoice, order, manual',
  `reference_id` INT,
  `payment_method` VARCHAR(50),
  `transaction_date` DATE NOT NULL,
  `created_by` INT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`),
  FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  INDEX `idx_accounting_restaurant` (`restaurant_id`),
  INDEX `idx_accounting_date` (`transaction_date`),
  INDEX `idx_accounting_type` (`type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: vehicles
-- Vehiculos de distribucion (GPS)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `vehicles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `supplier_id` INT NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `plate` VARCHAR(20) NOT NULL,
  `type` ENUM('moto', 'furgon', 'camion', 'camioneta') DEFAULT 'moto',
  `driver_name` VARCHAR(200),
  `status` ENUM('disponible', 'en_ruta', 'cargando', 'mantenimiento') DEFAULT 'disponible',
  `current_lat` DECIMAL(10,8) NULL,
  `current_lng` DECIMAL(11,8) NULL,
  `last_location_update` TIMESTAMP NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`supplier_id`) REFERENCES `suppliers`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: deliveries
-- Entregas/despachos
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `deliveries` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `delivery_code` VARCHAR(30) NOT NULL UNIQUE COMMENT 'FAC-8942, etc.',
  `order_id` INT NOT NULL,
  `vehicle_id` INT,
  `driver_id` INT,
  `restaurant_id` INT NOT NULL,
  `delivery_address` VARCHAR(500),
  `dest_lat` DECIMAL(10,8) NULL,
  `dest_lng` DECIMAL(11,8) NULL,
  `status` ENUM('asignado', 'en_camino', 'llegando', 'entregado', 'fallido') DEFAULT 'asignado',
  `scheduled_time` DATETIME,
  `actual_delivery_time` DATETIME NULL,
  `notes` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`),
  FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`driver_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`),
  INDEX `idx_deliveries_status` (`status`),
  INDEX `idx_deliveries_order` (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: delivery_items
-- Items de cada entrega
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `delivery_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `delivery_id` INT NOT NULL,
  `product_name` VARCHAR(200) NOT NULL,
  `quantity` DECIMAL(10,2) NOT NULL,
  `unit` VARCHAR(30),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`delivery_id`) REFERENCES `deliveries`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: route_history
-- Historial de ubicaciones GPS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `route_history` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `vehicle_id` INT NOT NULL,
  `delivery_id` INT,
  `lat` DECIMAL(10,8) NOT NULL,
  `lng` DECIMAL(11,8) NOT NULL,
  `speed` DECIMAL(6,2) COMMENT 'km/h',
  `recorded_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`delivery_id`) REFERENCES `deliveries`(`id`) ON DELETE SET NULL,
  INDEX `idx_route_vehicle` (`vehicle_id`, `recorded_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: inventory_movements
-- Historial de movimientos de inventario (auditoria)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `inventory_movements` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `inventory_id` INT NOT NULL,
  `type` ENUM('entrada', 'salida', 'ajuste', 'merma') NOT NULL,
  `quantity` DECIMAL(10,2) NOT NULL,
  `previous_stock` DECIMAL(10,2),
  `new_stock` DECIMAL(10,2),
  `reference_type` VARCHAR(50) COMMENT 'order, recipe, manual, adjustment',
  `reference_id` INT,
  `notes` TEXT,
  `created_by` INT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`inventory_id`) REFERENCES `inventory`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  INDEX `idx_inv_movements_inventory` (`inventory_id`),
  INDEX `idx_inv_movements_date` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- TABLA: audit_log
-- Log de auditoria general
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `audit_log` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT,
  `action` VARCHAR(50) NOT NULL COMMENT 'CREATE, UPDATE, DELETE, LOGIN, LOGOUT',
  `entity_type` VARCHAR(50) NOT NULL COMMENT 'user, order, invoice, inventory, etc.',
  `entity_id` INT,
  `old_values` JSON,
  `new_values` JSON,
  `ip_address` VARCHAR(45),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  INDEX `idx_audit_user` (`user_id`),
  INDEX `idx_audit_entity` (`entity_type`, `entity_id`),
  INDEX `idx_audit_date` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- DATOS INICIALES: Roles
-- ------------------------------------------------------------
INSERT INTO `roles` (`name`, `display_name`, `description`) VALUES
('admin', 'Administrador', 'Acceso total al sistema: configuracion, metricas, usuarios'),
('gerente', 'Gerente', 'Gestion de pedidos, reportes y facturacion'),
('empleado', 'Empleado', 'Acceso operativo a inventario y comandas'),
('proveedor_admin', 'Proveedor Admin', 'Catalogo digital, recepcion de pedidos y despachos'),
('domiciliario', 'Domiciliario', 'Rutas asignadas, entregas y GPS');

-- ------------------------------------------------------------
-- DATOS INICIALES: Permisos
-- ------------------------------------------------------------
INSERT INTO `permissions` (`name`, `description`) VALUES
('dashboard', 'Ver dashboard ejecutivo'),
('pedidos', 'Ver pedidos'),
('pedidos:write', 'Crear/editar pedidos'),
('inventario', 'Ver inventario'),
('inventario:write', 'Crear/editar inventario'),
('contabilidad', 'Ver contabilidad'),
('contabilidad:write', 'Crear/editar movimientos contables'),
('proveedores', 'Ver proveedores'),
('proveedores:write', 'Gestionar proveedores'),
('costeo', 'Ver costeo de platos'),
('costeo:write', 'Crear/editar costeo'),
('facturacion', 'Ver facturacion'),
('facturacion:write', 'Emitir facturas'),
('config', 'Configuracion del sistema'),
('prov:dashboard', 'Dashboard del proveedor'),
('prov:logistica', 'Logistica del proveedor'),
('prov:gps', 'GPS del proveedor'),
('prov:inventario', 'Ver inventario del proveedor'),
('prov:inventario:write', 'Gestionar inventario del proveedor'),
('prov:precios', 'Gestionar precios del proveedor');

-- ------------------------------------------------------------
-- DATOS INICIALES: Relacion roles-permisos
-- ------------------------------------------------------------
-- Admin: todo
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 1, `id` FROM `permissions`;

-- Gerente
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 2, `id` FROM `permissions` WHERE `name` IN (
  'dashboard', 'pedidos', 'pedidos:write', 'inventario', 'contabilidad',
  'proveedores', 'costeo', 'facturacion'
);

-- Empleado
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 3, `id` FROM `permissions` WHERE `name` IN (
  'inventario', 'costeo'
);

-- Proveedor Admin
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 4, `id` FROM `permissions` WHERE `name` LIKE 'prov:%';

-- Domiciliario
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 5, `id` FROM `permissions` WHERE `name` IN (
  'prov:logistica', 'prov:gps'
);

-- ------------------------------------------------------------
-- DATOS INICIALES: Restaurantes demo
-- ------------------------------------------------------------
INSERT INTO `restaurants` (`name`, `nit`, `phone`, `email`, `address`, `city`) VALUES
('Rancho Grande BGA', '900123456-7', '(607) 634-5678', 'info@ranchogrande.com', 'Cra 27 #45-32, Cabecera', 'Bucaramanga'),
('Fogon Santandereano', '900765432-1', '(607) 634-1234', 'contacto@fogonsantandereano.com', 'Calle 35 #22-10, San Pio', 'Bucaramanga'),
('La Castellana Grill', '900987654-3', '(607) 634-5679', 'admin@lacastellana.com', 'Cra 15 #48-20, Centro', 'Bucaramanga'),
('Fritangueria Bonita', '900345678-9', '(607) 634-9876', 'ventas@fritangueria.com', 'Calle 50 #12-45, Cordoba', 'Bucaramanga'),
('El Corral BGA', '900567890-1', '(607) 634-4321', 'info@elcorralbga.com', 'Cra 30 #55-18, Cabecera', 'Bucaramanga');

-- ------------------------------------------------------------
-- DATOS INICIALES: Sucursales principales
-- ------------------------------------------------------------
INSERT INTO `branches` (`restaurant_id`, `name`, `address`, `is_main`) VALUES
(1, 'Sede Principal', 'Cra 27 #45-32, Cabecera', 1),
(2, 'Sede San Pio', 'Calle 35 #22-10, San Pio', 1),
(3, 'Sede Centro', 'Cra 15 #48-20, Centro', 1),
(4, 'Sede Cordoba', 'Calle 50 #12-45, Cordoba', 1),
(5, 'Sede Cabecera', 'Cra 30 #55-18, Cabecera', 1);

-- ------------------------------------------------------------
-- DATOS INICIALES: Proveedores demo
-- ------------------------------------------------------------
INSERT INTO `suppliers` (`name`, `nit`, `category`, `phone`, `email`, `address`, `city`, `rating`, `review_count`) VALUES
('Carnes El Paisa S.A.S', '900111222-3', 'Carnes', '(607) 634-1111', 'ventas@carneelpaisa.com', 'Via 40 #15-20, Zona Industrial', 'Bucaramanga', 4.7, 45),
('Lacteos del Norte', '900333444-5', 'Lacteos', '(607) 634-2222', 'pedidos@lacteosnorte.com', 'Cra 8 #20-30, La CONCordova', 'Bucaramanga', 4.5, 32),
('Mariscos del Caribe', '900555666-7', 'Mariscos', '(607) 634-3333', 'ventas@mariscoscaribe.com', 'Calle 25 #10-15, San Francisco', 'Bucaramanga', 4.8, 28),
('Verduras Frescas SAS', '900777888-9', 'Verduras', '(607) 634-4444', 'pedidos@verdurasfrescas.com', 'Via 40 #25-40, Zona Industrial', 'Bucaramanga', 4.3, 19),
('Distribuidora de Bebidas', '900999000-1', 'Bebidas', '(607) 634-5555', 'ventas@distbebidass.com', 'Cra 12 #30-50, Centro', 'Bucaramanga', 4.6, 37);

-- ------------------------------------------------------------
-- DATOS INICIALES: Categorias de productos
-- ------------------------------------------------------------
INSERT INTO `product_categories` (`name`, `icon`, `sort_order`) VALUES
('Carnes', '🥩', 1),
('Pollo', '🍗', 2),
('Cerdo', '🐷', 3),
('Mariscos', '🦐', 4),
('Lacteos', '🧀', 5),
('Verduras', '🥬', 6),
('Frutas', '🍎', 7),
('Bebidas', '🥤', 8),
('Granos', '🫘', 9),
('Condimentos', '🧂', 10);

-- ------------------------------------------------------------
-- DATOS INICIALES: Productos del catalogo B2B
-- ------------------------------------------------------------
INSERT INTO `products` (`supplier_id`, `category_id`, `name`, `unit`, `price_per_unit`, `stock_available`) VALUES
(1, 1, 'Carne de res 90/10', 'kg', 29000, 500),
(1, 1, 'Carne molida', 'kg', 22000, 300),
(1, 1, 'Costilla de res', 'kg', 18000, 200),
(1, 1, 'Lomo de res', 'kg', 37000, 100),
(1, 2, 'Pechuga de pollo', 'kg', 11000, 400),
(1, 2, 'Muslo de pollo', 'kg', 8500, 250),
(1, 3, 'Chicharron', 'kg', 15000, 150),
(1, 3, 'Costilla cerdo ahumada', 'kg', 18000, 100),
(3, 4, 'Camaron tigre pelado', 'kg', 45000, 50),
(2, 5, 'Queso costeño x kg', 'kg', 14000, 80),
(2, 5, 'Mantequilla', 'kg', 12000, 120),
(4, 6, 'Cebolla cabezona', 'kg', 4500, 200),
(4, 6, 'Tomate', 'kg', 5000, 180),
(4, 6, 'Pimenton', 'kg', 7000, 100),
(5, 8, 'Agua 500ml', 'unidad', 1500, 1000),
(5, 8, 'Gaseosa 350ml', 'unidad', 2500, 800),
(5, 8, 'Jugo natural', 'litro', 4000, 200);

-- ------------------------------------------------------------
-- DATOS INICIALES: Inventario demo (Rancho Grande)
-- ------------------------------------------------------------
INSERT INTO `inventory` (`restaurant_id`, `branch_id`, `name`, `category`, `unit`, `current_stock`, `min_stock`, `max_stock`, `avg_daily_usage`, `cost_per_unit`, `batch_date`, `expiry_date`, `stock_status`, `supplier_id`) VALUES
(1, 1, 'Carne de res 90/10', 'Res', 'kg', 180, 50, 300, 25, 29000, '2026-08-10', '2026-08-25', 'normal', 1),
(1, 1, 'Carne molida', 'Res', 'kg', 95, 30, 200, 15, 22000, '2026-08-12', '2026-08-27', 'normal', 1),
(1, 1, 'Costilla de res', 'Res', 'kg', 60, 20, 150, 10, 18000, '2026-08-11', '2026-08-26', 'normal', 1),
(1, 1, 'Lomo de res', 'Res', 'kg', 40, 15, 100, 6, 37000, '2026-08-10', '2026-08-24', 'low', 1),
(1, 1, 'Pechuga de pollo', 'Pollo', 'kg', 120, 40, 250, 18, 11000, '2026-08-13', '2026-08-28', 'normal', 1),
(1, 1, 'Muslo de pollo', 'Pollo', 'kg', 85, 30, 200, 12, 8500, '2026-08-12', '2026-08-27', 'normal', 1),
(1, 1, 'Chicharron', 'Cerdo', 'kg', 50, 20, 100, 8, 15000, '2026-08-09', '2026-08-23', 'low', 1),
(1, 1, 'Costilla cerdo ahumada', 'Cerdo', 'kg', 35, 15, 80, 5, 18000, '2026-08-11', '2026-08-25', 'low', 1),
(1, 1, 'Camaron tigre pelado', 'Mariscos', 'kg', 20, 10, 50, 3, 45000, '2026-08-14', '2026-08-21', 'low', 3),
(1, 1, 'Queso costeño x kg', 'Lacteos', 'kg', 45, 15, 100, 7, 14000, '2026-08-13', '2026-08-30', 'normal', 2);

-- ------------------------------------------------------------
-- DATOS INICIALES: Menu demo (Rancho Grande)
-- ------------------------------------------------------------
INSERT INTO `menu_products` (`restaurant_id`, `name`, `category`, `price`) VALUES
(1, 'Mute Santandereano', 'Fuertes', 22000),
(1, 'Hamburguesa Especial', 'Fuertes', 18000),
(1, 'Bandeja Paisa', 'Fuertes', 28000),
(1, 'Arepa con Huevo', 'Entradas', 8000),
(1, 'Caldo de Costilla', 'Entradas', 16000),
(1, 'Sancocho de Gallina', 'Fuertes', 24000),
(1, 'Agua 500ml', 'Bebidas', 3000),
(1, 'Jugo Natural', 'Bebidas', 7000),
(1, 'Gaseosa 350ml', 'Bebidas', 4000),
(1, 'Cafe Americano', 'Bebidas', 5000);

-- ------------------------------------------------------------
-- DATOS INICIALES: Usuarios demo
-- (Passwords hasheados con bcrypt para: demo123)
-- ------------------------------------------------------------
INSERT INTO `users` (`username`, `password_hash`, `name`, `email`, `role_id`, `restaurant_id`, `branch_id`) VALUES
('admin', '$2b$10$DefaulthashForDemo123456789012345678901234567890', 'Carlos Rueda', 'admin@ranchogrande.com', 1, 1, 1),
('gerente', '$2b$10$DefaulthashForDemo123456789012345678901234567890', 'Laura Vargas', 'gerente@ranchogrande.com', 2, 1, 1),
('empleado', '$2b$10$DefaulthashForDemo123456789012345678901234567890', 'Miguel Torres', 'empleado@ranchogrande.com', 3, 1, 1),
('proveedor', '$2b$10$DefaulthashForDemo123456789012345678901234567890', 'Pedro Mora', 'pedro@carneelpaisa.com', 4, NULL, NULL),
('domiciliario', '$2b$10$DefaulthashForDemo123456789012345678901234567890', 'Jhon Diaz', 'jhon@carneelpaisa.com', 5, NULL, NULL);

-- ------------------------------------------------------------
-- VISTA: Resumen dashboard
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW `v_dashboard_summary` AS
SELECT
  r.id AS restaurant_id,
  r.name AS restaurant_name,
  (SELECT COUNT(*) FROM orders o WHERE o.restaurant_id = r.id AND o.status != 'cancelado') AS total_orders,
  (SELECT COUNT(*) FROM orders o WHERE o.restaurant_id = r.id AND DATE(o.created_at) = CURDATE()) AS today_orders,
  (SELECT COALESCE(SUM(i.total), 0) FROM invoices i WHERE i.restaurant_id = r.id AND DATE(i.issued_at) = CURDATE()) AS today_revenue,
  (SELECT COUNT(*) FROM inventory inv WHERE inv.restaurant_id = r.id AND inv.stock_status = 'critical') AS critical_stock_count,
  (SELECT COUNT(*) FROM suppliers s WHERE s.is_active = 1) AS active_suppliers
FROM restaurants r;

-- ------------------------------------------------------------
-- VISTA: Predicciones de inventario
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW `v_inventory_predictions` AS
SELECT
  i.id,
  i.name AS item_name,
  i.restaurant_id,
  i.current_stock,
  i.min_stock,
  i.avg_daily_usage,
  i.unit,
  i.expiry_date,
  CASE
    WHEN i.current_stock <= i.min_stock THEN 'high'
    WHEN i.current_stock <= i.min_stock * 1.5 THEN 'medium'
    ELSE 'low'
  END AS urgency,
  ROUND(i.avg_daily_usage * 7, 2) AS recommended_order_qty,
  CASE
    WHEN i.avg_daily_usage > 20 THEN 'increasing'
    WHEN i.avg_daily_usage < 5 THEN 'decreasing'
    ELSE 'stable'
  END AS trend
FROM inventory i
WHERE i.is_active = 1;

SET FOREIGN_KEY_CHECKS = 1;
