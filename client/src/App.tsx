import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import { Login } from './components/auth/Login';
import { Layout } from './components/layout/Layout';
import { DashboardRestaurant } from './components/dashboard/DashboardRestaurant';
import { DashboardSupplier } from './components/dashboard/DashboardSupplier';
import { PedidosList } from './components/pedidos/PedidosList';
import { InventarioList } from './components/inventario/InventarioList';
import { FacturacionModule } from './components/facturacion/FacturacionModule';
import { ContabilidadModule } from './components/contabilidad/ContabilidadModule';
import { ProveedoresCatalog } from './components/proveedores/ProveedoresCatalog';
import { MiCatalogoProveedor } from './components/proveedores/MiCatalogoProveedor';
import { CosteoPlatos } from './components/costeo/CosteoPlatos';
import { GpsTrackingMap } from './components/gps/GpsTrackingMap';
import { LogisticaConsole } from './components/logistica/LogisticaConsole';
import { PredictionsView } from './components/ai/PredictionsView';

const queryClient = new QueryClient();

const MainApp: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('dashboard');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white font-extrabold text-2xl mx-auto animate-pulse">
            Z
          </div>
          <p className="text-xs font-semibold text-slate-400 tracking-wider">Cargando Zupply IA ERP...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const isSupplierOrDriver = user.role_name === 'proveedor_admin' || user.role_name === 'domiciliario';

  const renderContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return isSupplierOrDriver ? (
          <DashboardSupplier onNavigate={setCurrentTab} />
        ) : (
          <DashboardRestaurant onNavigate={setCurrentTab} />
        );

      case 'pedidos':
        return <PedidosList />;

      case 'inventario':
        return <InventarioList onOpenPredictions={() => setCurrentTab('ia')} />;

      case 'mi-inventario':
        return <MiCatalogoProveedor />;

      case 'facturacion':
        return <FacturacionModule />;

      case 'contabilidad':
        return <ContabilidadModule />;

      case 'proveedores':
        return <ProveedoresCatalog />;

      case 'costeo':
        return <CosteoPlatos />;

      case 'gps':
        return <GpsTrackingMap />;

      case 'logistica':
        return <LogisticaConsole />;

      case 'ia':
        return <PredictionsView onNavigateToOrders={() => setCurrentTab('pedidos')} />;

      default:
        return isSupplierOrDriver ? (
          <DashboardSupplier onNavigate={setCurrentTab} />
        ) : (
          <DashboardRestaurant onNavigate={setCurrentTab} />
        );
    }
  };

  return (
    <Layout currentTab={currentTab} setCurrentTab={setCurrentTab}>
      {renderContent()}
    </Layout>
  );
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
