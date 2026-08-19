import nodemailer from 'nodemailer';
import { Invoice } from '../types';

export async function sendInvoiceEmail(invoice: Invoice, clientEmail: string): Promise<{ success: boolean; message: string }> {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.ethereal.email',
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER || 'ethereal.user@ethereal.email',
        pass: process.env.SMTP_PASS || 'ethereal.pass',
      },
    });

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <div style="background-color: #0f172a; padding: 20px; text-align: center; border-radius: 6px 6px 0 0; color: white;">
          <h1 style="margin: 0; color: #10b981;">ZUPPLY IA</h1>
          <p style="margin: 5px 0 0 0; font-size: 14px; color: #94a3b8;">Factura Electrónica Validada por la DIAN</p>
        </div>
        <div style="padding: 20px;">
          <h2>Factura Electrónica N°: ${invoice.invoice_code}</h2>
          <p><strong>Restaurante:</strong> ${invoice.restaurant_name || 'Rancho Grande BGA'}</p>
          <p><strong>Cliente:</strong> ${invoice.client_name}</p>
          <p><strong>Identificación:</strong> ${invoice.client_id_type.toUpperCase()} ${invoice.client_id_number}</p>
          <p><strong>Fecha de emisión:</strong> ${invoice.issued_at || new Date().toISOString()}</p>
          <p><strong>CUFE:</strong> <span style="font-family: monospace; font-size: 11px; word-break: break-all; color: #475569;">${invoice.cufe || 'N/A'}</span></p>

          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <thead>
              <tr style="background-color: #f8fafc; border-bottom: 2px solid #cbd5e1; text-align: left;">
                <th style="padding: 8px;">Descripción</th>
                <th style="padding: 8px; text-align: center;">Cant.</th>
                <th style="padding: 8px; text-align: right;">Precio</th>
                <th style="padding: 8px; text-align: right;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${(invoice.items || []).map(item => `
                <tr style="border-bottom: 1px solid #e2e8f0;">
                  <td style="padding: 8px;">${item.description}</td>
                  <td style="padding: 8px; text-align: center;">${item.quantity}</td>
                  <td style="padding: 8px; text-align: right;">$${Number(item.unit_price).toLocaleString('es-CO')}</td>
                  <td style="padding: 8px; text-align: right;">$${Number(item.subtotal).toLocaleString('es-CO')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div style="text-align: right; margin-top: 15px; border-top: 2px solid #cbd5e1; padding-top: 10px;">
            <p style="margin: 4px 0;">Subtotal: $${Number(invoice.subtotal).toLocaleString('es-CO')}</p>
            <p style="margin: 4px 0;">IVA (${invoice.iva_rate}%): $${Number(invoice.iva_amount).toLocaleString('es-CO')}</p>
            <p style="margin: 4px 0;">Impoconsumo (${invoice.impoconsumo_rate}%): $${Number(invoice.impoconsumo_amount).toLocaleString('es-CO')}</p>
            <h3 style="margin: 10px 0 0 0; color: #059669;">Total a Pagar: $${Number(invoice.total).toLocaleString('es-CO')} COP</h3>
          </div>
        </div>
        <div style="background-color: #f1f5f9; padding: 15px; text-align: center; font-size: 12px; color: #64748b; border-radius: 0 0 6px 6px;">
          Documento generado electrónicamente por Zupply IA ERP • Bucaramanga, Colombia
        </div>
      </div>
    `;

    // Attempt sending or log simulated dispatch in development
    if (process.env.SMTP_USER && process.env.SMTP_USER !== 'ethereal.user@ethereal.email') {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || '"Zupply IA" <facturacion@zupply.com.co>',
        to: clientEmail,
        subject: `Factura Electrónica ${invoice.invoice_code} - ${invoice.restaurant_name || 'Zupply IA'}`,
        html: htmlContent,
      });
    } else {
      console.log(`[SIMULACIÓN EMAIL] Factura ${invoice.invoice_code} despachada a: ${clientEmail}`);
    }

    return { success: true, message: `Factura enviada exitosamente a ${clientEmail}` };
  } catch (error: any) {
    console.error('Error al enviar correo de factura:', error);
    return { success: false, message: error.message || 'Error al enviar correo' };
  }
}
