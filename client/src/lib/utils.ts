import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formatea un valor numérico a Pesos Colombianos (COP) en formato es-CO
 */
export function formatCOP(amount: number | string | undefined | null): string {
  if (amount === undefined || amount === null || isNaN(Number(amount))) {
    return '$ 0';
  }
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  }).format(Number(amount));
}

/**
 * Formatea fechas en formato legible en español
 */
export function formatDate(dateString: string | undefined | null): string {
  if (!dateString) return 'N/A';
  try {
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('es-CO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(d);
  } catch {
    return dateString;
  }
}

/**
 * Retorna estilos y badges según el estado del pedido
 */
export function getOrderStatusBadge(status: string) {
  switch (status) {
    case 'nuevo':
      return { label: 'Nuevo', bg: 'bg-blue-100 text-blue-800 border-blue-200' };
    case 'confirmado':
      return { label: 'Confirmado', bg: 'bg-indigo-100 text-indigo-800 border-indigo-200' };
    case 'preparando':
      return { label: 'Preparando', bg: 'bg-amber-100 text-amber-800 border-amber-200' };
    case 'despachado':
      return { label: 'Despachado', bg: 'bg-purple-100 text-purple-800 border-purple-200' };
    case 'en_camino':
      return { label: 'En Camino (GPS)', bg: 'bg-sky-100 text-sky-800 border-sky-200' };
    case 'entregado':
      return { label: 'Entregado', bg: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    case 'cancelado':
      return { label: 'Cancelado', bg: 'bg-rose-100 text-rose-800 border-rose-200' };
    default:
      return { label: status, bg: 'bg-slate-100 text-slate-800 border-slate-200' };
  }
}

/**
 * Retorna estilos según estado de inventario
 */
export function getInventoryStatusBadge(status: 'critical' | 'low' | 'normal') {
  switch (status) {
    case 'critical':
      return { label: 'Crítico', bg: 'bg-rose-100 text-rose-800 border-rose-300' };
    case 'low':
      return { label: 'Bajo', bg: 'bg-amber-100 text-amber-800 border-amber-300' };
    case 'normal':
      return { label: 'Óptimo', bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
  }
}
