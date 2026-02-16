import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, ChevronLeft, ChevronRight, Clock, MapPin, Calendar, 
  AlertTriangle, CheckCircle2, Users, Briefcase, Gavel, 
  FileText, Building2, UserCircle, Filter, X, Save, Trash2
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { eventosData, diasSemana, meses, getEventTypeColor, type EventoCalendario } from '@/data/calendarioData';
import { useRole } from '@/hooks/useRole';
import type { UserRole } from '@/types/roles';

// ============================================
// DATOS SIMULADOS POR ROL
// ============================================

// Eventos específicos por rol (simulación)
const getEventosPorRol = (role: UserRole): EventoCalendario[] => {
  const baseEventos = [...eventosData];
  
  switch (role) {
    case 'super_admin':
    case 'socio':
      // Todos los eventos + eventos adicionales de gestión
      return [
        ...baseEventos,
        {
          id: 'ev-sa-1',
          title: 'Reunión de Socios',
          date: '2026-02-15',
          time: '09:00',
          type: 'reunion',
          caseTitle: 'Bufete - Administración',
          location: 'Sala de Juntas Principal',
          urgent: false,
          completed: false,
          duration: '2 horas'
        },
        {
          id: 'ev-sa-2',
          title: 'Revisión de Desempeño Trimestral',
          date: '2026-02-20',
          time: '14:00',
          type: 'reunion',
          caseTitle: 'RRHH - Evaluaciones',
          location: 'Oficina del Director',
          urgent: false,
          completed: false,
          duration: '3 horas'
        }
      ];
    
    case 'abogado_senior':
      // Eventos propios + supervisión
      return baseEventos.filter(e => 
        e.caseTitle.includes('López') || 
        e.caseTitle.includes('Martínez') ||
        e.caseTitle.includes('Corporación') ||
        e.type === 'reunion'
      );
    
    case 'abogado_junior':
      // Solo eventos asignados al junior
      return baseEventos.filter(e => 
        e.caseTitle.includes('Gómez') || 
        e.caseTitle.includes('López') ||
        e.caseTitle.includes('Industrias')
      );
    
    case 'paralegal':
      // Diligencias y trámites
      return baseEventos.filter(e => 
        e.type === 'plazo' || 
        e.type === 'vista' ||
        e.title.includes('diligencia') ||
        e.title.includes('trámite')
      );
    
    case 'secretario':
    case 'recepcionista':
      // Citas programadas y disponibilidad
      return baseEventos.filter(e => 
        e.type === 'reunion' || 
        e.title.includes('cita') ||
        e.title.includes('audiencia')
      );
    
    case 'administrador':
      // Eventos administrativos
      return [
        ...baseEventos.filter(e => e.type === 'reunion'),
        {
          id: 'ev-adm-1',
          title: 'Vencimiento Contrato Proveedor',
          date: '2026-02-28',
          time: '00:00',
          type: 'plazo',
          caseTitle: 'Administración - Proveedores',
          location: 'Sistema',
          urgent: true,
          completed: false
        },
        {
          id: 'ev-adm-2',
          title: 'Reunión de Personal',
          date: '2026-02-14',
          time: '10:00',
          type: 'reunion',
          caseTitle: 'Administración - RRHH',
          location: 'Sala de Capacitación',
          urgent: false,
          completed: false
        }
      ];
    
    case 'contador':
      // Sin acceso al calendario según PAGINAS_POR_ROL.md
      return [];
    
    default:
      return baseEventos;
  }
};

