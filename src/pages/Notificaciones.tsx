import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bell, Check, CheckCheck, Trash2, Settings,
  AlertCircle, Gavel, CheckSquare, MessageSquare, FileText,
  DollarSign, Settings2, Clock, Mail, Smartphone, BellRing,
  EyeOff, Shield, Users, Calendar
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useRole } from '@/hooks/useRole';
import type { UserRole } from '@/types/roles';
import { 
  notificacionesData,
  notificacionesConfigData,
  getNotificacionTypeColor,
  getNotificacionTypeText,
  getNotificacionTypeIcon,
  getPriorityColor,
  getPriorityText,
  type Notificacion,
  type NotificacionConfig
} from '@/data/notificacionesData';

// Configuración de tipos de notificaciones visibles por rol
const ROLE_NOTIFICATION_TYPES: Record<UserRole, string[]> = {
  super_admin: ['system', 'deadline', 'task', 'message', 'hearing', 'document', 'approval', 'expense'],
  socio: ['system', 'deadline', 'task', 'message', 'hearing', 'document', 'approval', 'expense'],
  abogado_senior: ['deadline', 'task', 'message', 'hearing', 'document', 'expense'],
  abogado_junior: ['deadline', 'task', 'message', 'hearing', 'document', 'expense'],
  paralegal: ['task', 'document', 'message'],
  secretario: ['hearing', 'task', 'message', 'system'],
  administrador: ['system', 'expense', 'approval', 'message'],
  contador: ['expense', 'approval', 'system', 'message'],
  recepcionista: ['hearing', 'message', 'system'],
};

// Configuración de preferencias de notificación por rol
const ROLE_NOTIFICATION_CONFIG: Record<UserRole, string[]> = {
  super_admin: ['deadline', 'hearing', 'task', 'message', 'document', 'expense', 'approval', 'system'],
  socio: ['deadline', 'hearing', 'task', 'message', 'document', 'expense', 'approval', 'system'],
  abogado_senior: ['deadline', 'hearing', 'task', 'message', 'document'],
  abogado_junior: ['deadline', 'hearing', 'task', 'message', 'document'],
  paralegal: ['task', 'document', 'message'],
  secretario: ['hearing', 'task', 'message', 'system'],
  administrador: ['system', 'expense', 'approval', 'message'],
  contador: ['expense', 'approval', 'system', 'message'],
  recepcionista: ['hearing', 'message', 'system'],
};

// Títulos y subtítulos por rol
const ROLE_TITLES: Record<UserRole, { title: string; subtitle: string }> = {
  super_admin: { 
    title: 'Notificaciones del Sistema', 
    subtitle: 'Monitoreo completo de todas las actividades del bufete' 
  },
  socio: { 
    title: 'Notificaciones del Bufete', 
    subtitle: 'Todas las notificaciones relevantes para la dirección' 
  },
  abogado_senior: { 
    title: 'Notificaciones de Casos', 
    subtitle: 'Tareas, audiencias y plazos de sus casos supervisados' 
  },
  abogado_junior: { 
    title: 'Mis Notificaciones', 
    subtitle: 'Tareas asignadas, audiencias y plazos de sus casos' 
  },
  paralegal: { 
    title: 'Notificaciones de Tareas', 
    subtitle: 'Tareas asignadas y documentos pendientes' 
  },
  secretario: { 
    title: 'Notificaciones de Agenda', 
    subtitle: 'Audiencias, citas y tareas administrativas' 
  },
  administrador: { 
    title: 'Notificaciones Administrativas', 
    subtitle: 'Gastos, aprobaciones y mensajes del sistema' 
  },
  contador: { 
    title: 'Notificaciones Financieras', 
    subtitle: 'Gastos, aprobaciones y facturación' 
  },
  recepcionista: { 
    title: 'Notificaciones de Citas', 
    subtitle: 'Audiencias, citas y agenda del bufete' 
  },
};

