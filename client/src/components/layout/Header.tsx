import React, { useState } from 'react';
import { Menu, Bell, Sparkles, ChevronDown, UserCheck, Shield } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { DEMO_USERS } from '../../lib/constants';

interface HeaderProps {
  onToggleSidebar: () => void;
  onOpenAiAssistant: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar, onOpenAiAssistant }) => {
  const { user, switchUser } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      {/* Left side: Hamburger & Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Abrir menú"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:block">
          <h1 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <span>Zupply ERP Bucaramanga</span>
            <span className="text-[11px] font-normal px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
              Santander, CO
            </span>
          </h1>
        </div>
      </div>

      {/* Right side: AI button, Demo switcher, Notifications, Profile */}
      <div className="flex items-center gap-3">
        {/* Zupply IA Assistant trigger button */}
        <button
          onClick={onOpenAiAssistant}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-semibold shadow-sm shadow-emerald-500/20 transition-all active:scale-95"
        >
          <Sparkles className="w-4 h-4 text-emerald-200 animate-pulse" />
          <span>Zupply IA</span>
        </button>

        {/* Demo Roles Switcher Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 rounded-lg transition-colors"
          >
            <Shield className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden md:inline font-semibold">Cambiar Perfil:</span>
            <span className="capitalize text-emerald-700 font-bold">{user?.role_name?.replace('_', ' ')}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showUserMenu && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowUserMenu(false)}
              />
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-2 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Cambiar Usuario Demo (Password: demo123)
                </div>
                <div className="space-y-1 mt-1">
                  {DEMO_USERS.map(demo => (
                    <button
                      key={demo.username}
                      onClick={() => {
                        switchUser(demo.username);
                        setShowUserMenu(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center gap-2.5 transition-colors ${
                        user?.username === demo.username
                          ? 'bg-emerald-50 text-emerald-900 font-bold border border-emerald-200'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base">{demo.avatar}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">{demo.name}</p>
                        <p className="text-[10px] text-slate-500 truncate">{demo.role} • {demo.entity}</p>
                      </div>
                      {user?.username === demo.username && (
                        <UserCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Notifications mock button */}
        <button className="relative p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white"></span>
        </button>
      </div>
    </header>
  );
};
