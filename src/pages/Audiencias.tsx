import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, Calendar, Clock, MapPin, FileText, CheckCircle2,
  AlertCircle, Search, Eye, Edit2,
  Gavel, Building2,
  Lock, Crown, Briefcase, Users
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { 
  audienciasData, 
  tramitesData, 
  diligenciasData,
  getAudienciaStatusColor, 
  getAudienciaStatusText,
  getTramiteStatusColor,
  getTramiteStatusText,
  getTramiteTypeColor,
  getTramiteTypeText,
  type Audiencia,
  type Tramite,
  type Diligencia
} from '@/data/audienciasData';
import { useRole } from '@/hooks/useRole';
import type { UserRole } from '@/types/roles';

type ActiveTab = 'audiencias' | 'tramites' | 'diligencias';

// Simulación de usuario actual según rol
const getCurrentUserId = (role: UserRole): string => {
  const userIds: Record<UserRole, string> = {
    super_admin: 'super_admin',
    socio: 'socio_1',
    abogado_senior: 'abogado_senior_1',
    abogado_junior: 'abogado_junior_1',
    paralegal: 'paralegal_1',
    secretario: 'secretario_1',
    administrador: 'administrador_1',
    contador: 'contador_1',
    recepcionista: 'recepcionista_1',
  };
  return userIds[role] || 'unknown';
};

// Simulación de abogados junior supervisados por el senior
const getSupervisedJuniors = (seniorId: string): string[] => {
  const supervised: Record<string, string[]> = {
    'abogado_senior_1': ['abogado_junior_1', 'abogado_junior_2'],
    'abogado_senior_2': ['abogado_junior_3'],
  };
  return supervised[seniorId] || [];
};

// Simulación de expedientes en los que colabora un paralegal
const getParalegalCases = (paralegalId: string): string[] => {
  const cases: Record<string, string[]> = {
    'paralegal_1': ['EXP-2024-001', 'EXP-2024-003', 'EXP-2024-008'],
    'paralegal_2': ['EXP-2024-002', 'EXP-2024-005'],
  };
  return cases[paralegalId] || [];
};

