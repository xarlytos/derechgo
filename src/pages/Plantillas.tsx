import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, FileText, FileSpreadsheet, File, Search, Download, 
  Eye, Edit2, Copy, Trash2, MoreVertical, FileSignature,
  Gavel, ClipboardList, Mail, Building, LayoutTemplate,
  Lock, Crown, Users, CheckCircle, AlertCircle, X
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { 
  plantillasData as initialPlantillasData, 
  categoriasPlantillas,
  getCategoryColor,
  getCategoryText,
  type Plantilla
} from '@/data/plantillasData';
import { useRole } from '@/hooks/useRole';
import type { UserRole } from '@/types/roles';

type ModalType = 'create' | 'edit' | 'delete' | 'view' | null;

// Configuración de acceso por rol
const ROLE_ACCESS: Record<UserRole, { canView: boolean; canCreate: boolean; canEdit: boolean; canDelete: boolean }> = {
  super_admin: { canView: true, canCreate: true, canEdit: true, canDelete: true },
  socio: { canView: true, canCreate: true, canEdit: true, canDelete: true },
  abogado_senior: { canView: true, canCreate: false, canEdit: false, canDelete: false },
  abogado_junior: { canView: true, canCreate: false, canEdit: false, canDelete: false },
  paralegal: { canView: true, canCreate: false, canEdit: false, canDelete: false },
  secretario: { canView: true, canCreate: false, canEdit: false, canDelete: false },
  administrador: { canView: true, canCreate: false, canEdit: false, canDelete: false },
  contador: { canView: false, canCreate: false, canEdit: false, canDelete: false },
  recepcionista: { canView: false, canCreate: false, canEdit: false, canDelete: false },
};

// Títulos por rol
const ROLE_TITLES: Record<UserRole, { title: string; subtitle: string }> = {
  super_admin: { title: 'Gestión de Plantillas', subtitle: 'Administración completa del repositorio de documentos' },
  socio: { title: 'Gestión de Plantillas', subtitle: 'Administración del repositorio de documentos' },
  abogado_senior: { title: 'Biblioteca de Plantillas', subtitle: 'Plantillas disponibles para uso en casos' },
  abogado_junior: { title: 'Biblioteca de Plantillas', subtitle: 'Plantillas disponibles para uso en casos' },
  paralegal: { title: 'Plantillas de Documentos', subtitle: 'Formatos y plantillas de uso común' },
  secretario: { title: 'Plantillas Administrativas', subtitle: 'Formatos para gestión documental' },
  administrador: { title: 'Plantillas de Documentos', subtitle: 'Formatos disponibles para uso administrativo' },
  contador: { title: 'Sin Acceso', subtitle: 'No tienes permisos para ver plantillas' },
  recepcionista: { title: 'Sin Acceso', subtitle: 'No tienes permisos para ver plantillas' },
};

