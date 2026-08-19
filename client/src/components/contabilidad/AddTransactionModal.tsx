import React, { useState } from 'react';
import { api } from '../../lib/api';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input, Select } from '../ui/Input';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTransactionAdded: () => void;
}

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  isOpen,
  onClose,
  onTransactionAdded
}) => {
  const [type, setType] = useState<'ingreso' | 'egreso'>('egreso');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Compras Insumos');
  const [paymentMethod, setPaymentMethod] = useState('Efectivo');
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split('T')[0]);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !description) return;

    setSubmitting(true);
    try {
      await api.post('/accounting/transactions', {
        type,
        amount: Number(amount),
        description,
        category,
        payment_method: paymentMethod,
        transaction_date: transactionDate
      });
      onTransactionAdded();
      onClose();
    } catch (error) {
      console.error('Error adding transaction:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Registrar Movimiento de Caja" maxWidth="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setType('ingreso');
              setCategory('Ventas');
            }}
            className={`py-2 text-xs font-bold rounded-lg transition-all ${
              type === 'ingreso'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            + Ingreso
          </button>
          <button
            type="button"
            onClick={() => {
              setType('egreso');
              setCategory('Compras Insumos');
            }}
            className={`py-2 text-xs font-bold rounded-lg transition-all ${
              type === 'egreso'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            - Egreso
          </button>
        </div>

        <Input
          label="Monto en Pesos (COP)"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Ej. 150000"
          required
        />

        <Input
          label="Concepto / Descripción"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ej. Pago servicios de gas / Compra de verduras"
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Categoría"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {type === 'ingreso' ? (
              <>
                <option value="Ventas">Ventas Restaurante</option>
                <option value="Eventos">Eventos / Catering</option>
                <option value="Otros Ingresos">Otros Ingresos</option>
              </>
            ) : (
              <>
                <option value="Compras Insumos">Compras Insumos</option>
                <option value="Nómina">Nómina Empleados</option>
                <option value="Servicios">Servicios Públicos</option>
                <option value="Mantenimiento">Mantenimiento</option>
                <option value="Otros Gastos">Otros Gastos</option>
              </>
            )}
          </Select>

          <Select
            label="Medio de Pago"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            <option value="Efectivo">Efectivo</option>
            <option value="Bancolombia">Bancolombia Transferencia</option>
            <option value="Nequi">Nequi</option>
            <option value="Tarjeta">Tarjeta Débito/Crédito</option>
          </Select>
        </div>

        <Input
          label="Fecha"
          type="date"
          value={transactionDate}
          onChange={(e) => setTransactionDate(e.target.value)}
          required
        />

        <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={submitting}
            className={type === 'ingreso' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-rose-600 hover:bg-rose-700 text-white'}
          >
            {submitting ? 'Guardando...' : 'Registrar Movimiento'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
