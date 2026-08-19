import React from 'react';
import { Printer, Mail, CheckCircle2, ShieldCheck, QrCode } from 'lucide-react';
import { Invoice } from '../../types';
import { formatCOP, formatDate } from '../../lib/utils';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

interface InvoicePrintModalProps {
  invoice: Invoice | null;
  isOpen: boolean;
  onClose: () => void;
  onSendEmail: (invoiceId: number, email: string) => Promise<void>;
}

export const InvoicePrintModal: React.FC<InvoicePrintModalProps> = ({
  invoice,
  isOpen,
  onClose,
  onSendEmail
}) => {
  const [emailSending, setEmailSending] = React.useState(false);
  const [emailSent, setEmailSent] = React.useState(false);

  if (!invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleEmail = async () => {
    setEmailSending(true);
    try {
      await onSendEmail(invoice.id, invoice.client_email);
      setEmailSent(true);
      setTimeout(() => setEmailSent(false), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setEmailSending(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Comprobante: ${invoice.invoice_code}`} maxWidth="md">
      <div className="space-y-4">
        {/* Printable Ticket Receipt */}
        <div id="thermal-ticket" className="bg-slate-50 p-5 rounded-xl border border-slate-300 font-mono text-xs text-slate-800 space-y-3 shadow-inner">
          {/* Header */}
          <div className="text-center border-b border-dashed border-slate-400 pb-3">
            <h3 className="text-sm font-black tracking-wider text-slate-900">
              {invoice.restaurant_name || 'RANCHO GRANDE BGA'}
            </h3>
            <p className="text-[11px] text-slate-600">NIT: 900.123.456-7</p>
            <p className="text-[10px] text-slate-500">Cra 27 #45-32, Cabecera, Bucaramanga</p>
            <p className="text-[10px] text-slate-500">Tel: (607) 634-5678</p>
            <div className="mt-2 inline-block px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
              {invoice.mode === 'electronica'
                ? 'FACTURA ELECTRÓNICA DE VENTA'
                : invoice.mode === 'pos'
                ? 'DOCUMENTO EQUIVALENTE POS'
                : `COMANDA ${invoice.mesa || 'MESA'} - ${invoice.mesero || 'SALÓN'}`}
            </div>
          </div>

          {/* Details */}
          <div className="space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500">N° Factura:</span>
              <span className="font-bold">{invoice.invoice_code}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Fecha/Hora:</span>
              <span>{formatDate(invoice.issued_at)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Cliente:</span>
              <span className="font-semibold truncate max-w-[180px]">{invoice.client_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">NIT/CC:</span>
              <span>{invoice.client_id_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Medio de Pago:</span>
              <span className="font-semibold">{invoice.payment_method}</span>
            </div>
          </div>

          {/* Items Table */}
          <div className="border-t border-b border-dashed border-slate-400 py-2">
            <div className="flex justify-between font-bold text-[10px] text-slate-600 uppercase mb-1">
              <span>Cant. / Descrip.</span>
              <span>Total</span>
            </div>
            <div className="space-y-1.5">
              {(invoice.items || []).map((it, idx) => (
                <div key={idx} className="flex justify-between items-start text-[11px]">
                  <div className="pr-2">
                    <span className="font-bold">{it.quantity}x</span> {it.description}
                  </div>
                  <span className="font-semibold shrink-0">{formatCOP(it.subtotal)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals Breakdown */}
          <div className="space-y-1 text-[11px] pt-1">
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal:</span>
              <span>{formatCOP(invoice.subtotal)}</span>
            </div>
            {Number(invoice.iva_amount) > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>IVA ({invoice.iva_rate}%):</span>
                <span>{formatCOP(invoice.iva_amount)}</span>
              </div>
            )}
            {Number(invoice.impoconsumo_amount) > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Impoconsumo ({invoice.impoconsumo_rate}%):</span>
                <span>{formatCOP(invoice.impoconsumo_amount)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-black text-slate-900 border-t border-slate-400 pt-1.5 mt-1">
              <span>TOTAL PAGADO:</span>
              <span>{formatCOP(invoice.total)}</span>
            </div>
          </div>

          {/* DIAN CUFE / QR representation */}
          {invoice.cufe && (
            <div className="border-t border-dashed border-slate-400 pt-3 text-center space-y-1">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>VALIDACIÓN DIAN AUTORIZADA</span>
              </div>
              <p className="text-[8px] text-slate-500 break-all font-mono">
                CUFE: {invoice.cufe}
              </p>
            </div>
          )}

          <div className="text-center text-[9px] text-slate-400 pt-1">
            *** GRACIAS POR SU COMPRA ***<br />
            Software Zupply IA v2.0
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleEmail}
            disabled={emailSending}
            className="text-xs"
          >
            {emailSent ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                <span>Correo Enviado</span>
              </>
            ) : (
              <>
                <Mail className="w-3.5 h-3.5 mr-1 text-slate-600" />
                <span>{emailSending ? 'Enviando...' : 'Reenviar Email'}</span>
              </>
            )}
          </Button>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Cerrar
            </Button>
            <Button size="sm" onClick={handlePrint} className="bg-slate-900 hover:bg-slate-800 text-white">
              <Printer className="w-3.5 h-3.5 mr-1" />
              Imprimir Ticket
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
