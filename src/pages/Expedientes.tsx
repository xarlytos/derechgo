import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Filter, Download, ArrowUpDown, Eye, Edit2, MoreVertical, 
  FileText, Upload, CheckSquare, FolderArchive, Trash2, UserPlus,
  Users, Gavel, FileCheck, Archive, Briefcase, AlertCircle, 
  CheckCircle2, HourglassIcon, BarChart3, History, X, Search,
  ChevronLeft, ChevronRight, Calendar, DollarSign,
  User, Tag, Save, CheckCircle
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import type { SelectableFile } from '@/components/compression/FileSelector';
import { CompressModalV2 } from '@/components/compression';
import type { CompressionHistoryItem } from '@/components/compression';
import { expedientesData, getStatusColor, getStatusText } from '@/data/expedientesData';
import { useRole } from '@/hooks/useRole';
import type { UserRole } from '@/types/roles';

// Tipos extendidos para simulación de asignación de expedientes
interface ExpedienteAssignment {
  id: string;
  assignedTo: string;
  assignedToName: string;
  supervisedBy?: string;
  supervisedByName?: string;
  collaborators: string[];
  collaboratorNames: string[];
  status: 'active' | 'pending' | 'urgent' | 'closed';
  lastActivity: string;
  documentsPending: number;
}

// Simulación de asignaciones de expedientes
const expedientesAssignments: Record<string, ExpedienteAssignment> = {
  'EXP-2024-001': { 
    id: 'EXP-2024-001', 
    assignedTo: 'abogado_senior_1', 
    assignedToName: 'Carlos Méndez',
    supervisedBy: 'socio_1', 
    supervisedByName: 'Dr. García',
    collaborators: ['paralegal_1'], 
    collaboratorNames: ['Ana López'],
    status: 'active',
    lastActivity: '2024-01-15',
    documentsPending: 2
  },
  'EXP-2024-002': { 
    id: 'EXP-2024-002', 
    assignedTo: 'abogado_junior_1', 
    assignedToName: 'Juan Pérez',
    supervisedBy: 'abogado_senior_1', 
    supervisedByName: 'Carlos Méndez',
    collaborators: [], 
    collaboratorNames: [],
    status: 'pending',
    lastActivity: '2024-01-10',
    documentsPending: 5
  },
  'EXP-2024-003': { 
    id: 'EXP-2024-003', 
    assignedTo: 'abogado_senior_1', 
    assignedToName: 'Carlos Méndez',
    supervisedBy: 'socio_1', 
    supervisedByName: 'Dr. García',
    collaborators: ['paralegal_1', 'paralegal_2'], 
    collaboratorNames: ['Ana López', 'María Ruiz'],
    status: 'active',
    lastActivity: '2024-01-18',
    documentsPending: 0
  },
  'EXP-2024-004': { 
    id: 'EXP-2024-004', 
    assignedTo: 'abogado_junior_2', 
    assignedToName: 'Pedro Sánchez',
    supervisedBy: 'abogado_senior_2', 
    supervisedByName: 'Laura Torres',
    collaborators: [], 
    collaboratorNames: [],
    status: 'closed',
    lastActivity: '2023-12-20',
    documentsPending: 0
  },
  'EXP-2024-005': { 
    id: 'EXP-2024-005', 
    assignedTo: 'socio_1', 
    assignedToName: 'Dr. García',
    collaborators: [], 
    collaboratorNames: [],
    status: 'active',
    lastActivity: '2024-01-20',
    documentsPending: 1
  },
  'EXP-2024-006': { 
    id: 'EXP-2024-006', 
    assignedTo: 'abogado_senior_2', 
    assignedToName: 'Laura Torres',
    supervisedBy: 'socio_1', 
    supervisedByName: 'Dr. García',
    collaborators: [], 
    collaboratorNames: [],
    status: 'urgent',
    lastActivity: '2024-01-19',
    documentsPending: 3
  },
  'EXP-2024-007': { 
    id: 'EXP-2024-007', 
    assignedTo: 'abogado_junior_1', 
    assignedToName: 'Juan Pérez',
    supervisedBy: 'abogado_senior_1', 
    supervisedByName: 'Carlos Méndez',
    collaborators: ['paralegal_2'], 
    collaboratorNames: ['María Ruiz'],
    status: 'active',
    lastActivity: '2024-01-17',
    documentsPending: 1
  },
  'EXP-2024-008': { 
    id: 'EXP-2024-008', 
    assignedTo: 'socio_1', 
    assignedToName: 'Dr. García',
    collaborators: [], 
    collaboratorNames: [],
    status: 'pending',
    lastActivity: '2024-01-12',
    documentsPending: 4
  },
  'EXP-2024-009': { 
    id: 'EXP-2024-009', 
    assignedTo: 'abogado_junior_2', 
    assignedToName: 'Pedro Sánchez',
    supervisedBy: 'abogado_senior_2', 
    supervisedByName: 'Laura Torres',
    collaborators: [], 
    collaboratorNames: [],
    status: 'active',
    lastActivity: '2024-01-16',
    documentsPending: 0
  },
  'EXP-2024-010': { 
    id: 'EXP-2024-010', 
    assignedTo: 'abogado_senior_1', 
    assignedToName: 'Carlos Méndez',
    supervisedBy: 'socio_1', 
    supervisedByName: 'Dr. García',
    collaborators: ['paralegal_1'], 
    collaboratorNames: ['Ana López'],
    status: 'urgent',
    lastActivity: '2024-01-21',
    documentsPending: 2
  },
  'EXP-2024-011': { 
    id: 'EXP-2024-011', 
    assignedTo: 'abogado_junior_1', 
    assignedToName: 'Juan Pérez',
    supervisedBy: 'abogado_senior_1', 
    supervisedByName: 'Carlos Méndez',
    collaborators: [], 
    collaboratorNames: [],
    status: 'active',
    lastActivity: '2024-01-14',
    documentsPending: 0
  },
  'EXP-2024-012': { 
    id: 'EXP-2024-012', 
    assignedTo: 'socio_1', 
    assignedToName: 'Dr. García',
    collaborators: ['paralegal_2'], 
    collaboratorNames: ['María Ruiz'],
    status: 'pending',
    lastActivity: '2024-01-11',
    documentsPending: 6
  },
};

// IDs de usuario simulados según rol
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

// Tipos de modales
type ModalType = 
  | 'create' 
  | 'view' 
  | 'edit' 
  | 'upload' 
  | 'tasks' 
  | 'assign' 
  | 'delete' 
  | 'filters' 
  | 'diligencias' 
  | 'archive' 
  | 'compress' 
  | null;

// Toast notification type
interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

