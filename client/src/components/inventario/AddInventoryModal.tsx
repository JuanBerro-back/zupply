import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { Supplier } from '../../types';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input, Select } from '../ui/Input';

interface AddInventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onItemAdded: () => void;
}

export const AddInventoryModal: React.FC<AddInventoryModalProps> = ({
  isOpen,
  onClose,
  onItemAdded
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Res');
  const [unit, setUnit] = useState('kg');
  const [currentStock, setCurrentStock] = useState('50');
  const [minStock, setMinStock] = useState('20');
  const [maxStock, setMaxStock] = useState('150');
  const [avgDailyUsage, setAvgDailyUsage] = useState('8');
  const [costPerUnit, setCostPerUnit] = useState('25000');
  const [expiryDate, setExpiryDate] = useState('2026-08-30');
  const [supplierId, setSupplierId] = useState<string>('');
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      api.get<Supplier[]>('/suppliers').then(data => setSuppliers(data));
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/inventory', {
        name,
        category,
        unit,
        current_stock: Number(currentStock),
        min_stock: Number(minStock),
        max_stock: Number(maxStock),
        avg_daily_usage: Number(avgDailyUsage),
        cost_per_unit: Number(costPerUnit),
        expiry_date: expiryDate,
        supplier_id: supplierId ? Number(supplierId) : null
      });
      onItemAdded();
      onClose();
    } catch (error) {
      console.error('Error adding inventory item:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Agregar Insumo al Inventario" maxWidth="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Nombre del Insumo / Ingrediente"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej. Pechuga de pollo marinada"
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Categoría"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="Res">Carnes / Res</option>
            <option value="Pollo">Pollo</option>
            <option value="Cerdo">Cerdo</option>
            <option value="Mariscos">Mariscos</option>
            <option value="Lácteos">Lácteos</option>
            <option value="Verduras">Verduras</option>
            <option value="Bebidas">Bebidas</option>
            <option value="Granos">Granos</option>
          </Select>

          <Select
            label="Unidad de Medida"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          >
            <option value="kg">Kilogramos (kg)</option>
            <option value="litro">Litros</option>
            <option value="unidad">Unidades</option>
            <option value="libra">Libras</option>
            <option value="gramo">Gramos</option>
          </Select>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Input
            label="Stock Inicial"
            type="number"
            value={currentStock}
            onChange={(e) => setCurrentStock(e.target.value)}
            required
          />
          <Input
            label="Stock Mínimo"
            type="number"
            value={minStock}
            onChange={(e) => setMinStock(e.target.value)}
            required
          />
          <Input
            label="Consumo Diario Prom."
            type="number"
            value={avgDailyUsage}
            onChange={(e) => setAvgDailyUsage(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Costo Unitario (COP)"
            type="number"
            value={costPerUnit}
            onChange={(e) => setCostPerUnit(e.target.value)}
            placeholder="Ej. 28000"
            required
          />
          <Input
            label="Fecha de Caducidad (FEFO)"
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            required
          />
        </div>

        <Select
          label="Proveedor Habitual (Opcional)"
          value={supplierId}
          onChange={(e) => setSupplierId(e.target.value)}
        >
          <option value="">-- Sin asignar --</option>
          {suppliers.map(s => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.category})
            </option>
          ))}
        </Select>

        <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Guardando...' : 'Registrar Insumo'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
