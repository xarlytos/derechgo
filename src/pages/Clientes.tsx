import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Filter, Download, Mail, Phone, MapPin, Eye, MoreVertical, 
  Users, Building2, CheckCircle2, Euro, FileText, PhoneCall, 
  Calendar, Crown, ClipboardList, UserCircle,
  AlertCircle, Search, X, Edit2, Trash2, Tag,
  FileUp, History, ChevronRight, Clock
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { clientesData, getStatusColor, getStatusText } from '@/data/clientesData';

interface Cliente {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: string;
  status: string;
  cases: number;
  totalBilled: string;
  lastActivity: string;
  address: string;
  joinDate: string;
}
import { useRole } from '@/hooks/useRole';
import type { UserRole } from '@/types/roles';

// ============================================
// DATOS SIMULADOS POR ROL
// ============================================

// Clientes filtrados según el rol
const getClientesPorRol = (role: UserRole): Cliente[] => {
  switch (role) {
    case 'super_admin':
    case 'socio':
    case 'administrador':
      // Acceso completo a todos los clientes
      return clientesData;
    
    case 'abogado_senior':
      // Clientes de sus casos (simulado: los primeros 8)
      return clientesData.slice(0, 8).map(c => ({
        ...c,
        cases: Math.floor(Math.random() * 5) + 1
      }));
    
    case 'abogado_junior':
      // Clientes de sus casos asignados (simulado: algunos clientes)
      return clientesData.slice(2, 6).map(c => ({
        ...c,
        cases: Math.floor(Math.random() * 3) + 1
      }));
    
    case 'paralegal':
      // Clientes de casos donde colabora (simulado)
      return clientesData.filter((_, idx) => idx % 2 === 0).slice(0, 4);
    
    case 'secretario':
    case 'recepcionista':
      // Información básica de todos los clientes (sin datos financieros se maneja en la UI)
      return clientesData;
    
    case 'contador':
      // Sin acceso según PAGINAS_POR_ROL.md
      return [];
    
    default:
      return clientesData;
  }
};

// Configuración de vistas por rol
const getConfigPorRol = (role: UserRole) => {
  const configs: Record<UserRole, {
    title: string;
    subtitle: string;
    puedeCrear: boolean;
    puedeEditar: boolean;
    puedeEliminar: boolean;
    puedeExportar: boolean;
    puedeVerFinanciero: boolean;
    puedeVerTodos: boolean;
    puedeFusionar: boolean;
    mensajeBienvenida: string;
    camposVisibles: ('email' | 'phone' | 'address' | 'cases' | 'billed' | 'status')[];
  }> = {
    super_admin: {
      title: 'Base de Datos de Clientes',
      subtitle: 'Gestión completa del directorio',
      puedeCrear: true,
      puedeEditar: true,
      puedeEliminar: true,
      puedeExportar: true,
      puedeVerFinanciero: true,
      puedeVerTodos: true,
      puedeFusionar: true,
      mensajeBienvenida: 'Acceso completo a todos los clientes y su información',
      camposVisibles: ['email', 'phone', 'address', 'cases', 'billed', 'status']
    },
    socio: {
      title: 'Directorio de Clientes',
      subtitle: 'Base de datos completa del bufete',
      puedeCrear: true,
      puedeEditar: true,
      puedeEliminar: true,
      puedeExportar: true,
      puedeVerFinanciero: true,
      puedeVerTodos: true,
      puedeFusionar: true,
      mensajeBienvenida: 'Gestión completa de la cartera de clientes',
      camposVisibles: ['email', 'phone', 'address', 'cases', 'billed', 'status']
    },
    administrador: {
      title: 'Gestión de Clientes',
      subtitle: 'Administración de la cartera',
      puedeCrear: true,
      puedeEditar: true,
      puedeEliminar: false,
      puedeExportar: true,
      puedeVerFinanciero: true,
      puedeVerTodos: true,
      puedeFusionar: false,
      mensajeBienvenida: 'Gestión administrativa de clientes y categorías',
      camposVisibles: ['email', 'phone', 'address', 'cases', 'billed', 'status']
    },
    abogado_senior: {
      title: 'Mis Clientes',
      subtitle: 'Clientes de tus casos',
      puedeCrear: true,
      puedeEditar: true,
      puedeEliminar: false,
      puedeExportar: false,
      puedeVerFinanciero: false,
      puedeVerTodos: false,
      puedeFusionar: false,
      mensajeBienvenida: 'Gestiona tus clientes y sus expedientes',
      camposVisibles: ['email', 'phone', 'address', 'cases', 'status']
    },
    abogado_junior: {
      title: 'Mis Clientes Asignados',
      subtitle: 'Clientes de tus casos',
      puedeCrear: false,
      puedeEditar: true, // Solo datos de contacto
      puedeEliminar: false,
      puedeExportar: false,
      puedeVerFinanciero: false,
      puedeVerTodos: false,
      puedeFusionar: false,
      mensajeBienvenida: 'Información de clientes asignados a tus casos',
      camposVisibles: ['email', 'phone', 'address', 'cases', 'status']
    },
    paralegal: {
      title: 'Clientes - Casos Asignados',
      subtitle: 'Información de contacto',
      puedeCrear: false,
      puedeEditar: false,
      puedeEliminar: false,
      puedeExportar: false,
      puedeVerFinanciero: false,
      puedeVerTodos: false,
      puedeFusionar: false,
      mensajeBienvenida: 'Clientes de los casos en los que colaboras',
      camposVisibles: ['email', 'phone', 'status']
    },
    secretario: {
      title: 'Directorio de Clientes',
      subtitle: 'Información de contacto',
      puedeCrear: true, // Clientes potenciales
      puedeEditar: true, // Datos de contacto
      puedeEliminar: false,
      puedeExportar: false,
      puedeVerFinanciero: false,
      puedeVerTodos: true,
      puedeFusionar: false,
      mensajeBienvenida: 'Gestión de contactos y registro de comunicaciones',
      camposVisibles: ['email', 'phone', 'address', 'status']
    },
    recepcionista: {
      title: 'Directorio de Clientes',
      subtitle: 'Información básica',
      puedeCrear: true, // Registro de visitas
      puedeEditar: true, // Actualizar contacto
      puedeEliminar: false,
      puedeExportar: false,
      puedeVerFinanciero: false,
      puedeVerTodos: true,
      puedeFusionar: false,
      mensajeBienvenida: 'Consulta de datos para atención al cliente',
      camposVisibles: ['email', 'phone', 'address', 'status']
    },
    contador: {
      title: 'Sin Acceso',
      subtitle: 'No tienes permisos para ver clientes',
      puedeCrear: false,
      puedeEditar: false,
      puedeEliminar: false,
      puedeExportar: false,
      puedeVerFinanciero: false,
      puedeVerTodos: false,
      puedeFusionar: false,
      mensajeBienvenida: 'Contacta al administrador si necesitas acceso',
      camposVisibles: []
    }
  };
  
  return configs[role] || configs.abogado_junior;
};

