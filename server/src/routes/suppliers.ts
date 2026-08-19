import { Router, Response } from 'express';
import { memoryDb } from '../db';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/suppliers
router.get('/', (_req, res) => {
  const suppliers = memoryDb.suppliers.filter(s => s.is_active);

  const enriched = suppliers.map(s => {
    const reviews = memoryDb.supplier_reviews.filter(r => r.supplier_id === s.id);
    const productsCount = memoryDb.products.filter(p => p.supplier_id === s.id && p.is_active).length;

    return {
      ...s,
      reviews,
      products_count: productsCount
    };
  });

  res.json(enriched);
});

// GET /api/suppliers/:id
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const supplier = memoryDb.suppliers.find(s => s.id === id);

  if (!supplier) {
    res.status(404).json({ error: 'Proveedor no encontrado' });
    return;
  }

  const reviews = memoryDb.supplier_reviews.filter(r => r.supplier_id === id);
  const products = memoryDb.products.filter(p => p.supplier_id === id && p.is_active);

  res.json({
    ...supplier,
    reviews,
    products
  });
});

// POST /api/suppliers/:id/reviews
router.post('/:id/reviews', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const supplierId = Number(req.params.id);
  const { rating, comment } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    res.status(400).json({ error: 'La calificación debe ser un valor entre 1 y 5 estrellas' });
    return;
  }

  const supplier = memoryDb.suppliers.find(s => s.id === supplierId);
  if (!supplier) {
    res.status(404).json({ error: 'Proveedor no encontrado' });
    return;
  }

  const user = req.user!;
  const newReview = {
    id: memoryDb.supplier_reviews.length + 1,
    supplier_id: supplierId,
    reviewer_name: user.name || 'Restaurante Verificado',
    rating: Number(rating),
    comment: comment || '',
    created_by: user.id,
    created_at: new Date().toISOString().split('T')[0]
  };

  memoryDb.supplier_reviews.push(newReview);

  // Recalculate average rating
  const allReviews = memoryDb.supplier_reviews.filter(r => r.supplier_id === supplierId);
  const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
  supplier.rating = Number(avg.toFixed(1));
  supplier.review_count = allReviews.length;

  res.status(201).json({
    message: 'Reseña registrada con éxito',
    review: newReview,
    new_rating: supplier.rating
  });
});

export default router;
