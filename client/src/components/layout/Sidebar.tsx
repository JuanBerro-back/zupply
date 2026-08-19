import React from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Boxes,
  FileText,
  DollarSign,
  Store,
  UtensilsCrossed,
  MapPin,
  Truck,
  Sparkles,
  LogOut,
  PackageCheck
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { cn } from '../../lib/utils';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  isOpen,
  setIsOpen
}) => {
  const { user, logout } = useAuth();
  const role = user?.role_name || 'admin';

  // Define navigation items per role
  const isProviderOrDriver = role === 'proveedor_admin' || role === 'domiciliario';

  const restaurantNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'gerente'] },
    { id: 'pedidos', label: 'Pedidos B2B', icon: ShoppingCart, roles: ['admin', 'gerente'] },
    { id: 'inventario', label: 'Inventario & FEFO', icon: Boxes, roles: ['admin', 'gerente', 'empleado'] },
    { id: 'facturacion', label: 'Facturación DIAN', icon: FileText, roles: ['admin', 'gerente'] },
    { id: 'contabilidad', label: 'Flujo de Caja', icon: DollarSign, roles: ['admin', 'gerente'] },
    { id: 'proveedores', label: 'Catálogo Proveedores', icon: Store, roles: ['admin', 'gerente'] },
    { id: 'costeo', label: 'Costeo & Recetas', icon: UtensilsCrossed, roles: ['admin', 'gerente', 'empleado'] },
    { id: 'gps', label: 'GPS en Vivo', icon: MapPin, roles: ['admin', 'gerente'] },
    { id: 'ia', label: 'Zupply IA', icon: Sparkles, roles: ['admin', 'gerente'] }
  ];

  const providerNavItems = [
    { id: 'dashboard', label: 'Dashboard Proveedor', icon: LayoutDashboard, roles: ['proveedor_admin', 'domiciliario'] },
    { id: 'pedidos', label: 'Pedidos Recibidos', icon: ShoppingCart, roles: ['proveedor_admin'] },
    { id: 'mi-inventario', label: 'Mi Catálogo B2B', icon: PackageCheck, roles: ['proveedor_admin'] },
    { id: 'logistica', label: 'Consola Logística', icon: Truck, roles: ['proveedor_admin', 'domiciliario'] },
    { id: 'gps', label: 'Mapa GPS Flota', icon: MapPin, roles: ['proveedor_admin', 'domiciliario'] },
  ];

  const currentNav = isProviderOrDriver ? providerNavItems : restaurantNavItems;
  const filteredNav = currentNav.filter(item => item.roles.includes(role));

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-auto',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand Logo */}
        <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-800 bg-slate-950/40">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 flex items-center justify-center text-white font-black shadow-lg shadow-emerald-500/20">
            Z
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-white tracking-wide text-lg">ZUPPLY</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                IA
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium truncate">Bucaramanga • ERP v2.0</p>
          </div>
        </div>

        {/* Role Badge Indicator */}
        <div className="px-4 py-3 bg-slate-800/60 border-b border-slate-800/80">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Entidad Activa</div>
          <div className="text-sm font-bold text-white truncate mt-0.5">
            {user?.restaurant_name || user?.supplier_name || 'Rancho Grande BGA'}
          </div>
          <div className="text-xs text-emerald-400 font-medium capitalize mt-0.5 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Rol: {user?.role_name?.replace('_', ' ')}
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {filteredNav.map(item => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  setIsOpen(false);
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25 font-semibold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                )}
              >
                <Icon className={cn('w-4 h-4', isActive ? 'text-white' : 'text-slate-400')} />
                <span>{item.label}</span>
                {item.id === 'ia' && (
                  <span className="ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/30 text-emerald-300">
                    IA
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Footer & Logout */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/30">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-800/50 mb-2">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-sm">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
              <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Cerrar Sesión
          </button>
        </div>
      </aside>
    </>
  );
};