export default function Audiencias() {
  const { role, roleConfig } = useRole();
  const currentUserId = getCurrentUserId(role);
  
  const [activeTab, setActiveTab] = useState<ActiveTab>('audiencias');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState<Audiencia | Tramite | Diligencia | null>(null);

  // Determinar permisos según el rol
  const permissions = useMemo(() => {
    return {
      // Acceso al módulo (según PAGINAS_POR_ROL.md)
      hasAccess: ['super_admin', 'socio', 'abogado_senior', 'abogado_junior', 'paralegal', 'secretario'].includes(role),
      
      // Qué puede ver
      canViewAll: role === 'super_admin' || role === 'socio',
      canViewOwn: role === 'abogado_junior',
      canViewTeam: role === 'abogado_senior',
      canViewCollaboration: role === 'paralegal',
      canViewSupport: role === 'secretario',
      
      // Acciones
      canCreate: role === 'super_admin' || role === 'socio' || role === 'abogado_senior',
      canEdit: role === 'super_admin' || role === 'socio' || role === 'abogado_senior' || role === 'abogado_junior',
      canDelete: role === 'super_admin' || role === 'socio',
      canRegisterResults: role === 'super_admin' || role === 'socio' || role === 'abogado_senior' || role === 'abogado_junior',
    };
  }, [role]);

  // Filtrar audiencias según rol
  const filteredAudiencias = useMemo(() => {
    if (!permissions.hasAccess) return [];

    let filtered = audienciasData;

    switch (role) {
      case 'super_admin':
      case 'socio':
        // Ven todas las audiencias
        break;
      
      case 'abogado_senior':
        // Sus audiencias + las de sus juniors supervisados
        const supervisedJuniors = getSupervisedJuniors(currentUserId);
        filtered = audienciasData.filter(a => 
          a.lawyer === currentUserId || 
          supervisedJuniors.some(junior => a.lawyer?.includes(junior)) ||
          a.caseId?.includes('EXP-2024-00') // Simulación: casos del senior
        );
        break;
      
      case 'abogado_junior':
        // Solo sus audiencias asignadas
        filtered = audienciasData.filter(a => a.lawyer === currentUserId);
        break;
      
      case 'paralegal':
        // Audiencias de casos en los que colabora
        const paralegalCases = getParalegalCases(currentUserId);
        filtered = audienciasData.filter(a => 
          paralegalCases.some(caseId => a.caseId?.includes(caseId))
        );
        break;
      
      case 'secretario':
        // Apoyo en audiencias (audiencias donde participa como apoyo)
        filtered = audienciasData.filter(a => 
          a.notes?.toLowerCase().includes('secretario') ||
          a.type.toLowerCase().includes('notificación')
        );
        break;
      
      default:
        filtered = [];
    }

    // Aplicar filtros de búsqueda
    return filtered.filter(a => {
      const matchesSearch = 
        a.caseTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.clientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.type.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [role, currentUserId, permissions.hasAccess, searchQuery, statusFilter]);

  // Filtrar trámites según rol
  const filteredTramites = useMemo(() => {
    if (!permissions.hasAccess) return [];

    let filtered = tramitesData;

    switch (role) {
      case 'super_admin':
      case 'socio':
        break;
      
      case 'abogado_senior':
        const supervisedJuniors = getSupervisedJuniors(currentUserId);
        filtered = tramitesData.filter(t => 
          t.assignedTo === currentUserId || 
          supervisedJuniors.includes(t.assignedTo)
        );
        break;
      
      case 'abogado_junior':
        filtered = tramitesData.filter(t => t.assignedTo === currentUserId);
        break;
      
      case 'paralegal':
        const paralegalCases = getParalegalCases(currentUserId);
        filtered = tramitesData.filter(t => 
          t.assignedTo === currentUserId ||
          paralegalCases.some(caseId => t.caseId?.includes(caseId))
        );
        break;
      
      case 'secretario':
        filtered = tramitesData.filter(t => 
          t.type === 'administrativo' || t.type === 'notarial'
        );
        break;
      
      default:
        filtered = [];
    }

    return filtered.filter(t => {
      const matchesSearch = 
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.caseTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.entity.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [role, currentUserId, permissions.hasAccess, searchQuery, statusFilter]);

  // Filtrar diligencias según rol
  const filteredDiligencias = useMemo(() => {
    if (!permissions.hasAccess) return [];

    let filtered = diligenciasData;

    switch (role) {
      case 'super_admin':
      case 'socio':
        break;
      
      case 'abogado_senior':
        const supervisedJuniors = getSupervisedJuniors(currentUserId);
        filtered = diligenciasData.filter(d => 
          d.assignedTo === currentUserId || 
          supervisedJuniors.includes(d.assignedTo)
        );
        break;
      
      case 'abogado_junior':
        filtered = diligenciasData.filter(d => d.assignedTo === currentUserId);
        break;
      
      case 'paralegal':
        filtered = diligenciasData.filter(d => 
          d.assignedTo === currentUserId
        );
        break;
      
      case 'secretario':
        filtered = diligenciasData.filter(d => 
          d.assignedTo === currentUserId
        );
        break;
      
      default:
        filtered = [];
    }

    return filtered.filter(d => {
      const matchesSearch = 
        d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.caseTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.assignedToName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [role, currentUserId, permissions.hasAccess, searchQuery, statusFilter]);

  // Calcular estadísticas según rol
  const stats = useMemo(() => {
    const audienciasStats = {
      total: filteredAudiencias.length,
      scheduled: filteredAudiencias.filter(a => a.status === 'scheduled').length,
      completed: filteredAudiencias.filter(a => a.status === 'completed').length,
      postponed: filteredAudiencias.filter(a => a.status === 'postponed').length,
      thisWeek: filteredAudiencias.filter(a => {
        const date = new Date(a.date);
        const now = new Date();
        const oneWeek = 7 * 24 * 60 * 60 * 1000;
        return date >= now && date.getTime() - now.getTime() <= oneWeek;
      }).length,
    };

    const tramitesStats = {
      total: filteredTramites.length,
      pending: filteredTramites.filter(t => t.status === 'pending').length,
      inProgress: filteredTramites.filter(t => t.status === 'in_progress').length,
      completed: filteredTramites.filter(t => t.status === 'completed').length,
      delayed: filteredTramites.filter(t => t.status === 'delayed').length,
    };

    return { audiencias: audienciasStats, tramites: tramitesStats };
  }, [filteredAudiencias, filteredTramites]);

  // Títulos y mensajes según rol
  const getPageInfo = () => {
    switch (role) {
      case 'super_admin':
        return { 
          title: 'Todas las Audiencias y Trámites', 
          subtitle: 'Gestión completa del bufete'
        };
      case 'socio':
        return { 
          title: 'Audiencias del Bufete', 
          subtitle: 'Supervisión de audiencias y trámites'
        };
      case 'abogado_senior':
        return { 
          title: 'Mis Audiencias y Equipo', 
          subtitle: 'Gestión de audiencias de mi equipo'
        };
      case 'abogado_junior':
        return { 
          title: 'Mis Audiencias Asignadas', 
          subtitle: 'Audiencias bajo mi responsabilidad'
        };
      case 'paralegal':
        return { 
          title: 'Audiencias en Colaboración', 
          subtitle: 'Apoyo en audiencias de mis casos'
        };
      case 'secretario':
        return { 
          title: 'Apoyo en Audiencias', 
          subtitle: 'Gestión y organización de audiencias'
        };
      default:
        return { 
          title: 'Audiencias y Trámites', 
          subtitle: 'Acceso restringido'
        };
    }
  };

  const pageInfo = getPageInfo();

  // Mensaje de acceso denegado
  const getRoleMessage = () => {
    const messages: Record<UserRole, { title: string; description: string; actions: string[] }> = {
      super_admin: {
        title: 'Control Total de Audiencias',
        description: 'Puedes ver, crear, editar y gestionar todas las audiencias y trámites.',
        actions: ['Crear audiencias y trámites', 'Editar cualquier audiencia', 'Eliminar registros', 'Registrar resultados']
      },
      socio: {
        title: 'Supervisión de Audiencias',
        description: 'Acceso completo para supervisar todas las audiencias del bufete.',
        actions: ['Ver todas las audiencias', 'Crear nuevas audiencias', 'Asignar abogados', 'Generar reportes']
      },
      abogado_senior: {
        title: 'Gestión de Audiencias de Equipo',
        description: 'Puedes gestionar tus audiencias y las de los abogados junior a tu cargo.',
        actions: ['Ver audiencias del equipo', 'Crear audiencias', 'Asignar juniors', 'Registrar resultados']
      },
      abogado_junior: {
        title: 'Tus Audiencias Asignadas',
        description: 'Ves únicamente las audiencias asignadas a ti por tus supervisores.',
        actions: ['Ver tus audiencias', 'Actualizar información', 'Registrar asistencia', 'Solicitar cambios']
      },
      paralegal: {
        title: 'Audiencias en Colaboración',
        description: 'Audiencias de los casos en los que participas como apoyo legal.',
        actions: ['Ver audiencias de tus casos', 'Preparar documentación', 'Asistir a audiencias', 'Actualizar estatus']
      },
      secretario: {
        title: 'Apoyo en Audiencias',
        description: 'Gestión administrativa y logística de audiencias.',
        actions: ['Organizar documentación', 'Coordinar traslados', 'Notificar partes', 'Archivar resultados']
      },
      administrador: {
        title: 'Sin Acceso a Audiencias',
        description: 'Tu rol no tiene acceso al módulo de audiencias.',
        actions: ['Accede a Facturación', 'Gestiona cobranza', 'Administra proveedores']
      },
      contador: {
        title: 'Sin Acceso a Audiencias',
        description: 'Tu rol no tiene acceso al módulo de audiencias.',
        actions: ['Accede a Contabilidad', 'Revisa facturación', 'Genera reportes fiscales']
      },
      recepcionista: {
        title: 'Sin Acceso a Audiencias',
        description: 'Tu rol no tiene acceso al módulo de audiencias.',
        actions: ['Gestiona citas', 'Atiende llamadas', 'Actualiza contactos']
      },
    };

    return messages[role] || messages.recepcionista;
  };

  // Icono según rol
  const getRoleIcon = () => {
    switch (role) {
      case 'super_admin':
      case 'socio':
        return <Crown className="w-5 h-5" />;
      case 'abogado_senior':
        return <Briefcase className="w-5 h-5" />;
      case 'abogado_junior':
        return <Gavel className="w-5 h-5" />;
      case 'paralegal':
        return <Users className="w-5 h-5" />;
      default:
        return <Calendar className="w-5 h-5" />;
    }
  };

  // Si el rol no tiene acceso
  if (!permissions.hasAccess) {
    const message = getRoleMessage();
    return (
      <AppLayout 
        title="Audiencias y Trámites"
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

  const headerActions = (
    <>
      {permissions.canCreate && (
        <button className="hidden sm:flex items-center gap-2 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors">
          <Plus className="w-4 h-4" />
          <span className="hidden lg:inline">
            {activeTab === 'audiencias' ? 'Nueva Audiencia' : 
             activeTab === 'tramites' ? 'Nuevo Trámite' : 'Nueva Diligencia'}
          </span>
        </button>
      )}
    </>
  );

  return (
    <AppLayout 
      title={pageInfo.title}
      subtitle={`${pageInfo.subtitle}${activeTab === 'audiencias' ? ` • ${filteredAudiencias.length} audiencias` : activeTab === 'tramites' ? ` • ${filteredTramites.length} trámites` : ` • ${filteredDiligencias.length} diligencias`}`}
      headerActions={headerActions}
    >
      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        {/* Stats Cards */}
        {activeTab === 'audiencias' && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            {[
              { label: 'Total', value: stats.audiencias.total, color: 'slate', icon: Calendar },
              { label: 'Programadas', value: stats.audiencias.scheduled, color: 'blue', icon: Clock },
              { label: 'Celebradas', value: stats.audiencias.completed, color: 'emerald', icon: CheckCircle2 },
              { label: 'Aplazadas', value: stats.audiencias.postponed, color: 'amber', icon: AlertCircle },
              { label: 'Esta Semana', value: stats.audiencias.thisWeek, color: 'purple', icon: Calendar },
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
        )}

        {activeTab === 'tramites' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Total', value: stats.tramites.total, color: 'slate', icon: Building2 },
              { label: 'Pendientes', value: stats.tramites.pending, color: 'amber', icon: Clock },
              { label: 'En Progreso', value: stats.tramites.inProgress, color: 'blue', icon: Eye },
              { label: 'Completados', value: stats.tramites.completed, color: 'emerald', icon: CheckCircle2 },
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
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-slate-800">
          {[
            { id: 'audiencias', label: 'Audiencias', count: filteredAudiencias.length },
            { id: 'tramites', label: 'Trámites', count: filteredTramites.length },
            { id: 'diligencias', label: 'Diligencias', count: filteredDiligencias.length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id as ActiveTab); setSearchQuery(''); setStatusFilter('all'); }}
              className={`px-6 py-3 text-sm font-medium transition-colors relative ${
                activeTab === tab.id
                  ? 'text-amber-500'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
              <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                activeTab === tab.id ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-400'
              }`}>
                {tab.count}
              </span>
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500"
                />
              )}
            </button>
          ))}
        </div>

        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                placeholder={`Buscar ${activeTab}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            <div className="flex gap-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors"
              >
                <option value="all">Todos los estados</option>
                {activeTab === 'audiencias' && (
                  <>
                    <option value="scheduled">Programada</option>
                    <option value="completed">Celebrada</option>
                    <option value="cancelled">Cancelada</option>
                    <option value="postponed">Aplazada</option>
                  </>
                )}
                {activeTab === 'tramites' && (
                  <>
                    <option value="pending">Pendiente</option>
                    <option value="in_progress">En Progreso</option>
                    <option value="completed">Completado</option>
                    <option value="delayed">Retrasado</option>
                  </>
                )}
                {activeTab === 'diligencias' && (
                  <>
                    <option value="pending">Pendiente</option>
                    <option value="completed">Completada</option>
                    <option value="cancelled">Cancelada</option>
                  </>
                )}
              </select>
            </div>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'audiencias' && (
          <AudienciasTable 
            data={filteredAudiencias} 
            onSelect={setSelectedItem}
            permissions={permissions}
          />
        )}
        {activeTab === 'tramites' && (
          <TramitesTable 
            data={filteredTramites} 
            onSelect={setSelectedItem}
            permissions={permissions}
          />
        )}
        {activeTab === 'diligencias' && (
          <DiligenciasTable 
            data={filteredDiligencias} 
            onSelect={setSelectedItem}
            permissions={permissions}
          />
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

        {/* Modal de Detalle */}
        {selectedItem && activeTab === 'audiencias' && (
          <AudienciaModal 
            audiencia={selectedItem as Audiencia} 
            onClose={() => setSelectedItem(null)}
            permissions={permissions}
          />
        )}
        {selectedItem && activeTab === 'tramites' && (
          <TramiteModal 
            tramite={selectedItem as Tramite} 
            onClose={() => setSelectedItem(null)}
            permissions={permissions}
          />
        )}
      </main>
    </AppLayout>
  );
}

// Sub-componentes

interface Permissions {
  canEdit: boolean;
  canDelete: boolean;
  canRegisterResults: boolean;
}

function AudienciasTable({ data, onSelect, permissions }: { data: Audiencia[], onSelect: (a: Audiencia) => void, permissions: Permissions }) {
  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/80">
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Audiencia</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Expediente / Cliente</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Fecha y Hora</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Ubicación</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Estado</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {data.map((audiencia, index) => (
              <motion.tr 
                key={audiencia.id} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors cursor-pointer group"
                onClick={() => onSelect(audiencia)}
              >
                <td className="py-4 px-6">
                  <div>
                    <p className="text-sm font-medium text-white group-hover:text-amber-500 transition-colors">{audiencia.type}</p>
                    <p className="text-xs text-slate-500">{audiencia.id}</p>
                  </div>
                </td>
                <td className="py-4 px-6">
                  {audiencia.caseTitle ? (
                    <div>
                      <p className="text-sm text-slate-300">{audiencia.caseTitle}</p>
                      <p className="text-xs text-slate-500">{audiencia.clientName}</p>
                    </div>
                  ) : (
                    <span className="text-sm text-slate-500">Sin expediente</span>
                  )}
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <div>
                      <p className="text-sm text-slate-300">{new Date(audiencia.date).toLocaleDateString('es-ES')}</p>
                      <p className="text-xs text-slate-500">{audiencia.time}</p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                    <p className="text-sm text-slate-300 line-clamp-2">{audiencia.location}</p>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getAudienciaStatusColor(audiencia.status)}`}>
                    {getAudienciaStatusText(audiencia.status)}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={(e) => { e.stopPropagation(); onSelect(audiencia); }}
                      className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {permissions.canEdit && (
                      <button 
                        onClick={(e) => e.stopPropagation()}
                        className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length === 0 && (
        <div className="p-12 text-center">
          <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No se encontraron audiencias</p>
        </div>
      )}
    </div>
  );
}

function TramitesTable({ data, onSelect, permissions }: { data: Tramite[], onSelect: (t: Tramite) => void, permissions: Permissions }) {
  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/80">
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Trámite</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Tipo / Entidad</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Asignado</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Vencimiento</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Estado</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {data.map((tramite, index) => (
              <motion.tr 
                key={tramite.id} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors cursor-pointer group"
                onClick={() => onSelect(tramite)}
              >
                <td className="py-4 px-6">
                  <div>
                    <p className="text-sm font-medium text-white group-hover:text-amber-500 transition-colors">{tramite.title}</p>
                    <p className="text-xs text-slate-500 line-clamp-1">{tramite.description}</p>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <div>
                    <span className={`px-2 py-0.5 text-xs rounded-full border ${getTramiteTypeColor(tramite.type)}`}>
                      {getTramiteTypeText(tramite.type)}
                    </span>
                    <p className="text-xs text-slate-400 mt-1">{tramite.entity}</p>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full flex items-center justify-center text-xs font-medium text-slate-300 border border-slate-700">
                      {tramite.assignedToName.split(' ').map((n: string) => n[0]).join('')}
                    </div>
                    <span className="text-sm text-slate-300">{tramite.assignedToName}</span>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <div className={`text-sm ${tramite.status === 'delayed' ? 'text-red-400 font-medium' : 'text-slate-300'}`}>
                    {new Date(tramite.dueDate).toLocaleDateString('es-ES')}
                  </div>
                </td>
                <td className="py-4 px-6">
                  <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getTramiteStatusColor(tramite.status)}`}>
                    {getTramiteStatusText(tramite.status)}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={(e) => { e.stopPropagation(); onSelect(tramite); }}
                      className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {permissions.canEdit && (
                      <button 
                        onClick={(e) => e.stopPropagation()}
                        className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length === 0 && (
        <div className="p-12 text-center">
          <Building2 className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No se encontraron trámites</p>
        </div>
      )}
    </div>
  );
}

function DiligenciasTable({ data, onSelect, permissions }: { data: Diligencia[], onSelect: (d: Diligencia) => void, permissions: Permissions }) {
  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/80">
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Diligencia</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Expediente</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Responsable</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Fecha</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Estado</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {data.map((diligencia, index) => (
              <motion.tr 
                key={diligencia.id} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors cursor-pointer group"
                onClick={() => onSelect(diligencia)}
              >
                <td className="py-4 px-6">
                  <div>
                    <p className="text-sm font-medium text-white group-hover:text-amber-500 transition-colors">{diligencia.title}</p>
                    <p className="text-xs text-slate-500 line-clamp-1">{diligencia.description}</p>
                  </div>
                </td>
                <td className="py-4 px-6">
                  {diligencia.caseTitle ? (
                    <p className="text-sm text-slate-300">{diligencia.caseTitle}</p>
                  ) : (
                    <span className="text-sm text-slate-500">Sin expediente</span>
                  )}
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full flex items-center justify-center text-xs font-medium text-slate-300 border border-slate-700">
                      {diligencia.assignedToName.split(' ').map((n: string) => n[0]).join('')}
                    </div>
                    <span className="text-sm text-slate-300">{diligencia.assignedToName}</span>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <span className="text-sm text-slate-300">
                    {new Date(diligencia.date).toLocaleDateString('es-ES')}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <span className={`px-3 py-1 text-xs font-medium rounded-full border ${
                    diligencia.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                    diligencia.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                    'bg-red-500/10 text-red-400 border-red-500/20'
                  }`}>
                    {diligencia.status === 'completed' ? 'Completada' : diligencia.status === 'pending' ? 'Pendiente' : 'Cancelada'}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={(e) => { e.stopPropagation(); onSelect(diligencia); }}
                      className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {permissions.canEdit && (
                      <button 
                        onClick={(e) => e.stopPropagation()}
                        className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length === 0 && (
        <div className="p-12 text-center">
          <Gavel className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No se encontraron diligencias</p>
        </div>
      )}
    </div>
  );
}

function AudienciaModal({ audiencia, onClose, permissions }: { audiencia: Audiencia, onClose: () => void, permissions: Permissions }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6 border-b border-slate-800 flex items-start justify-between">
          <div>
            <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getAudienciaStatusColor(audiencia.status)}`}>
              {getAudienciaStatusText(audiencia.status)}
            </span>
            <h2 className="text-xl font-bold text-white mt-2">{audiencia.type}</h2>
            <p className="text-slate-400">{audiencia.id}</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
            <AlertCircle className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          {audiencia.caseTitle && (
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Expediente</p>
              <p className="text-white font-medium">{audiencia.caseTitle}</p>
              <p className="text-sm text-slate-400">{audiencia.caseId}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Cliente</p>
              <p className="text-white font-medium">{audiencia.clientName}</p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Abogado</p>
              <p className="text-white font-medium">{audiencia.lawyer}</p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Fecha y Hora</p>
              <p className="text-white font-medium">
                {new Date(audiencia.date).toLocaleDateString('es-ES')} - {audiencia.time}
              </p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Juez/Magistrado</p>
              <p className="text-white font-medium">{audiencia.judge || 'Por determinar'}</p>
            </div>
          </div>

          <div className="p-4 bg-slate-800/50 rounded-xl">
            <p className="text-xs text-slate-400 mb-1">Ubicación</p>
            <p className="text-white font-medium">{audiencia.location}</p>
          </div>

          {audiencia.notes && (
            <div>
              <h3 className="text-sm font-medium text-slate-400 mb-2">Notas</h3>
              <p className="text-slate-300">{audiencia.notes}</p>
            </div>
          )}

          {audiencia.result && (
            <div>
              <h3 className="text-sm font-medium text-slate-400 mb-2">Resultado</h3>
              <p className="text-slate-300 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
                {audiencia.result}
              </p>
            </div>
          )}

          {audiencia.documents.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-slate-400 mb-2">Documentos requeridos</h3>
              <div className="space-y-2">
                {audiencia.documents.map((doc, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg">
                    <FileText className="w-5 h-5 text-amber-500" />
                    <span className="text-slate-300">{doc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-slate-800 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-slate-300 hover:text-white transition-colors">
            Cerrar
          </button>
          {audiencia.status === 'scheduled' && permissions.canRegisterResults && (
            <button className="px-4 py-2 bg-emerald-500 text-slate-950 font-medium rounded-xl hover:bg-emerald-400 transition-colors">
              Registrar Resultado
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function TramiteModal({ tramite, onClose, permissions }: { tramite: Tramite, onClose: () => void, permissions: Permissions }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6 border-b border-slate-800 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getTramiteStatusColor(tramite.status)}`}>
                {getTramiteStatusText(tramite.status)}
              </span>
              <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getTramiteTypeColor(tramite.type)}`}>
                {getTramiteTypeText(tramite.type)}
              </span>
            </div>
            <h2 className="text-xl font-bold text-white">{tramite.title}</h2>
            <p className="text-slate-400">{tramite.id}</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
            <AlertCircle className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-2">Descripción</h3>
            <p className="text-slate-300">{tramite.description}</p>
          </div>

          {tramite.caseTitle && (
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Expediente relacionado</p>
              <p className="text-white font-medium">{tramite.caseTitle}</p>
              <p className="text-sm text-slate-400">{tramite.caseId}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Entidad</p>
              <p className="text-white font-medium">{tramite.entity}</p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Coste</p>
              <p className="text-white font-medium">{tramite.cost ? `€${tramite.cost.toFixed(2)}` : 'Sin coste'}</p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Asignado a</p>
              <p className="text-white font-medium">{tramite.assignedToName}</p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Fecha límite</p>
              <p className={`font-medium ${tramite.status === 'delayed' ? 'text-red-400' : 'text-white'}`}>
                {new Date(tramite.dueDate).toLocaleDateString('es-ES')}
              </p>
            </div>
          </div>

          {tramite.documents.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-slate-400 mb-2">Documentos</h3>
              <div className="space-y-2">
                {tramite.documents.map((doc, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg">
                    <FileText className="w-5 h-5 text-amber-500" />
                    <span className="text-slate-300">{doc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tramite.observations.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-slate-400 mb-2">Observaciones</h3>
              <ul className="space-y-2">
                {tramite.observations.map((obs, i) => (
                  <li key={i} className="flex items-start gap-2 text-slate-300">
                    <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    {obs}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-slate-800 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-slate-300 hover:text-white transition-colors">
            Cerrar
          </button>
          {tramite.status !== 'completed' && permissions.canEdit && (
            <button className="px-4 py-2 bg-emerald-500 text-slate-950 font-medium rounded-xl hover:bg-emerald-400 transition-colors">
              Marcar completado
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
