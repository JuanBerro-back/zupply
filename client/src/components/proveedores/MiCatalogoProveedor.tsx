import React, { useState, useEffect } from 'react';
import { PackageCheck, Plus, Trash2, Edit2, RefreshCw } from 'lucide-react';
import { api } from '../../lib/api';
import { Product } from '../../types';
import { formatCOP } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input, Select } from '../ui/Input';
import { Modal } from '../ui/Modal';

export const MiCatalogoProveedor: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [unit, setUnit] = useState('kg');
  const [pricePerUnit, setPricePerUnit] = useState('');
  const [minOrderQty, setMinOrderQty] = useState('5');
  const [stockAvailable, setStockAvailable] = useState('200');
  const [categoryId, setCategoryId] = useState('1');
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await api.get<Product[]>('/products');
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !pricePerUnit) return;

    setSubmitting(true);
    try {
      await api.post('/products', {
        name,
        unit,
        price_per_unit: Number(pricePerUnit),
        min_order_qty: Number(minOrderQty),
        stock_available: Number(stockAvailable),
        category_id: Number(categoryId)
      });
      fetchProducts();
      setIsAddModalOpen(false);
      setName('');
      setPricePerUnit('');
    } catch (error) {
      console.error('Error creating product:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Desactivar este producto de tu catálogo B2B?')) return;
    try {
      await api.delete(`/products/${id}`);
      fetchProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <PackageCheck className="w-6 h-6 text-emerald-600" />
            <span>Mi Catálogo Mayorista B2B</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Publicación de productos cárnicos e insumos con precios y disponibilidad para restaurantes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchProducts}>
            <RefreshCw className="w-3.5 h-3.5 mr-1" />
            Refrescar
          </Button>

          <Button size="sm" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />
            Publicar Producto
          </Button>
        </div>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="py-16 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
              <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
              <span className="text-xs">Cargando catálogo...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-600 font-semibold uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Producto</th>
                    <th className="px-5 py-3.5">Categoría</th>
                    <th className="px-5 py-3.5">Precio Unitario</th>
                    <th className="px-5 py-3.5 text-center">Pedido Mínimo</th>
                    <th className="px-5 py-3.5 text-center">Stock Disponible</th>
                    <th className="px-5 py-3.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map(prod => (
                    <tr key={prod.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-4 font-bold text-slate-900">
                        {prod.name}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {prod.category_name || 'General'}
                      </td>
                      <td className="px-5 py-4 font-black text-slate-900 text-sm font-mono">
                        {formatCOP(prod.price_per_unit)} / {prod.unit}
                      </td>
                      <td className="px-5 py-4 text-center text-slate-600 font-medium">
                        {prod.min_order_qty} {prod.unit}
                      </td>
                      <td className="px-5 py-4 text-center font-bold text-emerald-700">
                        {prod.stock_available} {prod.unit}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => handleDelete(prod.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                          title="Eliminar producto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Product Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Publicar Producto en Catálogo B2B" maxWidth="md">
        <form onSubmit={handleCreateProduct} className="space-y-4">
          <Input
            label="Nombre del Producto"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Punta de anca especial"
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Categoría"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="1">Carnes</option>
              <option value="2">Pollo</option>
              <option value="3">Cerdo</option>
              <option value="4">Mariscos</option>
              <option value="5">Lácteos</option>
              <option value="6">Verduras</option>
              <option value="8">Bebidas</option>
            </Select>

            <Select
              label="Unidad de Medida"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
            >
              <option value="kg">Kilogramo (kg)</option>
              <option value="litro">Litro</option>
              <option value="unidad">Unidad</option>
              <option value="caja">Caja</option>
            </Select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Precio Unitario (COP)"
              type="number"
              value={pricePerUnit}
              onChange={(e) => setPricePerUnit(e.target.value)}
              placeholder="Ej. 34000"
              required
            />
            <Input
              label="Pedido Mínimo"
              type="number"
              value={minOrderQty}
              onChange={(e) => setMinOrderQty(e.target.value)}
              required
            />
            <Input
              label="Stock Disponible"
              type="number"
              value={stockAvailable}
              onChange={(e) => setStockAvailable(e.target.value)}
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
            <Button type="button" variant="outline" onClick={() => setIsAddModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Guardando...' : 'Publicar'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
