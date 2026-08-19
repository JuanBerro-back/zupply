import React, { useState, useEffect } from 'react';
import {
  FileText,
  Plus,
  Search,
  Printer,
  Mail,
  ShieldCheck,
  Receipt,
  Utensils,
  RefreshCw,
  Eye,
  CheckCircle,
  TrendingUp
} from 'lucide-react';
import { api } from '../../lib/api';
import { Invoice, MenuProduct } from '../../types';
import { formatCOP, formatDate } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input, Select } from '../ui/Input';
import { InvoicePrintModal } from './InvoicePrintModal';

export const FacturacionModule: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [menuProducts, setMenuProducts] = useState<MenuProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [modeFilter, setModeFilter] = useState<string>('all');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // New Invoice Form State
  const [isCreating, setIsCreating] = useState(false);
  const [invoiceMode, setInvoiceMode] = useState<'electronica' | 'pos' | 'comandas'>('electronica');
  const [clientName, setClientName] = useState('');
  const [clientIdNumber, setClientIdNumber] = useState('');
  const [clientIdType, setClientIdType] = useState<'nit' | 'cedula' | 'email' | 'Pasaporte'>('cedula');
  const [clientEmail, setClientEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Efectivo' | 'Tarjeta' | 'Nequi' | 'PSE' | 'Daviplata' | 'Credito'>('PSE');
  const [mesa, setMesa] = useState('Mesa 1');
  const [mesero, setMesero] = useState('Carlos Rueda');
  const [invoiceItems, setInvoiceItems] = useState<{ description: string; quantity: number; unit_price: number }[]>([]);
  const [sendEmail, setSendEmail] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const [invData, menuData] = await Promise.all([
        api.get<Invoice[]>('/invoices'),
        api.get<MenuProduct[]>('/menu')
      ]);
      setInvoices(invData);
      setMenuProducts(menuData);
    } catch (error) {
      console.error('Error fetching invoices/menu:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const handleAddDishToInvoice = (dish: MenuProduct) => {
    const existing = invoiceItems.find(i => i.description === dish.name);
    if (existing) {
      setInvoiceItems(invoiceItems.map(i => i.description === dish.name ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setInvoiceItems([
        ...invoiceItems,
        { description: dish.name, quantity: 1, unit_price: dish.price }
      ]);
    }
  };

  const handleRemoveItem = (index: number) => {
    setInvoiceItems(invoiceItems.filter((_, idx) => idx !== index));
  };

  const handleUpdateQty = (index: number, qty: number) => {
    if (qty <= 0) {
      handleRemoveItem(index);
    } else {
      setInvoiceItems(invoiceItems.map((it, idx) => idx === index ? { ...it, quantity: qty } : it));
    }
  };

  const subtotal = invoiceItems.reduce((sum, it) => sum + (it.quantity * it.unit_price), 0);
  const ivaRate = invoiceMode === 'electronica' ? 19 : 0;
  const impoRate = invoiceMode === 'pos' || invoiceMode === 'comandas' ? 8 : 0;
  const ivaAmount = subtotal * (ivaRate / 100);
  const impoAmount = subtotal * (impoRate / 100);
  const total = subtotal + ivaAmount + impoAmount;

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (invoiceItems.length === 0) return;

    setSubmitting(true);
    try {
      const res = await api.post<Invoice>('/invoices', {
        mode: invoiceMode,
        client_name: clientName || (invoiceMode === 'comandas' ? mesa : 'Consumidor Final'),
        client_id_number: clientIdNumber || '222222222222',
        client_id_type: clientIdType,
        client_email: clientEmail || 'cliente@factura.com',
        payment_method: paymentMethod,
        mesa: invoiceMode === 'comandas' ? mesa : undefined,
        mesero: invoiceMode === 'comandas' ? mesero : undefined,
        iva_rate: ivaRate,
        impoconsumo_rate: impoRate,
        items: invoiceItems,
        send_email: sendEmail
      });

      setInvoiceItems([]);
      setIsCreating(false);
      fetchInvoices();
      setSelectedInvoice(res);
    } catch (error) {
      console.error('Error creating invoice:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendEmail = async (invoiceId: number, email: string) => {
    await api.post(`/invoices/${invoiceId}/send-email`, { email });
  };

  const filteredInvoices = invoices.filter(inv => {
    if (modeFilter === 'all') return true;
    return inv.mode === modeFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header & Modes */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-emerald-600" />
            <span>Facturación Electrónica DIAN & POS</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Generación de facturas con CUFE SHA-384, cálculo de IVA (19%) e Impoconsumo (8%), y comandas.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchInvoices}>
            <RefreshCw className="w-3.5 h-3.5 mr-1" />
            Refrescar
          </Button>

          <Button size="sm" onClick={() => setIsCreating(true)}>
            <Plus className="w-4 h-4 mr-1" />
            Emitir Comprobante
          </Button>
        </div>
      </div>

      {/* Mode Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setModeFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            modeFilter === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Todos ({invoices.length})
        </button>
        <button
          onClick={() => setModeFilter('electronica')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
            modeFilter === 'electronica' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          Electrónica DIAN ({invoices.filter(i => i.mode === 'electronica').length})
        </button>
        <button
          onClick={() => setModeFilter('pos')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
            modeFilter === 'pos' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Receipt className="w-3.5 h-3.5" />
          POS ({invoices.filter(i => i.mode === 'pos').length})
        </button>
        <button
          onClick={() => setModeFilter('comandas')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
            modeFilter === 'comandas' ? 'bg-amber-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Utensils className="w-3.5 h-3.5" />
          Comandas de Mesa ({invoices.filter(i => i.mode === 'comandas').length})
        </button>
      </div>

      {/* Main Form Drawer / Accordion */}
      {isCreating && (
        <Card className="border-2 border-emerald-500/50 shadow-md">
          <CardHeader className="bg-emerald-50/50 border-b border-emerald-100">
            <CardTitle className="text-emerald-950 flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-600" />
              <span>Emitir Nuevo Documento Fiscal / Comanda</span>
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setIsCreating(false)}>
              Cerrar Formulario
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateInvoice} className="space-y-6">
              {/* 3 Modes Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setInvoiceMode('electronica')}
                  className={`p-3.5 rounded-xl border-2 text-left transition-all ${
                    invoiceMode === 'electronica'
                      ? 'border-emerald-600 bg-emerald-50/60 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-xs text-slate-800">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Factura Electrónica (FE)</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Validación DIAN con CUFE SHA-384 + IVA 19%
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setInvoiceMode('pos')}
                  className={`p-3.5 rounded-xl border-2 text-left transition-all ${
                    invoiceMode === 'pos'
                      ? 'border-indigo-600 bg-indigo-50/60 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-xs text-slate-800">
                    <Receipt className="w-4 h-4 text-indigo-600" />
                    <span>Documento POS</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Caja mostrador con Impoconsumo 8%
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setInvoiceMode('comandas')}
                  className={`p-3.5 rounded-xl border-2 text-left transition-all ${
                    invoiceMode === 'comandas'
                      ? 'border-amber-600 bg-amber-50/60 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-xs text-slate-800">
                    <Utensils className="w-4 h-4 text-amber-600" />
                    <span>Comanda de Mesa</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Servicio a mesa y despacho a cocina
                  </p>
                </button>
              </div>

              {/* Client / Table details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {invoiceMode === 'comandas' ? (
                  <>
                    <Input
                      label="Número o Nombre de Mesa"
                      value={mesa}
                      onChange={(e) => setMesa(e.target.value)}
                      placeholder="Ej. Mesa 4 o Barra 2"
                      required
                    />
                    <Input
                      label="Nombre del Mesero"
                      value={mesero}
                      onChange={(e) => setMesero(e.target.value)}
                      placeholder="Ej. Miguel Torres"
                      required
                    />
                    <Select
                      label="Medio de Pago Previsto"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                    >
                      <option value="Efectivo">Efectivo</option>
                      <option value="Nequi">Nequi</option>
                      <option value="Daviplata">Daviplata</option>
                      <option value="Tarjeta">Tarjeta Débito/Crédito</option>
                    </Select>
                  </>
                ) : (
                  <>
                    <Input
                      label="Nombre o Razón Social Cliente"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Ej. Inversiones Santander SAS o Juan Pérez"
                      required
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <Select
                        label="Tipo Doc."
                        value={clientIdType}
                        onChange={(e) => setClientIdType(e.target.value as any)}
                      >
                        <option value="cedula">Cédula</option>
                        <option value="nit">NIT</option>
                        <option value="Pasaporte">Pasaporte</option>
                      </Select>
                      <Input
                        label="Número"
                        value={clientIdNumber}
                        onChange={(e) => setClientIdNumber(e.target.value)}
                        placeholder="Ej. 1098765432"
                        required
                      />
                    </div>
                    <Input
                      label="Correo Electrónico (Para envío DIAN)"
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="cliente@correo.com"
                    />
                  </>
                )}
              </div>

              {/* Menu Dishes Picker */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Selecciona Platos del Menú de Rancho Grande
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 max-h-36 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200">
                  {menuProducts.map(dish => (
                    <button
                      key={dish.id}
                      type="button"
                      onClick={() => handleAddDishToInvoice(dish)}
                      className="p-2 rounded-lg bg-white border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 text-left transition-all text-xs"
                    >
                      <p className="font-bold text-slate-800 truncate">{dish.name}</p>
                      <p className="text-emerald-700 font-semibold">{formatCOP(dish.price)}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Invoice Items */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Ítems del Documento ({invoiceItems.length})
                </label>
                {invoiceItems.length === 0 ? (
                  <p className="text-xs text-slate-400 italic text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    Haz clic en los platos del menú arriba para agregarlos a la comanda/factura.
                  </p>
                ) : (
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="p-2.5">Descripción</th>
                          <th className="p-2.5 text-center w-24">Cantidad</th>
                          <th className="p-2.5 text-right">Precio</th>
                          <th className="p-2.5 text-right">Subtotal</th>
                          <th className="p-2.5 w-8"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {invoiceItems.map((item, idx) => (
                          <tr key={idx}>
                            <td className="p-2.5 font-semibold text-slate-800">{item.description}</td>
                            <td className="p-2.5 text-center">
                              <input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) => handleUpdateQty(idx, Number(e.target.value))}
                                className="w-16 px-2 py-1 text-center text-xs border border-slate-300 rounded"
                              />
                            </td>
                            <td className="p-2.5 text-right text-slate-600">{formatCOP(item.unit_price)}</td>
                            <td className="p-2.5 text-right font-bold text-slate-900">
                              {formatCOP(item.quantity * item.unit_price)}
                            </td>
                            <td className="p-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(idx)}
                                className="text-rose-500 hover:text-rose-700 text-xs font-bold"
                              >
                                ✕
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Tax & Total Summary */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-xs text-slate-600 w-full sm:w-auto">
                  <p>Subtotal: <span className="font-semibold">{formatCOP(subtotal)}</span></p>
                  {ivaRate > 0 && (
                    <p>IVA ({ivaRate}%): <span className="font-semibold text-emerald-700">{formatCOP(ivaAmount)}</span></p>
                  )}
                  {impoRate > 0 && (
                    <p>Impoconsumo ({impoRate}%): <span className="font-semibold text-indigo-700">{formatCOP(impoAmount)}</span></p>
                  )}
                </div>

                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="text-right">
                    <span className="text-xs text-slate-500 block">Total Liquidado:</span>
                    <span className="text-xl font-black text-slate-900">{formatCOP(total)} COP</span>
                  </div>

                  <Button
                    type="submit"
                    disabled={submitting || invoiceItems.length === 0}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    {submitting ? 'Emitiendo...' : 'Emitir Factura DIAN'}
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Invoices List Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="py-16 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
              <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
              <span className="text-xs">Cargando facturas...</span>
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <FileText className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-600">No hay facturas en esta modalidad</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-600 font-semibold uppercase">
                  <tr>
                    <th className="px-5 py-3.5">N° Factura</th>
                    <th className="px-5 py-3.5">Modo Fiscal</th>
                    <th className="px-5 py-3.5">Cliente / Mesa</th>
                    <th className="px-5 py-3.5">Subtotal</th>
                    <th className="px-5 py-3.5">Impuestos</th>
                    <th className="px-5 py-3.5">Total Liquidado</th>
                    <th className="px-5 py-3.5">Fecha Emisión</th>
                    <th className="px-5 py-3.5 text-right">Comprobante</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredInvoices.map(inv => (
                    <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-4 font-mono font-extrabold text-slate-900">
                        {inv.invoice_code}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            inv.mode === 'electronica'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                              : inv.mode === 'pos'
                              ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
                              : 'bg-amber-100 text-amber-800 border-amber-200'
                          }`}
                        >
                          {inv.mode === 'electronica' ? 'Electrónica DIAN' : inv.mode === 'pos' ? 'POS' : 'Comanda'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-800">{inv.client_name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{inv.client_id_number}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-600 font-medium">
                        {formatCOP(inv.subtotal)}
                      </td>
                      <td className="px-5 py-4 text-slate-500">
                        {Number(inv.iva_amount) > 0 && <span>IVA: {formatCOP(inv.iva_amount)} </span>}
                        {Number(inv.impoconsumo_amount) > 0 && <span>Impo: {formatCOP(inv.impoconsumo_amount)}</span>}
                        {!inv.iva_amount && !inv.impoconsumo_amount && <span>$ 0</span>}
                      </td>
                      <td className="px-5 py-4 font-black text-slate-900 text-sm">
                        {formatCOP(inv.total)}
                      </td>
                      <td className="px-5 py-4 font-mono text-[11px] text-slate-500">
                        {formatDate(inv.issued_at)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedInvoice(inv)}
                          className="h-7 text-xs px-2.5"
                        >
                          <Printer className="w-3.5 h-3.5 mr-1 text-slate-500" />
                          Ver Ticket
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Invoice Ticket Print Modal */}
      <InvoicePrintModal
        invoice={selectedInvoice}
        isOpen={!!selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
        onSendEmail={handleSendEmail}
      />
    </div>
  );
};