// Componente para acceso denegado
const AccesoDenegado = () => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] p-8">
    <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mb-6">
      <UserCircle className="w-12 h-12 text-slate-500" />
    </div>
    <h2 className="text-2xl font-bold text-white mb-2">Acceso Restringido</h2>
    <p className="text-slate-400 text-center max-w-md">
      Tu rol no tiene permisos para acceder al directorio de clientes. 
      Si necesitas ver información de clientes, contacta a tu supervisor.
    </p>
  </div>
);

// Estadísticas por rol
const getStatsPorRol = (clientes: Cliente[], role: UserRole, config: ReturnType<typeof getConfigPorRol>) => {
  type StatColor = 'blue' | 'emerald' | 'purple' | 'amber';
  
  const baseStats: Array<{ label: string; value: string | number; icon: typeof Users; color: StatColor }> = [
    { 
      label: role === 'abogado_senior' || role === 'abogado_junior' ? 'Mis Clientes' : 'Total Clientes', 
      value: clientes.length, 
      icon: Users, 
      color: 'blue'
    },
    { 
      label: 'Activos', 
      value: clientes.filter(c => c.status === 'active').length, 
      icon: CheckCircle2, 
      color: 'emerald'
    },
    { 
      label: 'Empresas', 
      value: clientes.filter(c => c.type === 'Empresa').length, 
      icon: Building2, 
      color: 'purple'
    },
  ];

  // Solo roles con acceso financiero ven la facturación
  if (config.puedeVerFinanciero) {
    const totalFacturado = clientes.reduce((sum, c) => {
      const value = parseFloat(c.totalBilled.replace(/[^0-9.]/g, ''));
      return sum + (isNaN(value) ? 0 : value);
    }, 0);
    
    baseStats.push({
      label: 'Facturación Total',
      value: `€${totalFacturado.toFixed(1)}K`,
      icon: Euro,
      color: 'amber'
    });
  } else if (role === 'abogado_senior' || role === 'abogado_junior') {
    // Abogados ven cantidad de expedientes en lugar de facturación
    const totalCases = clientes.reduce((sum, c) => sum + c.cases, 0);
    baseStats.push({
      label: 'Total Expedientes',
      value: totalCases.toString(),
      icon: FileText,
      color: 'amber'
    });
  } else if (role === 'secretario' || role === 'recepcionista') {
    // Secretarios ven contactos recientes
    baseStats.push({
      label: 'Contactos Hoy',
      value: '12',
      icon: PhoneCall,
      color: 'amber'
    });
  }

  return baseStats;
};

