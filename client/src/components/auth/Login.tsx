import React, { useState } from 'react';
import { LogIn, Sparkles, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { DEMO_USERS } from '../../lib/constants';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export const Login: React.FC = () => {
  const { login, isLoading } = useAuth();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('demo123');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await login(username, password);
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión');
    }
  };

  const handleQuickLogin = async (demoUsername: string) => {
    setUsername(demoUsername);
    setPassword('demo123');
    setError(null);
    try {
      await login(demoUsername, 'demo123');
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-teal-600/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-800/10 z-10">
        {/* Left Side: Brand presentation */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-8 lg:p-10 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-emerald-500/30">
                Z
              </div>
              <div>
                <h1 className="font-extrabold text-2xl tracking-tight text-white flex items-center gap-2">
                  ZUPPLY <span className="text-emerald-400 text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30">IA</span>
                </h1>
                <p className="text-xs text-slate-400 font-medium">Bucaramanga, Santander</p>
              </div>
            </div>

            <div className="space-y-3 pt-4">
              <h2 className="text-xl font-bold leading-snug">
                El ecosistema B2B ERP y logístico para el sector gastronómico.
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Centraliza pedidos a proveedores, inventario con control FEFO, facturación electrónica DIAN con CUFE y monitoreo GPS en tiempo real.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Facturación DIAN: IVA 19% e Impoconsumo 8%</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Rastreo de flotas GPS con Leaflet / OSM</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Motor de predicción de inventario Zupply IA</span>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
            <span>NIT: 900.123.456-7</span>
            <span>Versión 2.0.0</span>
          </div>
        </div>

        {/* Right Side: Login & Demo Profiles */}
        <div className="lg:col-span-7 p-8 lg:p-10 flex flex-col justify-center bg-white">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-slate-900">Iniciar Sesión</h3>
            <p className="text-xs text-slate-500 mt-1">
              Ingresa con tus credenciales o selecciona un perfil de prueba para entrar de inmediato.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Usuario"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ej. admin, gerente, proveedor"
              required
            />

            <Input
              label="Contraseña"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />

            <Button
              type="submit"
              className="w-full py-2.5"
              disabled={isLoading}
            >
              {isLoading ? (
                <span>Ingresando...</span>
              ) : (
                <>
                  <LogIn className="w-4 h-4 mr-1" />
                  <span>Acceder a la Plataforma</span>
                </>
              )}
            </Button>
          </form>

          {/* Quick Demo Access Buttons */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Ingreso Rápido con Perfiles Demo (1 Clic)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEMO_USERS.map((demo) => (
                <button
                  key={demo.username}
                  type="button"
                  onClick={() => handleQuickLogin(demo.username)}
                  className="text-left p-2.5 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 transition-all flex items-start gap-2.5 group"
                >
                  <span className="text-lg p-1 rounded-lg bg-slate-100 group-hover:bg-emerald-100 transition-colors">
                    {demo.avatar}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-800 truncate group-hover:text-emerald-700">
                      {demo.name}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {demo.role}
                    </p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-emerald-600 mt-1" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