// Configuración de vistas por rol
const getConfigPorRol = (role: UserRole) => {
  const configs: Record<UserRole, {
    title: string;
    subtitle: string;
    puedeCrear: boolean;
    puedeEditarTodos: boolean;
    puedeVerTodos: boolean;
    vistaDefault: 'month' | 'week' | 'day';
    mostrarFiltros: boolean;
    mostrarLeyendaCompleta: boolean;
    mensajeBienvenida: string;
  }> = {
    super_admin: {
      title: 'Calendario del Bufete',
      subtitle: 'Vista completa de todos los eventos',
      puedeCrear: true,
      puedeEditarTodos: true,
      puedeVerTodos: true,
      vistaDefault: 'month',
      mostrarFiltros: true,
      mostrarLeyendaCompleta: true,
      mensajeBienvenida: 'Calendario completo del bufete'
    },
    socio: {
      title: 'Calendario General',
      subtitle: 'Agenda completa del bufete',
      puedeCrear: true,
      puedeEditarTodos: true,
      puedeVerTodos: true,
      vistaDefault: 'month',
      mostrarFiltros: true,
      mostrarLeyendaCompleta: true,
      mensajeBienvenida: 'Vista general de todas las actividades'
    },
    abogado_senior: {
      title: 'Mi Calendario',
      subtitle: 'Tus audiencias, citas y reuniones',
      puedeCrear: true,
      puedeEditarTodos: false,
      puedeVerTodos: false,
      vistaDefault: 'week',
      mostrarFiltros: true,
      mostrarLeyendaCompleta: true,
      mensajeBienvenida: 'Gestiona tu agenda y supervisa tus casos'
    },
    abogado_junior: {
      title: 'Mi Calendario',
      subtitle: 'Tus audiencias y citas asignadas',
      puedeCrear: true,
      puedeEditarTodos: false,
      puedeVerTodos: false,
      vistaDefault: 'week',
      mostrarFiltros: false,
      mostrarLeyendaCompleta: true,
      mensajeBienvenida: 'Revisa tus actividades programadas'
    },
    paralegal: {
      title: 'Calendario de Diligencias',
      subtitle: 'Trámites y diligencias programadas',
      puedeCrear: false,
      puedeEditarTodos: false,
      puedeVerTodos: false,
      vistaDefault: 'week',
      mostrarFiltros: false,
      mostrarLeyendaCompleta: false,
      mensajeBienvenida: 'Tus diligencias y trámites asignados'
    },
    secretario: {
      title: 'Agenda General',
      subtitle: 'Calendario para programación de citas',
      puedeCrear: true,
      puedeEditarTodos: false,
      puedeVerTodos: true,
      vistaDefault: 'week',
      mostrarFiltros: true,
      mostrarLeyendaCompleta: false,
      mensajeBienvenida: 'Verifica disponibilidad para agendar'
    },
    recepcionista: {
      title: 'Agenda de Citas',
      subtitle: 'Calendario de disponibilidad',
      puedeCrear: false,
      puedeEditarTodos: false,
      puedeVerTodos: true,
      vistaDefault: 'week',
      mostrarFiltros: false,
      mostrarLeyendaCompleta: false,
      mensajeBienvenida: 'Consulta disponibilidad para citas'
    },
    administrador: {
      title: 'Calendario Administrativo',
      subtitle: 'Eventos y reuniones del bufete',
      puedeCrear: true,
      puedeEditarTodos: false,
      puedeVerTodos: false,
      vistaDefault: 'month',
      mostrarFiltros: true,
      mostrarLeyendaCompleta: false,
      mensajeBienvenida: 'Gestión de eventos administrativos'
    },
    contador: {
      title: 'Sin Acceso',
      subtitle: 'No tienes permisos para ver el calendario',
      puedeCrear: false,
      puedeEditarTodos: false,
      puedeVerTodos: false,
      vistaDefault: 'month',
      mostrarFiltros: false,
      mostrarLeyendaCompleta: false,
      mensajeBienvenida: 'Contacta al administrador si necesitas acceso'
    }
  };
  
  return configs[role] || configs.abogado_junior;
};