// ============================================
// COMPONENTES DE MODALES
// ============================================

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const Modal = ({ isOpen, onClose, title, children }: ModalProps) => {
  if (!isOpen) return null;
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
            <h3 className="text-lg font-semibold text-white">{title}</h3>
            <button 
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-6">
            {children}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// ============================================
// COMPONENTE PRINCIPAL
// ============================================

export default function Clientes() {
  const { role, roleConfig } = useRole();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  
  // Estados para modales
  const [modalNuevoCliente, setModalNuevoCliente] = useState(false);
  const [modalVerDetalle, setModalVerDetalle] = useState<Cliente | null>(null);
  const [modalEditar, setModalEditar] = useState<Cliente | null>(null);
  const [modalEliminar, setModalEliminar] = useState<Cliente | null>(null);
  const [modalLlamada, setModalLlamada] = useState<Cliente | null>(null);
  const [modalCita, setModalCita] = useState<Cliente | null>(null);
  const [modalFusionar, setModalFusionar] = useState(false);
  const [modalExportar, setModalExportar] = useState(false);
  const [modalCategorias, setModalCategorias] = useState(false);
  const [modalBajas, setModalBajas] = useState(false);
  const [modalMasOpciones, setModalMasOpciones] = useState<Cliente | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Obtener configuración según el rol
  const config = useMemo(() => getConfigPorRol(role), [role]);
  
  // Obtener clientes según el rol
  const clientesDelRol = useMemo(() => getClientesPorRol(role), [role]);

  // Filtrar clientes según búsqueda y filtros
  const filteredClientes = useMemo(() => {
    return clientesDelRol.filter(client => {
      const matchesSearch = client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           client.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           client.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || client.status === statusFilter;
      const matchesType = typeFilter === 'all' || client.type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [clientesDelRol, searchQuery, statusFilter, typeFilter]);

  // Estadísticas según rol
  const stats = useMemo(() => getStatsPorRol(clientesDelRol, role, config), [clientesDelRol, role, config]);

  // Mostrar toast
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Handlers
  const handleEnviarEmail = (cliente: Cliente) => {
    window.location.href = `mailto:${cliente.email}?subject=Contacto desde el Bufete&body=Estimado/a ${cliente.name},`;
  };

  const handleExportar = (formato: 'csv' | 'excel' | 'pdf') => {
    showToast(`Exportando base de datos en formato ${formato.toUpperCase()}...`);
    setModalExportar(false);
    // Simulación de exportación
    setTimeout(() => {
      showToast(`¡Exportación completada! Archivo descargado.`);
    }, 2000);
  };

  const handleGuardarCliente = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(role === 'secretario' || role === 'recepcionista' ? 'Contacto registrado correctamente' : 'Cliente creado correctamente');
    setModalNuevoCliente(false);
  };

  const handleActualizarCliente = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Información actualizada correctamente');
    setModalEditar(null);
  };

  const handleEliminarCliente = () => {
    if (modalEliminar) {
      showToast(`Cliente ${modalEliminar.name} eliminado correctamente`);
      setModalEliminar(null);
    }
  };

  const handleRegistrarLlamada = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Llamada registrada correctamente');
    setModalLlamada(null);
  };

  const handleProgramarCita = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Cita programada correctamente');
    setModalCita(null);
  };

  // Si es contador, mostrar acceso denegado
  if (role === 'contador') {
    return (
      <AppLayout title={config.title} subtitle={config.subtitle}>
        <AccesoDenegado />
      </AppLayout>
    );
  }

  const headerActions = config.puedeCrear ? (
    <button 
      onClick={() => setModalNuevoCliente(true)}
      className="hidden sm:flex items-center gap-2 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors"
    >
      <Plus className="w-4 h-4" />
      <span className="hidden lg:inline">
        {role === 'secretario' || role === 'recepcionista' ? 'Nuevo Contacto' : 'Nuevo Cliente'}
      </span>
    </button>
  ) : null;

  return (
    <AppLayout 
      title={config.title}
      subtitle={`${filteredClientes.length} ${filteredClientes.length === 1 ? 'cliente encontrado' : 'clientes encontrados'}`}
      headerActions={headerActions}
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 right-4 z-50 px-6 py-3 bg-emerald-500 text-white rounded-xl shadow-lg flex items-center gap-2"
          >
            <CheckCircle2 className="w-5 h-5" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mensaje de bienvenida según rol */}
      <div className={`mx-6 lg:mx-8 mb-4 p-4 rounded-xl border ${roleConfig.bgColor} ${roleConfig.textColor.replace('text-', 'border-').replace('400', '500/20')}`}>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg bg-slate-900/50`}>
            <Users className={`w-5 h-5 ${roleConfig.textColor}`} />
          </div>
          <div>
            <p className={`font-medium ${roleConfig.textColor}`}>{config.mensajeBienvenida}</p>
            <p className="text-sm text-slate-400">
              {role === 'super_admin' && 'Puedes crear, editar, eliminar y fusionar registros'}
              {role === 'socio' && 'Tienes acceso completo a la gestión de clientes'}
              {role === 'administrador' && 'Gestiona categorías y exporta listados'}
              {role === 'abogado_senior' && 'Puedes crear nuevos clientes y editar información'}
              {role === 'abogado_junior' && 'Puedes actualizar datos de contacto de tus clientes'}
              {role === 'paralegal' && 'Vista de solo lectura de información de contacto'}
              {role === 'secretario' && 'Registra comunicaciones y actualiza contactos'}
              {role === 'recepcionista' && 'Consulta información para atención al cliente'}
            </p>
          </div>
        </div>
      </div>

      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        {/* Stats */}
        <div className={`grid gap-4 mb-6 ${stats.length === 4 ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-2 md:grid-cols-3'}`}>
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="p-5 bg-slate-900/60 border border-slate-800 rounded-2xl hover:border-amber-500/30 transition-all group cursor-pointer"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
                stat.color === 'blue' ? 'bg-blue-500/20' :
                stat.color === 'emerald' ? 'bg-emerald-500/20' :
                stat.color === 'purple' ? 'bg-purple-500/20' :
                'bg-amber-500/20'
              }`}>
                <stat.icon className={`w-5 h-5 ${
                  stat.color === 'blue' ? 'text-blue-500' :
                  stat.color === 'emerald' ? 'text-emerald-500' :
                  stat.color === 'purple' ? 'text-purple-500' :
                  'text-amber-500'
                }`} />
              </div>
              <h3 className="text-2xl font-bold text-white mb-0.5">{stat.value}</h3>
              <p className="text-slate-400 text-sm">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder={
                  role === 'secretario' || role === 'recepcionista' 
                    ? "Buscar cliente por nombre o teléfono..."
                    : "Buscar por nombre, email o ID de cliente..."
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            </div>

            <div className="flex gap-3 flex-wrap">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors"
              >
                <option value="all">Todos los estados</option>
                <option value="active">Activos</option>
                <option value="pending">Pendientes</option>
                <option value="inactive">Inactivos</option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors"
              >
                <option value="all">Todos los tipos</option>
                <option value="Particular">Particulares</option>
                <option value="Empresa">Empresas</option>
              </select>

              <button className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white hover:border-amber-500 transition-colors">
                <Filter className="w-5 h-5" />
              </button>

              {config.puedeExportar && (
                <button 
                  onClick={() => setModalExportar(true)}
                  className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white hover:border-amber-500 transition-colors" 
                  title="Exportar base de datos"
                >
                  <Download className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Clientes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredClientes.map((client, index) => (
            <motion.div
              key={client.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl hover:border-amber-500/30 transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-slate-700 to-slate-800 rounded-xl flex items-center justify-center text-lg font-bold text-white border border-slate-700">
                    {client.type === 'Empresa' ? <Building2 className="w-6 h-6" /> : <Users className="w-6 h-6" />}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white group-hover:text-amber-500 transition-colors">{client.name}</h3>
                    <p className="text-sm text-slate-500">{client.id}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(client.status)}`}>
                  {getStatusText(client.status)}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                {/* Email - visible para la mayoría */}
                {(config.camposVisibles.includes('email')) && (
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Mail className="w-4 h-4" />
                    <span className="truncate">{client.email}</span>
                  </div>
                )}
                
                {/* Teléfono - visible para la mayoría */}
                {(config.camposVisibles.includes('phone')) && (
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Phone className="w-4 h-4" />
                    <span>{client.phone}</span>
                  </div>
                )}
                
                {/* Dirección - según rol */}
                {(config.camposVisibles.includes('address')) && (
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <MapPin className="w-4 h-4" />
                    <span className="truncate">{client.address}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                <div className="flex items-center gap-4">
                  {/* Expedientes - según rol */}
                  {(config.camposVisibles.includes('cases')) && (
                    <div className="text-center">
                      <p className="text-lg font-bold text-white">{client.cases}</p>
                      <p className="text-xs text-slate-500">Expedientes</p>
                    </div>
                  )}
                  
                  {/* Facturación - solo roles con permiso financiero */}
                  {(config.camposVisibles.includes('billed')) && config.puedeVerFinanciero && (
                    <div className="text-center">
                      <p className="text-lg font-bold text-emerald-500">{client.totalBilled}</p>
                      <p className="text-xs text-slate-500">Facturado</p>
                    </div>
                  )}
                </div>
                
                {/* Acciones según rol */}
                <div className="flex items-center gap-2">
                  {/* Contactar - disponible para secretario/recepcionista */}
                  {(role === 'secretario' || role === 'recepcionista') && (
                    <button 
                      onClick={() => setModalLlamada(client)}
                      className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/10 rounded-lg transition-colors"
                      title="Registrar llamada"
                    >
                      <PhoneCall className="w-4 h-4" />
                    </button>
                  )}
                  
                  {/* Ver detalle */}
                  <button 
                    onClick={() => setModalVerDetalle(client)}
                    className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors"
                    title="Ver detalles"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  
                  {/* Email */}
                  <button 
                    onClick={() => handleEnviarEmail(client)}
                    className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors"
                    title="Enviar email"
                  >
                    <Mail className="w-4 h-4" />
                  </button>
                  
                  {/* Más opciones - solo para roles con más permisos */}
                  {(config.puedeEditar || config.puedeEliminar) && (
                    <button 
                      onClick={() => setModalMasOpciones(client)}
                      className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                      title="Más opciones"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Empty State */}
        {filteredClientes.length === 0 && (
          <div className="text-center py-16">
            <Users className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">
              {role === 'abogado_senior' || role === 'abogado_junior' 
                ? 'No tienes clientes asignados'
                : 'No se encontraron clientes'}
            </h3>
            <p className="text-slate-400">
              {config.puedeCrear 
                ? 'Intenta ajustar los filtros o crea un nuevo cliente'
                : 'Intenta ajustar los filtros de búsqueda'}
            </p>
          </div>
        )}

        {/* Panel de acciones rápidas para Secretario/Recepcionista */}
        {(role === 'secretario' || role === 'recepcionista') && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 p-6 bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border border-emerald-500/20 rounded-2xl"
          >
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-emerald-500" />
              Acciones Rápidas
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button 
                onClick={() => setModalLlamada(null)}
                className="flex items-center gap-3 p-4 bg-slate-900/60 rounded-xl hover:bg-slate-800 transition-colors text-left"
              >
                <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                  <PhoneCall className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <p className="font-medium text-white">Registrar Llamada</p>
                  <p className="text-xs text-slate-500">Nueva comunicación</p>
                </div>
              </button>
              
              <button 
                onClick={() => setModalCita(null)}
                className="flex items-center gap-3 p-4 bg-slate-900/60 rounded-xl hover:bg-slate-800 transition-colors text-left"
              >
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="font-medium text-white">Programar Cita</p>
                  <p className="text-xs text-slate-500">Agendar visita</p>
                </div>
              </button>
              
              <button 
                onClick={() => setModalNuevoCliente(true)}
                className="flex items-center gap-3 p-4 bg-slate-900/60 rounded-xl hover:bg-slate-800 transition-colors text-left"
              >
                <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                  <UserCircle className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <p className="font-medium text-white">Nuevo Prospecto</p>
                  <p className="text-xs text-slate-500">Registrar potencial</p>
                </div>
              </button>
            </div>
          </motion.div>
        )}

        {/* Panel de gestión para Super Admin/Socio */}
        {(role === 'super_admin' || role === 'socio') && config.puedeFusionar && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 p-6 bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/20 rounded-2xl"
          >
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Crown className="w-5 h-5 text-purple-500" />
              Herramientas de Administración
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <button 
                onClick={() => setModalFusionar(true)}
                className="flex items-center gap-3 p-4 bg-slate-900/60 rounded-xl hover:bg-slate-800 transition-colors text-left"
              >
                <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <p className="font-medium text-white">Fusionar Registros</p>
                  <p className="text-xs text-slate-500">Unificar duplicados</p>
                </div>
              </button>
              
              <button 
                onClick={() => setModalCategorias(true)}
                className="flex items-center gap-3 p-4 bg-slate-900/60 rounded-xl hover:bg-slate-800 transition-colors text-left"
              >
                <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <p className="font-medium text-white">Categorías</p>
                  <p className="text-xs text-slate-500">Gestionar etiquetas</p>
                </div>
              </button>
              
              <button 
                onClick={() => setModalExportar(true)}
                className="flex items-center gap-3 p-4 bg-slate-900/60 rounded-xl hover:bg-slate-800 transition-colors text-left"
              >
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                  <Download className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="font-medium text-white">Exportar Todo</p>
                  <p className="text-xs text-slate-500">Base completa</p>
                </div>
              </button>
              
              <button 
                onClick={() => setModalBajas(true)}
                className="flex items-center gap-3 p-4 bg-slate-900/60 rounded-xl hover:bg-slate-800 transition-colors text-left"
              >
                <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <p className="font-medium text-white">Bajas</p>
                  <p className="text-xs text-slate-500">Clientes inactivos</p>
                </div>
              </button>
            </div>
          </motion.div>
        )}
      </main>

      {/* ============================================
          MODALES
      ============================================ */}

      {/* Modal Nuevo Cliente / Nuevo Contacto */}
      <Modal
        isOpen={modalNuevoCliente}
        onClose={() => setModalNuevoCliente(false)}
        title={role === 'secretario' || role === 'recepcionista' ? 'Nuevo Contacto' : 'Nuevo Cliente'}
      >
        <form onSubmit={handleGuardarCliente} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Nombre completo / Empresa</label>
            <input 
              type="text" 
              required
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
              placeholder="Ej: María García o Tech Solutions SL"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Tipo</label>
              <select className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500">
                <option value="Particular">Particular</option>
                <option value="Empresa">Empresa</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Estado</label>
              <select className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500">
                <option value="active">Activo</option>
                <option value="pending">Pendiente</option>
                <option value="prospect">Prospecto</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Email</label>
            <input 
              type="email" 
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
              placeholder="cliente@email.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Teléfono</label>
            <input 
              type="tel" 
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
              placeholder="+34 612 345 678"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Dirección</label>
            <input 
              type="text" 
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
              placeholder="Calle Principal 123, Madrid"
            />
          </div>
          {(role === 'secretario' || role === 'recepcionista') && (
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Notas de contacto</label>
              <textarea 
                rows={3}
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                placeholder="Motivo de la visita o llamada..."
              />
            </div>
          )}
          <div className="flex gap-3 pt-4">
            <button 
              type="button"
              onClick={() => setModalNuevoCliente(false)}
              className="flex-1 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="flex-1 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-lg hover:bg-amber-400 transition-colors"
            >
              Guardar
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Ver Detalles */}
      <Modal
        isOpen={!!modalVerDetalle}
        onClose={() => setModalVerDetalle(null)}
        title="Detalles del Cliente"
      >
        {modalVerDetalle && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-slate-700 to-slate-800 rounded-xl flex items-center justify-center border border-slate-700">
                {modalVerDetalle.type === 'Empresa' ? <Building2 className="w-8 h-8" /> : <Users className="w-8 h-8" />}
              </div>
              <div>
                <h4 className="text-xl font-semibold text-white">{modalVerDetalle.name}</h4>
                <p className="text-slate-400">{modalVerDetalle.id} • {modalVerDetalle.type}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-800 rounded-xl">
                <p className="text-sm text-slate-400 mb-1">Expedientes activos</p>
                <p className="text-2xl font-bold text-white">{modalVerDetalle.cases}</p>
              </div>
              {config.puedeVerFinanciero && (
                <div className="p-4 bg-slate-800 rounded-xl">
                  <p className="text-sm text-slate-400 mb-1">Total facturado</p>
                  <p className="text-2xl font-bold text-emerald-500">{modalVerDetalle.totalBilled}</p>
                </div>
              )}
            </div>
            
            <div className="space-y-3">
              <h5 className="font-medium text-white flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                Información de Contacto
              </h5>
              <div className="space-y-2 text-sm">
                <p className="text-slate-400">Email: <span className="text-white">{modalVerDetalle.email}</span></p>
                <p className="text-slate-400">Teléfono: <span className="text-white">{modalVerDetalle.phone}</span></p>
                <p className="text-slate-400">Dirección: <span className="text-white">{modalVerDetalle.address}</span></p>
              </div>
            </div>
            
            <div className="space-y-3">
              <h5 className="font-medium text-white flex items-center gap-2">
                <History className="w-4 h-4 text-slate-400" />
                Información Adicional
              </h5>
              <div className="space-y-2 text-sm">
                <p className="text-slate-400">Fecha de alta: <span className="text-white">{modalVerDetalle.joinDate}</span></p>
                <p className="text-slate-400">Última actividad: <span className="text-white">{modalVerDetalle.lastActivity}</span></p>
                <p className="text-slate-400">Estado: <span className={`px-2 py-0.5 text-xs rounded-full border ${getStatusColor(modalVerDetalle.status)}`}>{getStatusText(modalVerDetalle.status)}</span></p>
              </div>
            </div>
            
            <div className="flex gap-3 pt-4">
              <button 
                onClick={() => {
                  setModalVerDetalle(null);
                  setModalEditar(modalVerDetalle);
                }}
                className="flex-1 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-lg hover:bg-amber-400 transition-colors"
              >
                Editar
              </button>
              <button 
                onClick={() => handleEnviarEmail(modalVerDetalle)}
                className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors"
              >
                <Mail className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Editar Cliente */}
      <Modal
        isOpen={!!modalEditar}
        onClose={() => setModalEditar(null)}
        title="Editar Cliente"
      >
        {modalEditar && (
          <form onSubmit={handleActualizarCliente} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Nombre</label>
              <input 
                type="text" 
                defaultValue={modalEditar.name}
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Email</label>
              <input 
                type="email" 
                defaultValue={modalEditar.email}
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Teléfono</label>
              <input 
                type="tel" 
                defaultValue={modalEditar.phone}
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Dirección</label>
              <input 
                type="text" 
                defaultValue={modalEditar.address}
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            {config.puedeEditar && role !== 'abogado_junior' && (
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Estado</label>
                <select defaultValue={modalEditar.status} className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500">
                  <option value="active">Activo</option>
                  <option value="pending">Pendiente</option>
                  <option value="inactive">Inactivo</option>
                </select>
              </div>
            )}
            <div className="flex gap-3 pt-4">
              <button 
                type="button"
                onClick={() => setModalEditar(null)}
                className="flex-1 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors"
              >
                Cancelar
              </button>
              <button 
                type="submit"
                className="flex-1 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-lg hover:bg-amber-400 transition-colors"
              >
                Guardar Cambios
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal Eliminar Cliente */}
      <Modal
        isOpen={!!modalEliminar}
        onClose={() => setModalEliminar(null)}
        title="Confirmar Eliminación"
      >
        {modalEliminar && (
          <div className="space-y-4">
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
              <p className="text-red-400">
                ¿Estás seguro de que deseas eliminar a <strong className="text-white">{modalEliminar.name}</strong>?
              </p>
              <p className="text-sm text-red-400/70 mt-2">
                Esta acción no se puede deshacer. Se eliminarán todos los datos asociados al cliente.
              </p>
            </div>
            <div className="flex gap-3 pt-4">
              <button 
                onClick={() => setModalEliminar(null)}
                className="flex-1 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={handleEliminarCliente}
                className="flex-1 px-4 py-2 bg-red-500 text-white font-medium rounded-lg hover:bg-red-400 transition-colors"
              >
                Eliminar
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Registrar Llamada */}
      <Modal
        isOpen={!!modalLlamada || modalLlamada === null}
        onClose={() => setModalLlamada(null)}
        title="Registrar Llamada"
      >
        <form onSubmit={handleRegistrarLlamada} className="space-y-4">
          {modalLlamada && (
            <div className="p-3 bg-slate-800 rounded-lg">
              <p className="text-sm text-slate-400">Cliente</p>
              <p className="font-medium text-white">{modalLlamada.name}</p>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Tipo de llamada</label>
            <select className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500">
              <option>Entrante</option>
              <option>Saliente</option>
              <option>No contesta</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Motivo</label>
            <select className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500">
              <option>Consulta general</option>
              <option>Seguimiento de caso</option>
              <option>Agendar cita</option>
              <option>Información de facturación</option>
              <option>Otro</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Notas</label>
            <textarea 
              rows={3}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
              placeholder="Resumen de la conversación..."
            />
          </div>
          <div className="flex gap-3 pt-4">
            <button 
              type="button"
              onClick={() => setModalLlamada(null)}
              className="flex-1 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="flex-1 px-4 py-2 bg-emerald-500 text-white font-medium rounded-lg hover:bg-emerald-400 transition-colors"
            >
              Registrar
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Programar Cita */}
      <Modal
        isOpen={!!modalCita || modalCita === null}
        onClose={() => setModalCita(null)}
        title="Programar Cita"
      >
        <form onSubmit={handleProgramarCita} className="space-y-4">
          {modalCita && (
            <div className="p-3 bg-slate-800 rounded-lg">
              <p className="text-sm text-slate-400">Cliente</p>
              <p className="font-medium text-white">{modalCita.name}</p>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Fecha</label>
            <input 
              type="date" 
              required
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Hora</label>
            <input 
              type="time" 
              required
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Motivo</label>
            <select className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500">
              <option>Consulta inicial</option>
              <option>Seguimiento</option>
              <option>Entrega de documentos</option>
              <option>Firma de contrato</option>
              <option>Otro</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Abogado (opcional)</label>
            <select className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500">
              <option value="">Sin preferencia</option>
              <option>Dr. Carlos Rodríguez</option>
              <option>Dra. Ana Martínez</option>
              <option>Dr. Luis Hernández</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Notas adicionales</label>
            <textarea 
              rows={2}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
              placeholder="Información adicional..."
            />
          </div>
          <div className="flex gap-3 pt-4">
            <button 
              type="button"
              onClick={() => setModalCita(null)}
              className="flex-1 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-400 transition-colors"
            >
              Programar
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Más Opciones */}
      <Modal
        isOpen={!!modalMasOpciones}
        onClose={() => setModalMasOpciones(null)}
        title="Opciones del Cliente"
      >
        {modalMasOpciones && (
          <div className="space-y-2">
            <div className="p-3 bg-slate-800 rounded-lg mb-4">
              <p className="font-medium text-white">{modalMasOpciones.name}</p>
              <p className="text-sm text-slate-400">{modalMasOpciones.id}</p>
            </div>
            
            {config.puedeEditar && (
              <button 
                onClick={() => {
                  setModalMasOpciones(null);
                  setModalEditar(modalMasOpciones);
                }}
                className="w-full flex items-center gap-3 p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors text-left"
              >
                <Edit2 className="w-5 h-5 text-amber-500" />
                <div>
                  <p className="font-medium text-white">Editar información</p>
                  <p className="text-xs text-slate-400">Modificar datos del cliente</p>
                </div>
              </button>
            )}
            
            <button 
              onClick={() => {
                setModalMasOpciones(null);
                setModalVerDetalle(modalMasOpciones);
              }}
              className="w-full flex items-center gap-3 p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors text-left"
            >
              <Eye className="w-5 h-5 text-blue-500" />
              <div>
                <p className="font-medium text-white">Ver detalles completos</p>
                <p className="text-xs text-slate-400">Información completa del cliente</p>
              </div>
            </button>
            
            {(role === 'abogado_senior' || role === 'super_admin' || role === 'socio') && (
              <button 
                onClick={() => {
                  setModalMasOpciones(null);
                  showToast('Redirigiendo a expedientes del cliente...');
                }}
                className="w-full flex items-center gap-3 p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors text-left"
              >
                <FileText className="w-5 h-5 text-purple-500" />
                <div>
                  <p className="font-medium text-white">Ver expedientes</p>
                  <p className="text-xs text-slate-400">{modalMasOpciones.cases} expedientes activos</p>
                </div>
              </button>
            )}
            
            {(role === 'abogado_senior' || role === 'super_admin' || role === 'socio') && (
              <button 
                onClick={() => {
                  setModalMasOpciones(null);
                  showToast('Función de subir documentos - en desarrollo');
                }}
                className="w-full flex items-center gap-3 p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors text-left"
              >
                <FileUp className="w-5 h-5 text-emerald-500" />
                <div>
                  <p className="font-medium text-white">Subir documento</p>
                  <p className="text-xs text-slate-400">Agregar archivo al cliente</p>
                </div>
              </button>
            )}
            
            {config.puedeEliminar && (
              <button 
                onClick={() => {
                  setModalMasOpciones(null);
                  setModalEliminar(modalMasOpciones);
                }}
                className="w-full flex items-center gap-3 p-3 bg-red-500/10 hover:bg-red-500/20 rounded-xl transition-colors text-left"
              >
                <Trash2 className="w-5 h-5 text-red-500" />
                <div>
                  <p className="font-medium text-red-400">Eliminar cliente</p>
                  <p className="text-xs text-red-400/70">Esta acción no se puede deshacer</p>
                </div>
              </button>
            )}
          </div>
        )}
      </Modal>

      {/* Modal Fusionar Registros */}
      <Modal
        isOpen={modalFusionar}
        onClose={() => setModalFusionar(false)}
        title="Fusionar Registros Duplicados"
      >
        <div className="space-y-4">
          <p className="text-slate-400 text-sm">
            Selecciona los registros que deseas fusionar en uno solo. Los datos del registro principal se conservarán.
          </p>
          
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {clientesDelRol.slice(0, 5).map((cliente, idx) => (
              <div key={cliente.id} className="flex items-center gap-3 p-3 bg-slate-800 rounded-lg">
                <input type="checkbox" className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-amber-500 focus:ring-amber-500" />
                <div className="flex-1">
                  <p className="font-medium text-white">{cliente.name}</p>
                  <p className="text-xs text-slate-400">{cliente.email}</p>
                </div>
                {idx === 0 && (
                  <span className="px-2 py-1 text-xs bg-amber-500/20 text-amber-500 rounded-full">Principal</span>
                )}
              </div>
            ))}
          </div>
          
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
            <p className="text-sm text-amber-400">
              <strong>Nota:</strong> Al fusionar, los expedientes y documentos de todos los registros se asignarán al registro principal.
            </p>
          </div>
          
          <div className="flex gap-3 pt-4">
            <button 
              onClick={() => setModalFusionar(false)}
              className="flex-1 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors"
            >
              Cancelar
            </button>
            <button 
              onClick={() => {
                showToast('Registros fusionados correctamente');
                setModalFusionar(false);
              }}
              className="flex-1 px-4 py-2 bg-purple-500 text-white font-medium rounded-lg hover:bg-purple-400 transition-colors"
            >
              Fusionar Seleccionados
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal Exportar */}
      <Modal
        isOpen={modalExportar}
        onClose={() => setModalExportar(false)}
        title="Exportar Base de Datos"
      >
        <div className="space-y-4">
          <p className="text-slate-400 text-sm">
            Selecciona el formato de exportación para los {filteredClientes.length} clientes.
          </p>
          
          <div className="grid grid-cols-1 gap-2">
            <button 
              onClick={() => handleExportar('excel')}
              className="flex items-center gap-3 p-4 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors text-left"
            >
              <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                <Download className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-white">Excel (.xlsx)</p>
                <p className="text-xs text-slate-400">Formato editable con todas las columnas</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-500" />
            </button>
            
            <button 
              onClick={() => handleExportar('csv')}
              className="flex items-center gap-3 p-4 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors text-left"
            >
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-500" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-white">CSV</p>
                <p className="text-xs text-slate-400">Formato compatible con cualquier sistema</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-500" />
            </button>
            
            <button 
              onClick={() => handleExportar('pdf')}
              className="flex items-center gap-3 p-4 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors text-left"
            >
              <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-red-500" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-white">PDF</p>
                <p className="text-xs text-slate-400">Formato para imprimir o compartir</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-500" />
            </button>
          </div>
          
          <div className="flex items-center gap-2 p-3 bg-slate-800 rounded-lg">
            <input type="checkbox" id="export-all" className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-amber-500" defaultChecked />
            <label htmlFor="export-all" className="text-sm text-slate-300">Incluir clientes inactivos</label>
          </div>
        </div>
      </Modal>

      {/* Modal Categorías */}
      <Modal
        isOpen={modalCategorias}
        onClose={() => setModalCategorias(false)}
        title="Gestionar Categorías"
      >
        <div className="space-y-4">
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="Nueva categoría..."
              className="flex-1 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
            />
            <button 
              onClick={() => showToast('Categoría creada')}
              className="px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-lg hover:bg-amber-400 transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          
          <div className="space-y-2">
            {['VIP', 'Empresa', 'Particular', 'Potencial', 'Histórico'].map((cat) => (
              <div key={cat} className="flex items-center gap-3 p-3 bg-slate-800 rounded-lg">
                <Tag className="w-5 h-5 text-amber-500" />
                <span className="flex-1 text-white">{cat}</span>
                <span className="text-xs text-slate-400">{Math.floor(Math.random() * 20)} clientes</span>
                <button 
                  onClick={() => showToast(`Categoría ${cat} eliminada`)}
                  className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          
          <button 
            onClick={() => setModalCategorias(false)}
            className="w-full px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </Modal>

      {/* Modal Bajas / Clientes Inactivos */}
      <Modal
        isOpen={modalBajas}
        onClose={() => setModalBajas(false)}
        title="Clientes Inactivos (Bajas)"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-slate-800 rounded-xl text-center">
              <p className="text-2xl font-bold text-white">12</p>
              <p className="text-xs text-slate-400">Inactivos este año</p>
            </div>
            <div className="p-4 bg-slate-800 rounded-xl text-center">
              <p className="text-2xl font-bold text-red-400">3</p>
              <p className="text-xs text-slate-400">Bajas pendientes</p>
            </div>
            <div className="p-4 bg-slate-800 rounded-xl text-center">
              <p className="text-2xl font-bold text-emerald-400">5</p>
              <p className="text-xs text-slate-400">Reactivados</p>
            </div>
          </div>
          
          <h4 className="font-medium text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            Últimas bajas
          </h4>
          
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {clientesDelRol.filter(c => c.status === 'inactive').slice(0, 3).map((cliente) => (
              <div key={cliente.id} className="flex items-center gap-3 p-3 bg-slate-800 rounded-lg">
                <div className="w-10 h-10 bg-slate-700 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-slate-400" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-white">{cliente.name}</p>
                  <p className="text-xs text-slate-400">Baja: {cliente.lastActivity}</p>
                </div>
                <button 
                  onClick={() => showToast(`Cliente ${cliente.name} reactivado`)}
                  className="px-3 py-1 text-xs bg-emerald-500/20 text-emerald-500 rounded-full hover:bg-emerald-500/30 transition-colors"
                >
                  Reactivar
                </button>
              </div>
            ))}
            {clientesDelRol.filter(c => c.status === 'inactive').length === 0 && (
              <p className="text-center text-slate-500 py-4">No hay clientes inactivos</p>
            )}
          </div>
          
          <button 
            onClick={() => setModalBajas(false)}
            className="w-full px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </Modal>
    </AppLayout>
  );
}
