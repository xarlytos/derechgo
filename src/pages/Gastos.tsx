import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, DollarSign, Building2, FileText,
  CheckCircle2, Clock, AlertCircle, Search, Eye,
  Wallet, Lock, Crown, Briefcase, Calculator,
  CheckCircle, Info, X, Edit2, Trash2
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { 
  gastosData as initialGastosData, 
  presupuestosData,
  proveedoresData,
  getGastoCategoryColor, 
  getGastoCategoryText,
  getGastoStatusColor,
  getGastoStatusText,
  type Gasto,
  type Presupuesto,
  type Proveedor
} from '@/data/gastosData';
import { useRole } from '@/hooks/useRole';
import type { UserRole } from '@/types/roles';

type ActiveTab = 'gastos' | 'presupuestos' | 'proveedores';
type ModalType = 'create' | 'edit' | 'delete' | 'approve' | null;

// Simulación de ID de usuario según rol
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

// Casos asignados por usuario (simulación)
const getUserCases = (userId: string): string[] => {
  const caseMap: Record<string, string[]> = {
    'abogado_senior_1': ['EXP-2024-001', 'EXP-2024-006'],
    'abogado_junior_1': ['EXP-2024-003'],
    'paralegal_1': ['EXP-2024-001', 'EXP-2024-003'],
  };
  return caseMap[userId] || [];
};