export default function Plantillas() {
  const { role, roleConfig, roleName } = useRole();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedPlantilla, setSelectedPlantilla] = useState<Plantilla | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [editingPlantilla, setEditingPlantilla] = useState<Plantilla | null>(null);
  const [toast, setToast] = useState<{message: string; type: 'success' | 'error'} | null>(null);
  
  // Datos mutables
  const [plantillasData, setPlantillasData] = useState<Plantilla[]>(initialPlantillasData);

  // Permisos según rol
  const permissions = useMemo(() => ROLE_ACCESS[role], [role]);

  // Filtrar plantillas
  const filteredPlantillas = useMemo(() => {
    return plantillasData.filter(p => {
      const matchesSearch = 
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [plantillasData, searchQuery, categoryFilter]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Handlers
  const handleDownload = (plantilla: Plantilla) => {
    showToast(`Descargando ${plantilla.title}...`);
    // Simular incremento de contador de uso
    setPlantillasData(prev => prev.map(p => 
      p.id === plantilla.id ? { ...p, usageCount: p.usageCount + 1 } : p
    ));
  };

  const handleDelete = () => {
    if (!editingPlantilla) return;
    setPlantillasData(prev => prev.filter(p => p.id !== editingPlantilla.id));
    if (selectedPlantilla?.id === editingPlantilla.id) {
      setSelectedPlantilla(null);
    }
    setActiveModal(null);
    setEditingPlantilla(null);
    showToast('Plantilla eliminada correctamente');
  };

  const handleDuplicate = (plantilla: Plantilla) => {
    const newPlantilla: Plantilla = {
      ...plantilla,
      id: `PLANT-${Date.now().toString().slice(-4)}`,
      title: `${plantilla.title} (Copia)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageCount: 0,
      createdByName: roleName,
    };
    setPlantillasData([newPlantilla, ...plantillasData]);
    showToast('Plantilla duplicada correctamente');
  };

  const openDeleteModal = (plantilla: Plantilla) => {
    setEditingPlantilla(plantilla);
    setActiveModal('delete');
  };

  const openEditModal = (plantilla: Plantilla) => {
    setEditingPlantilla(plantilla);
    setActiveModal('edit');
  };

  // Mensaje de acceso denegado
  const getRoleMessage = () => {
    const messages: Record<UserRole, { title: string; description: string; actions: string[] }> = {
      super_admin: {
        title: 'Gestión Completa de Plantillas',
        description: 'Puedes crear, editar, eliminar y gestionar todas las plantillas del sistema.',
        actions: ['Crear nuevas plantillas', 'Editar plantillas existentes', 'Eliminar plantillas', 'Gestionar categorías', 'Ver estadísticas de uso']
      },
      socio: {
        title: 'Gestión de Plantillas',
        description: 'Puedes crear, editar y gestionar las plantillas del bufete.',
        actions: ['Crear nuevas plantillas', 'Editar plantillas existentes', 'Eliminar plantillas', 'Organizar categorías', 'Ver uso de plantillas']
      },
      abogado_senior: {
        title: 'Uso de Plantillas',
        description: 'Puedes utilizar las plantillas disponibles para tus casos.',
        actions: ['Descargar plantillas', 'Ver variables disponibles', 'Generar documentos', 'Proponer nuevas plantillas']
      },
      abogado_junior: {
        title: 'Uso de Plantillas',
        description: 'Puedes utilizar las plantillas disponibles para tus casos.',
        actions: ['Descargar plantillas', 'Ver variables disponibles', 'Generar documentos', 'Usar formatos aprobados']
      },
      paralegal: {
        title: 'Uso de Plantillas',
        description: 'Puedes utilizar las plantillas para apoyo en casos.',
        actions: ['Descargar plantillas', 'Ver formatos disponibles', 'Generar documentos de apoyo']
      },
      secretario: {
        title: 'Uso de Plantillas',
        description: 'Puedes utilizar las plantillas administrativas y de correspondencia.',
        actions: ['Descargar plantillas administrativas', 'Usar formatos de correspondencia', 'Generar documentos']
      },
      administrador: {
        title: 'Uso de Plantillas',
        description: 'Puedes utilizar las plantillas para gestión administrativa.',
        actions: ['Descargar plantillas', 'Ver formatos administrativos', 'Generar documentos']
      },
      contador: {
        title: 'Sin Acceso a Plantillas',
        description: 'Tu rol no tiene acceso al módulo de plantillas de documentos.',
        actions: ['Accede a Contabilidad', 'Revisa facturación', 'Genera reportes fiscales']
      },
      recepcionista: {
        title: 'Sin Acceso a Plantillas',
        description: 'Tu rol no tiene acceso al módulo de plantillas de documentos.',
        actions: ['Gestiona citas', 'Atiende llamadas', 'Actualiza contactos']
      },
    };
    return messages[role] || messages.recepcionista;
  };

  // Si no tiene acceso
  if (!permissions.canView) {
    const message = getRoleMessage();
    return (
      <AppLayout title="Plantillas de Documentos" subtitle="Acceso restringido">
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

  const { title, subtitle } = ROLE_TITLES[role];

  const headerActions = (
    <>
      <button 
        onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
        className="hidden sm:flex items-center gap-2 px-4 py-2 bg-slate-800 text-white font-medium rounded-xl hover:bg-slate-700 transition-colors border border-slate-700"
      >
        {viewMode === 'grid' ? (
          <>
            <ClipboardList className="w-4 h-4" />
            <span className="hidden lg:inline">Lista</span>
          </>
        ) : (
          <>
            <LayoutTemplate className="w-4 h-4" />
            <span className="hidden lg:inline">Cuadrícula</span>
          </>
        )}
      </button>
      {permissions.canCreate && (
        <button 
          onClick={() => setActiveModal('create')}
          className="hidden sm:flex items-center gap-2 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden lg:inline">Nueva Plantilla</span>
        </button>
      )}
    </>
  );

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'FileSignature': return FileSignature;
      case 'Gavel': return Gavel;
      case 'ClipboardList': return ClipboardList;
      case 'Mail': return Mail;
      case 'Building': return Building;
      default: return FileText;
    }
  };

  // Icono según rol
  const getRoleIcon = () => {
    switch (role) {
      case 'super_admin':
      case 'socio':
        return <Crown className="w-5 h-5" />;
      case 'abogado_senior':
      case 'abogado_junior':
        return <Gavel className="w-5 h-5" />;
      default:
        return <Users className="w-5 h-5" />;
    }
  };

  return (
    <AppLayout 
      title={title}
      subtitle={`${filteredPlantillas.length} plantillas disponibles${subtitle ? ` · ${subtitle}` : ''}`}
      headerActions={headerActions}
    >
      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        {/* Info del rol */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-6 p-4 bg-slate-900/40 border border-slate-800 rounded-xl"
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

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          {categoriasPlantillas.map((cat) => {
            const Icon = getCategoryIcon(cat.icon);
            return (
              <motion.button
                key={cat.id}
                onClick={() => setCategoryFilter(categoryFilter === cat.id ? 'all' : cat.id)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 text-left rounded-xl border transition-colors ${
                  categoryFilter === cat.id
                    ? 'bg-amber-500/10 border-amber-500/50'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    categoryFilter === cat.id ? 'bg-amber-500/20' : 'bg-slate-800'
                  }`}>
                    <Icon className={`w-5 h-5 ${categoryFilter === cat.id ? 'text-amber-400' : 'text-slate-400'}`} />
                  </div>
                  <span className={`text-2xl font-bold ${categoryFilter === cat.id ? 'text-amber-400' : 'text-white'}`}>
                    {cat.count}
                  </span>
                </div>
                <p className={`text-sm ${categoryFilter === cat.id ? 'text-amber-200' : 'text-slate-400'}`}>
                  {cat.name}
                </p>
              </motion.button>
            );
          })}
        </div>

        {/* Search and Filters */}
        <div className="mb-6 flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="text"
              placeholder="Buscar plantillas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors"
            >
              <option value="all">Todas las categorías</option>
              {categoriasPlantillas.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Content */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPlantillas.map((plantilla, index) => (
              <motion.div
                key={plantilla.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl hover:border-amber-500/30 transition-colors group cursor-pointer"
                onClick={() => setSelectedPlantilla(plantilla)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    plantilla.type === 'word' ? 'bg-blue-500/10' :
                    plantilla.type === 'excel' ? 'bg-emerald-500/10' :
                    'bg-red-500/10'
                  }`}>
                    {plantilla.type === 'word' ? <FileText className="w-6 h-6 text-blue-400" /> :
                     plantilla.type === 'excel' ? <FileSpreadsheet className="w-6 h-6 text-emerald-400" /> :
                     <File className="w-6 h-6 text-red-400" />}
                  </div>
                  <div className="flex gap-2">
                    {plantilla.usageCount > 50 && (
                      <span className="px-2 py-1 bg-amber-500/10 text-amber-400 rounded-full text-xs">
                        Popular
                      </span>
                    )}
                    {permissions.canEdit && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); openEditModal(plantilla); }}
                        className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="font-semibold text-white mb-2 group-hover:text-amber-500 transition-colors">
                  {plantilla.title}
                </h3>
                <p className="text-sm text-slate-400 line-clamp-2 mb-4">
                  {plantilla.description}
                </p>

                <div className="flex items-center gap-2 mb-4">
                  <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getCategoryColor(plantilla.category)}`}>
                    {getCategoryText(plantilla.category)}
                  </span>
                  <span className="text-xs text-slate-500">{plantilla.size}</span>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Download className="w-4 h-4" />
                    {plantilla.usageCount} usos
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setSelectedPlantilla(plantilla); }}
                      className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors"
                      title="Ver detalles"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDownload(plantilla); }}
                      className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/10 rounded-lg transition-colors"
                      title="Descargar"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    {permissions.canCreate && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDuplicate(plantilla); }}
                        className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors"
                        title="Duplicar"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    )}
                    {permissions.canDelete && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); openDeleteModal(plantilla); }}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80">
                  <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Plantilla</th>
                  <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Categoría</th>
                  <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Tipo</th>
                  <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Usos</th>
                  <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredPlantillas.map((plantilla, index) => (
                  <motion.tr 
                    key={plantilla.id} 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        {plantilla.type === 'word' ? <FileText className="w-5 h-5 text-blue-400" /> :
                         plantilla.type === 'excel' ? <FileSpreadsheet className="w-5 h-5 text-emerald-400" /> :
                         <File className="w-5 h-5 text-red-400" />}
                        <div>
                          <p className="text-sm font-medium text-white">{plantilla.title}</p>
                          <p className="text-xs text-slate-500 line-clamp-1">{plantilla.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getCategoryColor(plantilla.category)}`}>
                        {getCategoryText(plantilla.category)}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-sm text-slate-300 uppercase">{plantilla.type}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-sm text-slate-300">{plantilla.usageCount}</span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setSelectedPlantilla(plantilla)}
                          className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors"
                          title="Ver detalles"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDownload(plantilla)}
                          className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/10 rounded-lg transition-colors"
                          title="Descargar"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        {permissions.canEdit && (
                          <button 
                            onClick={() => openEditModal(plantilla)}
                            className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors"
                            title="Editar"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                        {permissions.canDelete && (
                          <button 
                            onClick={() => openDeleteModal(plantilla)}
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
        )}

        {filteredPlantillas.length === 0 && (
          <div className="p-12 text-center">
            <LayoutTemplate className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No se encontraron plantillas</p>
          </div>
        )}

        {/* Modal de Detalle */}
        {selectedPlantilla && (
          <PlantillaModal 
            plantilla={selectedPlantilla} 
            onClose={() => setSelectedPlantilla(null)} 
            permissions={permissions}
            onDownload={() => handleDownload(selectedPlantilla)}
            onDuplicate={() => handleDuplicate(selectedPlantilla)}
            onDelete={() => openDeleteModal(selectedPlantilla)}
          />
        )}

        {/* Modal Confirmar Eliminación */}
        <AnimatePresence>
          {activeModal === 'delete' && editingPlantilla && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => { setActiveModal(null); setEditingPlantilla(null); }}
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
                    <h3 className="text-lg font-bold text-white">Eliminar Plantilla</h3>
                    <p className="text-sm text-slate-400">Esta acción no se puede deshacer</p>
                  </div>
                </div>
                
                <p className="text-slate-300 mb-6">
                  ¿Estás seguro de que deseas eliminar la plantilla <strong className="text-white">{editingPlantilla.title}</strong>?
                </p>

                <div className="flex justify-end gap-3">
                  <button 
                    onClick={() => { setActiveModal(null); setEditingPlantilla(null); }}
                    className="px-4 py-2 text-slate-300 hover:text-white transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={handleDelete}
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
                toast.type === 'success' ? 'bg-emerald-500 text-slate-950' : 'bg-red-500 text-white'
              }`}
            >
              {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              <span className="font-medium">{toast.message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </AppLayout>
  );
}

interface PlantillaModalProps {
  plantilla: Plantilla;
  onClose: () => void;
  permissions: { canCreate: boolean; canDelete: boolean };
  onDownload: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

function PlantillaModal({ plantilla, onClose, permissions, onDownload, onDuplicate, onDelete }: PlantillaModalProps) {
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
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
              plantilla.type === 'word' ? 'bg-blue-500/10' :
              plantilla.type === 'excel' ? 'bg-emerald-500/10' :
              'bg-red-500/10'
            }`}>
              {plantilla.type === 'word' ? <FileText className="w-8 h-8 text-blue-400" /> :
               plantilla.type === 'excel' ? <FileSpreadsheet className="w-8 h-8 text-emerald-400" /> :
               <File className="w-8 h-8 text-red-400" />}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{plantilla.title}</h2>
              <p className="text-slate-400">{plantilla.id}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getCategoryColor(plantilla.category)}`}>
                  {getCategoryText(plantilla.category)}
                </span>
                <span className="text-xs text-slate-500">{plantilla.size}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-2">Descripción</h3>
            <p className="text-slate-300">{plantilla.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Creado por</p>
              <p className="text-white font-medium">{plantilla.createdByName}</p>
              <p className="text-xs text-slate-500">{new Date(plantilla.createdAt).toLocaleDateString('es-ES')}</p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Última actualización</p>
              <p className="text-white font-medium">{new Date(plantilla.updatedAt).toLocaleDateString('es-ES')}</p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Veces utilizado</p>
              <p className="text-2xl font-bold text-white">{plantilla.usageCount}</p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Variables</p>
              <p className="text-2xl font-bold text-white">{plantilla.variables.length}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-2">Etiquetas</h3>
            <div className="flex flex-wrap gap-2">
              {plantilla.tags.map((tag, i) => (
                <span key={i} className="px-3 py-1 bg-slate-800 text-slate-300 rounded-full text-sm">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-2">Variables disponibles</h3>
            <div className="space-y-2">
              {plantilla.variables.map((variable, i) => (
                <div key={i} className="p-3 bg-slate-800/50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <code className="text-amber-400 text-sm">{`{{${variable.name}}}`}</code>
                    {variable.required && (
                      <span className="text-xs text-red-400">Requerido</span>
                    )}
                  </div>
                  <p className="text-sm text-slate-400 mt-1">{variable.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-slate-800 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-slate-300 hover:text-white transition-colors">
            Cerrar
          </button>
          {permissions.canCreate && (
            <button 
              onClick={() => { onDuplicate(); onClose(); }}
              className="px-4 py-2 bg-slate-800 text-white font-medium rounded-xl hover:bg-slate-700 transition-colors flex items-center gap-2"
            >
              <Copy className="w-4 h-4" />
              Duplicar
            </button>
          )}
          <button 
            onClick={() => { onDownload(); onClose(); }}
            className="px-4 py-2 bg-emerald-500 text-slate-950 font-medium rounded-xl hover:bg-emerald-400 transition-colors flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Descargar
          </button>
          {permissions.canDelete && (
            <button 
              onClick={() => { onDelete(); onClose(); }}
              className="px-4 py-2 bg-red-500 text-white font-medium rounded-xl hover:bg-red-400 transition-colors flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Eliminar
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
