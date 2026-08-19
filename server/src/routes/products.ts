import { Router, Response } from 'express';
import { memoryDb } from '../db';
import { authenticateJWT, AuthenticatedRequest, authorizeRoles } from '../middleware/auth';
import { Product } from '../types';

const router = Router();

// GET /api/products (B2B Catalog)
router.get('/', (req, res) => {
  const { category_id, supplier_id, search } = req.query;

  let list = [...memoryDb.products].filter(p => p.is_active);

  if (category_id) {
    list = list.filter(p => p.category_id === Number(category_id));
  }

  if (supplier_id) {
    list = list.filter(p => p.supplier_id === Number(supplier_id));
  }

  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(q) || (p.description && p.description.toLowerCase().includes(q)));
  }

  // Enrich with supplier and category names
  const enriched = list.map(p => {
    const sup = memoryDb.suppliers.find(s => s.id === p.supplier_id);
    const cat = memoryDb.product_categories.find(c => c.id === p.category_id);
    return {
      ...p,
      supplier_name: sup?.name,
      category_name: cat?.name
    };
  });

  res.json(enriched);
});

// GET /api/products/categories
router.get('/categories', (_req, res) => {
  res.json(memoryDb.product_categories);
});

// POST /api/products (Supplier creates/publishes product)
router.post('/', authenticateJWT, authorizeRoles('admin', 'proveedor_admin'), (req: AuthenticatedRequest, res: Response) => {
  const { name, category_id, unit, price_per_unit, min_order_qty, stock_available, description, image_url } = req.body;

  if (!name || !unit || price_per_unit === undefined) {
    res.status(400).json({ error: 'Nombre, unidad y precio por unidad son requeridos' });
    return;
  }

  const supplierId = req.user?.supplier_id || req.body.supplier_id || 1;

  const newProduct: Product = {
    id: memoryDb.products.length ? Math.max(...memoryDb.products.map(p => p.id)) + 1 : 1,
    supplier_id: supplierId,
    category_id: Number(category_id) || 1,
    name,
    description: description || '',
    unit: unit || 'kg',
    price_per_unit: Number(price_per_unit),
    min_order_qty: Number(min_order_qty) || 1,
    stock_available: Number(stock_available) || 0,
    image_url: image_url || '',
    is_active: 1
  };

  memoryDb.products.push(newProduct);
  res.status(201).json(newProduct);
});

// PATCH /api/products/:id
router.patch('/:id', authenticateJWT, authorizeRoles('admin', 'proveedor_admin'), (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);
  const product = memoryDb.products.find(p => p.id === id);

  if (!product) {
    res.status(400).json({ error: 'Producto no encontrado' });
    return;
  }

  // Update properties
  Object.assign(product, req.body);
  res.json(product);
});

// DELETE /api/products/:id
router.delete('/:id', authenticateJWT, authorizeRoles('admin', 'proveedor_admin'), (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);
  const index = memoryDb.products.findIndex(p => p.id === id);

  if (index === -1) {
    res.status(404).json({ error: 'Producto no encontrado' });
    return;
  }

  memoryDb.products[index].is_active = 0;
  res.json({ message: 'Producto desactivado correctamente' });
});

export default router;
