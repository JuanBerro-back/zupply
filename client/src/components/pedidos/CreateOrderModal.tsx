import React, { useState, useEffect } from 'react';
import { Plus, Trash2, ShoppingCart, Store, Check } from 'lucide-react';
import { api } from '../../lib/api';
import { Supplier, Product } from '../../types';
import { formatCOP } from '../../lib/utils';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input, Select } from '../ui/Input';

interface CreateOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderCreated: () => void;
}

export const CreateOrderModal: React.FC<CreateOrderModalProps> = ({
  isOpen,
  onClose,
  onOrderCreated
}) => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [selectedSupplierId, setSelectedSupplierId] = useState<number | ''>('');
  const [availableProducts, setAvailableProducts] = useState<Product[]>([]);
  const [selectedItems, setSelectedItems] = useState<{ product_id: number; name: string; quantity: number; unit: string; unit_price: number }[]>([]);
  const [notes, setNotes] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('Cra 27 #45-32, Cabecera, Bucaramanga');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      api.get<Supplier[]>('/suppliers').then(data => {
        setSuppliers(data);
        if (data.length > 0) {
          setSelectedSupplierId(data[0].id);
        }
      });
    }
  }, [isOpen]);

  useEffect(() => {
    if (selectedSupplierId) {
      api.get<Product[]>('/products', { supplier_id: selectedSupplierId }).then(data => {
        setAvailableProducts(data);
        setSelectedItems([]);
      });
    }
  }, [selectedSupplierId]);

  const handleAddItem = (product: Product) => {
    const existing = selectedItems.find(i => i.product_id === product.id);
    if (existing) {
      setSelectedItems(selectedItems.map(i => i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setSelectedItems([
        ...selectedItems,
        {
          product_id: product.id,
          name: product.name,
          quantity: product.min_order_qty || 1,
          unit: product.unit,
          unit_price: product.price_per_unit
        }
      ]);
    }
  };

  const handleRemoveItem = (productId: number) => {
    setSelectedItems(selectedItems.filter(i => i.product_id !== productId));
  };

  const handleUpdateQty = (productId: number, qty: number) => {
    if (qty <= 0) {
      handleRemoveItem(productId);
    } else {
      setSelectedItems(selectedItems.map(i => i.product_id === productId ? { ...i, quantity: qty } : i));
    }
  };

  const total = selectedItems.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplierId || selectedItems.length === 0) return;

    setSubmitting(true);
    try {
      await api.post('/orders', {
        supplier_id: selectedSupplierId,
        delivery_address: deliveryAddress,
        notes,
        items: selectedItems
      });
      onOrderCreated();
      onClose();
    } catch (error) {
      console.error('Error al crear pedido:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Nuevo Pedido B2B a Proveedor" maxWidth="2xl">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Supplier Selector */}
        <div>
          <Select
            label="Selecciona el Proveedor"
            value={selectedSupplierId}
            onChange={(e) => setSelectedSupplierId(Number(e.target.value))}
            required
          >
            {suppliers.map(s => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.category}) - Rating: ★ {s.rating}
              </option>
            ))}
          </Select>
        </div>

        {/* Product Picker Grid */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            Productos Disponibles del Catálogo
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1 border border-slate-200 rounded-xl bg-slate-50/50">
            {availableProducts.map(prod => (
              <div
                key={prod.id}
                className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-xs flex items-center justify-between hover:border-emerald-400 transition-colors"
              >
                <div className="min-w-0 pr-2">
                  <p className="text-xs font-bold text-slate-800 truncate">{prod.name}</p>
                  <p className="text-[11px] text-emerald-700 font-semibold">
                    {formatCOP(prod.price_per_unit)} / {prod.unit}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleAddItem(prod)}
                  className="shrink-0 h-7 text-xs px-2 text-emerald-700 hover:bg-emerald-50 border-emerald-300"
                >
                  <Plus className="w-3 h-3 mr-0.5" />
                  Agregar
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Items Table */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            Ítems del Pedido ({selectedItems.length})
          </label>
          {selectedItems.length === 0 ? (
            <p className="text-xs text-slate-400 italic text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No has seleccionado productos. Haz clic en "Agregar" arriba.
            </p>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/80 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Producto</th>
                    <th className="p-2.5 text-center w-24">Cantidad</th>
                    <th className="p-2.5 text-right">Precio</th>
                    <th className="p-2.5 text-right">Subtotal</th>
                    <th className="p-2.5 w-8"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedItems.map(item => (
                    <tr key={item.product_id}>
                      <td className="p-2.5 font-medium text-slate-800">{item.name}</td>
                      <td className="p-2.5 text-center">
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleUpdateQty(item.product_id, Number(e.target.value))}
                          className="w-16 px-2 py-1 text-center text-xs border border-slate-300 rounded focus:ring-1 focus:ring-emerald-500"
                        />
                      </td>
                      <td className="p-2.5 text-right text-slate-600">{formatCOP(item.unit_price)}</td>
                      <td className="p-2.5 text-right font-bold text-slate-900">{formatCOP(item.quantity * item.unit_price)}</td>
                      <td className="p-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.product_id)}
                          className="text-rose-500 hover:text-rose-700 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Address and Notes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Dirección de Entrega"
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
            required
          />
          <Input
            label="Notas / Instrucciones"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ej. Entregar antes de las 11:30 AM"
          />
        </div>

        {/* Total and Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          <div>
            <span className="text-xs text-slate-500 block">Total a Pagar Estimado:</span>
            <span className="text-xl font-black text-emerald-700">{formatCOP(total)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={submitting || selectedItems.length === 0}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {submitting ? 'Creando Pedido...' : 'Emitir Pedido B2B'}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
