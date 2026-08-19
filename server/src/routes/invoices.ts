import { Router, Response } from 'express';
import { memoryDb } from '../db';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';
import { generateCUFE } from '../utils/cufe';
import { sendInvoiceEmail } from '../utils/email';
import { Invoice } from '../types';

const router = Router();

// GET /api/invoices
router.get('/', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const restaurantId = user.restaurant_id || 1;
  const { mode, status } = req.query;

  let list = memoryDb.invoices.filter(i => i.restaurant_id === restaurantId);

  if (mode) {
    list = list.filter(i => i.mode === mode);
  }

  if (status) {
    list = list.filter(i => i.status === status);
  }

  list.sort((a, b) => new Date(b.issued_at || 0).getTime() - new Date(a.issued_at || 0).getTime());

  res.json(list);
});

// GET /api/invoices/:id
router.get('/:id', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);
  const invoice = memoryDb.invoices.find(i => i.id === id);

  if (!invoice) {
    res.status(404).json({ error: 'Factura no encontrada' });
    return;
  }

  res.json(invoice);
});

// POST /api/invoices (Create invoice in Electronic, POS, or Comanda mode)
router.post('/', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  const {
    mode,
    client_name,
    client_id_number,
    client_id_type,
    client_email,
    client_address,
    payment_method,
    mesa,
    mesero,
    items,
    iva_rate,
    impoconsumo_rate,
    send_email
  } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'La factura requiere al menos un ítem' });
    return;
  }

  const user = req.user!;
  const restaurantId = user.restaurant_id || 1;
  const restaurant = memoryDb.restaurants.find(r => r.id === restaurantId);

  const nextId = memoryDb.invoices.length ? Math.max(...memoryDb.invoices.map(i => i.id)) + 1 : 1;
  
  // Prefix based on mode
  const invoicePrefix = mode === 'electronica' ? 'FE' : (mode === 'pos' ? 'POS' : 'COM');
  const invoiceCode = `${invoicePrefix}-${9480 + nextId}`;

  let subtotal = 0;
  const formattedItems = items.map((item: any, idx: number) => {
    const qty = Number(item.quantity || 1);
    const price = Number(item.unit_price || 0);
    const itemSubtotal = qty * price;
    subtotal += itemSubtotal;

    return {
      id: idx + 1,
      invoice_id: nextId,
      description: item.description || item.name || 'Consumo',
      quantity: qty,
      unit_price: price,
      subtotal: itemSubtotal
    };
  });

  const parsedIvaRate = iva_rate !== undefined ? Number(iva_rate) : (mode === 'electronica' ? 19 : 0);
  const parsedImpoRate = impoconsumo_rate !== undefined ? Number(impoconsumo_rate) : (mode === 'comandas' || mode === 'pos' ? 8 : 0);

  const ivaAmount = subtotal * (parsedIvaRate / 100);
  const impoconsumoAmount = subtotal * (parsedImpoRate / 100);
  const total = subtotal + ivaAmount + impoconsumoAmount;

  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const timeStr = now.toTimeString().split(' ')[0];

  // Generate DIAN CUFE
  const cufe = generateCUFE({
    invoiceCode,
    date: dateStr,
    time: timeStr,
    subtotal,
    iva: ivaAmount,
    impoconsumo: impoconsumoAmount,
    total,
    sellerNit: restaurant?.nit || '900123456-7',
    buyerNit: client_id_number || '222222222222'
  });

  const newInvoice: Invoice = {
    id: nextId,
    invoice_code: invoiceCode,
    cufe,
    mode: mode || 'electronica',
    restaurant_id: restaurantId,
    restaurant_name: restaurant?.name || 'Rancho Grande BGA',
    client_name: client_name || (mode === 'comandas' ? `Mesa ${mesa || '1'}` : 'Consumidor Final'),
    client_id_number: client_id_number || '222222222222',
    client_id_type: client_id_type || 'cedula',
    client_email: client_email || 'cliente@facturacion.com',
    client_address: client_address || 'Bucaramanga',
    subtotal,
    iva_rate: parsedIvaRate,
    iva_amount: ivaAmount,
    impoconsumo_rate: parsedImpoRate,
    impoconsumo_amount: impoconsumoAmount,
    total,
    payment_method: payment_method || 'Efectivo',
    status: 'emitida',
    mesa: mesa || undefined,
    mesero: mesero || undefined,
    issued_at: now.toISOString(),
    items: formattedItems
  };

  memoryDb.invoices.unshift(newInvoice);

  // Automatically register in accounting transactions
  memoryDb.accounting_transactions.unshift({
    id: memoryDb.accounting_transactions.length + 1,
    restaurant_id: restaurantId,
    type: 'ingreso',
    amount: total,
    description: `Factura ${invoiceCode} - ${newInvoice.client_name}`,
    category: 'Ventas',
    reference_type: 'invoice',
    reference_id: nextId,
    payment_method: newInvoice.payment_method,
    transaction_date: dateStr,
    created_by: user.id,
    created_at: now.toISOString()
  });

  // Optionally send email
  if (send_email && newInvoice.client_email) {
    await sendInvoiceEmail(newInvoice, newInvoice.client_email);
  }

  res.status(201).json(newInvoice);
});

// POST /api/invoices/:id/send-email
router.post('/:id/send-email', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);
  const { email } = req.body;
  const invoice = memoryDb.invoices.find(i => i.id === id);

  if (!invoice) {
    res.status(404).json({ error: 'Factura no encontrada' });
    return;
  }

  const targetEmail = email || invoice.client_email;
  if (!targetEmail) {
    res.status(400).json({ error: 'Dirección de correo requerida' });
    return;
  }

  const result = await sendInvoiceEmail(invoice, targetEmail);
  res.json(result);
});

export default router;
