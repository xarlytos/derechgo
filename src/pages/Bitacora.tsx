import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, Eye, Plus, Edit2, Trash2, Download,
  LogIn, LogOut, CheckCircle2, XCircle, FileText, AlertTriangle,
  Search, User, Shield, FileDown,
  Clock, ChevronDown, ChevronUp,
  Lock, Crown, Briefcase, Users
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { 
  bitacoraData,
  getActionColor,
  getActionText,
  getModuleText,
  getSeverityColor,
  getSeverityText,
  type ActionType,
  type ModuleType
} from '@/data/bitacoraData';
import { useRole } from '@/hooks/useRole';
import type { UserRole } from '@/types/roles';

// Simulación de ID de usuario según rol
const getCurrentUserId = (role: UserRole): string => {
  const userIds: Record<UserRole, string> = {
    super_admin: 'super_admin',
    socio: 'user-001',
    abogado_senior: 'user-002',
    abogado_junior: 'user-004',
    paralegal: 'user-006',
    secretario: 'user-005',
    administrador: 'user-003',
    contador: 'user-007',
    recepcionista: 'recepcionista_1',
  };
  return userIds[role] || 'unknown';
};

// Módulos administrativos/financieros
const ADMIN_MODULES: ModuleType[] = ['facturacion', 'cobranza', 'gastos', 'usuarios', 'configuracion'];

// Módulos relevantes para socios (excluye system, auth básico)
const RELEVANT_MODULES: ModuleType[] = [
  'expedientes', 'clientes', 'facturacion', 'cobranza', 'gastos', 
  'documentos', 'tareas', 'audiencias', 'usuarios'
];

