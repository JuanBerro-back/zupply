import crypto from 'crypto';

/**
 * Genera un CUFE (Código Único de Facturación Electrónica) según especificación DIAN
 * Algoritmo SHA-384 basado en concatenación de parámetros de la factura
 */
export function generateCUFE(params: {
  invoiceCode: string;
  date: string;
  time: string;
  subtotal: number;
  iva: number;
  impoconsumo: number;
  total: number;
  sellerNit: string;
  buyerNit: string;
  techKey?: string;
}): string {
  const techKey = params.techKey || 'zupply_dian_tech_key_bga_2026_x99';
  const rawString = `${params.invoiceCode}${params.date}${params.time}${params.subtotal.toFixed(2)}01${params.iva.toFixed(2)}04${params.impoconsumo.toFixed(2)}${params.total.toFixed(2)}${params.sellerNit}${params.buyerNit}${techKey}`;
  
  return crypto.createHash('sha384').update(rawString).digest('hex');
}