export default function Expedientes() {
  const { role, roleConfig } = useRole();
  const currentUserId = getCurrentUserId(role);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  
  // Estados para modales
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [selectedExpediente, setSelectedExpediente] = useState<typeof expedientesData[0] | null>(null);
  
  // Estados para formularios
  const [newExpediente, setNewExpediente] = useState({
    title: '',
    client: '',
    type: 'Civil',
    status: 'active',
    priority: 'medium',
    amount: '',
    description: '',
  });
  
  const [editExpediente, setEditExpediente] = useState({
    title: '',
    client: '',
    type: '',
    status: '',
    priority: '',
    progress: 0,
    description: '',
  });

  // Estado para filtros avanzados
  const [advancedFilters, setAdvancedFilters] = useState({
    priority: 'all',
    dateFrom: '',
    dateTo: '',
    amountMin: '',
    amountMax: '',
  });

  // Estado para paginación
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Estado para dropdown de "Más opciones"
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  // Estado para compresión de archivos (reservado para futura implementación)
  const [_selectedFileIds, _setSelectedFileIds] = useState<string[]>([]);
  const [_expedienteFiles, _setExpedienteFiles] = useState<SelectableFile[]>([]);
  const [_filesToCompress, _setFilesToCompress] = useState<File[]>([]);
  const [_compressionHistory, _setCompressionHistory] = useState<CompressionHistoryItem[]>([]);

  // Estado para toasts
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Función para mostrar toast
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  // Determinar permisos según el rol
  const permissions = useMemo(() => {
    const moduleAccess = roleConfig.permissions.modules.expedientes;
    
    return {
      // Acceso a expedientes
      canViewAll: role === 'super_admin' || role === 'socio' || role === 'secretario',
      canViewOwn: moduleAccess === 'own' || moduleAccess === 'supervised' || moduleAccess === 'support',
      canViewSupervised: moduleAccess === 'supervised',
      canViewSupport: moduleAccess === 'support',
      canViewArchive: moduleAccess === 'view',
      
      // Acciones
      canCreate: role === 'super_admin' || role === 'socio' || role === 'abogado_senior',
      canEdit: role === 'super_admin' || role === 'socio' || role === 'abogado_senior' || role === 'abogado_junior',
      canDelete: role === 'super_admin' || role === 'socio',
      canAssign: role === 'super_admin' || role === 'socio',
      canClose: role === 'super_admin' || role === 'socio',
      canApproveExpenses: role === 'super_admin' || role === 'socio',
      
      // Visualización de datos
      canViewFinancialData: roleConfig.permissions.canViewFinancialData,
      canViewAllDetails: role === 'super_admin' || role === 'socio' || role === 'abogado_senior' || role === 'abogado_junior',
      canViewAssignmentInfo: role === 'super_admin' || role === 'socio' || role === 'abogado_senior',
      canViewCollaborators: role !== 'secretario' && role !== 'recepcionista',
      canViewProgress: role !== 'secretario',
      canViewDocuments: true,
      canViewHistory: role === 'super_admin' || role === 'socio' || role === 'abogado_senior',
      
      // Acciones específicas
      canUploadDocs: role === 'super_admin' || role === 'socio' || role === 'abogado_senior' || 
                     role === 'abogado_junior' || role === 'paralegal',
      canCreateTasks: role === 'super_admin' || role === 'socio' || role === 'abogado_senior',
      canOrganizeArchive: role === 'secretario',
      canRegisterTime: role === 'super_admin' || role === 'socio' || role === 'abogado_senior' || 
                       role === 'abogado_junior' || role === 'paralegal',
      canUpdateTramites: role === 'abogado_senior' || role === 'abogado_junior' || role === 'paralegal',
      canRegisterDiligencias: role === 'paralegal',
    };
  }, [role, roleConfig]);

  // Filtrar expedientes según rol
  const filteredExpedientes = useMemo(() => {
    let filtered = expedientesData;

    switch (role) {
      case 'super_admin':
      case 'socio':
        // Ven todos los expedientes
        break;
      
      case 'abogado_senior':
        // Ven sus expedientes asignados + los de sus juniors supervisados
        filtered = expedientesData.filter(exp => {
          const assignment = expedientesAssignments[exp.id];
          if (!assignment) return false;
          return assignment.assignedTo === currentUserId || 
                 assignment.supervisedBy === currentUserId;
        });
        break;
      
      case 'abogado_junior':
        // Solo sus expedientes asignados
        filtered = expedientesData.filter(exp => {
          const assignment = expedientesAssignments[exp.id];
          if (!assignment) return false;
          return assignment.assignedTo === currentUserId;
        });
        break;
      
      case 'paralegal':
        // Expedientes en los que colabora
        filtered = expedientesData.filter(exp => {
          const assignment = expedientesAssignments[exp.id];
          if (!assignment) return false;
          return assignment.collaborators.includes(currentUserId);
        });
        break;
      
      case 'secretario':
        // Vista de archivo - todos para organización documental
        filtered = expedientesData;
        break;
      
      case 'administrador':
        // Vista limitada de expedientes
        filtered = expedientesData;
        break;
      
      default:
        filtered = [];
    }

    // Aplicar filtros de búsqueda
    filtered = filtered.filter(exp => {
      const matchesSearch = exp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           exp.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           exp.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || exp.status === statusFilter;
      const matchesType = typeFilter === 'all' || exp.type === typeFilter;
      
      // Filtros avanzados
      const matchesPriority = advancedFilters.priority === 'all' || exp.priority === advancedFilters.priority;
      
      return matchesSearch && matchesStatus && matchesType && matchesPriority;
    });

    return filtered;
  }, [role, currentUserId, searchQuery, statusFilter, typeFilter, advancedFilters]);

  // Calcular estadísticas específicas según rol
  const stats = useMemo(() => {
    const baseStats = {
      total: filteredExpedientes.length,
      active: filteredExpedientes.filter(e => e.status === 'active').length,
      pending: filteredExpedientes.filter(e => e.status === 'pending').length,
      urgent: filteredExpedientes.filter(e => e.status === 'urgent').length,
      closed: filteredExpedientes.filter(e => e.status === 'closed').length,
    };

    // Estadísticas adicionales según rol
    if (role === 'abogado_senior') {
      const supervised = filteredExpedientes.filter(exp => {
        const assignment = expedientesAssignments[exp.id];
        return assignment?.supervisedBy === currentUserId && assignment?.assignedTo !== currentUserId;
      }).length;
      return { ...baseStats, supervised };
    }

    if (role === 'paralegal') {
      const collaborating = filteredExpedientes.filter(exp => {
        const assignment = expedientesAssignments[exp.id];
        return assignment?.collaborators.includes(currentUserId);
      }).length;
      return { ...baseStats, collaborating };
    }

    if (role === 'secretario') {
      const pendingDocs = filteredExpedientes.filter(exp => {
        const assignment = expedientesAssignments[exp.id];
        return assignment && assignment.documentsPending > 0;
      }).length;
      return { ...baseStats, pendingDocs };
    }

    return baseStats;
  }, [filteredExpedientes, role, currentUserId]);

  // Paginación
  const totalPages = Math.ceil(filteredExpedientes.length / itemsPerPage);
  const paginatedExpedientes = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredExpedientes.slice(start, start + itemsPerPage);
  }, [filteredExpedientes, currentPage]);

  // Handlers
  const handleCreateExpediente = () => {
    // Aquí iría la llamada a la API
    showToast('Expediente creado correctamente', 'success');
    setActiveModal(null);
    setNewExpediente({
      title: '',
      client: '',
      type: 'Civil',
      status: 'active',
      priority: 'medium',
      amount: '',
      description: '',
    });
  };

  const handleEditExpediente = () => {
    if (!selectedExpediente) return;
    showToast('Expediente actualizado correctamente', 'success');
    setActiveModal(null);
  };

  const handleDeleteExpediente = () => {
    if (!selectedExpediente) return;
    showToast('Expediente eliminado correctamente', 'success');
    setActiveModal(null);
    setSelectedExpediente(null);
  };

  const handleUploadDocuments = () => {
    showToast('Documentos subidos correctamente', 'success');
    setActiveModal(null);
  };

  const handleAssignTasks = () => {
    showToast('Tareas asignadas correctamente', 'success');
    setActiveModal(null);
  };

  const handleAssignLawyers = () => {
    showToast('Abogados asignados correctamente', 'success');
    setActiveModal(null);
  };

  const handleRegisterDiligencias = () => {
    showToast('Diligencias registradas correctamente', 'success');
    setActiveModal(null);
  };

  const handleOrganizeArchive = () => {
    showToast('Documentos organizados correctamente', 'success');
    setActiveModal(null);
  };

  const handleDownload = () => {
    // Crear CSV
    const headers = ['ID', 'Título', 'Cliente', 'Tipo', 'Estado', 'Prioridad', 'Progreso', 'Importe'];
    const rows = filteredExpedientes.map(exp => [
      exp.id,
      exp.title,
      exp.client,
      exp.type,
      getStatusText(exp.status),
      exp.priority,
      exp.progress,
      exp.amount
    ]);
    
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expedientes_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    
    showToast('Descarga iniciada', 'success');
  };

  const handleApplyFilters = () => {
    setCurrentPage(1);
    setActiveModal(null);
    showToast('Filtros aplicados', 'info');
  };

  const openModal = (type: ModalType, expediente?: typeof expedientesData[0]) => {
    if (expediente) {
      setSelectedExpediente(expediente);
      setEditExpediente({
        title: expediente.title,
        client: expediente.client,
        type: expediente.type,
        status: expediente.status,
        priority: expediente.priority,
        progress: expediente.progress,
        description: expediente.description,
      });
      
      // Si es el modal de compresión, cargar archivos simulados del expediente
      if (type === 'compress') {
        const mockFiles: SelectableFile[] = [
          { id: '1', name: 'Demanda.pdf', size: 2500000, type: 'application/pdf', lastModified: '2024-01-15' },
          { id: '2', name: 'Escritura.docx', size: 1800000, type: 'application/docx', lastModified: '2024-01-14' },
          { id: '3', name: 'Evidencia_Foto1.jpg', size: 3200000, type: 'image/jpeg', lastModified: '2024-01-13' },
          { id: '4', name: 'Anexos.pdf', size: 1500000, type: 'application/pdf', lastModified: '2024-01-12' },
          { id: '5', name: 'Correspondencia.pdf', size: 800000, type: 'application/pdf', lastModified: '2024-01-10' },
        ];
        _setExpedienteFiles(mockFiles);
        _setSelectedFileIds([]);
        _setFilesToCompress([]);
      }
    }
    setActiveModal(type);
    setOpenDropdownId(null);
  };

  // Obtener título y subtítulo según rol
  const getPageTitle = () => {
    switch (role) {
      case 'super_admin':
        return { title: 'Todos los Expedientes', subtitle: 'Gestión completa del bufete' };
      case 'socio':
        return { title: 'Expedientes del Bufete', subtitle: 'Supervisión y control de casos' };
      case 'abogado_senior':
        return { title: 'Mis Expedientes y Supervisados', subtitle: 'Casos asignados y equipo a cargo' };
      case 'abogado_junior':
        return { title: 'Mis Expedientes Asignados', subtitle: 'Casos bajo mi responsabilidad' };
      case 'paralegal':
        return { title: 'Expedientes en Colaboración', subtitle: 'Casos donde participo' };
      case 'secretario':
        return { title: 'Archivo de Expedientes', subtitle: 'Gestión documental de casos' };
      case 'administrador':
        return { title: 'Vista de Expedientes', subtitle: 'Consulta administrativa' };
      default:
        return { title: 'Expedientes', subtitle: '' };
    }
  };

  const pageInfo = getPageTitle();

  // Obtener icono de estado para el rol
  const getRoleIcon = () => {
    switch (role) {
      case 'super_admin':
      case 'socio':
        return <Gavel className="w-5 h-5" />;
      case 'abogado_senior':
        return <Briefcase className="w-5 h-5" />;
      case 'abogado_junior':
        return <FileText className="w-5 h-5" />;
      case 'paralegal':
        return <Users className="w-5 h-5" />;
      case 'secretario':
        return <Archive className="w-5 h-5" />;
      default:
        return <FolderArchive className="w-5 h-5" />;
    }
  };

  const headerActions = (
    <div className="flex items-center gap-3">
      {/* Selector de vista */}
      <div className="hidden sm:flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl">
        <button
          onClick={() => setViewMode('list')}
          className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
          title="Vista de lista"
        >
          <FileText className="w-4 h-4" />
        </button>
        <button
          onClick={() => setViewMode('grid')}
          className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
          title="Vista de cuadrícula"
        >
          <BarChart3 className="w-4 h-4" />
        </button>
      </div>

      {permissions.canCreate && (
        <button 
          onClick={() => openModal('create')}
          className="hidden sm:flex items-center gap-2 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden lg:inline">Nuevo Expediente</span>
        </button>
      )}
    </div>
  );

  // Renderizar tarjetas de estadísticas según rol
  const renderStatsCards = () => {
    const cards = [];
    
    // Tarjetas base para todos los roles
    cards.push(
      { label: 'Total', value: stats.total, color: 'slate', icon: FolderArchive },
      { label: 'Activos', value: stats.active, color: 'emerald', icon: CheckCircle2 },
    );

    // Tarjetas específicas por rol
    if (role === 'abogado_senior' && 'supervised' in stats) {
      cards.push(
        { label: 'Supervisados', value: stats.supervised, color: 'blue', icon: Users },
        { label: 'Urgentes', value: stats.urgent, color: 'red', icon: AlertCircle },
      );
    } else if (role === 'paralegal' && 'collaborating' in stats) {
      cards.push(
        { label: 'Colaborando', value: stats.collaborating, color: 'teal', icon: Users },
        { label: 'Pendientes', value: stats.pending, color: 'amber', icon: HourglassIcon },
      );
    } else if (role === 'secretario' && 'pendingDocs' in stats) {
      cards.push(
        { label: 'Docs. Pendientes', value: stats.pendingDocs, color: 'amber', icon: FileCheck },
        { label: 'Cerrados', value: stats.closed, color: 'slate', icon: Archive },
      );
    } else if (role === 'super_admin' || role === 'socio') {
      cards.push(
        { label: 'Pendientes', value: stats.pending, color: 'amber', icon: HourglassIcon },
        { label: 'Urgentes', value: stats.urgent, color: 'red', icon: AlertCircle },
        { label: 'Cerrados', value: stats.closed, color: 'slate', icon: Archive },
      );
    } else {
      cards.push(
        { label: 'Pendientes', value: stats.pending, color: 'amber', icon: HourglassIcon },
        { label: 'Urgentes', value: stats.urgent, color: 'red', icon: AlertCircle },
        { label: 'Cerrados', value: stats.closed, color: 'slate', icon: Archive },
      );
    }

    const colorClasses: Record<string, { bg: string; text: string; border: string }> = {
      slate: { bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/20' },
      emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
      amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
      red: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' },
      blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' },
      teal: { bg: 'bg-teal-500/10', text: 'text-teal-400', border: 'border-teal-500/20' },
    };

    return (
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {cards.map((stat) => {
          const colors = colorClasses[stat.color];
          const Icon = stat.icon;
          return (
            <motion.div 
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 ${colors.bg} border ${colors.border} rounded-xl cursor-pointer hover:opacity-80 transition-opacity`}
              onClick={() => {
                if (stat.label === 'Urgentes') setStatusFilter('urgent');
                else if (stat.label === 'Activos') setStatusFilter('active');
                else if (stat.label === 'Pendientes') setStatusFilter('pending');
                else if (stat.label === 'Cerrados') setStatusFilter('closed');
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <Icon className={`w-4 h-4 ${colors.text}`} />
                <span className={`text-2xl font-bold ${colors.text}`}>{stat.value}</span>
              </div>
              <p className="text-xs text-slate-400">{stat.label}</p>
            </motion.div>
          );
        })}
      </div>
    );
  };

  // Renderizar información de asignación según rol
  const renderAssignmentInfo = (expId: string) => {
    const assignment = expedientesAssignments[expId];
    if (!assignment) return null;

    if (role === 'abogado_senior') {
      if (assignment.assignedTo === currentUserId) {
        return <span className="text-xs text-blue-400">Asignado a mí</span>;
      } else if (assignment.supervisedBy === currentUserId) {
        return (
          <div className="flex flex-col">
            <span className="text-xs text-amber-400">Supervisado</span>
            <span className="text-xs text-slate-500">{assignment.assignedToName}</span>
          </div>
        );
      }
    }

    if (role === 'paralegal' && assignment.collaborators.includes(currentUserId)) {
      return <span className="text-xs text-teal-400">Colaborador</span>;
    }

    if ((role === 'super_admin' || role === 'socio') && permissions.canViewAssignmentInfo) {
      return (
        <div className="flex flex-col">
          <span className="text-xs text-slate-300">{assignment.assignedToName}</span>
          {assignment.supervisedByName && (
            <span className="text-xs text-slate-500">Super: {assignment.supervisedByName}</span>
          )}
        </div>
      );
    }

    return null;
  };

  // Renderizar acciones específicas según rol
  const renderActions = (exp: typeof expedientesData[0]) => {
    const actions = [];

    // Ver detalles - disponible para todos
    actions.push(
      <button 
        key="view"
        onClick={() => openModal('view', exp)}
        className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors"
        title="Ver detalles"
      >
        <Eye className="w-4 h-4" />
      </button>
    );

    // Editar - según permisos
    if (permissions.canEdit) {
      actions.push(
        <button 
          key="edit"
          onClick={() => openModal('edit', exp)}
          className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors"
          title="Editar"
        >
          <Edit2 className="w-4 h-4" />
        </button>
      );
    }

    // Acciones específicas por rol
    if (permissions.canUploadDocs) {
      actions.push(
        <button 
          key="upload"
          onClick={() => openModal('upload', exp)}
          className="p-2 text-slate-400 hover:text-purple-500 hover:bg-purple-500/10 rounded-lg transition-colors"
          title="Subir documentos"
        >
          <Upload className="w-4 h-4" />
        </button>
      );
    }

    if (permissions.canCreateTasks) {
      actions.push(
        <button 
          key="tasks"
          onClick={() => openModal('tasks', exp)}
          className="p-2 text-slate-400 hover:text-cyan-500 hover:bg-cyan-500/10 rounded-lg transition-colors"
          title="Asignar tareas"
        >
          <CheckSquare className="w-4 h-4" />
        </button>
      );
    }

    if (permissions.canOrganizeArchive) {
      actions.push(
        <button 
          key="archive"
          onClick={() => openModal('archive', exp)}
          className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/10 rounded-lg transition-colors"
          title="Organizar documentos"
        >
          <FolderArchive className="w-4 h-4" />
        </button>
      );
    }

    if (permissions.canRegisterDiligencias) {
      actions.push(
        <button 
          key="diligencias"
          onClick={() => openModal('diligencias', exp)}
          className="p-2 text-slate-400 hover:text-teal-500 hover:bg-teal-500/10 rounded-lg transition-colors"
          title="Registrar diligencias"
        >
          <History className="w-4 h-4" />
        </button>
      );
    }

    if (permissions.canAssign) {
      actions.push(
        <button 
          key="assign"
          onClick={() => openModal('assign', exp)}
          className="p-2 text-slate-400 hover:text-green-500 hover:bg-green-500/10 rounded-lg transition-colors"
          title="Asignar abogados"
        >
          <UserPlus className="w-4 h-4" />
        </button>
      );
    }

    if (permissions.canDelete) {
      actions.push(
        <button 
          key="delete"
          onClick={() => openModal('delete', exp)}
          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
          title="Eliminar"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      );
    }

    return actions;
  };

  // Renderizar dropdown de más opciones
  const renderDropdown = (exp: typeof expedientesData[0]) => {
    const isOpen = openDropdownId === exp.id;
    
    return (
      <div className="relative">
        <button 
          onClick={() => setOpenDropdownId(isOpen ? null : exp.id)}
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          title="Más opciones"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
        
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-700 rounded-xl shadow-xl z-50 py-1"
            >
              <button
                onClick={() => {
                  showToast(`Exportando expediente ${exp.id}...`, 'info');
                  setOpenDropdownId(null);
                }}
                className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-800 flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Exportar a PDF
              </button>
              <button
                onClick={() => {
                  showToast(`Generando informe de ${exp.id}...`, 'info');
                  setOpenDropdownId(null);
                }}
                className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-800 flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                Generar informe
              </button>
              <button
                onClick={() => {
                  openModal('compress', exp);
                }}
                className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-800 flex items-center gap-2"
              >
                <FolderArchive className="w-4 h-4" />
                Comprimir documentos
              </button>
              {permissions.canViewHistory && (
                <button
                  onClick={() => {
                    showToast(`Mostrando historial de ${exp.id}...`, 'info');
                    setOpenDropdownId(null);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-800 flex items-center gap-2"
                >
                  <History className="w-4 h-4" />
                  Ver historial
                </button>
              )}
              <div className="border-t border-slate-700 my-1" />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(exp.id);
                  showToast('ID copiado al portapapeles', 'success');
                  setOpenDropdownId(null);
                }}
                className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-800 flex items-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                Copiar ID
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  // Mensaje informativo según rol
  const getRoleMessage = () => {
    const messages: Record<UserRole, { title: string; description: string; tips: string[] }> = {
      super_admin: {
        title: 'Acceso Total',
        description: 'Tienes acceso completo a todos los expedientes del bufete.',
        tips: ['Crear, editar y eliminar cualquier expediente', 'Asignar y reasignar abogados', 'Cerrar y archivar expedientes', 'Aprobar gastos del expediente']
      },
      socio: {
        title: 'Supervisión Completa',
        description: 'Tienes acceso a todos los expedientes del bufete.',
        tips: ['Gestionar asignaciones de abogados', 'Crear y editar expedientes', 'Ver estado financiero de casos', 'Aprobar gastos mayores']
      },
      abogado_senior: {
        title: 'Gestión de Casos y Equipo',
        description: 'Ves tus expedientes asignados y los de los abogados junior que supervisas.',
        tips: ['Crear nuevos expedientes', 'Asignar tareas a tu equipo', 'Subir y gestionar documentos', 'Supervisar casos de juniors']
      },
      abogado_junior: {
        title: 'Casos Asignados',
        description: 'Ves únicamente los expedientes asignados a ti.',
        tips: ['Subir documentos de trabajo', 'Registrar actividades y notas', 'Actualizar el progreso de casos', 'Solicitar revisión de documentos']
      },
      paralegal: {
        title: 'Colaboración en Expedientes',
        description: 'Ves los expedientes en los que colaboras.',
        tips: ['Subir documentos de apoyo', 'Actualizar trámites y diligencias', 'Registrar actividades realizadas', 'Consultar información de casos']
      },
      secretario: {
        title: 'Gestión Documental',
        description: 'Ves todos los expedientes para gestión de archivo.',
        tips: ['Organizar documentos físicos y digitales', 'Actualizar información básica', 'Verificar estado de documentación', 'Archivar expedientes cerrados']
      },
      administrador: {
        title: 'Vista Administrativa',
        description: 'Acceso limitado para consulta administrativa.',
        tips: ['Consultar información básica de expedientes', 'Verificar datos para facturación', 'Acceso a información de clientes']
      },
      contador: {
        title: 'Sin Acceso a Expedientes',
        description: 'Tu rol no tiene acceso al módulo de expedientes.',
        tips: ['Accede a Facturación y Contabilidad', 'Consulta reportes financieros', 'Gestiona pagos y cobranza']
      },
      recepcionista: {
        title: 'Sin Acceso a Expedientes',
        description: 'Tu rol no tiene acceso al módulo de expedientes.',
        tips: ['Accede a Calendario para citas', 'Gestiona información de clientes', 'Usa Mensajes para comunicación']
      },
    };

    return messages[role] || messages.recepcionista;
  };

  // Si el rol no tiene acceso a expedientes
  if (role === 'contador' || role === 'recepcionista') {
    const message = getRoleMessage();
    return (
      <AppLayout 
        title="Expedientes"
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
                <FolderArchive className="w-10 h-10 text-slate-600" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">{message.title}</h2>
              <p className="text-slate-400 mb-6">{message.description}</p>
              
              <div className="p-4 bg-slate-800/50 rounded-xl text-left">
                <p className="text-sm font-medium text-slate-300 mb-3">Acciones disponibles para tu rol:</p>
                <ul className="space-y-2">
                  {message.tips.map((tip, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm text-slate-400">
                      <div className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                      {tip}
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

  return (
    <AppLayout 
      title={pageInfo.title}
      subtitle={`${filteredExpedientes.length} expedientes encontrados${pageInfo.subtitle ? ` • ${pageInfo.subtitle}` : ''}`}
      headerActions={headerActions}
    >
      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        {/* Toast Notifications */}
        <div className="fixed top-4 right-4 z-50 space-y-2">
          <AnimatePresence>
            {toasts.map(toast => (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 100 }}
                className={`px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 ${
                  toast.type === 'success' ? 'bg-emerald-500 text-white' :
                  toast.type === 'error' ? 'bg-red-500 text-white' :
                  'bg-slate-800 text-white border border-slate-700'
                }`}
              >
                {toast.type === 'success' && <CheckCircle2 className="w-5 h-5" />}
                {toast.type === 'error' && <AlertCircle className="w-5 h-5" />}
                {toast.type === 'info' && <FileText className="w-5 h-5" />}
                <span className="text-sm font-medium">{toast.message}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Buscar por título, cliente o número de expediente..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            </div>

            <div className="flex gap-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors"
              >
                <option value="all">Todos los estados</option>
                <option value="active">Activos</option>
                <option value="pending">Pendientes</option>
                <option value="urgent">Urgentes</option>
                <option value="closed">Cerrados</option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors"
              >
                <option value="all">Todos los tipos</option>
                <option value="Civil">Civil</option>
                <option value="Laboral">Laboral</option>
                <option value="Penal">Penal</option>
                <option value="Mercantil">Mercantil</option>
                <option value="Familiar">Familiar</option>
                <option value="Sucesiones">Sucesiones</option>
              </select>

              <button 
                onClick={() => setActiveModal('filters')}
                className={`p-3 bg-slate-900 border border-slate-800 rounded-xl transition-colors ${
                  Object.values(advancedFilters).some(v => v !== 'all' && v !== '') 
                    ? 'text-amber-500 border-amber-500' 
                    : 'text-slate-400 hover:text-white hover:border-amber-500'
                }`}
                title="Filtros avanzados"
              >
                <Filter className="w-5 h-5" />
              </button>

              {permissions.canViewAllDetails && (
                <button 
                  onClick={handleDownload}
                  className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white hover:border-amber-500 transition-colors"
                  title="Descargar CSV"
                >
                  <Download className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          {renderStatsCards()}
        </div>

        {/* Expedientes Table */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80">
                  <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">
                    <div className="flex items-center gap-2">
                      Expediente
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">
                    Cliente
                  </th>
                  {permissions.canViewAllDetails && (
                    <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase hidden md:table-cell">
                      Tipo
                    </th>
                  )}
                  {permissions.canViewAssignmentInfo && (
                    <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase hidden lg:table-cell">
                      Asignación
                    </th>
                  )}
                  <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">
                    Estado
                  </th>
                  {permissions.canViewProgress && (
                    <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">
                      Progreso
                    </th>
                  )}
                  {permissions.canViewFinancialData && (
                    <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">
                      Importe
                    </th>
                  )}
                  <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedExpedientes.length === 0 ? (
                  <tr>
                    <td 
                      colSpan={7} 
                      className="py-12 text-center text-slate-500"
                    >
                      <div className="flex flex-col items-center gap-3">
                        <FolderArchive className="w-12 h-12 text-slate-600" />
                        <p>No se encontraron expedientes</p>
                        {(role === 'abogado_junior' || role === 'paralegal') && (
                          <p className="text-sm text-slate-600">
                            {role === 'abogado_junior' 
                              ? 'No tienes expedientes asignados actualmente' 
                              : 'No colaboras en ningún expediente actualmente'}
                          </p>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedExpedientes.map((exp, index) => (
                    <motion.tr 
                      key={exp.id} 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors cursor-pointer group"
                      onClick={() => openModal('view', exp)}
                    >
                      <td className="py-4 px-6">
                        <div>
                          <p className="text-sm font-medium text-white group-hover:text-amber-500 transition-colors">
                            {exp.title}
                          </p>
                          <p className="text-xs text-slate-500">{exp.id}</p>
                          {/* Para secretario: mostrar estado de documentación */}
                          {role === 'secretario' && (
                            <p className="text-xs text-slate-400 mt-1">
                              Docs: {exp.status === 'closed' ? 'Archivado' : 'En proceso'}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full flex items-center justify-center text-xs font-medium text-slate-300 border border-slate-700">
                            {exp.client.split(' ').map((n: string) => n[0]).join('')}
                          </div>
                          <div>
                            <span className="text-sm text-slate-300">{exp.client}</span>
                            {/* Para paralegal: mostrar información básica */}
                            {role === 'paralegal' && (
                              <p className="text-xs text-slate-500">Colaborador</p>
                            )}
                          </div>
                        </div>
                      </td>
                      {permissions.canViewAllDetails && (
                        <td className="py-4 px-6 hidden md:table-cell">
                          <span className="text-xs text-slate-400 px-2 py-1 bg-slate-800 rounded-full">
                            {exp.type}
                          </span>
                        </td>
                      )}
                      {permissions.canViewAssignmentInfo && (
                        <td className="py-4 px-6 hidden lg:table-cell">
                          {renderAssignmentInfo(exp.id)}
                        </td>
                      )}
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(exp.status)}`}>
                          {getStatusText(exp.status)}
                        </span>
                      </td>
                      {permissions.canViewProgress && (
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden w-20">
                              <div 
                                className={`h-full rounded-full ${
                                  exp.progress === 100 ? 'bg-emerald-500' :
                                  exp.progress > 50 ? 'bg-amber-500' :
                                  'bg-blue-500'
                                }`}
                                style={{ width: `${exp.progress}%` }}
                              />
                            </div>
                            <span className="text-xs text-slate-400 w-8">{exp.progress}%</span>
                          </div>
                        </td>
                      )}
                      {permissions.canViewFinancialData && (
                        <td className="py-4 px-6">
                          <span className="text-sm font-medium text-white">{exp.amount}</span>
                        </td>
                      )}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          {renderActions(exp)}
                          {renderDropdown(exp)}
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredExpedientes.length > 0 && (
            <div className="p-4 border-t border-slate-800 flex items-center justify-between">
              <p className="text-sm text-slate-400">
                Mostrando {Math.min((currentPage - 1) * itemsPerPage + 1, filteredExpedientes.length)} - {Math.min(currentPage * itemsPerPage, filteredExpedientes.length)} de {filteredExpedientes.length} expedientes
              </p>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                
                {Array.from({ length: totalPages }, (_, i) => i + 1).slice(
                  Math.max(0, currentPage - 3),
                  Math.min(totalPages, currentPage + 2)
                ).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                      currentPage === page 
                        ? 'bg-amber-500 text-slate-950' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                
                <button 
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Mensaje informativo según rol */}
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
              <p className="text-sm text-slate-400 mt-1">
                {getRoleMessage().description}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {getRoleMessage().tips.map((tip, idx) => (
                  <span 
                    key={idx}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-400 px-2 py-1 bg-slate-800/50 rounded-lg"
                  >
                    <div className="w-1 h-1 bg-amber-500 rounded-full" />
                    {tip}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </main>

      {/* MODALES */}
      
      {/* Modal: Crear Expediente */}
      <AnimatePresence>
        {activeModal === 'create' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-500/10 rounded-xl">
                    <Plus className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Nuevo Expediente</h3>
                    <p className="text-sm text-slate-400">Crea un nuevo caso para el bufete</p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveModal(null)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Título del caso</label>
                    <input
                      type="text"
                      value={newExpediente.title}
                      onChange={(e) => setNewExpediente({...newExpediente, title: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                      placeholder="Ej: Reclamación de deuda..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Cliente</label>
                    <input
                      type="text"
                      value={newExpediente.client}
                      onChange={(e) => setNewExpediente({...newExpediente, client: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                      placeholder="Nombre del cliente..."
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Tipo de caso</label>
                    <select
                      value={newExpediente.type}
                      onChange={(e) => setNewExpediente({...newExpediente, type: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="Civil">Civil</option>
                      <option value="Laboral">Laboral</option>
                      <option value="Penal">Penal</option>
                      <option value="Mercantil">Mercantil</option>
                      <option value="Familiar">Familiar</option>
                      <option value="Sucesiones">Sucesiones</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Prioridad</label>
                    <select
                      value={newExpediente.priority}
                      onChange={(e) => setNewExpediente({...newExpediente, priority: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="low">Baja</option>
                      <option value="medium">Media</option>
                      <option value="high">Alta</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Importe estimado</label>
                    <input
                      type="text"
                      value={newExpediente.amount}
                      onChange={(e) => setNewExpediente({...newExpediente, amount: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                      placeholder="€0.00"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Descripción</label>
                  <textarea
                    value={newExpediente.description}
                    onChange={(e) => setNewExpediente({...newExpediente, description: e.target.value})}
                    rows={4}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500 resize-none"
                    placeholder="Describe los detalles del caso..."
                  />
                </div>
              </div>
              
              <div className="p-6 border-t border-slate-800 flex justify-end gap-3">
                <button
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCreateExpediente}
                  className="px-6 py-2 bg-amber-500 text-slate-950 font-medium rounded-lg hover:bg-amber-400 transition-colors flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Crear Expediente
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: Ver Detalles */}
      <AnimatePresence>
        {activeModal === 'view' && selectedExpediente && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 rounded-xl">
                    <Eye className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">{selectedExpediente.title}</h3>
                    <p className="text-sm text-slate-400">{selectedExpediente.id}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveModal(null)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <User className="w-4 h-4" />
                      <span className="text-xs">Cliente</span>
                    </div>
                    <p className="text-sm font-medium text-white">{selectedExpediente.client}</p>
                  </div>
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <Tag className="w-4 h-4" />
                      <span className="text-xs">Tipo</span>
                    </div>
                    <p className="text-sm font-medium text-white">{selectedExpediente.type}</p>
                  </div>
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <Calendar className="w-4 h-4" />
                      <span className="text-xs">Fecha</span>
                    </div>
                    <p className="text-sm font-medium text-white">{selectedExpediente.date}</p>
                  </div>
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <DollarSign className="w-4 h-4" />
                      <span className="text-xs">Importe</span>
                    </div>
                    <p className="text-sm font-medium text-white">{selectedExpediente.amount}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-sm font-medium text-slate-300 mb-3">Estado del caso</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-400">Estado</span>
                        <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(selectedExpediente.status)}`}>
                          {getStatusText(selectedExpediente.status)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-400">Prioridad</span>
                        <span className={`text-sm font-medium ${
                          selectedExpediente.priority === 'high' ? 'text-red-400' :
                          selectedExpediente.priority === 'medium' ? 'text-amber-400' :
                          'text-emerald-400'
                        }`}>
                          {selectedExpediente.priority === 'high' ? 'Alta' :
                           selectedExpediente.priority === 'medium' ? 'Media' : 'Baja'}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-slate-400">Progreso</span>
                          <span className="text-sm text-white">{selectedExpediente.progress}%</span>
                        </div>
                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              selectedExpediente.progress === 100 ? 'bg-emerald-500' :
                              selectedExpediente.progress > 50 ? 'bg-amber-500' :
                              'bg-blue-500'
                            }`}
                            style={{ width: `${selectedExpediente.progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-slate-300 mb-3">Descripción</h4>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {selectedExpediente.description}
                    </p>
                  </div>
                </div>

                {permissions.canViewAssignmentInfo && expedientesAssignments[selectedExpediente.id] && (
                  <div>
                    <h4 className="text-sm font-medium text-slate-300 mb-3">Asignación</h4>
                    <div className="p-4 bg-slate-800/50 rounded-xl space-y-2">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-400">Abogado asignado:</span>
                        <span className="text-sm text-white">
                          {expedientesAssignments[selectedExpediente.id].assignedToName}
                        </span>
                      </div>
                      {expedientesAssignments[selectedExpediente.id].supervisedByName && (
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-slate-400" />
                          <span className="text-sm text-slate-400">Supervisado por:</span>
                          <span className="text-sm text-white">
                            {expedientesAssignments[selectedExpediente.id].supervisedByName}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="p-6 border-t border-slate-800 flex justify-end gap-3">
                <button
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                >
                  Cerrar
                </button>
                {permissions.canEdit && (
                  <button
                    onClick={() => openModal('edit', selectedExpediente)}
                    className="px-6 py-2 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-400 transition-colors flex items-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    Editar
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: Editar Expediente */}
      <AnimatePresence>
        {activeModal === 'edit' && selectedExpediente && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 rounded-xl">
                    <Edit2 className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Editar Expediente</h3>
                    <p className="text-sm text-slate-400">{selectedExpediente.id}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveModal(null)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Título del caso</label>
                  <input
                    type="text"
                    value={editExpediente.title}
                    onChange={(e) => setEditExpediente({...editExpediente, title: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Estado</label>
                    <select
                      value={editExpediente.status}
                      onChange={(e) => setEditExpediente({...editExpediente, status: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="active">Activo</option>
                      <option value="pending">Pendiente</option>
                      <option value="urgent">Urgente</option>
                      <option value="closed">Cerrado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Prioridad</label>
                    <select
                      value={editExpediente.priority}
                      onChange={(e) => setEditExpediente({...editExpediente, priority: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="low">Baja</option>
                      <option value="medium">Media</option>
                      <option value="high">Alta</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Progreso ({editExpediente.progress}%)</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={editExpediente.progress}
                    onChange={(e) => setEditExpediente({...editExpediente, progress: parseInt(e.target.value)})}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Descripción</label>
                  <textarea
                    value={editExpediente.description}
                    onChange={(e) => setEditExpediente({...editExpediente, description: e.target.value})}
                    rows={4}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>
              </div>
              
              <div className="p-6 border-t border-slate-800 flex justify-end gap-3">
                <button
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleEditExpediente}
                  className="px-6 py-2 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-400 transition-colors flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Guardar Cambios
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: Subir Documentos */}
      <AnimatePresence>
        {activeModal === 'upload' && selectedExpediente && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500/10 rounded-xl">
                    <Upload className="w-5 h-5 text-purple-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Subir Documentos</h3>
                    <p className="text-sm text-slate-400">{selectedExpediente.id}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveModal(null)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div className="border-2 border-dashed border-slate-700 rounded-xl p-8 text-center hover:border-purple-500/50 transition-colors cursor-pointer">
                  <Upload className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-white font-medium mb-1">Arrastra archivos aquí</p>
                  <p className="text-sm text-slate-400">o haz clic para seleccionar</p>
                  <p className="text-xs text-slate-500 mt-2">PDF, DOC, DOCX, JPG, PNG (máx. 10MB)</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Tipo de documento</label>
                  <select className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-purple-500">
                    <option>Escrito</option>
                    <option>Contrato</option>
                    <option>Factura</option>
                    <option>Correspondencia</option>
                    <option>Otros</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Descripción</label>
                  <textarea
                    rows={2}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-purple-500 resize-none"
                    placeholder="Descripción opcional del documento..."
                  />
                </div>
              </div>
              
              <div className="p-6 border-t border-slate-800 flex justify-end gap-3">
                <button
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleUploadDocuments}
                  className="px-6 py-2 bg-purple-500 text-white font-medium rounded-lg hover:bg-purple-400 transition-colors flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Subir Documentos
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: Asignar Tareas */}
      <AnimatePresence>
        {activeModal === 'tasks' && selectedExpediente && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-cyan-500/10 rounded-xl">
                    <CheckSquare className="w-5 h-5 text-cyan-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Asignar Tareas</h3>
                    <p className="text-sm text-slate-400">{selectedExpediente.id}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveModal(null)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Título de la tarea</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-500"
                    placeholder="Ej: Preparar escrito de demanda..."
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Asignar a</label>
                    <select className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-500">
                      <option>Carlos Méndez</option>
                      <option>Juan Pérez</option>
                      <option>Ana López</option>
                      <option>María Ruiz</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Fecha límite</label>
                    <input
                      type="date"
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Prioridad</label>
                  <div className="flex gap-2">
                    {['Baja', 'Media', 'Alta', 'Urgente'].map((p, i) => (
                      <button
                        key={p}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          i === 1 
                            ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50' 
                            : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-cyan-500/30'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Descripción</label>
                  <textarea
                    rows={3}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 resize-none"
                    placeholder="Describe los detalles de la tarea..."
                  />
                </div>
              </div>
              
              <div className="p-6 border-t border-slate-800 flex justify-end gap-3">
                <button
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAssignTasks}
                  className="px-6 py-2 bg-cyan-500 text-slate-950 font-medium rounded-lg hover:bg-cyan-400 transition-colors flex items-center gap-2"
                >
                  <CheckSquare className="w-4 h-4" />
                  Asignar Tarea
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: Asignar Abogados */}
      <AnimatePresence>
        {activeModal === 'assign' && selectedExpediente && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-500/10 rounded-xl">
                    <UserPlus className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Asignar Abogados</h3>
                    <p className="text-sm text-slate-400">{selectedExpediente.id}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveModal(null)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Abogado principal</label>
                  <div className="space-y-2">
                    {['Carlos Méndez (Senior)', 'Laura Torres (Senior)', 'Juan Pérez (Junior)', 'Pedro Sánchez (Junior)'].map((name) => (
                      <label key={name} className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg cursor-pointer hover:bg-slate-800 transition-colors">
                        <input type="radio" name="abogado" className="w-4 h-4 text-green-500 bg-slate-700 border-slate-600" />
                        <div className="flex-1">
                          <p className="text-sm text-white">{name.split('(')[0]}</p>
                          <p className="text-xs text-slate-400">{name.match(/\((.*)\)/)?.[1]}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Colaboradores</label>
                  <div className="space-y-2">
                    {['Ana López (Paralegal)', 'María Ruiz (Paralegal)'].map((name) => (
                      <label key={name} className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg cursor-pointer hover:bg-slate-800 transition-colors">
                        <input type="checkbox" className="w-4 h-4 text-green-500 bg-slate-700 border-slate-600 rounded" />
                        <div className="flex-1">
                          <p className="text-sm text-white">{name.split('(')[0]}</p>
                          <p className="text-xs text-slate-400">{name.match(/\((.*)\)/)?.[1]}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="p-6 border-t border-slate-800 flex justify-end gap-3">
                <button
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAssignLawyers}
                  className="px-6 py-2 bg-green-500 text-slate-950 font-medium rounded-lg hover:bg-green-400 transition-colors flex items-center gap-2"
                >
                  <UserPlus className="w-4 h-4" />
                  Guardar Asignación
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: Eliminar Confirmación */}
      <AnimatePresence>
        {activeModal === 'delete' && selectedExpediente && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 text-center">
                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-8 h-8 text-red-500" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">¿Eliminar expediente?</h3>
                <p className="text-slate-400 mb-6">
                  Estás a punto de eliminar <strong className="text-white">{selectedExpediente.title}</strong> ({selectedExpediente.id}).
                  Esta acción no se puede deshacer.
                </p>
                
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => setActiveModal(null)}
                    className="px-6 py-2 text-slate-400 hover:text-white transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleDeleteExpediente}
                    className="px-6 py-2 bg-red-500 text-white font-medium rounded-lg hover:bg-red-400 transition-colors flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Eliminar Expediente
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: Filtros Avanzados */}
      <AnimatePresence>
        {activeModal === 'filters' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-500/10 rounded-xl">
                    <Filter className="w-5 h-5 text-amber-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">Filtros Avanzados</h3>
                </div>
                <button 
                  onClick={() => setActiveModal(null)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Prioridad</label>
                  <select
                    value={advancedFilters.priority}
                    onChange={(e) => setAdvancedFilters({...advancedFilters, priority: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="all">Todas</option>
                    <option value="high">Alta</option>
                    <option value="medium">Media</option>
                    <option value="low">Baja</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Fecha desde</label>
                    <input
                      type="date"
                      value={advancedFilters.dateFrom}
                      onChange={(e) => setAdvancedFilters({...advancedFilters, dateFrom: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Fecha hasta</label>
                    <input
                      type="date"
                      value={advancedFilters.dateTo}
                      onChange={(e) => setAdvancedFilters({...advancedFilters, dateTo: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Importe mínimo</label>
                    <input
                      type="text"
                      value={advancedFilters.amountMin}
                      onChange={(e) => setAdvancedFilters({...advancedFilters, amountMin: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                      placeholder="€0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Importe máximo</label>
                    <input
                      type="text"
                      value={advancedFilters.amountMax}
                      onChange={(e) => setAdvancedFilters({...advancedFilters, amountMax: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                      placeholder="Sin límite"
                    />
                  </div>
                </div>
              </div>
              
              <div className="p-6 border-t border-slate-800 flex justify-between">
                <button
                  onClick={() => {
                    setAdvancedFilters({
                      priority: 'all',
                      dateFrom: '',
                      dateTo: '',
                      amountMin: '',
                      amountMax: '',
                    });
                    setStatusFilter('all');
                    setTypeFilter('all');
                    showToast('Filtros reiniciados', 'info');
                  }}
                  className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                >
                  Limpiar filtros
                </button>
                <div className="flex gap-3">
                  <button
                    onClick={() => setActiveModal(null)}
                    className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleApplyFilters}
                    className="px-6 py-2 bg-amber-500 text-slate-950 font-medium rounded-lg hover:bg-amber-400 transition-colors flex items-center gap-2"
                  >
                    <Filter className="w-4 h-4" />
                    Aplicar Filtros
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: Registrar Diligencias */}
      <AnimatePresence>
        {activeModal === 'diligencias' && selectedExpediente && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-teal-500/10 rounded-xl">
                    <History className="w-5 h-5 text-teal-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Registrar Diligencias</h3>
                    <p className="text-sm text-slate-400">{selectedExpediente.id}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveModal(null)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Tipo de diligencia</label>
                  <select className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-teal-500">
                    <option>Presentación de escrito</option>
                    <option>Recogida de notificación</option>
                    <option>Comparecencia en juzgado</option>
                    <option>Entrega de documentación</option>
                    <option>Otra</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Fecha</label>
                    <input
                      type="date"
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Hora</label>
                    <input
                      type="time"
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-teal-500"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Lugar/Órgano</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-teal-500"
                    placeholder="Ej: Juzgado de Primera Instancia nº 3..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Descripción / Resultado</label>
                  <textarea
                    rows={3}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-teal-500 resize-none"
                    placeholder="Describe la diligencia realizada..."
                  />
                </div>
              </div>
              
              <div className="p-6 border-t border-slate-800 flex justify-end gap-3">
                <button
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleRegisterDiligencias}
                  className="px-6 py-2 bg-teal-500 text-slate-950 font-medium rounded-lg hover:bg-teal-400 transition-colors flex items-center gap-2"
                >
                  <History className="w-4 h-4" />
                  Registrar Diligencia
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: Organizar Archivo */}
      <AnimatePresence>
        {activeModal === 'archive' && selectedExpediente && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-500/10 rounded-xl">
                    <FolderArchive className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Organizar Documentos</h3>
                    <p className="text-sm text-slate-400">{selectedExpediente.id}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveModal(null)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div className="p-4 bg-slate-800/50 rounded-xl">
                  <h4 className="text-sm font-medium text-slate-300 mb-2">Estado actual del archivo</h4>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: '60%' }} />
                    </div>
                    <span className="text-sm text-slate-400">60% organizado</span>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Acciones de organización</label>
                  <div className="space-y-2">
                    {[
                      'Verificar documentos faltantes',
                      'Clasificar por tipo de documento',
                      'Numerar páginas',
                      'Crear índice',
                      'Preparar para archivado físico'
                    ].map((action, i) => (
                      <label key={action} className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg cursor-pointer hover:bg-slate-800 transition-colors">
                        <input type="checkbox" className="w-4 h-4 text-emerald-500 bg-slate-700 border-slate-600 rounded" defaultChecked={i < 2} />
                        <span className="text-sm text-slate-300">{action}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Ubicación física</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-emerald-500"
                    placeholder="Ej: Archivo 3, Estante B, Caja 12..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Notas</label>
                  <textarea
                    rows={2}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-emerald-500 resize-none"
                    placeholder="Notas sobre el estado del archivo..."
                  />
                </div>
              </div>
              
              <div className="p-6 border-t border-slate-800 flex justify-end gap-3">
                <button
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleOrganizeArchive}
                  className="px-6 py-2 bg-emerald-500 text-slate-950 font-medium rounded-lg hover:bg-emerald-400 transition-colors flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Guardar Cambios
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: Comprimir Documentos V2 */}
      <CompressModalV2
        isOpen={activeModal === 'compress'}
        onClose={() => setActiveModal(null)}
        defaultFilename={selectedExpediente ? `${selectedExpediente.id}_Documentos` : 'Expediente_Documentos'}
        showHistory={true}
        historyItems={_compressionHistory}
      />

      {/* Click outside dropdown */}
      {openDropdownId && (
        <div 
          className="fixed inset-0 z-30" 
          onClick={() => setOpenDropdownId(null)}
        />
      )}
    </AppLayout>
  );
}