export default function Bitacora() {
  const { role, roleConfig } = useRole();
  const currentUserId = getCurrentUserId(role);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState<ActionType | 'all'>('all');
  const [moduleFilter, setModuleFilter] = useState<ModuleType | 'all'>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null);

  // Determinar permisos según el rol
  const permissions = useMemo(() => {
    return {
      // Acceso al módulo (solo estos roles tienen acceso)
      hasAccess: ['super_admin', 'socio', 'abogado_senior', 'administrador'].includes(role),
      
      // Ver todo el log (solo super_admin)
      canViewAll: role === 'super_admin',
      
      // Ver actividades de sus propios casos (abogado_senior)
      canViewOwnCases: role === 'abogado_senior',
      
      // Ver actividades administrativas/financieras (administrador)
      canViewAdmin: role === 'administrador',
      
      // Ver actividades relevantes del bufete (socio)
      canViewRelevant: role === 'socio',
      
      // Exportar logs
      canExport: role === 'super_admin' || role === 'socio',
    };
  }, [role]);

  // Filtrar entradas según rol
  const filteredEntries = useMemo(() => {
    let filtered = bitacoraData;

    switch (role) {
      case 'super_admin':
        // Ven todo el log del sistema
        break;
      
      case 'socio':
        // Ven actividades relevantes del bufete (excluye logs de sistema)
        filtered = bitacoraData.filter(entry => 
          entry.userRole !== 'system' && 
          RELEVANT_MODULES.includes(entry.module)
        );
        break;
      
      case 'abogado_senior':
        // Ven actividades de sus casos y las que ellos realizaron
        // Simulación: entradas donde el usuario es el abogado senior o está relacionado con expedientes
        filtered = bitacoraData.filter(entry => 
          entry.userId === currentUserId || 
          entry.userRole === 'abogado_junior' ||
          (entry.entityType === 'expediente' && entry.module === 'expedientes')
        );
        break;
      
      case 'administrador':
        // Ven actividades administrativas y financieras
        filtered = bitacoraData.filter(entry => 
          ADMIN_MODULES.includes(entry.module) ||
          entry.module === 'usuarios' ||
          entry.module === 'configuracion'
        );
        break;
      
      default:
        filtered = [];
    }

    // Aplicar filtros de búsqueda
    filtered = filtered.filter(entry => {
      const matchesSearch = 
        entry.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.entityName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesAction = actionFilter === 'all' || entry.action === actionFilter;
      const matchesModule = moduleFilter === 'all' || entry.module === moduleFilter;
      const matchesSeverity = severityFilter === 'all' || entry.severity === severityFilter;
      return matchesSearch && matchesAction && matchesModule && matchesSeverity;
    });

    return filtered;
  }, [role, currentUserId, searchQuery, actionFilter, moduleFilter, severityFilter]);

  // Calcular estadísticas según rol
  const stats = useMemo(() => {
    const baseStats = {
      total: filteredEntries.length,
      today: filteredEntries.filter(l => new Date(l.timestamp).toDateString() === new Date().toDateString()).length,
      info: filteredEntries.filter(l => l.severity === 'info').length,
      warning: filteredEntries.filter(l => l.severity === 'warning').length,
      error: filteredEntries.filter(l => l.severity === 'error' || l.severity === 'critical').length,
    };

    return baseStats;
  }, [filteredEntries]);

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'login': return LogIn;
      case 'logout': return LogOut;
      case 'create': return Plus;
      case 'update': return Edit2;
      case 'delete': return Trash2;
      case 'view': return Eye;
      case 'export':
      case 'download': return FileDown;
      case 'upload':
      case 'import': return Download;
      case 'approve': return CheckCircle2;
      case 'reject': return XCircle;
      default: return Activity;
    }
  };

  // Mensaje de información según rol
  const getRoleMessage = () => {
    const messages: Record<UserRole, { title: string; description: string; actions: string[] }> = {
      super_admin: {
        title: 'Log Completo del Sistema',
        description: 'Acceso total a todas las actividades registradas en el sistema.',
        actions: ['Ver logs de todos los usuarios', 'Monitorear actividades críticas', 'Exportar registros', 'Auditar cambios']
      },
      socio: {
        title: 'Actividades del Bufete',
        description: 'Vista de las actividades relevantes del bufete, excluyendo logs de sistema.',
        actions: ['Supervisar actividades del equipo', 'Ver cambios en expedientes', 'Monitorear acciones importantes', 'Generar reportes']
      },
      abogado_senior: {
        title: 'Actividades de Mis Casos',
        description: 'Solo puedes ver actividades relacionadas con tus casos y equipo.',
        actions: ['Ver actividades de tus expedientes', 'Supervisar acciones del equipo', 'Revisar cambios realizados', 'Monitorear documentos']
      },
      administrador: {
        title: 'Actividades Administrativas',
        description: 'Acceso a logs de facturación, pagos, usuarios y actividades administrativas.',
        actions: ['Auditar facturación', 'Revisar logs de pagos', 'Monitorear usuarios', 'Generar reportes administrativos']
      },
      abogado_junior: {
        title: 'Sin Acceso a Bitácora',
        description: 'Tu rol no tiene acceso al módulo de bitácora.',
        actions: ['Accede a tus expedientes', 'Gestiona tus tareas', 'Revisa documentos', 'Actualiza tu calendario']
      },
      paralegal: {
        title: 'Sin Acceso a Bitácora',
        description: 'Tu rol no tiene acceso al módulo de bitácora.',
        actions: ['Accede a tareas asignadas', 'Gestiona documentos', 'Apoya en casos', 'Revisa expedientes']
      },
      secretario: {
        title: 'Sin Acceso a Bitácora',
        description: 'Tu rol no tiene acceso al módulo de bitácora.',
        actions: ['Gestiona agenda', 'Administra documentos', 'Atiende llamadas', 'Organiza archivos']
      },
      contador: {
        title: 'Sin Acceso a Bitácora',
        description: 'Tu rol no tiene acceso al módulo de bitácora.',
        actions: ['Accede a Contabilidad', 'Revisa facturación', 'Genera reportes fiscales', 'Gestiona cobranza']
      },
      recepcionista: {
        title: 'Sin Acceso a Bitácora',
        description: 'Tu rol no tiene acceso al módulo de bitácora.',
        actions: ['Gestiona citas', 'Atiende llamadas', 'Actualiza contactos', 'Recibe visitas']
      },
    };

    return messages[role] || messages.recepcionista;
  };

  // Si el rol no tiene acceso
  if (!permissions.hasAccess) {
    const message = getRoleMessage();
    return (
      <AppLayout 
        title="Bitácora de Actividades"
        subtitle="Acceso restringido"
      >
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto mt-12"
          >
            <div className="p-8 bg-slate-900/60 border border-slate-800 rounded-2xl text-center">
              <div className="w-20 h-20 mx-auto mb-6 bg-slate-800 rounded-full flex items-center justify-center">
                <Lock className="w-10 h-10 text-slate-600" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">{message.title}</h2>
              <p className="text-slate-400 mb-6">{message.description}</p>
              
              <div className="p-4 bg-slate-800/50 rounded-xl text-left">
                <p className="text-sm font-medium text-slate-300 mb-3">Acciones disponibles para tu rol:</p>
                <ul className="space-y-2">
                  {message.actions.map((action, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm text-slate-400">
                      <div className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                      {action}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </main>
      </AppLayout>
    );
  }

  // Icono según rol
  const getRoleIcon = () => {
    switch (role) {
      case 'super_admin':
        return <Crown className="w-5 h-5" />;
      case 'socio':
        return <Briefcase className="w-5 h-5" />;
      case 'abogado_senior':
        return <Shield className="w-5 h-5" />;
      case 'administrador':
        return <Users className="w-5 h-5" />;
      default:
        return <Activity className="w-5 h-5" />;
    }
  };

  // Título y subtítulo según rol
  const getPageInfo = () => {
    switch (role) {
      case 'super_admin':
        return { 
          title: 'Log Completo del Sistema', 
          subtitle: 'Todas las actividades registradas'
        };
      case 'socio':
        return { 
          title: 'Actividades del Bufete', 
          subtitle: 'Supervisión de actividades relevantes'
        };
      case 'abogado_senior':
        return { 
          title: 'Actividades de Mis Casos', 
          subtitle: 'Logs de expedientes bajo tu responsabilidad'
        };
      case 'administrador':
        return { 
          title: 'Actividades Administrativas', 
          subtitle: 'Logs de facturación, pagos y usuarios'
        };
      default:
        return { 
          title: 'Bitácora de Actividades', 
          subtitle: ''
        };
    }
  };

  const pageInfo = getPageInfo();

  const headerActions = (
    <>
      {permissions.canExport && (
        <button className="hidden sm:flex items-center gap-2 px-4 py-2 bg-slate-800 text-white font-medium rounded-xl hover:bg-slate-700 transition-colors border border-slate-700">
          <FileDown className="w-4 h-4" />
          <span className="hidden lg:inline">Exportar</span>
        </button>
      )}
    </>
  );

  return (
    <AppLayout 
      title={pageInfo.title}
      subtitle={`${filteredEntries.length} registros encontrados${pageInfo.subtitle ? ` • ${pageInfo.subtitle}` : ''}`}
      headerActions={headerActions}
    >
      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          {[
            { label: 'Total', value: stats.total, color: 'slate', icon: Activity },
            { label: 'Hoy', value: stats.today, color: 'blue', icon: Clock },
            { label: 'Info', value: stats.info, color: 'emerald', icon: FileText },
            { label: 'Advertencias', value: stats.warning, color: 'amber', icon: AlertTriangle },
            { label: 'Errores', value: stats.error, color: 'red', icon: Shield },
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

        {/* Activity Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl text-center">
            <p className="text-lg font-bold text-emerald-400">
              {filteredEntries.filter(e => e.action === 'create').length}
            </p>
            <p className="text-xs text-slate-400">Creaciones</p>
          </div>
          <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl text-center">
            <p className="text-lg font-bold text-blue-400">
              {filteredEntries.filter(e => e.action === 'update').length}
            </p>
            <p className="text-xs text-slate-400">Actualizaciones</p>
          </div>
          <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl text-center">
            <p className="text-lg font-bold text-red-400">
              {filteredEntries.filter(e => e.action === 'delete').length}
            </p>
            <p className="text-xs text-slate-400">Eliminaciones</p>
          </div>
          <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl text-center">
            <p className="text-lg font-bold text-slate-400">
              {filteredEntries.filter(e => e.action === 'view').length}
            </p>
            <p className="text-xs text-slate-400">Visualizaciones</p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                placeholder="Buscar en la bitácora..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>
            <div className="flex gap-3 flex-wrap">
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value as ActionType | 'all')}
                className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors"
              >
                <option value="all">Todas las acciones</option>
                <option value="login">Inicio sesión</option>
                <option value="logout">Cierre sesión</option>
                <option value="create">Creación</option>
                <option value="update">Actualización</option>
                <option value="delete">Eliminación</option>
                <option value="view">Visualización</option>
                <option value="export">Exportación</option>
                <option value="approve">Aprobación</option>
                <option value="reject">Rechazo</option>
              </select>

              <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value as ModuleType | 'all')}
                className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors"
              >
                <option value="all">Todos los módulos</option>
                <option value="auth">Autenticación</option>
                <option value="expedientes">Expedientes</option>
                <option value="clientes">Clientes</option>
                <option value="facturacion">Facturación</option>
                <option value="cobranza">Cobranza</option>
                <option value="gastos">Gastos</option>
                <option value="documentos">Documentos</option>
                <option value="usuarios">Usuarios</option>
              </select>

              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors"
              >
                <option value="all">Todas las severidades</option>
                <option value="info">Info</option>
                <option value="warning">Advertencia</option>
                <option value="error">Error</option>
                <option value="critical">Crítico</option>
              </select>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="space-y-3">
          {filteredEntries.map((entry, index) => {
            const Icon = getActionIcon(entry.action);
            const isExpanded = expandedEntry === entry.id;
            
            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                className={`p-4 bg-slate-900/60 border rounded-xl transition-all ${
                  entry.severity === 'critical' ? 'border-red-500/30 bg-red-500/5' :
                  entry.severity === 'error' ? 'border-red-500/20' :
                  entry.severity === 'warning' ? 'border-amber-500/20' :
                  'border-slate-800'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${getActionColor(entry.action)}`}>
                    <Icon className="w-6 h-6" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-white">{entry.description}</span>
                          <span className={`px-2 py-0.5 text-xs rounded-full ${getSeverityColor(entry.severity)}`}>
                            {getSeverityText(entry.severity)}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-slate-400">
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {entry.userName}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(entry.timestamp).toLocaleString('es-ES')}
                          </span>
                          <span className="px-2 py-0.5 bg-slate-800 rounded text-xs">
                            {getModuleText(entry.module)}
                          </span>
                          <span className={`px-2 py-0.5 text-xs rounded-full border ${getActionColor(entry.action)}`}>
                            {getActionText(entry.action)}
                          </span>
                        </div>

                        {entry.entityName && (
                          <p className="text-sm text-slate-500 mt-1">
                            Entidad: {entry.entityName}
                          </p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setExpandedEntry(isExpanded ? null : entry.id)}
                          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-4 pt-4 border-t border-slate-800 space-y-3"
                      >
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-slate-500 mb-1">ID de Registro</p>
                            <p className="text-sm text-slate-300">{entry.id}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 mb-1">Usuario</p>
                            <p className="text-sm text-slate-300">{entry.userName} ({entry.userRole})</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 mb-1">Dirección IP</p>
                            <p className="text-sm text-slate-300">{entry.ipAddress}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 mb-1">Navegador</p>
                            <p className="text-sm text-slate-300 truncate">{entry.userAgent}</p>
                          </div>
                        </div>

                        {entry.oldValue && (
                          <div className="p-3 bg-slate-800/50 rounded-lg">
                            <p className="text-xs text-slate-500 mb-1">Valor Anterior</p>
                            <p className="text-sm text-slate-300">{entry.oldValue}</p>
                          </div>
                        )}

                        {entry.newValue && (
                          <div className="p-3 bg-slate-800/50 rounded-lg">
                            <p className="text-xs text-slate-500 mb-1">Nuevo Valor</p>
                            <p className="text-sm text-slate-300">{entry.newValue}</p>
                          </div>
                        )}

                        {entry.details && (
                          <div className="p-3 bg-slate-800/50 rounded-lg">
                            <p className="text-xs text-slate-500 mb-1">Detalles Adicionales</p>
                            <p className="text-sm text-slate-300">{entry.details}</p>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {filteredEntries.length === 0 && (
          <div className="p-12 text-center">
            <Activity className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No se encontraron registros</p>
          </div>
        )}

        {/* Info del rol */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6 p-4 bg-slate-900/40 border border-slate-800 rounded-xl"
        >
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-lg ${roleConfig.bgColor}`}>
              {getRoleIcon()}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-medium text-white">
                  {getRoleMessage().title}
                </h4>
                <span className={`text-xs px-2 py-0.5 rounded-full ${roleConfig.bgColor} ${roleConfig.textColor}`}>
                  {roleConfig.name}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {getRoleMessage().description}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {getRoleMessage().actions.slice(0, 3).map((action, idx) => (
                  <span 
                    key={idx}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-400 px-2 py-1 bg-slate-800/50 rounded-lg"
                  >
                    <div className="w-1 h-1 bg-amber-500 rounded-full" />
                    {action}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </main>
    </AppLayout>
  );
}
