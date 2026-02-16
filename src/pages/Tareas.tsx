import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Filter, CheckCircle2, Clock, AlertCircle, 
  Calendar, ArrowUpDown, Eye, Edit2,
  MessageSquare, Flag, Trash2, Search, X, CheckCircle, Info,
  Lock, Crown, Briefcase, Users, FileText
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { 
  tareasData as initialTareasData, 
  getPriorityColor, 
  getPriorityText, 
  getStatusColor, 
  getStatusText,
  type Tarea 
} from '@/data/tareasData';
import { useRole } from '@/hooks/useRole';
import type { UserRole } from '@/types/roles';

type ModalType = 'create' | 'edit' | 'delete' | null;

// Simulación de asignaciones de tareas por rol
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

export default function Tareas() {
  const { role, roleConfig } = useRole();
  const currentUserId = getCurrentUserId(role);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [selectedTask, setSelectedTask] = useState<Tarea | null>(null);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [editingTask, setEditingTask] = useState<Tarea | null>(null);
  const [toast, setToast] = useState<{message: string; type: 'success' | 'info' | 'error'} | null>(null);
  
  // Datos mutables
  const [tareasData, setTareasData] = useState<Tarea[]>(initialTareasData);
  
  // Form states
  const [newTaskForm, setNewTaskForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'pending',
    dueDate: new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0],
    assignedTo: 'current-user',
    assignedToName: 'Usuario Actual',
    expedienteId: '',
    expedienteTitle: '',
    tags: ''
  });

  // Determinar permisos según el rol
  const permissions = useMemo(() => {
    // Acceso a módulos disponible en roleConfig.permissions.modules
    
    return {
      // Acceso al módulo
      hasAccess: role !== 'administrador' && role !== 'contador' && role !== 'recepcionista',
      
      // Qué tareas puede ver
      canViewAll: role === 'super_admin' || role === 'socio',
      canViewOwn: role === 'abogado_senior' || role === 'abogado_junior' || role === 'paralegal' || role === 'secretario',
      canViewTeam: role === 'abogado_senior',
      
      // Acciones
      canCreate: role === 'super_admin' || role === 'socio' || role === 'abogado_senior',
      canEdit: role === 'super_admin' || role === 'socio' || role === 'abogado_senior' || role === 'abogado_junior',
      canDelete: role === 'super_admin' || role === 'socio',
      canAssign: role === 'super_admin' || role === 'socio' || role === 'abogado_senior',
      canReassign: role === 'super_admin' || role === 'socio',
      
      // Acciones específicas
      canMarkComplete: true,
      canAddComments: true,
    };
  }, [role, roleConfig]);

  // Filtrar tareas según rol
  const filteredTareas = useMemo(() => {
    let filtered = tareasData;

    switch (role) {
      case 'super_admin':
      case 'socio':
        // Ven todas las tareas
        break;
      
      case 'abogado_senior':
        // Ven sus tareas asignadas + las que asignó + las de sus casos
        filtered = tareasData.filter(t => 
          t.assignedTo === currentUserId || 
          t.assignedBy === currentUserId ||
          t.expedienteId?.includes('EXP-2024-00') // Simulación: casos del senior
        );
        break;
      
      case 'abogado_junior':
        // Solo sus tareas asignadas
        filtered = tareasData.filter(t => t.assignedTo === currentUserId);
        break;
      
      case 'paralegal':
        // Tareas asignadas + casos en los que colabora
        filtered = tareasData.filter(t => 
          t.assignedTo === currentUserId ||
          t.tags.includes('diligencia') ||
          t.tags.includes('trámite')
        );
        break;
      
      case 'secretario':
        // Tareas asignadas al secretario
        filtered = tareasData.filter(t => 
          t.assignedTo === currentUserId ||
          t.tags.includes('archivo') ||
          t.tags.includes('documentación')
        );
        break;
      
      default:
        filtered = [];
    }

    // Aplicar filtros de búsqueda
    filtered = filtered.filter(tarea => {
      const matchesSearch = 
        tarea.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tarea.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tarea.expedienteTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tarea.assignedToName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || tarea.status === statusFilter;
      const matchesPriority = priorityFilter === 'all' || tarea.priority === priorityFilter;
      const matchesAssignee = assigneeFilter === 'all' || tarea.assignedTo === assigneeFilter;
      
      return matchesSearch && matchesStatus && matchesPriority && matchesAssignee;
    });

    return filtered;
  }, [role, currentUserId, tareasData, searchQuery, statusFilter, priorityFilter, assigneeFilter]);

  // Calcular estadísticas según rol
  const stats = useMemo(() => {
    const baseStats = {
      total: filteredTareas.length,
      pending: filteredTareas.filter(t => t.status === 'pending').length,
      inProgress: filteredTareas.filter(t => t.status === 'in_progress').length,
      completed: filteredTareas.filter(t => t.status === 'completed').length,
      overdue: filteredTareas.filter(t => t.status === 'overdue').length,
    };

    if (role === 'abogado_senior') {
      const teamTasks = filteredTareas.filter(t => 
        t.assignedBy === currentUserId && t.assignedTo !== currentUserId
      ).length;
      return { ...baseStats, teamTasks };
    }

    return baseStats;
  }, [filteredTareas, role, currentUserId]);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Handlers
  const handleCreateTask = () => {
    if (!newTaskForm.title || !newTaskForm.description) {
      showToast('Por favor completa el título y descripción', 'error');
      return;
    }
    
    const newTask: Tarea = {
      id: `TAR-${Date.now().toString().slice(-4)}`,
      title: newTaskForm.title,
      description: newTaskForm.description,
      priority: newTaskForm.priority as 'high' | 'medium' | 'low',
      status: newTaskForm.status as 'pending' | 'in_progress' | 'completed' | 'overdue',
      dueDate: newTaskForm.dueDate,
      createdAt: new Date().toISOString(),
      assignedTo: newTaskForm.assignedTo,
      assignedToName: newTaskForm.assignedToName,
      assignedBy: currentUserId,
      assignedByName: roleConfig.name,
      expedienteId: newTaskForm.expedienteId || undefined,
      expedienteTitle: newTaskForm.expedienteTitle || undefined,
      tags: newTaskForm.tags.split(',').map(t => t.trim()).filter(Boolean),
      comments: []
    };
    
    setTareasData([newTask, ...tareasData]);
    setNewTaskForm({
      title: '',
      description: '',
      priority: 'medium',
      status: 'pending',
      dueDate: new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0],
      assignedTo: 'current-user',
      assignedToName: 'Usuario Actual',
      expedienteId: '',
      expedienteTitle: '',
      tags: ''
    });
    setActiveModal(null);
    showToast('Tarea creada correctamente');
  };

  const handleUpdateTask = () => {
    if (!editingTask) return;
    
    setTareasData(tareasData.map(t => 
      t.id === editingTask.id ? editingTask : t
    ));
    
    setActiveModal(null);
    setEditingTask(null);
    showToast('Tarea actualizada correctamente');
  };

  const handleDeleteTask = () => {
    if (!editingTask) return;
    
    setTareasData(tareasData.filter(t => t.id !== editingTask.id));
    if (selectedTask?.id === editingTask.id) {
      setSelectedTask(null);
    }
    setActiveModal(null);
    setEditingTask(null);
    showToast('Tarea eliminada');
  };

  const handleCompleteTask = (taskId: string) => {
    setTareasData(tareasData.map(t => 
      t.id === taskId 
        ? { ...t, status: 'completed' as const, completedAt: new Date().toISOString() }
        : t
    ));
    
    if (selectedTask?.id === taskId) {
      setSelectedTask({ ...selectedTask, status: 'completed', completedAt: new Date().toISOString() });
    }
    showToast('Tarea marcada como completada');
  };

  const openEditModal = (task: Tarea) => {
    setEditingTask(task);
    setActiveModal('edit');
  };

  const openDeleteModal = (task: Tarea) => {
    setEditingTask(task);
    setActiveModal('delete');
  };

  // Obtener lista única de asignados (solo de las tareas visibles)
  const assignees = Array.from(new Set(filteredTareas.map(t => t.assignedTo)));

  // Agrupar por estado para vista kanban
  const tareasByStatus = {
    pending: filteredTareas.filter(t => t.status === 'pending'),
    in_progress: filteredTareas.filter(t => t.status === 'in_progress'),
    completed: filteredTareas.filter(t => t.status === 'completed'),
    overdue: filteredTareas.filter(t => t.status === 'overdue'),
  };

  // Títulos y mensajes según rol
  const getPageInfo = () => {
    switch (role) {
      case 'super_admin':
        return { 
          title: 'Todas las Tareas', 
          subtitle: 'Gestión completa de asignaciones',
          description: 'Control total de tareas del bufete'
        };
      case 'socio':
        return { 
          title: 'Tareas del Bufete', 
          subtitle: 'Supervisión de asignaciones',
          description: 'Supervisión de tareas del equipo'
        };
      case 'abogado_senior':
        return { 
          title: 'Mis Tareas y Equipo', 
          subtitle: 'Gestión personal y de equipo',
          description: 'Tus tareas y las de los abogados junior a tu cargo'
        };
      case 'abogado_junior':
        return { 
          title: 'Mis Tareas Asignadas', 
          subtitle: 'Tareas bajo tu responsabilidad',
          description: 'Tareas asignadas a ti por tus supervisores'
        };
      case 'paralegal':
        return { 
          title: 'Tareas en Colaboración', 
          subtitle: 'Apoyo en casos asignados',
          description: 'Tareas de apoyo legal en tus casos'
        };
      case 'secretario':
        return { 
          title: 'Mis Tareas', 
          subtitle: 'Gestión administrativa',
          description: 'Tareas de apoyo administrativo asignadas'
        };
      default:
        return { 
          title: 'Tareas', 
          subtitle: 'Acceso restringido',
          description: ''
        };
    }
  };

  const pageInfo = getPageInfo();

  // Mensaje de acceso denegado
  const getRoleMessage = () => {
    const messages: Record<UserRole, { title: string; description: string; actions: string[] }> = {
      super_admin: {
        title: 'Control Total de Tareas',
        description: 'Puedes ver, crear, editar y eliminar cualquier tarea.',
        actions: ['Crear tareas para cualquier usuario', 'Reasignar tareas', 'Eliminar tareas', 'Generar reportes']
      },
      socio: {
        title: 'Supervisión de Tareas',
        description: 'Acceso completo para gestionar asignaciones del bufete.',
        actions: ['Ver todas las tareas del equipo', 'Crear y asignar tareas', 'Reasignar tareas', 'Generar reportes']
      },
      abogado_senior: {
        title: 'Gestión de Tareas de Equipo',
        description: 'Puedes gestionar tus tareas y las de tu equipo.',
        actions: ['Crear tareas para tu equipo', 'Asignar a juniors/paralegales', 'Editar tareas asignadas', 'Dar seguimiento']
      },
      abogado_junior: {
        title: 'Tareas Asignadas',
        description: 'Ves únicamente las tareas asignadas a ti.',
        actions: ['Ver tus tareas', 'Marcar como completadas', 'Agregar comentarios', 'Solicitar extensiones']
      },
      paralegal: {
        title: 'Tareas de Colaboración',
        description: 'Tareas asignadas para apoyo legal.',
        actions: ['Ver tareas asignadas', 'Marcar como completadas', 'Actualizar progreso', 'Agregar notas']
      },
      secretario: {
        title: 'Tareas Administrativas',
        description: 'Tareas de apoyo y gestión documental.',
        actions: ['Ver tareas asignadas', 'Organizar documentos', 'Actualizar información', 'Marcar completadas']
      },
      administrador: {
        title: 'Sin Acceso a Tareas',
        description: 'Tu rol no tiene acceso al módulo de tareas.',
        actions: ['Accede a Facturación', 'Gestiona cobranza', 'Administra proveedores']
      },
      contador: {
        title: 'Sin Acceso a Tareas',
        description: 'Tu rol no tiene acceso al módulo de tareas.',
        actions: ['Accede a Contabilidad', 'Revisa facturación', 'Genera reportes fiscales']
      },
      recepcionista: {
        title: 'Sin Acceso a Tareas',
        description: 'Tu rol no tiene acceso al módulo de tareas.',
        actions: ['Gestiona citas', 'Atiende llamadas', 'Actualiza contactos']
      },
    };

    return messages[role] || messages.recepcionista;
  };

  // Si el rol no tiene acceso
  if (!permissions.hasAccess) {
    const message = getRoleMessage();
    return (
      <AppLayout 
        title="Tareas y Asignaciones"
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
      <button 
        onClick={() => setViewMode(viewMode === 'list' ? 'kanban' : 'list')}
        className="hidden sm:flex items-center gap-2 px-4 py-2 bg-slate-800 text-white font-medium rounded-xl hover:bg-slate-700 transition-colors border border-slate-700"
      >
        {viewMode === 'list' ? (
          <>
            <CheckCircle2 className="w-4 h-4" />
            <span className="hidden lg:inline">Vista Kanban</span>
          </>
        ) : (
          <>
            <Filter className="w-4 h-4" />
            <span className="hidden lg:inline">Vista Lista</span>
          </>
        )}
      </button>
      {permissions.canCreate && (
        <button 
          onClick={() => setActiveModal('create')}
          className="hidden sm:flex items-center gap-2 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden lg:inline">Nueva Tarea</span>
        </button>
      )}
    </>
  );

  // Icono según rol
  const getRoleIcon = () => {
    switch (role) {
      case 'super_admin':
      case 'socio':
        return <Crown className="w-5 h-5" />;
      case 'abogado_senior':
        return <Briefcase className="w-5 h-5" />;
      case 'abogado_junior':
        return <FileText className="w-5 h-5" />;
      case 'paralegal':
        return <Users className="w-5 h-5" />;
      default:
        return <Flag className="w-5 h-5" />;
    }
  };

  return (
    <AppLayout 
      title={pageInfo.title}
      subtitle={`${filteredTareas.length} tareas encontradas${pageInfo.subtitle ? ` • ${pageInfo.subtitle}` : ''}`}
      headerActions={headerActions}
    >
      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          {[
            { label: 'Total', value: stats.total, color: 'slate', icon: Flag },
            { label: 'Pendientes', value: stats.pending, color: 'amber', icon: Clock },
            { label: 'En Progreso', value: stats.inProgress, color: 'blue', icon: Eye },
            { label: 'Completadas', value: stats.completed, color: 'emerald', icon: CheckCircle2 },
            { label: 'Vencidas', value: stats.overdue, color: 'red', icon: AlertCircle },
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
              {stat.label === 'Total' && (
                <p className="text-xs text-slate-500 mt-1">{tareasData.length} actual</p>
              )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                placeholder="Buscar por título, descripción, expediente o asignado..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            <div className="flex gap-3 flex-wrap">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors"
              >
                <option value="all">Todos los estados</option>
                <option value="pending">Pendiente</option>
                <option value="in_progress">En Progreso</option>
                <option value="completed">Completada</option>
                <option value="overdue">Vencida</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors"
              >
                <option value="all">Todas las prioridades</option>
                <option value="high">Alta</option>
                <option value="medium">Media</option>
                <option value="low">Baja</option>
              </select>

              <select
                value={assigneeFilter}
                onChange={(e) => setAssigneeFilter(e.target.value)}
                className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors"
              >
                <option value="all">Todos los asignados</option>
                {assignees.map(assignee => (
                  <option key={assignee} value={assignee}>
                    {filteredTareas.find(t => t.assignedTo === assignee)?.assignedToName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Content */}
        {viewMode === 'list' ? (
          /* Lista de Tareas */
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-900/80">
                    <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">
                      <div className="flex items-center gap-2">
                        Tarea
                        <ArrowUpDown className="w-3 h-3" />
                      </div>
                    </th>
                    <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Expediente</th>
                    <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Asignado</th>
                    <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Prioridad</th>
                    <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Estado</th>
                    <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Vencimiento</th>
                    <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTareas.map((tarea, index) => (
                    <motion.tr 
                      key={tarea.id} 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors cursor-pointer group"
                      onClick={() => setSelectedTask(tarea)}
                    >
                      <td className="py-4 px-6">
                        <div>
                          <p className="text-sm font-medium text-white group-hover:text-amber-500 transition-colors">{tarea.title}</p>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-1">{tarea.description}</p>
                          {tarea.tags.length > 0 && (
                            <div className="flex gap-1 mt-2">
                              {tarea.tags.map(tag => (
                                <span key={tag} className="text-xs px-2 py-0.5 bg-slate-800 text-slate-400 rounded-full">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        {tarea.expedienteTitle ? (
                          <div>
                            <p className="text-sm text-slate-300">{tarea.expedienteTitle}</p>
                            <p className="text-xs text-slate-500">{tarea.expedienteId}</p>
                          </div>
                        ) : (
                          <span className="text-sm text-slate-500">Sin expediente</span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full flex items-center justify-center text-xs font-medium text-slate-300 border border-slate-700">
                            {tarea.assignedToName.split(' ').map((n: string) => n[0]).join('')}
                          </div>
                          <div>
                            <p className="text-sm text-slate-300">{tarea.assignedToName}</p>
                            <p className="text-xs text-slate-500">Por: {tarea.assignedByName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getPriorityColor(tarea.priority)}`}>
                          {getPriorityText(tarea.priority)}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(tarea.status)}`}>
                          {getStatusText(tarea.status)}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <Calendar className={`w-4 h-4 ${tarea.status === 'overdue' ? 'text-red-400' : 'text-slate-400'}`} />
                          <span className={`text-sm ${tarea.status === 'overdue' ? 'text-red-400 font-medium' : 'text-slate-300'}`}>
                            {new Date(tarea.dueDate).toLocaleDateString('es-ES')}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={(e) => { e.stopPropagation(); setSelectedTask(tarea); }}
                            className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {permissions.canEdit && (
                            <button 
                              onClick={(e) => { e.stopPropagation(); openEditModal(tarea); }}
                              className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}
                          {permissions.canDelete && (
                            <button 
                              onClick={(e) => { e.stopPropagation(); openDeleteModal(tarea); }}
                              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredTareas.length === 0 && (
              <div className="p-12 text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-slate-800 rounded-full flex items-center justify-center">
                  <Search className="w-8 h-8 text-slate-500" />
                </div>
                <p className="text-slate-400">No se encontraron tareas con los filtros aplicados</p>
                {role !== 'super_admin' && role !== 'socio' && (
                  <p className="text-sm text-slate-500 mt-2">
                    No tienes tareas asignadas actualmente
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          /* Vista Kanban */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { key: 'pending', title: 'Pendientes', color: 'amber' },
              { key: 'in_progress', title: 'En Progreso', color: 'blue' },
              { key: 'completed', title: 'Completadas', color: 'emerald' },
              { key: 'overdue', title: 'Vencidas', color: 'red' },
            ].map((column) => (
              <div key={column.key} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-white">{column.title}</h3>
                  <span className={`px-2 py-1 bg-${column.color}-500/10 text-${column.color}-400 rounded-full text-xs font-medium`}>
                    {tareasByStatus[column.key as keyof typeof tareasByStatus].length}
                  </span>
                </div>
                <div className="space-y-3">
                  {tareasByStatus[column.key as keyof typeof tareasByStatus].map((tarea) => (
                    <motion.div
                      key={tarea.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={() => setSelectedTask(tarea)}
                      className="p-4 bg-slate-800/50 rounded-xl cursor-pointer hover:bg-slate-800 transition-colors group"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className={`px-2 py-0.5 text-xs rounded-full border ${getPriorityColor(tarea.priority)}`}>
                          {getPriorityText(tarea.priority)}
                        </span>
                        {tarea.comments.length > 0 && (
                          <MessageSquare className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                      <h4 className="font-medium text-white text-sm mb-1 group-hover:text-amber-500 transition-colors">
                        {tarea.title}
                      </h4>
                      <p className="text-xs text-slate-400 line-clamp-2 mb-3">{tarea.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full flex items-center justify-center text-xs font-medium text-slate-300 border border-slate-700">
                            {tarea.assignedToName.split(' ').map((n: string) => n[0]).join('')}
                          </div>
                          <span className="text-xs text-slate-500">{tarea.assignedToName.split(' ')[0]}</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <Calendar className="w-3 h-3" />
                          {new Date(tarea.dueDate).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                        </div>
                      </div>
                      {tarea.expedienteTitle && (
                        <div className="mt-2 pt-2 border-t border-slate-700/50">
                          <p className="text-xs text-slate-500 truncate">{tarea.expedienteTitle}</p>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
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

        {/* Modal de Detalle de Tarea */}
        {selectedTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedTask(null)}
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
                    <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getPriorityColor(selectedTask.priority)}`}>
                      {getPriorityText(selectedTask.priority)}
                    </span>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(selectedTask.status)}`}>
                      {getStatusText(selectedTask.status)}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-white">{selectedTask.title}</h2>
                  <p className="text-sm text-slate-400 mt-1">{selectedTask.id}</p>
                </div>
                <button 
                  onClick={() => setSelectedTask(null)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <AlertCircle className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-slate-400 mb-2">Descripción</h3>
                  <p className="text-slate-300">{selectedTask.description}</p>
                </div>

                {selectedTask.expedienteTitle && (
                  <div>
                    <h3 className="text-sm font-medium text-slate-400 mb-2">Expediente relacionado</h3>
                    <div className="p-3 bg-slate-800/50 rounded-lg">
                      <p className="text-white font-medium">{selectedTask.expedienteTitle}</p>
                      <p className="text-sm text-slate-400">{selectedTask.expedienteId}</p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-sm font-medium text-slate-400 mb-2">Asignado a</h3>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full flex items-center justify-center text-sm font-medium text-slate-300 border border-slate-700">
                        {selectedTask.assignedToName.split(' ').map((n: string) => n[0]).join('')}
                      </div>
                      <div>
                        <p className="text-white font-medium">{selectedTask.assignedToName}</p>
                        <p className="text-xs text-slate-400">Asignado por: {selectedTask.assignedByName}</p>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-slate-400 mb-2">Fechas</h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-300">Creada: {new Date(selectedTask.createdAt).toLocaleDateString('es-ES')}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Flag className={`w-4 h-4 ${selectedTask.status === 'overdue' ? 'text-red-400' : 'text-slate-400'}`} />
                        <span className={selectedTask.status === 'overdue' ? 'text-red-400' : 'text-slate-300'}>
                          Vence: {new Date(selectedTask.dueDate).toLocaleDateString('es-ES')}
                        </span>
                      </div>
                      {selectedTask.completedAt && (
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span className="text-emerald-400">Completada: {new Date(selectedTask.completedAt).toLocaleDateString('es-ES')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {selectedTask.tags.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-slate-400 mb-2">Etiquetas</h3>
                    <div className="flex gap-2 flex-wrap">
                      {selectedTask.tags.map(tag => (
                        <span key={tag} className="px-3 py-1 bg-slate-800 text-slate-300 rounded-full text-sm">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedTask.comments.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-slate-400 mb-2">Comentarios</h3>
                    <div className="space-y-3">
                      {selectedTask.comments.map(comment => (
                        <div key={comment.id} className="p-3 bg-slate-800/50 rounded-lg">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-white">{comment.author}</span>
                            <span className="text-xs text-slate-500">{new Date(comment.createdAt).toLocaleDateString('es-ES')}</span>
                          </div>
                          <p className="text-sm text-slate-300">{comment.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-slate-800 flex justify-end gap-3">
                <button 
                  onClick={() => setSelectedTask(null)}
                  className="px-4 py-2 text-slate-300 hover:text-white transition-colors"
                >
                  Cerrar
                </button>
                {selectedTask.status !== 'completed' && permissions.canMarkComplete && (
                  <button 
                    onClick={() => handleCompleteTask(selectedTask.id)}
                    className="px-4 py-2 bg-emerald-500 text-slate-950 font-medium rounded-xl hover:bg-emerald-400 transition-colors flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Marcar completada
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Modal Crear/Editar Tarea */}
        <AnimatePresence>
          {(activeModal === 'create' || activeModal === 'edit') && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => { setActiveModal(null); setEditingTask(null); }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              >
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                  <h2 className="text-xl font-bold text-white">
                    {activeModal === 'create' ? 'Nueva Tarea' : 'Editar Tarea'}
                  </h2>
                  <button 
                    onClick={() => { setActiveModal(null); setEditingTask(null); }}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">Título *</label>
                    <input
                      type="text"
                      value={activeModal === 'edit' && editingTask ? editingTask.title : newTaskForm.title}
                      onChange={(e) => activeModal === 'edit' && editingTask
                        ? setEditingTask({ ...editingTask, title: e.target.value })
                        : setNewTaskForm({ ...newTaskForm, title: e.target.value })
                      }
                      placeholder="Título de la tarea"
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">Descripción *</label>
                    <textarea
                      value={activeModal === 'edit' && editingTask ? editingTask.description : newTaskForm.description}
                      onChange={(e) => activeModal === 'edit' && editingTask
                        ? setEditingTask({ ...editingTask, description: e.target.value })
                        : setNewTaskForm({ ...newTaskForm, description: e.target.value })
                      }
                      placeholder="Describe la tarea..."
                      rows={3}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-1">Prioridad</label>
                      <select
                        value={activeModal === 'edit' && editingTask ? editingTask.priority : newTaskForm.priority}
                        onChange={(e) => activeModal === 'edit' && editingTask
                          ? setEditingTask({ ...editingTask, priority: e.target.value as 'high' | 'medium' | 'low' })
                          : setNewTaskForm({ ...newTaskForm, priority: e.target.value })
                        }
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                      >
                        <option value="high">Alta</option>
                        <option value="medium">Media</option>
                        <option value="low">Baja</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-1">Estado</label>
                      <select
                        value={activeModal === 'edit' && editingTask ? editingTask.status : newTaskForm.status}
                        onChange={(e) => activeModal === 'edit' && editingTask
                          ? setEditingTask({ ...editingTask, status: e.target.value as 'pending' | 'in_progress' | 'completed' | 'overdue' })
                          : setNewTaskForm({ ...newTaskForm, status: e.target.value })
                        }
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                      >
                        <option value="pending">Pendiente</option>
                        <option value="in_progress">En Progreso</option>
                        <option value="completed">Completada</option>
                        <option value="overdue">Vencida</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">Fecha de vencimiento</label>
                    <input
                      type="date"
                      value={activeModal === 'edit' && editingTask ? editingTask.dueDate.split('T')[0] : newTaskForm.dueDate}
                      onChange={(e) => activeModal === 'edit' && editingTask
                        ? setEditingTask({ ...editingTask, dueDate: e.target.value })
                        : setNewTaskForm({ ...newTaskForm, dueDate: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {permissions.canAssign && (
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-1">Asignado a</label>
                      <select
                        value={activeModal === 'edit' && editingTask ? editingTask.assignedTo : newTaskForm.assignedTo}
                        onChange={(e) => activeModal === 'edit' && editingTask
                          ? setEditingTask({ ...editingTask, assignedTo: e.target.value, assignedToName: e.target.value === 'current-user' ? 'Usuario Actual' : 'Otro Usuario' })
                          : setNewTaskForm({ ...newTaskForm, assignedTo: e.target.value, assignedToName: e.target.value === 'current-user' ? 'Usuario Actual' : 'Otro Usuario' })
                        }
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                      >
                        <option value="current-user">Usuario Actual</option>
                        <option value="otro-usuario">Otro Usuario</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">Expediente relacionado</label>
                    <input
                      type="text"
                      value={activeModal === 'edit' && editingTask ? editingTask.expedienteTitle || '' : newTaskForm.expedienteTitle}
                      onChange={(e) => activeModal === 'edit' && editingTask
                        ? setEditingTask({ ...editingTask, expedienteTitle: e.target.value, expedienteId: e.target.value ? `EXP-${e.target.value.slice(0,4).toUpperCase()}` : undefined })
                        : setNewTaskForm({ ...newTaskForm, expedienteTitle: e.target.value })
                      }
                      placeholder="Nombre del expediente (opcional)"
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">Etiquetas (separadas por comas)</label>
                    <input
                      type="text"
                      value={activeModal === 'edit' && editingTask ? editingTask.tags.join(', ') : newTaskForm.tags}
                      onChange={(e) => activeModal === 'edit' && editingTask
                        ? setEditingTask({ ...editingTask, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })
                        : setNewTaskForm({ ...newTaskForm, tags: e.target.value })
                      }
                      placeholder="urgente, revisión, cliente..."
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="p-6 border-t border-slate-800 flex justify-end gap-3">
                  <button 
                    onClick={() => { setActiveModal(null); setEditingTask(null); }}
                    className="px-4 py-2 text-slate-300 hover:text-white transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={activeModal === 'create' ? handleCreateTask : handleUpdateTask}
                    className="px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors"
                  >
                    {activeModal === 'create' ? 'Crear Tarea' : 'Guardar Cambios'}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modal Confirmar Eliminación */}
        <AnimatePresence>
          {activeModal === 'delete' && editingTask && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => { setActiveModal(null); setEditingTask(null); }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center">
                    <Trash2 className="w-6 h-6 text-red-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Eliminar Tarea</h3>
                    <p className="text-sm text-slate-400">Esta acción no se puede deshacer</p>
                  </div>
                </div>
                
                <p className="text-slate-300 mb-6">
                  ¿Estás seguro de que deseas eliminar la tarea <strong className="text-white">{editingTask.title}</strong>?
                </p>

                <div className="flex justify-end gap-3">
                  <button 
                    onClick={() => { setActiveModal(null); setEditingTask(null); }}
                    className="px-4 py-2 text-slate-300 hover:text-white transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={handleDeleteTask}
                    className="px-4 py-2 bg-red-500 text-white font-medium rounded-xl hover:bg-red-400 transition-colors flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Eliminar
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toast Notifications */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 50, x: '-50%' }}
              animate={{ opacity: 1, y: 0, x: '-50%' }}
              exit={{ opacity: 0, y: 20, x: '-50%' }}
              className={`fixed bottom-6 left-1/2 z-50 px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 ${
                toast.type === 'success' ? 'bg-emerald-500 text-slate-950' :
                toast.type === 'error' ? 'bg-red-500 text-white' :
                'bg-amber-500 text-slate-950'
              }`}
            >
              {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> :
               toast.type === 'error' ? <AlertCircle className="w-5 h-5" /> :
               <Info className="w-5 h-5" />}
              <span className="font-medium">{toast.message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </AppLayout>
  );
}