// Filtros disponibles por rol
const ROLE_FILTERS: Record<UserRole, { id: string; label: string }[]> = {
  super_admin: [
    { id: 'all', label: 'Todas' },
    { id: 'deadline', label: 'Vencimientos' },
    { id: 'hearing', label: 'Audiencias' },
    { id: 'task', label: 'Tareas' },
    { id: 'message', label: 'Mensajes' },
    { id: 'document', label: 'Documentos' },
    { id: 'expense', label: 'Gastos' },
    { id: 'approval', label: 'Aprobaciones' },
    { id: 'system', label: 'Sistema' },
  ],
  socio: [
    { id: 'all', label: 'Todas' },
    { id: 'deadline', label: 'Vencimientos' },
    { id: 'hearing', label: 'Audiencias' },
    { id: 'task', label: 'Tareas' },
    { id: 'message', label: 'Mensajes' },
    { id: 'document', label: 'Documentos' },
    { id: 'expense', label: 'Gastos' },
    { id: 'approval', label: 'Aprobaciones' },
    { id: 'system', label: 'Sistema' },
  ],
  abogado_senior: [
    { id: 'all', label: 'Todas' },
    { id: 'deadline', label: 'Vencimientos' },
    { id: 'hearing', label: 'Audiencias' },
    { id: 'task', label: 'Tareas' },
    { id: 'message', label: 'Mensajes' },
    { id: 'document', label: 'Documentos' },
  ],
  abogado_junior: [
    { id: 'all', label: 'Todas' },
    { id: 'deadline', label: 'Vencimientos' },
    { id: 'hearing', label: 'Audiencias' },
    { id: 'task', label: 'Tareas' },
    { id: 'message', label: 'Mensajes' },
    { id: 'document', label: 'Documentos' },
  ],
  paralegal: [
    { id: 'all', label: 'Todas' },
    { id: 'task', label: 'Tareas' },
    { id: 'document', label: 'Documentos' },
    { id: 'message', label: 'Mensajes' },
  ],
  secretario: [
    { id: 'all', label: 'Todas' },
    { id: 'hearing', label: 'Audiencias' },
    { id: 'task', label: 'Tareas' },
    { id: 'message', label: 'Mensajes' },
    { id: 'system', label: 'Sistema' },
  ],
  administrador: [
    { id: 'all', label: 'Todas' },
    { id: 'expense', label: 'Gastos' },
    { id: 'approval', label: 'Aprobaciones' },
    { id: 'message', label: 'Mensajes' },
    { id: 'system', label: 'Sistema' },
  ],
  contador: [
    { id: 'all', label: 'Todas' },
    { id: 'expense', label: 'Gastos' },
    { id: 'approval', label: 'Aprobaciones' },
    { id: 'message', label: 'Mensajes' },
    { id: 'system', label: 'Sistema' },
  ],
  recepcionista: [
    { id: 'all', label: 'Todas' },
    { id: 'hearing', label: 'Audiencias' },
    { id: 'message', label: 'Mensajes' },
    { id: 'system', label: 'Sistema' },
  ],
};

type ActiveTab = 'todas' | 'no-leidas' | 'configuracion';

