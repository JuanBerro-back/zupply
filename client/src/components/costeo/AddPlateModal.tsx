import React, { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { InventoryItem } from '../../types';
import { formatCOP } from '../../lib/utils';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input, Select } from '../ui/Input';

interface AddPlateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPlateAdded: () => void;
}

export const AddPlateModal: React.FC<AddPlateModalProps> = ({
  isOpen,
  onClose,
  onPlateAdded
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Fuertes');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [inventoryList, setInventoryList] = useState<InventoryItem[]>([]);
  const [recipeIngredients, setRecipeIngredients] = useState<{ inventory_id: number; name: string; quantity: number; unit: string; waste_pct: number; cost_per_unit: number }[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      api.get<InventoryItem[]>('/inventory').then(data => setInventoryList(data));
    }
  }, [isOpen]);

  const handleAddIngredient = (inv: InventoryItem) => {
    if (recipeIngredients.some(i => i.inventory_id === inv.id)) return;

    setRecipeIngredients([
      ...recipeIngredients,
      {
        inventory_id: inv.id,
        name: inv.name,
        quantity: 0.15,
        unit: inv.unit,
        waste_pct: 3,
        cost_per_unit: inv.cost_per_unit
      }
    ]);
  };

  const handleRemoveIngredient = (invId: number) => {
    setRecipeIngredients(recipeIngredients.filter(i => i.inventory_id !== invId));
  };

  const handleUpdate = (invId: number, field: 'quantity' | 'waste_pct', val: number) => {
    setRecipeIngredients(recipeIngredients.map(i => i.inventory_id === invId ? { ...i, [field]: val } : i));
  };

  const calculatedCost = recipeIngredients.reduce((sum, item) => {
    const wasteFactor = 1 + (item.waste_pct / 100);
    return sum + (item.quantity * item.cost_per_unit * wasteFactor);
  }, 0);

  const priceNum = Number(price) || 0;
  const marginPct = priceNum > 0 ? (((priceNum - calculatedCost) / priceNum) * 100).toFixed(1) : '0';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) return;

    setSubmitting(true);
    try {
      await api.post('/menu', {
        name,
        category,
        price: Number(price),
        description,
        recipes: recipeIngredients.map(i => ({
          inventory_id: i.inventory_id,
          quantity: i.quantity,
          unit: i.unit,
          cost_per_unit: i.cost_per_unit,
          waste_pct: i.waste_pct
        }))
      });
      onPlateAdded();
      onClose();
    } catch (error) {
      console.error('Error creating dish recipe:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Crear Plato & Escandallo / Receta" maxWidth="2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Nombre del Plato"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Churrasco 300g con Papas"
            required
          />
          <div className="grid grid-cols-2 gap-2">
            <Select
              label="Categoría"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Fuertes">Platos Fuertes</option>
              <option value="Entradas">Entradas</option>
              <option value="Bebidas">Bebidas</option>
              <option value="Postres">Postres</option>
            </Select>
            <Input
              label="PVP de Venta (COP)"
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Ej. 32000"
              required
            />
          </div>
        </div>

        {/* Ingredients from inventory selector */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            Seleccionar Insumos del Inventario
          </label>
          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 bg-slate-50 border border-slate-200 rounded-xl">
            {inventoryList.map(inv => (
              <button
                key={inv.id}
                type="button"
                onClick={() => handleAddIngredient(inv)}
                className="px-2.5 py-1 text-xs bg-white border border-slate-200 rounded-lg hover:bg-emerald-50 hover:border-emerald-300 font-medium text-slate-700 flex items-center gap-1 transition-colors"
              >
                <span>+</span>
                <span>{inv.name}</span>
                <span className="text-[10px] text-slate-400 font-mono">({formatCOP(inv.cost_per_unit)}/{inv.unit})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Recipe Table */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            Composición de la Receta e Ingredientes ({recipeIngredients.length})
          </label>
          {recipeIngredients.length === 0 ? (
            <p className="text-xs text-slate-400 italic text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              Selecciona insumos arriba para agregarlos a la receta del plato.
            </p>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Insumo</th>
                    <th className="p-2.5 text-center w-24">Cantidad</th>
                    <th className="p-2.5 text-center w-24">% Merma</th>
                    <th className="p-2.5 text-right">Costo Insumo</th>
                    <th className="p-2.5 text-right">Costo Porción</th>
                    <th className="p-2.5 w-8"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recipeIngredients.map(item => {
                    const portionCost = item.quantity * item.cost_per_unit * (1 + item.waste_pct / 100);
                    return (
                      <tr key={item.inventory_id}>
                        <td className="p-2.5 font-semibold text-slate-800">{item.name}</td>
                        <td className="p-2.5 text-center">
                          <input
                            type="number"
                            step="0.01"
                            value={item.quantity}
                            onChange={(e) => handleUpdate(item.inventory_id, 'quantity', Number(e.target.value))}
                            className="w-16 px-1.5 py-1 text-center text-xs border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2.5 text-center">
                          <input
                            type="number"
                            step="1"
                            value={item.waste_pct}
                            onChange={(e) => handleUpdate(item.inventory_id, 'waste_pct', Number(e.target.value))}
                            className="w-14 px-1.5 py-1 text-center text-xs border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2.5 text-right text-slate-600 font-mono">{formatCOP(item.cost_per_unit)}</td>
                        <td className="p-2.5 text-right font-bold text-slate-900 font-mono">{formatCOP(portionCost)}</td>
                        <td className="p-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveIngredient(item.inventory_id)}
                            className="text-rose-500 hover:text-rose-700 font-bold"
                          >
                            ✕
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Cost and Margin Summary Card */}
        <div className="bg-slate-900 text-white p-4 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[11px] text-slate-400 block">Costo Teórico Total por Porción:</span>
            <span className="text-lg font-black text-emerald-400 font-mono">{formatCOP(calculatedCost)}</span>
          </div>

          <div className="text-right">
            <span className="text-[11px] text-slate-400 block">Margen Bruto de Ganancia:</span>
            <span className="text-lg font-black text-white">{marginPct}%</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Guardando...' : 'Crear Plato & Escandallo'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
