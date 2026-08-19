import React, { useState, useEffect } from 'react';
import {
  Store,
  Star,
  MapPin,
  Phone,
  Mail,
  ShoppingBag,
  RefreshCw,
  Search,
  MessageSquarePlus,
  CheckCircle2
} from 'lucide-react';
import { api } from '../../lib/api';
import { Supplier } from '../../types';
import { formatCOP } from '../../lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { SupplierReviewModal } from './SupplierReviewModal';

export const ProveedoresCatalog: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedSupplierForReview, setSelectedSupplierForReview] = useState<Supplier | null>(null);

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const data = await api.get<Supplier[]>('/suppliers');
      setSuppliers(data);
    } catch (error) {
      console.error('Error fetching suppliers:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const filteredSuppliers = suppliers.filter(s => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.category.toLowerCase().includes(search.toLowerCase());

    const matchesCat = categoryFilter === 'all' || s.category.toLowerCase() === categoryFilter.toLowerCase();

    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Store className="w-6 h-6 text-emerald-600" />
            <span>Directorio de Proveedores B2B Bucaramanga</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Empresas y distribuidoras mayoristas aliadas con entrega garantizada en Bucaramanga y área metro.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchSuppliers}>
          <RefreshCw className="w-3.5 h-3.5 mr-1" />
          Refrescar
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar proveedor por nombre o insumo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="text-xs py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:ring-2 focus:ring-emerald-500 w-full sm:w-48"
        >
          <option value="all">Todas las categorías</option>
          <option value="Carnes">Carnes</option>
          <option value="Lácteos">Lácteos</option>
          <option value="Mariscos">Mariscos</option>
          <option value="Verduras">Verduras</option>
          <option value="Bebidas">Bebidas</option>
        </select>
      </div>

      {/* Supplier Cards Grid */}
      {loading ? (
        <div className="py-16 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
          <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
          <span className="text-xs">Cargando catálogo mayorista...</span>
        </div>
      ) : filteredSuppliers.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <Store className="w-10 h-10 mx-auto text-slate-300 mb-2" />
          <p className="text-sm font-semibold text-slate-600">No se encontraron proveedores</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSuppliers.map(supplier => (
            <Card key={supplier.id} className="hover:shadow-md transition-all border border-slate-200 flex flex-col justify-between">
              <div>
                <CardHeader className="bg-slate-50/50 pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                      {supplier.category}
                    </span>
                    <CardTitle className="text-base mt-2">{supplier.name}</CardTitle>
                    <p className="text-[11px] text-slate-500 font-mono">NIT: {supplier.nit}</p>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-lg text-xs font-bold shadow-xs">
                      <span>★</span>
                      <span>{supplier.rating}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      {supplier.review_count} opiniones
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 pt-3">
                  <div className="space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{supplier.address}, {supplier.city}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{supplier.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{supplier.email}</span>
                    </div>
                  </div>

                  {/* Reviews preview */}
                  {(supplier.reviews || []).length > 0 && (
                    <div className="pt-2 border-t border-slate-100">
                      <p className="text-[11px] font-bold text-slate-700 mb-1">Última Reseña:</p>
                      <div className="p-2 rounded-lg bg-slate-50 text-[11px] text-slate-600 italic border border-slate-100">
                        "{supplier.reviews![0].comment}"
                        <span className="block not-italic font-semibold text-[10px] text-slate-500 mt-1">
                          - {supplier.reviews![0].reviewer_name}
                        </span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </div>

              {/* Card Footer Actions */}
              <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedSupplierForReview(supplier)}
                  className="w-full text-xs"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5 mr-1 text-slate-600" />
                  Calificar Proveedor
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Review Modal */}
      <SupplierReviewModal
        supplier={selectedSupplierForReview}
        isOpen={!!selectedSupplierForReview}
        onClose={() => setSelectedSupplierForReview(null)}
        onReviewAdded={fetchSuppliers}
      />
    </div>
  );
};
