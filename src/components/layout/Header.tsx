import { useState, useMemo } from 'react';
import type { LucideIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Bell, Plus, PanelLeft, PanelRight, 
  ChevronDown, Users, Settings, LogOut, Menu
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { notifications } from '@/data/dashboardData';
import { useRole } from '@/hooks/useRole';

interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: string;
  icon: LucideIcon;
}

interface HeaderProps {
  sidebarOpen: boolean;
  isMobile?: boolean;
  onToggleSidebar: () => void;
  onOpenSearch: () => void;
}

export function Header({ sidebarOpen, isMobile = false, onToggleSidebar, onOpenSearch }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();
  const { roleConfig, roleName } = useRole();

  // Obtener datos del usuario desde localStorage
  const userEmail = localStorage.getItem('userEmail') || 'usuario@derecho.erp';
  
  // Generar iniciales a partir del email
  const userInitials = useMemo(() => {
    const emailParts = userEmail.split('@')[0].split(/[._-]/);
    if (emailParts.length >= 2) {
      return (emailParts[0][0] + emailParts[1][0]).toUpperCase();
    }
    return userEmail.substring(0, 2).toUpperCase();
  }, [userEmail]);

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userRoleName');
    localStorage.removeItem('userEmail');
    navigate('/login');
  };

  return (
    <header className="h-20 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 flex items-center justify-between px-4 lg:px-8">
      <div className="flex items-center gap-3 lg:gap-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          aria-label="Toggle sidebar"
        >
          {isMobile ? (
            <Menu className="w-5 h-5" />
          ) : (
            sidebarOpen ? <PanelLeft className="w-5 h-5" /> : <PanelRight className="w-5 h-5" />
          )}
        </button>
        
        {/* Search Bar */}
        <div className="relative hidden md:block">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar... (Ctrl+K)"
            onClick={onOpenSearch}
            className="w-80 lg:w-96 pl-12 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors cursor-pointer"
            readOnly
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* New Button */}
        <button className="hidden sm:flex items-center gap-2 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors">
          <Plus className="w-4 h-4" />
          <span className="hidden lg:inline">Nuevo</span>
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 top-full mt-2 w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden"
              >
                <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="font-semibold text-white">Notificaciones</h3>
                  <button className="text-xs text-amber-500 hover:text-amber-400">Marcar todas leídas</button>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {(notifications as Notification[]).map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-4 border-b border-slate-800 hover:bg-slate-800/50 cursor-pointer transition-colors ${
                        !notif.read ? 'bg-amber-500/5' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          notif.type === 'urgent' ? 'bg-red-500/20' :
                          notif.type === 'payment' ? 'bg-emerald-500/20' :
                          notif.type === 'case' ? 'bg-blue-500/20' :
                          'bg-slate-800'
                        }`}>
                          <notif.icon className={`w-5 h-5 ${
                            notif.type === 'urgent' ? 'text-red-500' :
                            notif.type === 'payment' ? 'text-emerald-500' :
                            notif.type === 'case' ? 'text-blue-500' :
                            'text-slate-400'
                          }`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white">{notif.title}</p>
                          <p className="text-xs text-slate-400 mt-1">{notif.message}</p>
                          <p className="text-xs text-slate-500 mt-1">{notif.time}</p>
                        </div>
                        {!notif.read && <div className="w-2 h-2 bg-amber-500 rounded-full flex-shrink-0" />}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 px-3 py-2 hover:bg-slate-800 rounded-xl transition-colors"
          >
            <div className={`w-10 h-10 bg-gradient-to-br ${roleConfig.color} rounded-full flex items-center justify-center text-white font-bold`}>
              {userInitials}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-white">{userEmail.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
              <p className={`text-xs ${roleConfig.textColor}`}>{roleName}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400 hidden md:block" />
          </button>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 top-full mt-2 w-64 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 py-2 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-slate-800">
                  <p className="text-sm font-medium text-white">{userEmail}</p>
                  <p className={`text-xs ${roleConfig.textColor}`}>{roleName}</p>
                </div>
                <Link to="/profile" className="flex items-center gap-3 px-4 py-3 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
                  <Users className="w-4 h-4" />
                  Mi Perfil
                </Link>
                <Link to="/settings" className="flex items-center gap-3 px-4 py-3 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
                  <Settings className="w-4 h-4" />
                  Configuración
                </Link>
                <div className="border-t border-slate-800 my-2" />
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Cerrar sesión
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
