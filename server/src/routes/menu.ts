import { Router, Response } from 'express';
import { memoryDb } from '../db';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';
import { MenuProduct, RecipeItem } from '../types';

const router = Router();

// GET /api/menu
router.get('/', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const restaurantId = user.restaurant_id || 1;

  const menu = memoryDb.menu_products.filter(m => m.restaurant_id === restaurantId && m.is_active);

  // Compute calculated cost and recipe details for each plate
  const enriched = menu.map(dish => {
    const dishRecipes = memoryDb.recipes.filter(r => r.menu_product_id === dish.id);
    
    let totalCost = 0;
    const recipeDetails = dishRecipes.map(r => {
      const inv = memoryDb.inventory.find(i => i.id === r.inventory_id);
      const unitCost = inv ? Number(inv.cost_per_unit) : Number(r.cost_per_unit || 0);
      const wasteFactor = 1 + (Number(r.waste_pct || 0) / 100);
      const ingredientCost = Number(r.quantity) * unitCost * wasteFactor;
      totalCost += ingredientCost;

      return {
        ...r,
        inventory_name: inv?.name || 'Ingrediente',
        cost_per_unit: unitCost,
        subtotal_cost: Math.round(ingredientCost)
      };
    });

    const margin = dish.price > 0 ? Number((((dish.price - totalCost) / dish.price) * 100).toFixed(1)) : 0;

    return {
      ...dish,
      calculated_cost: Math.round(totalCost),
      margin_pct: margin,
      recipes: recipeDetails
    };
  });

  res.json(enriched);
});

// POST /api/menu (Create dish with recipe)
router.post('/', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { name, category, price, description, recipes } = req.body;

  if (!name || price === undefined) {
    res.status(400).json({ error: 'Nombre y precio son requeridos' });
    return;
  }

  const user = req.user!;
  const restaurantId = user.restaurant_id || 1;

  const nextId = memoryDb.menu_products.length ? Math.max(...memoryDb.menu_products.map(m => m.id)) + 1 : 1;

  const newDish: MenuProduct = {
    id: nextId,
    restaurant_id: restaurantId,
    name,
    category: category || 'Fuertes',
    price: Number(price),
    description: description || '',
    is_active: 1
  };

  memoryDb.menu_products.push(newDish);

  // Add recipes if present
  if (recipes && Array.isArray(recipes)) {
    recipes.forEach((rec: any) => {
      const nextRecipeId = memoryDb.recipes.length ? Math.max(...memoryDb.recipes.map(r => r.id || 0)) + 1 : 1;
      memoryDb.recipes.push({
        id: nextRecipeId,
        menu_product_id: nextId,
        inventory_id: Number(rec.inventory_id),
        quantity: Number(rec.quantity || 0),
        unit: rec.unit || 'kg',
        cost_per_unit: Number(rec.cost_per_unit || 0),
        waste_pct: Number(rec.waste_pct || 0)
      });
    });
  }

  res.status(201).json(newDish);
});

// POST /api/menu/:id/recipes (Add ingredient to recipe)
router.post('/:id/recipes', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const dishId = Number(req.params.id);
  const { inventory_id, quantity, unit, waste_pct } = req.body;

  if (!inventory_id || quantity === undefined) {
    res.status(400).json({ error: 'inventory_id y quantity son requeridos' });
    return;
  }

  const inv = memoryDb.inventory.find(i => i.id === Number(inventory_id));
  const nextId = memoryDb.recipes.length ? Math.max(...memoryDb.recipes.map(r => r.id || 0)) + 1 : 1;

  const newRecipe: RecipeItem = {
    id: nextId,
    menu_product_id: dishId,
    inventory_id: Number(inventory_id),
    quantity: Number(quantity),
    unit: unit || inv?.unit || 'kg',
    cost_per_unit: inv ? Number(inv.cost_per_unit) : 0,
    waste_pct: Number(waste_pct || 0)
  };

  memoryDb.recipes.push(newRecipe);
  res.status(201).json(newRecipe);
});

export default router;