export default function Gastos() {
  const { role, roleConfig } = useRole();
  const currentUserId = getCurrentUserId(role);
  const userCases = getUserCases(currentUserId);

  const [activeTab, setActiveTab] = useState<ActiveTab>('gastos');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedGasto, setSelectedGasto] = useState<Gasto | null>(null);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [editingGasto, setEditingGasto] = useState<Gasto | null>(null);
  const [toast, setToast] = useState<{message: string; type: 'success' | 'info' | 'error'} | null>(null);
  
  // Datos mutables
  const [gastosData, setGastosData] = useState<Gasto[]>(initialGastosData);

  // Determinar permisos según el rol
  const permissions = useMemo(() => {
    return {
      // Acceso al módulo
      hasAccess: role === 'super_admin' || role === 'socio' || 
                 role === 'abogado_senior' || role === 'administrador' || 
                 role === 'contador',
      
      // Qué gastos puede ver
      canViewAll: role === 'super_admin' || role === 'socio' || role === 'contador',
      canViewOwnCases: role === 'abogado_senior',
      canViewOperational: role === 'administrador',
      
      // Acciones
      canCreate: role === 'super_admin' || role === 'socio' || 
                 role === 'abogado_senior' || role === 'administrador',
      canEdit: role === 'super_admin' || role === 'socio' || 
               role === 'abogado_senior',
      canDelete: role === 'super_admin' || role === 'socio',
      canApprove: role === 'super_admin' || role === 'socio' || 
                  (role === 'administrador' ? 'minor' : false),
      canValidateFiscal: role === 'contador' || role === 'super_admin',
      canManageProviders: role === 'super_admin' || role === 'socio' || role === 'administrador',
      
      // Tabs visibles
      canViewPresupuestos: role === 'super_admin' || role === 'socio' || role === 'administrador' || role === 'contador',
      canViewProveedores: role === 'super_admin' || role === 'socio' || role === 'administrador',
    };
  }, [role]);

  // Filtrar gastos según rol
  const filteredGastos = useMemo(() => {
    let filtered = gastosData;

    switch (role) {
      case 'super_admin':
      case 'socio':
      case 'contador':
        // Ven todos los gastos
        break;
      
      case 'abogado_senior':
        // Ven gastos de sus casos + los que él registró + reembolsables
        filtered = gastosData.filter(g => 
          g.submittedBy === currentUserId || 
          (g.caseId && userCases.includes(g.caseId)) ||
          g.reimbursable
        );
        break;
      
      case 'administrador':
        // Gastos operativos y administrativos
        filtered = gastosData.filter(g => 
          g.category === 'operational' || 
          g.category === 'administrative' ||
          g.category === 'professional'
        );
        break;
      
      default:
        filtered = [];
    }

    // Aplicar filtros de búsqueda
    filtered = filtered.filter(g => {
      const matchesSearch = 
        g.concept.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.provider?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.caseTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.submittedByName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || g.status === statusFilter;
      const matchesCategory = categoryFilter === 'all' || g.category === categoryFilter;
      return matchesSearch && matchesStatus && matchesCategory;
    });

    return filtered;
  }, [role, currentUserId, userCases, gastosData, searchQuery, statusFilter, categoryFilter]);

  // Calcular estadísticas según rol
  const stats = useMemo(() => {
    const baseStats = {
      totalGastos: filteredGastos.reduce((sum, g) => sum + g.totalAmount, 0),
      totalPendientes: filteredGastos.filter(g => g.status === 'pending').reduce((sum, g) => sum + g.totalAmount, 0),
      totalAprobados: filteredGastos.filter(g => g.status === 'approved').reduce((sum, g) => sum + g.totalAmount, 0),
      totalPagados: filteredGastos.filter(g => g.status === 'paid').reduce((sum, g) => sum + g.totalAmount, 0),
      totalReembolsables: filteredGastos.filter(g => g.reimbursable).reduce((sum, g) => sum + g.totalAmount, 0),
    };

    if (role === 'abogado_senior') {
      const misReembolsos = filteredGastos.filter(g => 
        g.submittedBy === currentUserId && g.reimbursable
      ).reduce((sum, g) => sum + g.totalAmount, 0);
      return { ...baseStats, misReembolsos };
    }

    if (role === 'administrador') {
      const porOperativos = filteredGastos.filter(g => g.category === 'operational').reduce((sum, g) => sum + g.totalAmount, 0);
      return { ...baseStats, porOperativos };
    }

    return baseStats;
  }, [filteredGastos, role, currentUserId]);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Handlers
  const handleApproveGasto = () => {
    if (!editingGasto) return;
    
    setGastosData(gastosData.map(g => 
      g.id === editingGasto.id 
        ? { ...g, status: 'approved', approvedBy: currentUserId, approvedByName: roleConfig.name, approvedDate: new Date().toISOString() }
        : g
    ));
    
    if (selectedGasto?.id === editingGasto.id) {
      setSelectedGasto({ 
        ...selectedGasto, 
        status: 'approved', 
        approvedBy: currentUserId, 
        approvedByName: roleConfig.name, 
        approvedDate: new Date().toISOString() 
      });
    }
    
    setActiveModal(null);
    setEditingGasto(null);
    showToast('Gasto aprobado correctamente');
  };

  const handleRejectGasto = () => {
    if (!editingGasto) return;
    
    setGastosData(gastosData.map(g => 
      g.id === editingGasto.id 
        ? { ...g, status: 'rejected' }
        : g
    ));
    
    if (selectedGasto?.id === editingGasto.id) {
      setSelectedGasto({ ...selectedGasto, status: 'rejected' });
    }
    
    setActiveModal(null);
    setEditingGasto(null);
    showToast('Gasto rechazado', 'info');
  };

  const handleDeleteGasto = () => {
    if (!editingGasto) return;
    
    setGastosData(gastosData.filter(g => g.id !== editingGasto.id));
    if (selectedGasto?.id === editingGasto.id) {
      setSelectedGasto(null);
    }
    setActiveModal(null);
    setEditingGasto(null);
    showToast('Gasto eliminado');
  };

  const openApproveModal = (gasto: Gasto) => {
    setEditingGasto(gasto);
    setActiveModal('approve');
  };

  const openEditModal = (gasto: Gasto) => {
    setEditingGasto(gasto);
    setActiveModal('edit');
  };

  const openDeleteModal = (gasto: Gasto) => {
    setEditingGasto(gasto);
    setActiveModal('delete');
  };

  // Títulos y mensajes según rol
  const getPageInfo = () => {
    switch (role) {
      case 'super_admin':
        return { 
          title: 'Todos los Gastos', 
          subtitle: 'Control financiero completo',
          description: 'Gestión total de gastos del bufete'
        };
      case 'socio':
        return { 
          title: 'Gastos del Bufete', 
          subtitle: 'Supervisión de egresos',
          description: 'Aprobación y supervisión de gastos'
        };
      case 'abogado_senior':
        return { 
          title: 'Mis Gastos y Casos', 
          subtitle: 'Gastos de tus casos asignados',
          description: 'Gastos relacionados con tus casos y reembolsables'
        };
      case 'administrador':
        return { 
          title: 'Gastos Operativos', 
          subtitle: 'Gestión de proveedores y operaciones',
          description: 'Administración de gastos operativos y administrativos'
        };
      case 'contador':
        return { 
          title: 'Contabilidad de Gastos', 
          subtitle: 'Validación fiscal y contable',
          description: 'Todos los gastos para registro contable'
        };
      default:
        return { 
          title: 'Gastos', 
          subtitle: 'Acceso restringido',
          description: ''
        };
    }
  };

  const pageInfo = getPageInfo();

  // Mensaje de acceso según rol
  const getRoleMessage = () => {
    const messages: Record<UserRole, { title: string; description: string; actions: string[] }> = {
      super_admin: {
        title: 'Control Total de Gastos',
        description: 'Puedes ver, crear, editar, eliminar y aprobar cualquier gasto.',
        actions: ['Crear cualquier tipo de gasto', 'Aprobar/Rechazar gastos', 'Eliminar gastos', 'Gestionar proveedores', 'Ver reportes']
      },
      socio: {
        title: 'Supervisión de Gastos',
        description: 'Acceso completo para supervisar y aprobar gastos del bufete.',
        actions: ['Ver todos los gastos', 'Aprobar/Rechazar gastos', 'Crear gastos', 'Gestionar presupuestos', 'Generar reportes']
      },
      abogado_senior: {
        title: 'Gastos de tus Casos',
        description: 'Puedes registrar gastos de tus casos y solicitar reembolsos.',
        actions: ['Registrar gastos de casos', 'Subir comprobantes', 'Solicitar reembolsos', 'Ver gastos aprobados', 'Seguimiento de pagos']
      },
      abogado_junior: {
        title: 'Sin Acceso a Gastos',
        description: 'Tu rol no tiene acceso al módulo de gastos.',
        actions: ['Consulta con tu supervisor', 'Revisa tus tareas', 'Actualiza expedientes']
      },
      paralegal: {
        title: 'Sin Acceso a Gastos',
        description: 'Tu rol no tiene acceso al módulo de gastos.',
        actions: ['Consulta con tu supervisor', 'Colabora en casos', 'Gestiona documentación']
      },
      secretario: {
        title: 'Sin Acceso a Gastos',
        description: 'Tu rol no tiene acceso al módulo de gastos.',
        actions: ['Gestiona citas', 'Organiza documentos', 'Atiende llamadas']
      },
      administrador: {
        title: 'Gestión de Gastos Operativos',
        description: 'Puedes gestionar gastos operativos y administrar proveedores.',
        actions: ['Registrar gastos operativos', 'Aprobar gastos menores', 'Gestionar proveedores', 'Ver presupuestos', 'Control de facturas']
      },
      contador: {
        title: 'Contabilidad de Gastos',
        description: 'Acceso a todos los gastos para validación contable y fiscal.',
        actions: ['Validar comprobantes fiscales', 'Registrar en contabilidad', 'Generar reportes fiscales', 'Revisar deducibilidad', 'Exportar datos']
      },
      recepcionista: {
        title: 'Sin Acceso a Gastos',
        description: 'Tu rol no tiene acceso al módulo de gastos.',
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
        title="Gastos y Egresos"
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
          <span className="hidden lg:inline">Nuevo Gasto</span>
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
      case 'administrador':
        return <Building2 className="w-5 h-5" />;
      case 'contador':
        return <Calculator className="w-5 h-5" />;
      default:
        return <DollarSign className="w-5 h-5" />;
    }
  };

  // Filtrar tabs disponibles
  const availableTabs = [
    { id: 'gastos', label: 'Gastos', count: filteredGastos.length },
    ...(permissions.canViewPresupuestos ? [{ id: 'presupuestos', label: 'Presupuestos', count: presupuestosData.length }] : []),
    ...(permissions.canViewProveedores ? [{ id: 'proveedores', label: 'Proveedores', count: proveedoresData.length }] : []),
  ];

  return (
    <AppLayout 
      title={pageInfo.title}
      subtitle={`${filteredGastos.length} gastos encontrados${pageInfo.subtitle ? ` • ${pageInfo.subtitle}` : ''}`}
      headerActions={headerActions}
    >
      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Gastos', value: `€${stats.totalGastos.toLocaleString()}`, color: 'amber', icon: DollarSign },
            { label: 'Pendientes', value: `€${stats.totalPendientes.toLocaleString()}`, color: 'orange', icon: Clock },
            { label: 'Aprobados', value: `€${stats.totalAprobados.toLocaleString()}`, color: 'blue', icon: CheckCircle2 },
            { label: 'Pagados', value: `€${stats.totalPagados.toLocaleString()}`, color: 'emerald', icon: CheckCircle2 },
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
                  <p className="text-xl font-bold text-white">{stat.value}</p>
                  <p className="text-xs text-slate-400">{stat.label}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Distribution - solo para roles con acceso completo */}
        {(role === 'super_admin' || role === 'socio' || role === 'contador') && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl text-center">
              <p className="text-lg font-bold text-blue-400">€{filteredGastos.filter(g => g.category === 'case').reduce((sum, g) => sum + g.totalAmount, 0).toLocaleString()}</p>
              <p className="text-xs text-slate-400">Por Casos</p>
            </div>
            <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl text-center">
              <p className="text-lg font-bold text-amber-400">€{filteredGastos.filter(g => g.category === 'operational').reduce((sum, g) => sum + g.totalAmount, 0).toLocaleString()}</p>
              <p className="text-xs text-slate-400">Operativos</p>
            </div>
            <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl text-center">
              <p className="text-lg font-bold text-emerald-400">€{filteredGastos.filter(g => g.category === 'professional').reduce((sum, g) => sum + g.totalAmount, 0).toLocaleString()}</p>
              <p className="text-xs text-slate-400">Profesionales</p>
            </div>
            <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl text-center">
              <p className="text-lg font-bold text-purple-400">€{filteredGastos.filter(g => g.category === 'administrative').reduce((sum, g) => sum + g.totalAmount, 0).toLocaleString()}</p>
              <p className="text-xs text-slate-400">Administrativos</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-slate-800">
          {availableTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as ActiveTab)}
              className={`px-6 py-3 text-sm font-medium transition-colors relative ${
                activeTab === tab.id ? 'text-amber-500' : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
              <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                activeTab === tab.id ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-400'
              }`}>
                {tab.count}
              </span>
              {activeTab === tab.id && (
                <motion.div layoutId="activeTabGastos" className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500" />
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'gastos' && (
          <GastosView 
            data={filteredGastos}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
            onSelect={setSelectedGasto}
            permissions={permissions}
            onApprove={openApproveModal}
            onEdit={openEditModal}
            onDelete={openDeleteModal}
            role={role}
          />
        )}
        {activeTab === 'presupuestos' && <PresupuestosView data={presupuestosData} />}
        {activeTab === 'proveedores' && <ProveedoresView data={proveedoresData} />}

        {/* Modal de Detalle */}
        {selectedGasto && (
          <GastoModal 
            gasto={selectedGasto} 
            onClose={() => setSelectedGasto(null)} 
            permissions={permissions}
            onApprove={() => openApproveModal(selectedGasto)}
            onReject={() => {
              setEditingGasto(selectedGasto);
              handleRejectGasto();
            }}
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

        {/* Modal Confirmar Aprobación */}
        <AnimatePresence>
          {activeModal === 'approve' && editingGasto && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => { setActiveModal(null); setEditingGasto(null); }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Aprobar Gasto</h3>
                    <p className="text-sm text-slate-400">Confirmar aprobación de gasto</p>
                  </div>
                </div>
                
                <div className="p-4 bg-slate-800/50 rounded-xl mb-6">
                  <p className="text-sm text-slate-300 mb-2"><strong className="text-white">{editingGasto.concept}</strong></p>
                  <p className="text-sm text-slate-400">Importe: <span className="text-white font-medium">€{editingGasto.totalAmount.toLocaleString()}</span></p>
                  <p className="text-sm text-slate-400">Solicitado por: <span className="text-white">{editingGasto.submittedByName}</span></p>
                </div>

                <div className="flex justify-end gap-3">
                  <button 
                    onClick={() => { setActiveModal(null); setEditingGasto(null); }}
                    className="px-4 py-2 text-slate-300 hover:text-white transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={handleApproveGasto}
                    className="px-4 py-2 bg-emerald-500 text-slate-950 font-medium rounded-xl hover:bg-emerald-400 transition-colors flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Aprobar Gasto
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modal Confirmar Eliminación */}
        <AnimatePresence>
          {activeModal === 'delete' && editingGasto && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => { setActiveModal(null); setEditingGasto(null); }}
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
                    <h3 className="text-lg font-bold text-white">Eliminar Gasto</h3>
                    <p className="text-sm text-slate-400">Esta acción no se puede deshacer</p>
                  </div>
                </div>
                
                <p className="text-slate-300 mb-6">
                  ¿Estás seguro de que deseas eliminar el gasto <strong className="text-white">{editingGasto.concept}</strong>?
                </p>

                <div className="flex justify-end gap-3">
                  <button 
                    onClick={() => { setActiveModal(null); setEditingGasto(null); }}
                    className="px-4 py-2 text-slate-300 hover:text-white transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={handleDeleteGasto}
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

interface GastosViewProps {
  data: Gasto[];
  searchQuery: string;
  setSearchQuery: (s: string) => void;
  statusFilter: string;
  setStatusFilter: (s: string) => void;
  categoryFilter: string;
  setCategoryFilter: (s: string) => void;
  onSelect: (g: Gasto) => void;
  permissions: {
    canApprove: boolean | string;
    canEdit: boolean;
    canDelete: boolean;
    canValidateFiscal: boolean;
  };
  onApprove: (g: Gasto) => void;
  onEdit: (g: Gasto) => void;
  onDelete: (g: Gasto) => void;
  role: UserRole;
}

function GastosView({ 
  data, searchQuery, setSearchQuery, statusFilter, setStatusFilter, 
  categoryFilter, setCategoryFilter, onSelect, permissions, onApprove, onEdit, onDelete, role
}: GastosViewProps) {
  return (
    <>
      {/* Filters */}
      <div className="mb-6 flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar gastos..."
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
            <option value="pending">Pendiente</option>
            <option value="approved">Aprobado</option>
            <option value="accounting">En Contabilidad</option>
            <option value="paid">Pagado</option>
            <option value="rejected">Rechazado</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors"
          >
            <option value="all">Todas las categorías</option>
            <option value="case">Caso</option>
            <option value="operational">Operativo</option>
            <option value="administrative">Administrativo</option>
            <option value="professional">Profesional</option>
            <option value="reimbursable">Reembolsable</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/80">
                <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Concepto</th>
                <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Categoría</th>
                <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Importe</th>
                <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Fecha</th>
                <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Estado</th>
                <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {data.map((gasto, index) => (
                <motion.tr 
                  key={gasto.id} 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors cursor-pointer group"
                  onClick={() => onSelect(gasto)}
                >
                  <td className="py-4 px-6">
                    <div>
                      <p className="text-sm font-medium text-white group-hover:text-amber-500 transition-colors">{gasto.concept}</p>
                      <p className="text-xs text-slate-500 line-clamp-1">{gasto.description}</p>
                      {gasto.caseTitle && (
                        <p className="text-xs text-blue-400 mt-1">{gasto.caseTitle}</p>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getGastoCategoryColor(gasto.category)}`}>
                      {getGastoCategoryText(gasto.category)}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <p className="text-sm font-bold text-white">€{gasto.totalAmount.toLocaleString()}</p>
                    {gasto.taxAmount > 0 && (
                      <p className="text-xs text-slate-500">IVA: €{gasto.taxAmount.toLocaleString()}</p>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <p className="text-sm text-slate-300">{new Date(gasto.date).toLocaleDateString('es-ES')}</p>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getGastoStatusColor(gasto.status)}`}>
                      {getGastoStatusText(gasto.status)}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={(e) => { e.stopPropagation(); onSelect(gasto); }}
                        className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {gasto.status === 'pending' && permissions.canApprove && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); onApprove(gasto); }}
                          className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/10 rounded-lg transition-colors"
                          title="Aprobar"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      )}
                      {permissions.canEdit && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); onEdit(gasto); }}
                          className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}
                      {permissions.canDelete && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); onDelete(gasto); }}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                          title="Eliminar"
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
        {data.length === 0 && (
          <div className="p-12 text-center">
            <DollarSign className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No se encontraron gastos</p>
            {role === 'abogado_senior' && (
              <p className="text-sm text-slate-500 mt-2">
                No tienes gastos registrados en tus casos actualmente
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );
}

function PresupuestosView({ data }: { data: Presupuesto[] }) {
  return (
    <div className="grid gap-4">
      {data.map((presupuesto, index) => (
        <motion.div
          key={presupuesto.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-white">{presupuesto.category}</h3>
              <p className="text-sm text-slate-400">{presupuesto.month}/{presupuesto.year}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-white">{presupuesto.percentageUsed.toFixed(1)}%</p>
              <p className="text-xs text-slate-400">usado</p>
            </div>
          </div>
          
          <div className="h-3 bg-slate-800 rounded-full overflow-hidden mb-4">
            <div 
              className={`h-full rounded-full ${
                presupuesto.percentageUsed > 90 ? 'bg-red-500' :
                presupuesto.percentageUsed > 75 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(presupuesto.percentageUsed, 100)}%` }}
            />
          </div>
          
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-lg font-bold text-white">€{presupuesto.budgetedAmount.toLocaleString()}</p>
              <p className="text-xs text-slate-400">Presupuestado</p>
            </div>
            <div>
              <p className="text-lg font-bold text-amber-400">€{presupuesto.spentAmount.toLocaleString()}</p>
              <p className="text-xs text-slate-400">Gastado</p>
            </div>
            <div>
              <p className="text-lg font-bold text-emerald-400">€{presupuesto.remainingAmount.toLocaleString()}</p>
              <p className="text-xs text-slate-400">Restante</p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function ProveedoresView({ data }: { data: Proveedor[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {data.map((proveedor, index) => (
        <motion.div
          key={proveedor.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl hover:border-amber-500/30 transition-colors"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="font-semibold text-white">{proveedor.name}</h3>
              <p className="text-sm text-slate-400">{proveedor.taxId}</p>
            </div>
            <span className={`px-3 py-1 text-xs font-medium rounded-full border ${
              proveedor.status === 'active' 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
            }`}>
              {proveedor.status === 'active' ? 'Activo' : 'Inactivo'}
            </span>
          </div>
          
          <div className="space-y-2 text-sm">
            <p className="text-slate-300 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-slate-400" />
              {proveedor.address}
            </p>
            <p className="text-slate-300 flex items-center gap-2">
              <Wallet className="w-4 h-4 text-slate-400" />
              Total facturado: €{proveedor.totalInvoiced.toLocaleString()}
            </p>
          </div>
          
          <div className="mt-4 pt-4 border-t border-slate-800">
            <p className="text-xs text-slate-400 mb-2">Categorías:</p>
            <div className="flex flex-wrap gap-2">
              {proveedor.category.map((cat, i) => (
                <span key={i} className="px-2 py-1 bg-slate-800 text-slate-300 text-xs rounded-full">
                  {cat}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

interface GastoModalProps {
  gasto: Gasto;
  onClose: () => void;
  permissions: {
    canApprove: boolean | string;
  };
  onApprove: () => void;
  onReject: () => void;
}

function GastoModal({ gasto, onClose, permissions, onApprove, onReject }: GastoModalProps) {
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
              <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getGastoStatusColor(gasto.status)}`}>
                {getGastoStatusText(gasto.status)}
              </span>
              <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getGastoCategoryColor(gasto.category)}`}>
                {getGastoCategoryText(gasto.category)}
              </span>
              {gasto.reimbursable && (
                <span className="px-3 py-1 text-xs font-medium rounded-full border bg-blue-500/10 text-blue-400 border-blue-500/20">
                  Reembolsable
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-white">{gasto.concept}</h2>
            <p className="text-slate-400">{gasto.id}</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-2">Descripción</h3>
            <p className="text-slate-300">{gasto.description}</p>
          </div>

          {gasto.caseTitle && (
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Expediente</p>
              <p className="text-white font-medium">{gasto.caseTitle}</p>
              <p className="text-sm text-slate-400">{gasto.caseId}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Importe base</p>
              <p className="text-white font-medium">€{gasto.amount.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">IVA</p>
              <p className="text-white font-medium">€{gasto.taxAmount.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-xl col-span-2">
              <p className="text-xs text-slate-400 mb-1">Total</p>
              <p className="text-2xl font-bold text-white">€{gasto.totalAmount.toLocaleString()}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Proveedor</p>
              <p className="text-white font-medium">{gasto.provider || 'N/A'}</p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Fecha</p>
              <p className="text-white font-medium">{new Date(gasto.date).toLocaleDateString('es-ES')}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Solicitado por</p>
              <p className="text-white font-medium">{gasto.submittedByName}</p>
            </div>
            {gasto.approvedByName && (
              <div className="p-4 bg-slate-800/50 rounded-xl">
                <p className="text-xs text-slate-400 mb-1">Aprobado por</p>
                <p className="text-white font-medium">{gasto.approvedByName}</p>
                {gasto.approvedDate && (
                  <p className="text-xs text-slate-500">{new Date(gasto.approvedDate).toLocaleDateString('es-ES')}</p>
                )}
              </div>
            )}
          </div>

          {gasto.invoiceNumber && (
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Factura</p>
              <p className="text-white font-medium">{gasto.invoiceNumber}</p>
              {gasto.invoiceDate && (
                <p className="text-xs text-slate-500">Fecha: {new Date(gasto.invoiceDate).toLocaleDateString('es-ES')}</p>
              )}
            </div>
          )}

          {gasto.attachments.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-slate-400 mb-2">Adjuntos</h3>
              <div className="space-y-2">
                {gasto.attachments.map((att, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg">
                    <FileText className="w-5 h-5 text-amber-500" />
                    <span className="text-slate-300">{att}</span>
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
          {gasto.status === 'pending' && permissions.canApprove && (
            <>
              <button 
                onClick={onReject}
                className="px-4 py-2 bg-red-500 text-white font-medium rounded-xl hover:bg-red-400 transition-colors"
              >
                Rechazar
              </button>
              <button 
                onClick={onApprove}
                className="px-4 py-2 bg-emerald-500 text-slate-950 font-medium rounded-xl hover:bg-emerald-400 transition-colors"
              >
                Aprobar
              </button>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