// Componente para acceso denegado
const AccesoDenegado = () => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] p-8">
    <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mb-6">
      <Calendar className="w-12 h-12 text-slate-500" />
    </div>
    <h2 className="text-2xl font-bold text-white mb-2">Acceso Restringido</h2>
    <p className="text-slate-400 text-center max-w-md">
      Tu rol no tiene permisos para acceder al calendario. 
      Si necesitas ver información de eventos, contacta a tu supervisor.
    </p>
  </div>
);

// Componente de filtros por abogado (solo para roles con acceso completo)
const FiltrosAbogados = ({ 
  selectedAbogado, 
  onSelectAbogado 
}: { 
  selectedAbogado: string; 
  onSelectAbogado: (id: string) => void;
}) => {
  const abogados = [
    { id: 'all', name: 'Todos', icon: Users },
    { id: 'carlos', name: 'Dr. Carlos Ramírez', icon: Gavel },
    { id: 'ana', name: 'Dra. Ana López', icon: Briefcase },
    { id: 'maria', name: 'Dra. María Gómez', icon: UserCircle },
    { id: 'juan', name: 'Dr. Juan Martínez', icon: FileText },
  ];

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2">
      <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
      {abogados.map((abogado) => (
        <button
          key={abogado.id}
          onClick={() => onSelectAbogado(abogado.id)}
          className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${
            selectedAbogado === abogado.id
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <abogado.icon className="w-3.5 h-3.5" />
          {abogado.name}
        </button>
      ))}
    </div>
  );
};

// ============================================
// MODAL DE EVENTO
// ============================================

interface EventoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (evento: Partial<EventoCalendario>) => void;
  onDelete?: (id: string) => void;
  evento: EventoCalendario | null;
  selectedDate: Date | null;
  config: ReturnType<typeof getConfigPorRol>;
}

