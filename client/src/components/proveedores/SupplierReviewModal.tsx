import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { api } from '../../lib/api';
import { Supplier } from '../../types';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

interface SupplierReviewModalProps {
  supplier: Supplier | null;
  isOpen: boolean;
  onClose: () => void;
  onReviewAdded: () => void;
}

export const SupplierReviewModal: React.FC<SupplierReviewModalProps> = ({
  supplier,
  isOpen,
  onClose,
  onReviewAdded
}) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!supplier) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/suppliers/${supplier.id}/reviews`, {
        rating,
        comment
      });
      onReviewAdded();
      onClose();
    } catch (error) {
      console.error('Error submitting review:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Calificar a ${supplier.name}`} maxWidth="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Star Picker */}
        <div className="space-y-2 text-center py-2">
          <label className="block text-xs font-semibold text-slate-700">
            ¿Cómo calificarías la calidad y puntualidad del proveedor?
          </label>
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className={`text-2xl transition-transform hover:scale-125 ${
                  star <= rating ? 'text-amber-500' : 'text-slate-300'
                }`}
              >
                ★
              </button>
            ))}
          </div>
          <span className="text-xs font-bold text-slate-600 block">{rating} de 5 Estrellas</span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Comentario o Reseña
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Describe la experiencia con el producto, cadena de frío y tiempo de entrega..."
            rows={4}
            className="w-full p-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            required
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Guardando...' : 'Publicar Reseña'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