export default function Notificaciones() {
  const { role, roleName, roleConfig } = useRole();
  const [activeTab, setActiveTab] = useState<ActiveTab>('todas');
  const [filterType, setFilterType] = useState<string>('all');
  const [notifications, setNotifications] = useState<Notificacion[]>(notificacionesData);
  
  // Filtrar configuración según el rol
  const config = useMemo(() => {
    const allowedTypes = ROLE_NOTIFICATION_CONFIG[role];
    return notificacionesConfigData.filter(c => allowedTypes.includes(c.type));
  }, [role]);

  // Filtrar notificaciones según el rol
  const roleFilteredNotifications = useMemo(() => {
    const allowedTypes = ROLE_NOTIFICATION_TYPES[role];
    return notifications.filter(n => allowedTypes.includes(n.type));
  }, [notifications, role]);

  // Filtrar notificaciones según pestaña y tipo
  const filteredNotifications = useMemo(() => {
    return roleFilteredNotifications.filter(n => {
      const matchesTab = activeTab === 'todas' || (activeTab === 'no-leidas' && n.status === 'unread');
      const matchesType = filterType === 'all' || n.type === filterType;
      return matchesTab && matchesType;
    });
  }, [roleFilteredNotifications, activeTab, filterType]);

  const unreadCount = roleFilteredNotifications.filter(n => n.status === 'unread').length;

  // Calcular estadísticas según el rol
  const stats = useMemo(() => {
    const roleNotifications = roleFilteredNotifications;
    return {
      total: roleNotifications.length,
      unread: roleNotifications.filter(n => n.status === 'unread').length,
      urgent: roleNotifications.filter(n => n.priority === 'urgent').length,
      byDeadline: roleNotifications.filter(n => n.type === 'deadline' || n.type === 'hearing').length,
    };
  }, [roleFilteredNotifications]);

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => 
      n.id === id ? { ...n, status: 'read', readAt: new Date().toISOString() } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => 
      n.status === 'unread' ? { ...n, status: 'read', readAt: new Date().toISOString() } : n
    ));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const getIcon = (type: string) => {
    switch (getNotificacionTypeIcon(type)) {
      case 'alert-circle': return AlertCircle;
      case 'gavel': return Gavel;
      case 'check-square': return CheckSquare;
      case 'message-square': return MessageSquare;
      case 'file-text': return FileText;
      case 'dollar-sign': return DollarSign;
      case 'check-circle': return Check;
      case 'settings': return Settings2;
      default: return Bell;
    }
  };

  // Obtener título y subtítulo según el rol
  const { title, subtitle } = ROLE_TITLES[role];
  const displaySubtitle = activeTab === 'configuracion' 
    ? 'Configura tus preferencias de notificación' 
    : `${unreadCount} notificaciones sin leer · ${subtitle}`;

  // Filtros disponibles para el rol actual
  const availableFilters = ROLE_FILTERS[role];

  const headerActions = (
    <>
      {activeTab !== 'configuracion' && (
        <>
          <button 
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="hidden sm:flex items-center gap-2 px-4 py-2 bg-slate-800 text-white font-medium rounded-xl hover:bg-slate-700 transition-colors border border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CheckCheck className="w-4 h-4" />
            <span className="hidden lg:inline">Marcar todo leído</span>
          </button>
          <button 
            onClick={() => setActiveTab('configuracion')}
            className="hidden sm:flex items-center gap-2 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors"
          >
            <Settings className="w-4 h-4" />
            <span className="hidden lg:inline">Configurar</span>
          </button>
        </>
      )}
    </>
  );

  // Icono del rol
  const getRoleIcon = () => {
    switch (role) {
      case 'super_admin':
      case 'socio':
        return Shield;
      case 'abogado_senior':
      case 'abogado_junior':
        return Gavel;
      case 'recepcionista':
      case 'secretario':
        return Calendar;
      default:
        return Users;
    }
  };

  const RoleIcon = getRoleIcon();

  return (
    <AppLayout 
      title={title}
      subtitle={displaySubtitle}
      headerActions={headerActions}
    >
      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        {/* Role Info Banner */}
        <div className="mb-6 p-4 bg-slate-900/60 border border-slate-800 rounded-xl">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg ${roleConfig.bgColor} flex items-center justify-center`}>
              <RoleIcon className={`w-5 h-5 ${roleConfig.textColor}`} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-500">Rol:</span>
                <span className={`text-sm font-medium ${roleConfig.textColor}`}>
                  {roleName}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {role === 'super_admin' || role === 'socio' 
                  ? 'Acceso a todas las notificaciones del sistema'
                  : role === 'abogado_senior' || role === 'abogado_junior'
                  ? 'Notificaciones relacionadas con sus casos y tareas'
                  : role === 'paralegal' || role === 'secretario'
                  ? 'Notificaciones de tareas asignadas y agenda'
                  : role === 'administrador' || role === 'contador'
                  ? 'Notificaciones administrativas y financieras'
                  : 'Notificaciones de citas y agenda'}
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total', value: stats.total, color: 'slate', icon: Bell },
            { label: 'Sin leer', value: stats.unread, color: 'amber', icon: EyeOff },
            { label: 'Urgentes', value: stats.urgent, color: 'red', icon: AlertCircle },
            { label: role === 'contador' || role === 'administrador' ? 'Pendientes' : 'Plazos', value: stats.byDeadline, color: 'orange', icon: Clock },
          ].map((stat) => (
            <motion.div 
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg bg-${stat.color}-500/10 flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 text-${stat.color}-400`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-xs text-slate-400">{stat.label}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-slate-800">
          {[
            { id: 'todas', label: 'Todas', count: roleFilteredNotifications.length },
            { id: 'no-leidas', label: 'Sin leer', count: unreadCount },
            { id: 'configuracion', label: 'Configuración' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as ActiveTab)}
              className={`px-6 py-3 text-sm font-medium transition-colors relative ${
                activeTab === tab.id ? 'text-amber-500' : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                  activeTab === tab.id ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-400'
                }`}>
                  {tab.count}
                </span>
              )}
              {activeTab === tab.id && (
                <motion.div layoutId="activeTabNotif" className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500" />
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'configuracion' ? (
          <ConfiguracionView 
            config={config} 
            role={role}
            roleName={roleName}
          />
        ) : (
          <>
            {/* Filters */}
            <div className="mb-6 flex flex-wrap gap-2">
              {availableFilters.map((filter) => (
                <button
                  key={filter.id}
                  onClick={() => setFilterType(filter.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                    filterType === filter.id
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            {/* Notifications List */}
            <div className="space-y-3">
              <AnimatePresence>
                {filteredNotifications.map((notificacion) => {
                  const Icon = getIcon(notificacion.type);
                  return (
                    <motion.div
                      key={notificacion.id}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      className={`p-4 bg-slate-900/60 border rounded-xl transition-all ${
                        notificacion.status === 'unread' 
                          ? 'border-amber-500/30 bg-amber-500/5' 
                          : 'border-slate-800'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        {/* Icon */}
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${getNotificacionTypeColor(notificacion.type)}`}>
                          <Icon className="w-6 h-6" />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className={`font-medium ${notificacion.status === 'unread' ? 'text-white' : 'text-slate-300'}`}>
                                  {notificacion.title}
                                </h3>
                                {notificacion.status === 'unread' && (
                                  <span className="w-2 h-2 bg-amber-500 rounded-full" />
                                )}
                                <span className={`px-2 py-0.5 text-xs rounded-full ${getPriorityColor(notificacion.priority)}`}>
                                  {getPriorityText(notificacion.priority)}
                                </span>
                              </div>
                              <p className="text-sm text-slate-400">{notificacion.message}</p>
                              
                              <div className="flex items-center gap-4 mt-2">
                                <span className="text-xs text-slate-500">
                                  {new Date(notificacion.createdAt).toLocaleString('es-ES')}
                                </span>
                                {notificacion.sender && (
                                  <span className="text-xs text-slate-500 flex items-center gap-1">
                                    <span className="w-4 h-4 bg-slate-700 rounded-full flex items-center justify-center text-xs">
                                      {notificacion.senderAvatar}
                                    </span>
                                    {notificacion.sender}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2">
                              {notificacion.actionUrl && (
                                <button className="px-3 py-1.5 text-sm text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors">
                                  {notificacion.actionText}
                                </button>
                              )}
                              {notificacion.status === 'unread' && (
                                <button 
                                  onClick={() => markAsRead(notificacion.id)}
                                  className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/10 rounded-lg transition-colors"
                                  title="Marcar como leída"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                              )}
                              <button 
                                onClick={() => deleteNotification(notificacion.id)}
                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                title="Eliminar"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {filteredNotifications.length === 0 && (
                <div className="p-12 text-center">
                  <Bell className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">No hay notificaciones</p>
                  <p className="text-sm text-slate-500 mt-1">
                    {activeTab === 'no-leidas' 
                      ? 'No tiene notificaciones sin leer' 
                      : 'No hay notificaciones disponibles para su rol'}
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </AppLayout>
  );
}

interface ConfiguracionViewProps {
  config: NotificacionConfig[];
  setConfig: (c: NotificacionConfig[]) => void;
  role: UserRole;
  roleName: string;
}

function ConfiguracionView({ config, role, roleName }: Omit<ConfiguracionViewProps, 'setConfig'>) {
  const [localConfig, setLocalConfig] = useState<NotificacionConfig[]>(config);

  const toggleEnabled = (type: string) => {
    setLocalConfig(prev => prev.map(c => 
      c.type === type ? { ...c, enabled: !c.enabled } : c
    ));
  };

  const toggleChannel = (type: string, channel: 'email' | 'push' | 'sms') => {
    setLocalConfig(prev => prev.map(c => 
      c.type === type ? { ...c, [channel]: !c[channel] } : c
    ));
  };

  // Descripción específica según el rol
  const getRoleDescription = () => {
    switch (role) {
      case 'super_admin':
      case 'socio':
        return 'Configure las notificaciones del sistema completo. Como administrador, recibirá alertas de todos los módulos.';
      case 'abogado_senior':
      case 'abogado_junior':
        return 'Configure las notificaciones relacionadas con sus casos, tareas asignadas, audiencias y plazos procesales.';
      case 'paralegal':
      case 'secretario':
        return 'Configure las notificaciones de tareas asignadas, documentos y actividades de agenda.';
      case 'administrador':
      case 'contador':
        return 'Configure las notificaciones administrativas, financieras y de aprobaciones pendientes.';
      case 'recepcionista':
        return 'Configure las notificaciones de citas, audiencias y agenda del bufete.';
      default:
        return 'Configure sus preferencias de notificación.';
    }
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="p-6 border-b border-slate-800">
        <h3 className="text-lg font-semibold text-white">Preferencias de Notificación</h3>
        <p className="text-sm text-slate-400 mt-1">{getRoleDescription()}</p>
        <div className="flex items-center gap-2 mt-3">
          <span className="text-xs text-slate-500">Configuración para:</span>
          <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 rounded-full text-xs font-medium">
            {roleName}
          </span>
        </div>
      </div>
      
      <div className="divide-y divide-slate-800">
        {localConfig.map((item) => (
          <div key={item.type} className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getNotificacionTypeColor(item.type)}`}>
                  {item.type === 'deadline' && <Clock className="w-5 h-5" />}
                  {item.type === 'hearing' && <Gavel className="w-5 h-5" />}
                  {item.type === 'task' && <CheckSquare className="w-5 h-5" />}
                  {item.type === 'message' && <MessageSquare className="w-5 h-5" />}
                  {item.type === 'document' && <FileText className="w-5 h-5" />}
                  {item.type === 'expense' && <DollarSign className="w-5 h-5" />}
                  {item.type === 'approval' && <Check className="w-5 h-5" />}
                  {item.type === 'system' && <Settings2 className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="font-medium text-white">{item.label}</h4>
                  <p className="text-sm text-slate-400">{getNotificacionTypeText(item.type)}</p>
                </div>
              </div>
              <button
                onClick={() => toggleEnabled(item.type)}
                className={`relative w-14 h-7 rounded-full transition-colors ${
                  item.enabled ? 'bg-amber-500' : 'bg-slate-700'
                }`}
              >
                <span className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${
                  item.enabled ? 'translate-x-7' : 'translate-x-0'
                }`} />
              </button>
            </div>

            {item.enabled && (
              <div className="ml-13 pl-13 flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.email}
                    onChange={() => toggleChannel(item.type, 'email')}
                    className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-amber-500 focus:ring-amber-500"
                  />
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-300">Email</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.push}
                    onChange={() => toggleChannel(item.type, 'push')}
                    className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-amber-500 focus:ring-amber-500"
                  />
                  <BellRing className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-300">Push</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.sms}
                    onChange={() => toggleChannel(item.type, 'sms')}
                    className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-amber-500 focus:ring-amber-500"
                  />
                  <Smartphone className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-300">SMS</span>
                </label>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="p-6 border-t border-slate-800 bg-slate-900/30">
        <div className="flex items-start gap-3 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl">
          <Bell className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-400">Consejo</p>
            <p className="text-sm text-slate-300 mt-1">
              Las notificaciones urgentes siempre se enviarán por todos los canales activos, 
              independientemente de tu configuración.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