const EventoModal = ({ isOpen, onClose, onSave, onDelete, evento, selectedDate, config }: EventoModalProps) => {
  const [formData, setFormData] = useState<Partial<EventoCalendario>>({
    title: '',
    date: selectedDate ? selectedDate.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    time: '09:00',
    type: 'reunion',
    caseTitle: '',
    location: '',
    urgent: false,
    completed: false,
    duration: '1 hora'
  });

  // Cargar datos del evento si estamos editando
  useState(() => {
    if (evento) {
      setFormData(evento);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  const tiposEvento = [
    { id: 'vista', label: 'Vista/Audiencia', color: 'bg-blue-500' },
    { id: 'plazo', label: 'Plazo', color: 'bg-red-500' },
    { id: 'reunion', label: 'Reunión', color: 'bg-purple-500' },
    { id: 'entrega', label: 'Entrega', color: 'bg-emerald-500' },
  ];

  const puedeEliminar = config.puedeEditarTodos || (config.puedeCrear && evento && !config.puedeVerTodos);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 m-auto w-full max-w-lg h-fit max-h-[90vh] overflow-y-auto bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">
                {evento ? 'Editar Evento' : 'Nuevo Evento'}
              </h2>
              <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Título</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                  placeholder="Ej: Audiencia de juicio"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Fecha</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Hora</label>
                  <input
                    type="time"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Tipo de evento</label>
                <div className="grid grid-cols-2 gap-2">
                  {tiposEvento.map((tipo) => (
                    <button
                      key={tipo.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, type: tipo.id as EventoCalendario['type'] })}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
                        formData.type === tipo.id
                          ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                          : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      <div className={`w-2 h-2 rounded-full ${tipo.color}`} />
                      {tipo.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Expediente/Caso</label>
                <input
                  type="text"
                  value={formData.caseTitle}
                  onChange={(e) => setFormData({ ...formData, caseTitle: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                  placeholder="Ej: EXP-2024-001"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Ubicación</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                  placeholder="Ej: Juzgado Civil 1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Duración</label>
                <select
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="30 minutos">30 minutos</option>
                  <option value="1 hora">1 hora</option>
                  <option value="2 horas">2 horas</option>
                  <option value="3 horas">3 horas</option>
                  <option value="Todo el día">Todo el día</option>
                </select>
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.urgent}
                    onChange={(e) => setFormData({ ...formData, urgent: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-amber-500"
                  />
                  <span className="text-sm text-slate-300">Marcar como urgente</span>
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                {evento && puedeEliminar && (
                  <button
                    type="button"
                    onClick={() => onDelete && onDelete(evento.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Eliminar
                  </button>
                )}
                <div className="flex-1" />
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-lg hover:bg-amber-400 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Guardar
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// ============================================
// COMPONENTE PRINCIPAL
// ============================================

export default function Calendario() {
  const { role, roleConfig } = useRole();
  const [currentDate, setCurrentDate] = useState(new Date(2026, 1, 11));
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date(2026, 1, 11));
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [selectedAbogado, setSelectedAbogado] = useState('all');
  
  // Estados para el modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventoCalendario | null>(null);
  const [eventos, setEventos] = useState<EventoCalendario[]>(eventosData);

  // Obtener configuración según el rol
  const config = useMemo(() => getConfigPorRol(role), [role]);
  
  // Obtener eventos según el rol
  const eventosDelRol = useMemo(() => getEventosPorRol(role), [role]);
  
  // Combinar eventos base con los creados por el usuario
  const allEventos = useMemo(() => {
    return [...eventosDelRol, ...eventos.filter(e => !eventosDelRol.find(ed => ed.id === e.id))];
  }, [eventosDelRol, eventos]);
  
  // Filtrar eventos por abogado seleccionado (solo si tiene permisos)
  const eventosFiltrados = useMemo(() => {
    const baseEventos = allEventos;
    if (selectedAbogado === 'all' || !config.puedeVerTodos) {
      return baseEventos;
    }
    // Simulación de filtrado por abogado
    return baseEventos.filter(e => {
      if (selectedAbogado === 'carlos') return e.caseTitle.includes('Industrias') || e.caseTitle.includes('Corporación');
      if (selectedAbogado === 'ana') return e.caseTitle.includes('López') || e.caseTitle.includes('Martínez');
      if (selectedAbogado === 'maria') return e.caseTitle.includes('Gómez') || e.caseTitle.includes('López');
      if (selectedAbogado === 'juan') return e.caseTitle.includes('Martínez') || e.caseTitle.includes('Tech');
      return true;
    });
  }, [allEventos, selectedAbogado, config.puedeVerTodos]);
  
  // Funciones CRUD
  const handleCreateEvent = () => {
    setEditingEvent(null);
    setIsModalOpen(true);
  };
  
  const handleEditEvent = (evento: EventoCalendario) => {
    if (!config.puedeEditarTodos && !config.puedeCrear) return;
    setEditingEvent(evento);
    setIsModalOpen(true);
  };
  
  const handleSaveEvent = (eventoData: Partial<EventoCalendario>) => {
    if (editingEvent) {
      // Editar evento existente
      setEventos(prev => prev.map(e => 
        e.id === editingEvent.id ? { ...e, ...eventoData } as EventoCalendario : e
      ));
    } else {
      // Crear nuevo evento
      const newEvent: EventoCalendario = {
        id: `ev-${Date.now()}`,
        title: eventoData.title || 'Nuevo Evento',
        date: eventoData.date || new Date().toISOString().split('T')[0],
        time: eventoData.time || '09:00',
        type: eventoData.type || 'reunion',
        caseTitle: eventoData.caseTitle || '',
        location: eventoData.location || '',
        urgent: eventoData.urgent || false,
        completed: false,
        duration: eventoData.duration || '1 hora'
      };
      setEventos(prev => [...prev, newEvent]);
    }
  };
  
  const handleDeleteEvent = (id: string) => {
    setEventos(prev => prev.filter(e => e.id !== id));
    setIsModalOpen(false);
    setEditingEvent(null);
  };

  // Si es contador, mostrar acceso denegado
  if (role === 'contador') {
    return (
      <AppLayout title={config.title} subtitle={config.subtitle}>
        <AccesoDenegado />
      </AppLayout>
    );
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
    
    const days: { date: number; currentMonth: boolean; fullDate: Date }[] = [];
    
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDay - 1; i >= 0; i--) {
      days.push({
        date: prevMonthLastDay - i,
        currentMonth: false,
        fullDate: new Date(year, month - 1, prevMonthLastDay - i)
      });
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        date: i,
        currentMonth: true,
        fullDate: new Date(year, month, i)
      });
    }
    
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({
        date: i,
        currentMonth: false,
        fullDate: new Date(year, month + 1, i)
      });
    }
    
    return days;
  };

  const calendarDays = getDaysInMonth(currentDate);

  const getEventsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return eventosFiltrados.filter(e => e.date === dateStr);
  };

  const selectedDateEvents = selectedDate ? getEventsForDate(selectedDate) : [];

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const goToToday = () => {
    const today = new Date(2026, 1, 11);
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const isToday = (date: Date) => {
    const today = new Date(2026, 1, 11);
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date: Date) => {
    return selectedDate?.toDateString() === date.toDateString();
  };

  const headerActions = config.puedeCrear ? (
    <button 
      onClick={handleCreateEvent}
      className="hidden sm:flex items-center gap-2 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors"
    >
      <Plus className="w-4 h-4" />
      <span className="hidden lg:inline">
        {role === 'secretario' || role === 'recepcionista' ? 'Nueva Cita' : 'Nuevo Evento'}
      </span>
    </button>
  ) : null;

  return (
    <AppLayout 
      title={config.title}
      subtitle={config.subtitle}
      headerActions={headerActions}
    >
      {/* Mensaje de bienvenida según rol */}
      <div className={`mx-6 lg:mx-8 mb-4 p-4 rounded-xl border ${roleConfig.bgColor} ${roleConfig.textColor.replace('text-', 'border-').replace('400', '500/20')}`}>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg bg-slate-900/50`}>
            <Calendar className={`w-5 h-5 ${roleConfig.textColor}`} />
          </div>
          <div>
            <p className={`font-medium ${roleConfig.textColor}`}>{config.mensajeBienvenida}</p>
            <p className="text-sm text-slate-400">
              {role === 'super_admin' && 'Tienes acceso completo a todas las agendas'}
              {role === 'socio' && 'Puedes ver y gestionar todos los eventos del bufete'}
              {role === 'abogado_senior' && 'Visualiza tu agenda y la de los casos bajo tu supervisión'}
              {role === 'abogado_junior' && 'Consulta tus audiencias y actividades asignadas'}
              {role === 'paralegal' && 'Revisa las diligencias y trámites de tus casos'}
              {role === 'secretario' && 'Gestiona la agenda y disponibilidad del bufete'}
              {role === 'recepcionista' && 'Consulta disponibilidad para programar citas'}
              {role === 'administrador' && 'Gestiona eventos administrativos y reuniones'}
            </p>
          </div>
        </div>
      </div>

      {/* Filtros por abogado (solo para roles con acceso completo) */}
      {config.mostrarFiltros && config.puedeVerTodos && (
        <div className="mx-6 lg:mx-8 mb-4">
          <FiltrosAbogados 
            selectedAbogado={selectedAbogado} 
            onSelectAbogado={setSelectedAbogado} 
          />
        </div>
      )}

      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="xl:col-span-2 space-y-6">
            {/* Calendar Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <h2 className="text-2xl font-bold text-white">
                  {meses[currentDate.getMonth()]} {currentDate.getFullYear()}
                </h2>
                <div className="flex items-center gap-1">
                  <button onClick={prevMonth} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button onClick={nextMonth} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button 
                  onClick={goToToday}
                  className="px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                  Hoy
                </button>
                <div className="flex p-1 bg-slate-900 border border-slate-800 rounded-lg">
                  {(['month', 'week', 'day'] as const).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setViewMode(mode)}
                      className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                        viewMode === mode
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {mode === 'month' ? 'Mes' : mode === 'week' ? 'Semana' : 'Día'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="grid grid-cols-7 border-b border-slate-800">
                {diasSemana.map((day) => (
                  <div key={day} className="py-3 text-center text-sm font-medium text-slate-400">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7">
                {calendarDays.map((day, index) => {
                  const dayEvents = getEventsForDate(day.fullDate);
                  return (
                    <button
                      key={index}
                      onClick={() => setSelectedDate(day.fullDate)}
                      className={`min-h-[100px] p-2 border-b border-r border-slate-800/50 text-left transition-colors ${
                        !day.currentMonth ? 'bg-slate-900/30' : 'hover:bg-slate-800/30'
                      } ${isSelected(day.fullDate) ? 'bg-amber-500/10 border-amber-500/30' : ''}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-sm font-medium ${
                          isToday(day.fullDate) 
                            ? 'w-7 h-7 bg-amber-500 text-slate-950 rounded-full flex items-center justify-center' 
                            : day.currentMonth 
                              ? 'text-white' 
                              : 'text-slate-600'
                        }`}>
                          {day.date}
                        </span>
                        {dayEvents.length > 0 && (
                          <span className="text-xs text-slate-500">{dayEvents.length}</span>
                        )}
                      </div>
                      <div className="space-y-1">
                        {dayEvents.slice(0, 3).map((event) => (
                          <div
                            key={event.id}
                            className={`px-2 py-1 rounded text-[10px] truncate text-white ${getEventTypeColor(event.type)}`}
                          >
                            {event.time} {event.title}
                          </div>
                        ))}
                        {dayEvents.length > 3 && (
                          <div className="px-2 py-1 text-[10px] text-slate-400">
                            +{dayEvents.length - 3} más
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Legend - Adaptada según el rol */}
            {config.mostrarLeyendaCompleta ? (
              <div className="flex flex-wrap items-center gap-4">
                {[
                  { label: 'Vista', color: 'bg-blue-500' },
                  { label: 'Plazo', color: 'bg-red-500' },
                  { label: 'Reunión', color: 'bg-purple-500' },
                  { label: 'Entrega', color: 'bg-emerald-500' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${item.color}`} />
                    <span className="text-sm text-slate-400">{item.label}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-4">
                {[
                  { label: 'Plazo', color: 'bg-red-500' },
                  { label: 'Reunión', color: 'bg-purple-500' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${item.color}`} />
                    <span className="text-sm text-slate-400">{item.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    {selectedDate ? selectedDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Selecciona una fecha'}
                  </h3>
                  <p className="text-sm text-slate-400">
                    {selectedDateEvents.length} eventos programados
                  </p>
                </div>
                {config.puedeCrear && (
                  <button 
                    onClick={handleCreateEvent}
                    className="p-2 bg-amber-500 text-slate-950 rounded-lg hover:bg-amber-400 transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {selectedDateEvents.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                    <p className="text-slate-400">No hay eventos para este día</p>
                    {config.puedeCrear && (
                      <button 
                        onClick={handleCreateEvent}
                        className="mt-3 text-sm text-amber-500 hover:text-amber-400"
                      >
                        + Crear nuevo evento
                      </button>
                    )}
                  </div>
                ) : (
                  selectedDateEvents.map((event, index) => (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`p-4 rounded-xl border transition-all cursor-pointer ${
                        event.urgent 
                          ? 'bg-red-500/5 border-red-500/20 hover:border-red-500/40' 
                          : event.completed
                            ? 'bg-slate-800/30 border-slate-800 opacity-60'
                            : 'bg-slate-800/50 border-slate-800 hover:border-amber-500/30'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-2 h-2 rounded-full mt-2 ${getEventTypeColor(event.type)}`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className={`text-sm font-medium truncate ${event.completed ? 'text-slate-500 line-through' : 'text-white'}`}>
                              {event.title}
                            </p>
                            {event.urgent && !event.completed && (
                              <span className="px-1.5 py-0.5 bg-red-500/20 text-red-500 text-[10px] font-bold rounded uppercase">Urgente</span>
                            )}
                            {event.completed && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-1">{event.caseTitle}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {event.time}{event.duration && ` (${event.duration})`}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {event.location}
                            </span>
                          </div>
                        </div>
                        {(config.puedeEditarTodos || (config.puedeCrear && !config.puedeVerTodos)) && (
                          <button 
                            onClick={() => handleEditEvent(event)}
                            className="p-1 text-slate-500 hover:text-white"
                          >
                            <span className="sr-only">Editar</span>
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* Upcoming Deadlines - Solo para roles relevantes */}
            {(role === 'super_admin' || role === 'socio' || role === 'abogado_senior' || 
              role === 'abogado_junior' || role === 'paralegal' || role === 'administrador') && (
              <div className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 border border-amber-500/20 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  {role === 'administrador' 
                    ? 'Vencimientos Administrativos' 
                    : role === 'paralegal'
                      ? 'Plazos de Diligencias'
                      : 'Próximos Plazos Críticos'}
                </h3>
                <div className="space-y-3">
                  {eventosFiltrados
                    .filter(e => e.urgent && !e.completed)
                    .slice(0, 3)
                    .map((event) => (
                      <div key={event.id} className="flex items-center gap-3 p-3 bg-slate-900/60 rounded-lg">
                        <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Clock className="w-5 h-5 text-red-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">{event.title}</p>
                          <p className="text-xs text-slate-500">
                            {new Date(event.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })} • {event.time}
                          </p>
                        </div>
                      </div>
                    ))}
                  {eventosFiltrados.filter(e => e.urgent && !e.completed).length === 0 && (
                    <p className="text-sm text-slate-500 text-center py-4">
                      No hay plazos críticos pendientes
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Panel adicional para Secretario/Recepcionista - Disponibilidad */}
            {(role === 'secretario' || role === 'recepcionista') && (
              <div className="bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border border-emerald-500/20 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-emerald-500" />
                  Salas Disponibles
                </h3>
                <div className="space-y-2">
                  {[
                    { name: 'Sala de Juntas Principal', status: 'available', time: 'Todo el día' },
                    { name: 'Sala de Reuniones A', status: 'busy', time: '14:00 - 16:00' },
                    { name: 'Sala de Capacitación', status: 'available', time: 'Todo el día' },
                  ].map((sala, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-900/60 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${sala.status === 'available' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                        <span className="text-sm text-white">{sala.name}</span>
                      </div>
                      <span className="text-xs text-slate-500">{sala.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Panel para Administrador - Reuniones del bufete */}
            {role === 'administrador' && (
              <div className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 border border-orange-500/20 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-orange-500" />
                  Reuniones Programadas
                </h3>
                <div className="space-y-3">
                  {eventosFiltrados
                    .filter(e => e.type === 'reunion')
                    .slice(0, 3)
                    .map((event) => (
                      <div key={event.id} className="flex items-center gap-3 p-3 bg-slate-900/60 rounded-lg">
                        <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Users className="w-5 h-5 text-orange-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">{event.title}</p>
                          <p className="text-xs text-slate-500">
                            {new Date(event.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })} • {event.location}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      
      {/* Modal de Crear/Editar Evento */}
      <EventoModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingEvent(null);
        }}
        onSave={handleSaveEvent}
        onDelete={handleDeleteEvent}
        evento={editingEvent}
        selectedDate={selectedDate}
        config={config}
      />
    </AppLayout>
  );
}
