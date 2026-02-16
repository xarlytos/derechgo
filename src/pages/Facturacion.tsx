import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Download, Eye, Edit3, Mail, X, ChevronLeft, ChevronRight, 
  Receipt, Wallet, PieChart, BarChart4, ArrowUpRight, ArrowDownRight, 
  BadgeEuro, Clock, AlertCircle, CheckCircle2, Zap, Target, Lock,
  Calculator, FileCheck, FileSpreadsheet, Printer, Send,
  Crown, UserCheck, Percent, RotateCcw, Ban, CheckCircle,
  FileText, Info
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { facturasData as initialFacturasData, monthlyData, byTypeData, byClientType, upcomingAlerts as initialAlerts, recentPayments as initialPayments, formatCurrency, getStatusColor, getStatusText } from '@/data/facturacionData';
import { useRole } from '@/hooks/useRole';
import type { UserRole } from '@/types/roles';

// Tipos
interface Factura {
  id: string;
  client: string;
  type: string;
  concept: string;
  amount: number;
  status: 'paid' | 'pending' | 'overdue' | 'cancelled' | 'stamped' | string;
  date: string;
  dueDate: string;
  method?: string;
  expedition?: string;
}

interface Alert {
  id: number;
  client: string;
  invoice: string;
  amount: number;
  daysLeft: number;
  type: string;
  reminded?: boolean;
}

type ModalType = 'view' | 'edit' | 'payment' | 'reminder' | 'cancel' | 'stamp' | 'report' | 'accountState' | 'creditNote' | null;

// Datos específicos por rol para contadores
const accountingData = {
  pendingReview: 12,
  pendingStamp: 5,
  monthlyRevenue: 45200,
  monthlyExpenses: 18500,
  vatPayable: 8900,
  annualTotal: 590200,
};

export default function Facturacion() {
  const { role, roleConfig } = useRole();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('overview');
  const [showNewInvoiceModal, setShowNewInvoiceModal] = useState(false);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Factura | null>(null);
  const [toast, setToast] = useState<{message: string; type: 'success' | 'info' | 'error'} | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  
  // Datos mutables
  const [facturasData, setFacturasData] = useState<Factura[]>(initialFacturasData as Factura[]);
  const [recentPayments, setRecentPayments] = useState(initialPayments);
  const [upcomingAlerts, setUpcomingAlerts] = useState<Alert[]>(initialAlerts as Alert[]);
  const [pendingStamps, setPendingStamps] = useState(5);
  
  // Form states para nueva factura
  const [newInvoiceForm, setNewInvoiceForm] = useState({
    client: '',
    concept: '',
    amount: '',
    dueDate: '',
    type: 'Empresa'
  });
  
  // Form states para pago
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    method: 'transfer',
    date: new Date().toISOString().split('T')[0]
  });

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const itemsPerPage = 5;

  // Determinar permisos según el rol
  const permissions = useMemo(() => {
    const moduleAccess = roleConfig.permissions.modules.facturacion;
    
    return {
      // Acceso a facturación
      hasAccess: moduleAccess !== 'none',
      canViewAll: moduleAccess === 'full' || moduleAccess === 'view',
      canViewOwn: moduleAccess === 'own',
      
      // Acciones sobre facturas
      canCreate: role === 'super_admin' || role === 'socio' || role === 'administrador',
      canEdit: role === 'super_admin' || role === 'socio' || role === 'administrador',
      canDelete: role === 'super_admin' || role === 'socio',
      canCancel: role === 'super_admin' || role === 'socio',
      canAuthorizeDiscounts: role === 'super_admin' || role === 'socio',
      
      // Gestión de cobranza
      canManageCollection: role === 'super_admin' || role === 'socio' || role === 'administrador',
      canRegisterPayments: role === 'super_admin' || role === 'socio' || role === 'administrador',
      canSendReminders: role === 'super_admin' || role === 'socio' || role === 'administrador',
      
      // Funciones contables
      canReviewAccounting: role === 'super_admin' || role === 'socio' || role === 'contador',
      canStampInvoices: role === 'super_admin' || role === 'contador',
      canGenerateTaxReports: role === 'super_admin' || role === 'contador',
      canValidateFiscal: role === 'super_admin' || role === 'contador',
      
      // Visualización de datos
      canViewFinancialDetails: roleConfig.permissions.canViewFinancialData,
      canViewAllClients: roleConfig.permissions.canViewAllClients,
      canEditFinancialData: roleConfig.permissions.canEditFinancialData,
    };
  }, [role, roleConfig]);

  // Filtrar datos según rol (simulación - en producción vendría del backend)
  const filteredFacturas = useMemo(() => {
    // Todos los roles con acceso ven todas las facturas (en producción se filtraría)
    return facturasData.filter(fact => {
      const matchesSearch = fact.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           fact.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           fact.concept.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || fact.status === statusFilter;
      const matchesType = typeFilter === 'all' || fact.type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [facturasData, searchQuery, statusFilter, typeFilter]);

  // Paginación
  const totalPages = Math.ceil(filteredFacturas.length / itemsPerPage);
  const paginatedFacturas = filteredFacturas.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Handlers
  const handleCreateInvoice = () => {
    if (!newInvoiceForm.client || !newInvoiceForm.concept || !newInvoiceForm.amount) {
      showToast('Por favor completa todos los campos', 'error');
      return;
    }
    
    const newInvoice: Factura = {
      id: `F-${Date.now().toString().slice(-6)}`,
      client: newInvoiceForm.client === 'other' ? 'Nuevo Cliente' : newInvoiceForm.client,
      type: newInvoiceForm.type,
      concept: newInvoiceForm.concept,
      amount: parseFloat(newInvoiceForm.amount),
      status: role === 'contador' ? 'stamped' : 'pending',
      date: new Date().toISOString().split('T')[0],
      dueDate: newInvoiceForm.dueDate || new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0]
    };
    
    setFacturasData([newInvoice, ...facturasData]);
    setNewInvoiceForm({ client: '', concept: '', amount: '', dueDate: '', type: 'Empresa' });
    setShowNewInvoiceModal(false);
    showToast(role === 'contador' ? 'Factura creada y timbrada correctamente' : 'Factura creada correctamente');
  };

  const handleRegisterPayment = () => {
    if (!selectedInvoice || !paymentForm.amount) {
      showToast('Por favor ingresa el monto', 'error');
      return;
    }
    
    setFacturasData(facturasData.map(f => 
      f.id === selectedInvoice.id ? { ...f, status: 'paid' as const } : f
    ));
    
    setRecentPayments([{
      id: Date.now(),
      client: selectedInvoice.client,
      amount: parseFloat(paymentForm.amount),
      date: paymentForm.date,
      method: paymentForm.method === 'transfer' ? 'Transferencia' : paymentForm.method === 'card' ? 'Tarjeta' : 'Efectivo'
    }, ...recentPayments]);
    
    setActiveModal(null);
    setSelectedInvoice(null);
    setPaymentForm({ amount: '', method: 'transfer', date: new Date().toISOString().split('T')[0] });
    showToast('Pago registrado correctamente');
  };

  const handleSendReminder = (alertId?: number) => {
    if (alertId) {
      setUpcomingAlerts(upcomingAlerts.map(a => a.id === alertId ? { ...a, reminded: true } : a));
    }
    showToast('Recordatorio enviado correctamente');
    setActiveModal(null);
  };

  const handleDownloadInvoice = (invoice: Factura) => {
    showToast(`Descargando factura ${invoice.id}...`, 'info');
    setTimeout(() => {
      showToast('Factura descargada correctamente');
    }, 1000);
  };

  const handleCancelInvoice = () => {
    if (!selectedInvoice) return;
    
    if (confirm(`¿Estás seguro de cancelar la factura ${selectedInvoice.id}?`)) {
      setFacturasData(facturasData.map(f => 
        f.id === selectedInvoice.id ? { ...f, status: 'cancelled' as const } : f
      ));
      setActiveModal(null);
      setSelectedInvoice(null);
      showToast('Factura cancelada correctamente');
    }
  };

  const handleStampInvoices = () => {
    const toStamp = facturasData.filter(f => f.status === 'pending').slice(0, pendingStamps);
    setFacturasData(facturasData.map(f => 
      toStamp.some(ts => ts.id === f.id) ? { ...f, status: 'stamped' as const } : f
    ));
    setPendingStamps(0);
    showToast(`${toStamp.length} facturas timbradas correctamente`);
  };

  const handleExport = () => {
    showToast('Exportando facturas a Excel...', 'info');
    setTimeout(() => {
      showToast('Facturas exportadas correctamente');
    }, 1500);
  };

  const handleQuickAction = (label: string) => {
    switch (label) {
      case 'Generar informe fiscal':
      case 'Generar reporte fiscal':
        showToast('Generando reporte fiscal...', 'info');
        setTimeout(() => showToast('Reporte generado y descargado'), 1500);
        break;
      case 'Enviar recordatorios':
        showToast('Enviando recordatorios a clientes con facturas pendientes...', 'info');
        setTimeout(() => showToast('Recordatorios enviados'), 1500);
        break;
      case 'Autorizar descuento':
        setActiveModal('creditNote');
        break;
      case 'Nota de crédito':
        setActiveModal('creditNote');
        break;
      case 'Ver proyección anual':
        setActiveTab('projections');
        break;
      case 'Generar estado de cuenta':
        setActiveModal('accountState');
        break;
      case 'Registrar pago':
        setActiveModal('payment');
        break;
      case 'Exportar cobranza':
        handleExport();
        break;
      case 'Programar seguimiento':
        showToast('Seguimiento programado para mañana', 'info');
        break;
      case 'Timbrar facturas pendientes':
        handleStampInvoices();
        break;
      case 'Validar IVA':
        showToast('Validando IVA de facturas pendientes...', 'info');
        setTimeout(() => showToast('Validación completada'), 1500);
        break;
      case 'Exportar para contabilidad':
        showToast('Exportando para sistema contable...', 'info');
        setTimeout(() => showToast('Exportación completada'), 1500);
        break;
      case 'Generar declaración':
        setActiveTab('tax');
        break;
      default:
        showToast(`Acción: ${label}`, 'info');
    }
  };

  // Calcular estadísticas según rol
  const stats = useMemo(() => {
    const totalPending = facturasData.filter(f => f.status === 'pending').reduce((acc, f) => acc + f.amount, 0);
    const totalOverdue = facturasData.filter(f => f.status === 'overdue').reduce((acc, f) => acc + f.amount, 0);
    const currentYearTotal = monthlyData.filter(m => m.current > 0).reduce((acc, m) => acc + m.current, 0);
    const previousYearTotal = monthlyData.reduce((acc, m) => acc + m.previous, 0);
    const growthRate = ((currentYearTotal - previousYearTotal) / previousYearTotal * 100).toFixed(1);

    switch (role) {
      case 'super_admin':
      case 'socio':
        return [
          { label: 'Facturado 2026', value: formatCurrency(currentYearTotal), change: `${Number(growthRate) > 0 ? '+' : ''}${growthRate}%`, trend: Number(growthRate) > 0 ? 'up' : 'down', icon: BadgeEuro, color: 'emerald', subtitle: 'vs año anterior' },
          { label: 'Pendiente Cobro', value: formatCurrency(totalPending), change: `${facturasData.filter(f => f.status === 'pending').length} facturas`, trend: 'up', icon: Clock, color: 'amber', subtitle: 'próximos 30 días' },
          { label: 'Vencido', value: formatCurrency(totalOverdue), change: `${facturasData.filter(f => f.status === 'overdue').length} facturas`, trend: 'down', icon: AlertCircle, color: 'red', subtitle: 'requieren acción' },
          { label: 'Previsión Anual', value: formatCurrency(580000), change: '85% del objetivo', trend: 'up', icon: Target, color: 'blue', subtitle: 'objetivo: €680,000' },
        ];
      
      case 'administrador':
        return [
          { label: 'Facturado Mes', value: formatCurrency(45200), change: '+8.5%', trend: 'up', icon: BadgeEuro, color: 'emerald', subtitle: 'vs mes anterior' },
          { label: 'Por Cobrar', value: formatCurrency(totalPending + totalOverdue), change: `${facturasData.filter(f => f.status === 'pending' || f.status === 'overdue').length} facturas`, trend: 'up', icon: Clock, color: 'amber', subtitle: 'gestión de cobranza' },
          { label: 'Cobrado Mes', value: formatCurrency(38500), change: '+12%', trend: 'up', icon: CheckCircle2, color: 'blue', subtitle: 'pagos recibidos' },
          { label: 'Alertas', value: '5', change: '2 vencen hoy', trend: 'down', icon: AlertCircle, color: 'red', subtitle: 'requieren atención' },
        ];
      
      case 'contador':
        return [
          { label: 'Ingresos Anuales', value: formatCurrency(accountingData.annualTotal), change: '+18.5%', trend: 'up', icon: BadgeEuro, color: 'emerald', subtitle: 'ejercicio fiscal' },
          { label: 'IVA a Pagar', value: formatCurrency(accountingData.vatPayable), change: 'Q4', trend: 'up', icon: Calculator, color: 'amber', subtitle: 'trimestre actual' },
          { label: 'Pend. Revisión', value: accountingData.pendingReview.toString(), change: `${accountingData.pendingStamp} por timbrar`, trend: 'down', icon: FileCheck, color: 'blue', subtitle: 'validación fiscal' },
          { label: 'Beneficio Neto', value: formatCurrency(accountingData.annualTotal - 215000), change: '63% margen', trend: 'up', icon: Target, color: 'purple', subtitle: 'vs gastos deducibles' },
        ];
      
      default:
        return [];
    }
  }, [role]);

  // Títulos y mensajes según rol
  const getPageInfo = () => {
    switch (role) {
      case 'super_admin':
        return { 
          title: 'Facturación y Cobranza', 
          subtitle: 'Gestión completa de ingresos',
          description: 'Control total de facturas, cobros y previsiones'
        };
      case 'socio':
        return { 
          title: 'Facturación Ejecutiva', 
          subtitle: 'Visión integral de ingresos',
          description: 'Supervisión financiera y autorización de descuentos'
        };
      case 'administrador':
        return { 
          title: 'Gestión de Cobranza', 
          subtitle: 'Administración de pagos y facturas',
          description: 'Gestión operativa de facturación y cobros'
        };
      case 'contador':
        return { 
          title: 'Facturación Contable', 
          subtitle: 'Validación fiscal y reportes',
          description: 'Revisión, timbrado y reportes fiscales'
        };
      default:
        return { 
          title: 'Facturación', 
          subtitle: 'Acceso restringido',
          description: ''
        };
    }
  };

  const pageInfo = getPageInfo();

  // Tabs disponibles según rol
  const availableTabs = useMemo(() => {
    const baseTabs = [
      { id: 'overview', label: 'Resumen', icon: BarChart4 },
      { id: 'invoices', label: 'Facturas', icon: Receipt },
    ];
    
    if (role === 'super_admin' || role === 'socio') {
      return [
        ...baseTabs,
        { id: 'payments', label: 'Cobros', icon: Wallet },
        { id: 'analytics', label: 'Análisis', icon: PieChart },
        { id: 'projections', label: 'Proyecciones', icon: Target },
      ];
    }
    
    if (role === 'administrador') {
      return [
        ...baseTabs,
        { id: 'payments', label: 'Cobros', icon: Wallet },
        { id: 'collection', label: 'Cobranza', icon: AlertCircle },
      ];
    }
    
    if (role === 'contador') {
      return [
        ...baseTabs,
        { id: 'accounting', label: 'Contabilidad', icon: Calculator },
        { id: 'tax', label: 'Fiscal', icon: FileCheck },
      ];
    }
    
    return baseTabs;
  }, [role]);

  // Icono según rol
  const getRoleIcon = () => {
    switch (role) {
      case 'super_admin':
      case 'socio':
        return <Crown className="w-5 h-5" />;
      case 'administrador':
        return <UserCheck className="w-5 h-5" />;
      case 'contador':
        return <Calculator className="w-5 h-5" />;
      default:
        return <Receipt className="w-5 h-5" />;
    }
  };

  // Mensaje según rol
  const getRoleMessage = () => {
    const messages: Record<UserRole, { title: string; description: string; actions: string[] }> = {
      super_admin: {
        title: 'Control Total de Facturación',
        description: 'Puedes crear, editar, cancelar facturas y autorizar descuentos.',
        actions: ['Crear y cancelar facturas', 'Autorizar descuentos', 'Generar notas de crédito', 'Ver proyecciones anuales']
      },
      socio: {
        title: 'Supervisión Financiera',
        description: 'Acceso a la gestión completa de ingresos y aprobaciones.',
        actions: ['Aprobar descuentos y modificaciones', 'Autorizar cancelaciones', 'Ver análisis financiero', 'Gestionar cotizaciones']
      },
      administrador: {
        title: 'Gestión Operativa de Cobranza',
        description: 'Administra pagos, envía recordatorios y gestiona cobros.',
        actions: ['Crear facturas y registrar pagos', 'Enviar recordatorios', 'Gestionar estados de cuenta', 'Dar seguimiento a cobranza']
      },
      contador: {
        title: 'Validación Contable y Fiscal',
        description: 'Revisa, timbra y genera reportes fiscales de facturación.',
        actions: ['Revisar y validar facturas', 'Timbrar facturas fiscales', 'Generar reportes fiscales', 'Registrar en contabilidad']
      },
      abogado_senior: {
        title: 'Sin Acceso a Facturación',
        description: 'Tu rol no tiene acceso al módulo de facturación.',
        actions: ['Consulta tus expedientes', 'Registra tiempo facturable', 'Ve tus informes personales']
      },
      abogado_junior: {
        title: 'Sin Acceso a Facturación',
        description: 'Tu rol no tiene acceso al módulo de facturación.',
        actions: ['Consulta tus casos asignados', 'Registra tu tiempo', 'Sube documentos de trabajo']
      },
      paralegal: {
        title: 'Sin Acceso a Facturación',
        description: 'Tu rol no tiene acceso al módulo de facturación.',
        actions: ['Colabora en expedientes', 'Actualiza trámites', 'Sube documentos']
      },
      secretario: {
        title: 'Sin Acceso a Facturación',
        description: 'Tu rol no tiene acceso al módulo de facturación.',
        actions: ['Gestiona documentación', 'Organiza archivos', 'Actualiza datos de clientes']
      },
      recepcionista: {
        title: 'Sin Acceso a Facturación',
        description: 'Tu rol no tiene acceso al módulo de facturación.',
        actions: ['Gestiona citas y agenda', 'Atiende llamadas', 'Actualiza contactos']
      },
    };

    return messages[role] || messages.recepcionista;
  };

  // Acciones rápidas según rol
  const getQuickActions = () => {
    switch (role) {
      case 'super_admin':
      case 'socio':
        return [
          { label: 'Generar informe fiscal', icon: FileSpreadsheet },
          { label: 'Enviar recordatorios', icon: Send },
          { label: 'Autorizar descuento', icon: Percent },
          { label: 'Nota de crédito', icon: RotateCcw },
          { label: 'Ver proyección anual', icon: Target },
        ];
      case 'administrador':
        return [
          { label: 'Generar estado de cuenta', icon: FileSpreadsheet },
          { label: 'Enviar recordatorios', icon: Send },
          { label: 'Registrar pago', icon: CheckCircle2 },
          { label: 'Exportar cobranza', icon: Download },
          { label: 'Programar seguimiento', icon: Clock },
        ];
      case 'contador':
        return [
          { label: 'Generar reporte fiscal', icon: FileCheck },
          { label: 'Timbrar facturas pendientes', icon: FileSpreadsheet },
          { label: 'Validar IVA', icon: Calculator },
          { label: 'Exportar para contabilidad', icon: Download },
          { label: 'Generar declaración', icon: Printer },
        ];
      default:
        return [];
    }
  };

  // Si el rol no tiene acceso a facturación
  if (!permissions.hasAccess) {
    const message = getRoleMessage();
    return (
      <AppLayout 
        title="Facturación"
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
        <button 
          onClick={() => setShowNewInvoiceModal(true)}
          className="hidden sm:flex items-center gap-2 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden lg:inline">
            {role === 'contador' ? 'Nueva Factura Fiscal' : 'Nueva Factura'}
          </span>
        </button>
      )}
    </>
  );

  return (
    <AppLayout 
      title={pageInfo.title}
      subtitle={pageInfo.subtitle}
      headerActions={headerActions}
    >
      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        {/* Tabs */}
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          {availableTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-5 bg-slate-900/60 border border-slate-800 rounded-2xl hover:border-amber-500/30 transition-all group cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      stat.color === 'blue' ? 'bg-blue-500/20' :
                      stat.color === 'emerald' ? 'bg-emerald-500/20' :
                      stat.color === 'amber' ? 'bg-amber-500/20' :
                      stat.color === 'purple' ? 'bg-purple-500/20' :
                      'bg-red-500/20'
                    }`}>
                      <stat.icon className={`w-5 h-5 ${
                        stat.color === 'blue' ? 'text-blue-500' :
                        stat.color === 'emerald' ? 'text-emerald-500' :
                        stat.color === 'amber' ? 'text-amber-500' :
                        stat.color === 'purple' ? 'text-purple-500' :
                        'text-red-500'
                      }`} />
                    </div>
                    <div className={`flex items-center gap-0.5 text-xs font-medium ${
                      stat.trend === 'up' ? 'text-emerald-500' : 'text-red-500'
                    }`}>
                      {stat.trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                      {stat.change}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-0.5">{stat.value}</h3>
                  <p className="text-slate-400 text-sm">{stat.label}</p>
                  <p className="text-slate-600 text-xs mt-1">{stat.subtitle}</p>
                </motion.div>
              ))}
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Chart */}
              <div className="xl:col-span-2 bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      {role === 'contador' ? 'Evolución Contable' : 'Evolución de Ingresos'}
                    </h2>
                    <p className="text-sm text-slate-400">
                      {role === 'contador' ? 'Comparativa fiscal 2026 vs 2025' : 'Comparativa 2026 vs 2025'}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-amber-500 rounded-full" />
                      <span className="text-slate-400">2026</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-slate-600 rounded-full" />
                      <span className="text-slate-400">2025</span>
                    </div>
                  </div>
                </div>
                
                <div className="h-64 flex items-end gap-2">
                  {monthlyData.map((data, i) => (
                    <div key={data.month} className="flex-1 flex flex-col items-center gap-2 group">
                      <div className="relative w-full flex items-end justify-center gap-1 h-48">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${(data.previous / 70000) * 100}%` }}
                          transition={{ delay: i * 0.03, duration: 0.5 }}
                          className="w-3 bg-slate-700 rounded-full opacity-50 group-hover:opacity-70 transition-opacity"
                        />
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${(data.current / 70000) * 100}%` }}
                          transition={{ delay: i * 0.03 + 0.1, duration: 0.5 }}
                          className={`w-3 rounded-full ${
                            data.current >= data.previous ? 'bg-emerald-500' : 'bg-amber-500'
                          } group-hover:opacity-80 transition-opacity`}
                        />
                      </div>
                      <span className="text-xs text-slate-500">{data.month}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Side Panel */}
              <div className="space-y-6">
                {/* Alerts - Solo para admin y socio */}
                {role !== 'contador' && (
                  <div className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 border border-amber-500/20 rounded-2xl p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Zap className="w-5 h-5 text-amber-500" />
                      <h3 className="text-lg font-semibold text-white">
                        {role === 'administrador' ? 'Gestión de Cobranza' : 'Alertas de Cobro'}
                      </h3>
                    </div>
                    <div className="space-y-3">
                      {upcomingAlerts.map((alert) => (
                        <div key={alert.id} className={`p-3 rounded-xl border ${
                          alert.type === 'due' ? 'bg-red-500/10 border-red-500/20' : 'bg-amber-500/10 border-amber-500/20'
                        }`}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-white">{alert.client}</span>
                            <span className={`text-xs font-bold ${alert.type === 'due' ? 'text-red-400' : 'text-amber-400'}`}>
                              {formatCurrency(alert.amount)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-400">{alert.invoice}</span>
                            <span className={`text-xs ${alert.type === 'due' ? 'text-red-400' : 'text-amber-400'}`}>
                              {alert.type === 'due' ? '⚠ Vence hoy' : `${alert.daysLeft} días restantes`}
                            </span>
                          </div>
                          {permissions.canSendReminders && (
                            <button 
                              onClick={() => handleSendReminder(alert.id)}
                              disabled={alert.reminded}
                              className={`mt-2 w-full py-1.5 text-xs rounded-lg transition-colors ${
                                alert.reminded 
                                  ? 'bg-emerald-500/20 text-emerald-400 cursor-default' 
                                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                              }`}
                            >
                              {alert.reminded ? 'Recordatorio enviado ✓' : 'Enviar recordatorio'}
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Contador - Pendientes de Revisión */}
                {role === 'contador' && (
                  <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20 rounded-2xl p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <FileCheck className="w-5 h-5 text-blue-500" />
                      <h3 className="text-lg font-semibold text-white">Pendientes de Revisión</h3>
                    </div>
                    <div className="space-y-3">
                      <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-white">Por validar fiscalmente</span>
                          <span className="text-sm font-bold text-blue-400">{accountingData.pendingReview}</span>
                        </div>
                        <p className="text-xs text-slate-400">Facturas pendientes de revisión contable</p>
                      </div>
                      <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-white">Por timbrar</span>
                          <span className="text-sm font-bold text-amber-400">{accountingData.pendingStamp}</span>
                        </div>
                        <p className="text-xs text-slate-400">Facturas pendientes de timbrado fiscal</p>
                      </div>
                    </div>
                    {permissions.canStampInvoices && pendingStamps > 0 && (
                      <button 
                        onClick={handleStampInvoices}
                        className="mt-4 w-full py-2 bg-blue-500 hover:bg-blue-400 text-white text-sm font-medium rounded-xl transition-colors"
                      >
                        Timbrar Pendientes ({pendingStamps})
                      </button>
                    )}
                  </div>
                )}

                {/* Recent Payments */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">
                      {role === 'contador' ? 'Pagos Registrados' : 'Pagos Recientes'}
                    </h3>
                    <button 
                      onClick={() => setActiveTab('payments')}
                      className="text-sm text-amber-500 hover:text-amber-400"
                    >
                      Ver todo
                    </button>
                  </div>
                  <div className="space-y-3">
                    {recentPayments.map((payment) => (
                      <div key={payment.id} className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">{payment.client}</p>
                          <p className="text-xs text-slate-500">{payment.date} • {payment.method}</p>
                        </div>
                        <span className="text-sm font-bold text-emerald-400">+{formatCurrency(payment.amount)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Breakdown Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
              {/* By Matter Type */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">
                  {role === 'contador' ? 'Ingresos por Tipo de Asunto' : 'Por Tipo de Asunto'}
                </h3>
                <div className="space-y-4">
                  {byTypeData.map((item) => (
                    <div key={item.type}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-slate-300">{item.type}</span>
                        <span className="text-sm text-white">{formatCurrency(item.amount)}</span>
                      </div>
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.percentage}%` }} />
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-slate-500">{item.count} facturas</span>
                        <span className="text-xs text-slate-400">{item.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* By Client Type */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Por Tipo de Cliente</h3>
                <div className="space-y-6">
                  {byClientType.map((item) => (
                    <div key={item.type} className="relative">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-slate-300">{item.type}</span>
                        <span className="text-sm font-bold text-white">{formatCurrency(item.amount)}</span>
                      </div>
                      <div className="h-4 bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.percentage}%` }}
                          transition={{ duration: 0.8 }}
                          className={`h-full rounded-full ${item.type === 'Empresas' ? 'bg-purple-500' : 'bg-blue-500'}`}
                        />
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{item.count} clientes • {item.percentage}%</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-gradient-to-br from-slate-900/60 to-slate-800/30 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Acciones Rápidas</h3>
                <div className="space-y-3">
                  {getQuickActions().map((action) => (
                    <button
                      key={action.label}
                      onClick={() => handleQuickAction(action.label)}
                      className="w-full flex items-center gap-3 p-3 bg-slate-800/50 border border-slate-700 rounded-xl hover:border-amber-500/30 hover:bg-slate-800 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-slate-700/50">
                        <action.icon className="w-5 h-5 text-slate-400 group-hover:text-amber-500 transition-colors" />
                      </div>
                      <span className="text-sm text-slate-300 group-hover:text-white">{action.label}</span>
                      <ArrowUpRight className="w-4 h-4 text-slate-600 ml-auto group-hover:text-amber-500 transition-colors" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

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
          </>
        )}

        {activeTab === 'invoices' && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex flex-col lg:flex-row gap-4">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Buscar por cliente, concepto o número..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
              <div className="flex gap-3">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-sm"
                >
                  <option value="all">Todos los estados</option>
                  <option value="paid">Pagadas</option>
                  <option value="pending">Pendientes</option>
                  <option value="overdue">Vencidas</option>
                  {role === 'contador' && <option value="stamped">Timbradas</option>}
                </select>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-sm"
                >
                  <option value="all">Todos los tipos</option>
                  <option value="Empresa">Empresas</option>
                  <option value="Particular">Particulares</option>
                </select>
                <button 
                  onClick={handleExport}
                  className="p-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-400 hover:text-white"
                >
                  <Download className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-900/80">
                    <th className="text-left py-3 px-4 text-xs font-medium text-slate-400 uppercase">Factura</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-slate-400 uppercase">Cliente</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-slate-400 uppercase hidden xl:table-cell">Concepto</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-slate-400 uppercase">Importe</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-slate-400 uppercase">Estado</th>
                    {role === 'contador' && (
                      <th className="text-left py-3 px-4 text-xs font-medium text-slate-400 uppercase">Fiscal</th>
                    )}
                    <th className="text-left py-3 px-4 text-xs font-medium text-slate-400 uppercase"></th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedFacturas.map((fact, index) => (
                    <motion.tr 
                      key={fact.id} 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors group"
                    >
                      <td className="py-3 px-4">
                        <span className="text-sm font-medium text-white font-mono">{fact.id}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <span className="text-sm text-white">{fact.client}</span>
                          <span className="block text-xs text-slate-500">{fact.type}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 hidden xl:table-cell">
                        <span className="text-sm text-slate-400 truncate max-w-xs block">{fact.concept}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-bold text-white">{formatCurrency(fact.amount)}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${getStatusColor(fact.status)}`}>
                          {getStatusText(fact.status)}
                        </span>
                      </td>
                      {role === 'contador' && (
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            Timbrada
                          </span>
                        </td>
                      )}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => { setSelectedInvoice(fact); setActiveModal('view'); }}
                            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg" 
                            title="Ver"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {permissions.canEdit && fact.status !== 'cancelled' && (
                            <button 
                              onClick={() => { setSelectedInvoice(fact); setActiveModal('edit'); }}
                              className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg" 
                              title="Editar"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          )}
                          <button 
                            onClick={() => handleDownloadInvoice(fact)}
                            className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg" 
                            title="Descargar"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          {permissions.canSendReminders && (fact.status === 'pending' || fact.status === 'overdue') && (
                            <button 
                              onClick={() => { setSelectedInvoice(fact); setActiveModal('reminder'); }}
                              className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 rounded-lg" 
                              title="Enviar recordatorio"
                            >
                              <Mail className="w-4 h-4" />
                            </button>
                          )}
                          {permissions.canCancel && fact.status !== 'cancelled' && fact.status !== 'paid' && (
                            <button 
                              onClick={() => { setSelectedInvoice(fact); setActiveModal('cancel'); }}
                              className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg" 
                              title="Cancelar"
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-slate-400">
                Mostrando {filteredFacturas.length} de {facturasData.length} facturas
              </p>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button 
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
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
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab Cobros - Solo Admin */}
        {activeTab === 'payments' && role === 'administrador' && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Registro de Pagos</h2>
            <p className="text-slate-400">Gestiona los pagos recibidos y actualiza el estado de las facturas.</p>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-800/50 rounded-xl">
                <h3 className="text-sm font-medium text-white mb-2">Registrar Nuevo Pago</h3>
                <p className="text-xs text-slate-400 mb-3">Selecciona una factura pendiente para registrar su pago</p>
                <button 
                  onClick={() => setActiveModal('payment')}
                  className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-medium rounded-xl transition-colors"
                >
                  Registrar Pago
                </button>
              </div>
              <div className="p-4 bg-slate-800/50 rounded-xl">
                <h3 className="text-sm font-medium text-white mb-2">Generar Estado de Cuenta</h3>
                <p className="text-xs text-slate-400 mb-3">Crea un resumen de facturas para un cliente específico</p>
                <button 
                  onClick={() => setActiveModal('accountState')}
                  className="w-full py-2 bg-blue-500 hover:bg-blue-400 text-white text-sm font-medium rounded-xl transition-colors"
                >
                  Generar Reporte
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab Cobranza - Solo Admin */}
        {activeTab === 'collection' && role === 'administrador' && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Gestión de Cobranza</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                <h3 className="text-sm font-medium text-red-400 mb-1">Vencidas</h3>
                <p className="text-2xl font-bold text-white">€45,200</p>
                <p className="text-xs text-slate-400">8 facturas requieren acción</p>
              </div>
              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                <h3 className="text-sm font-medium text-amber-400 mb-1">Por vencer (7 días)</h3>
                <p className="text-2xl font-bold text-white">€28,500</p>
                <p className="text-xs text-slate-400">5 facturas próximas</p>
              </div>
              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                <h3 className="text-sm font-medium text-blue-400 mb-1">Promedio cobro</h3>
                <p className="text-2xl font-bold text-white">32 días</p>
                <p className="text-xs text-slate-400">Tiempo promedio de pago</p>
              </div>
            </div>
          </div>
        )}

        {/* Tab Contabilidad - Solo Contador */}
        {activeTab === 'accounting' && role === 'contador' && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Contabilización</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-800/50 rounded-xl">
                <h3 className="text-sm font-medium text-white mb-2">Polizas del Mes</h3>
                <p className="text-xs text-slate-400 mb-3">Genera las pólizas contables del período</p>
                <button 
                  onClick={() => { showToast('Generando pólizas contables...', 'info'); setTimeout(() => showToast('Pólizas generadas correctamente'), 1500); }}
                  className="w-full py-2 bg-blue-500 hover:bg-blue-400 text-white text-sm font-medium rounded-xl transition-colors"
                >
                  Generar Pólizas
                </button>
              </div>
              <div className="p-4 bg-slate-800/50 rounded-xl">
                <h3 className="text-sm font-medium text-white mb-2">Conciliación Bancaria</h3>
                <p className="text-xs text-slate-400 mb-3">Concilia los pagos recibidos con el banco</p>
                <button 
                  onClick={() => { showToast('Iniciando conciliación bancaria...', 'info'); setTimeout(() => showToast('Conciliación completada'), 1500); }}
                  className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-medium rounded-xl transition-colors"
                >
                  Conciliar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab Fiscal - Solo Contador */}
        {activeTab === 'tax' && role === 'contador' && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Obligaciones Fiscales</h2>
            <div className="space-y-4">
              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-white">Declaración IVA - Q4 2025</h3>
                  <p className="text-xs text-slate-400">Vence: 30 de Enero, 2026</p>
                </div>
                <button 
                  onClick={() => { showToast('Preparando declaración de IVA...', 'info'); setTimeout(() => showToast('Declaración lista para presentar'), 1500); }}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-medium rounded-xl transition-colors"
                >
                  Preparar
                </button>
              </div>
              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-white">Modelo 347 - Operaciones Terceros</h3>
                  <p className="text-xs text-slate-400">Vence: 28 de Febrero, 2026</p>
                </div>
                <button 
                  onClick={() => { showToast('Generando Modelo 347...', 'info'); setTimeout(() => showToast('Modelo 347 generado correctamente'), 1500); }}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-400 text-white text-sm font-medium rounded-xl transition-colors"
                >
                  Generar
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 ${
              toast.type === 'success' ? 'bg-emerald-500' : 
              toast.type === 'error' ? 'bg-red-500' : 'bg-amber-500'
            } text-slate-950 font-medium`}
          >
            {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : 
             toast.type === 'error' ? <AlertCircle className="w-5 h-5" /> : <Info className="w-5 h-5" />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Invoice Modal */}
      <AnimatePresence>
        {showNewInvoiceModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowNewInvoiceModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">
                  {role === 'contador' ? 'Nueva Factura Fiscal' : 'Nueva Factura'}
                </h2>
                <button onClick={() => setShowNewInvoiceModal(false)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Cliente</label>
                  <select 
                    value={newInvoiceForm.client}
                    onChange={(e) => setNewInvoiceForm({...newInvoiceForm, client: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  >
                    <option value="">Seleccionar cliente...</option>
                    <option value="TechCorp SL">TechCorp SL</option>
                    <option value="María García">María García</option>
                    <option value="Carlos López">Carlos López</option>
                    <option value="other">Otro...</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Concepto</label>
                  <input 
                    type="text" 
                    value={newInvoiceForm.concept}
                    onChange={(e) => setNewInvoiceForm({...newInvoiceForm, concept: e.target.value})}
                    placeholder="Descripción del servicio..." 
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white" 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Importe (€)</label>
                    <input 
                      type="number" 
                      value={newInvoiceForm.amount}
                      onChange={(e) => setNewInvoiceForm({...newInvoiceForm, amount: e.target.value})}
                      placeholder="0.00" 
                      className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Vencimiento</label>
                    <input 
                      type="date" 
                      value={newInvoiceForm.dueDate}
                      onChange={(e) => setNewInvoiceForm({...newInvoiceForm, dueDate: e.target.value})}
                      className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white" 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Tipo de cliente</label>
                  <select 
                    value={newInvoiceForm.type}
                    onChange={(e) => setNewInvoiceForm({...newInvoiceForm, type: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  >
                    <option value="Empresa">Empresa</option>
                    <option value="Particular">Particular</option>
                  </select>
                </div>
                {role === 'contador' && (
                  <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                    <p className="text-sm text-blue-400 flex items-center gap-2">
                      <FileCheck className="w-4 h-4" />
                      Se timbrará automáticamente ante el SAT
                    </p>
                  </div>
                )}
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowNewInvoiceModal(false)} className="flex-1 px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700">
                  Cancelar
                </button>
                <button onClick={handleCreateInvoice} className="flex-1 px-4 py-2.5 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400">
                  {role === 'contador' ? 'Crear y Timbrar' : 'Crear Factura'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* View Invoice Modal */}
      <AnimatePresence>
        {activeModal === 'view' && selectedInvoice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Detalle de Factura</h2>
                <button onClick={() => setActiveModal(null)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-slate-800/50 rounded-xl">
                  <p className="text-sm text-slate-400">Número</p>
                  <p className="text-lg font-bold text-white font-mono">{selectedInvoice.id}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <p className="text-sm text-slate-400">Cliente</p>
                    <p className="text-white font-medium">{selectedInvoice.client}</p>
                  </div>
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <p className="text-sm text-slate-400">Tipo</p>
                    <p className="text-white">{selectedInvoice.type}</p>
                  </div>
                </div>
                <div className="p-4 bg-slate-800/50 rounded-xl">
                  <p className="text-sm text-slate-400">Concepto</p>
                  <p className="text-white">{selectedInvoice.concept}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <p className="text-sm text-slate-400">Importe</p>
                    <p className="text-2xl font-bold text-emerald-400">{formatCurrency(selectedInvoice.amount)}</p>
                  </div>
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <p className="text-sm text-slate-400">Estado</p>
                    <span className={`inline-block mt-1 px-2.5 py-1 text-xs font-medium rounded-full border ${getStatusColor(selectedInvoice.status)}`}>
                      {getStatusText(selectedInvoice.status)}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <p className="text-sm text-slate-400">Fecha emisión</p>
                    <p className="text-white">{selectedInvoice.date}</p>
                  </div>
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <p className="text-sm text-slate-400">Vencimiento</p>
                    <p className="text-white">{selectedInvoice.dueDate}</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setActiveModal(null)} className="flex-1 px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700">
                  Cerrar
                </button>
                <button 
                  onClick={() => handleDownloadInvoice(selectedInvoice)} 
                  className="flex-1 px-4 py-2.5 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400 flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Descargar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Payment Modal */}
      <AnimatePresence>
        {activeModal === 'payment' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Registrar Pago</h2>
                <button onClick={() => setActiveModal(null)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Factura</label>
                  <select 
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white"
                    onChange={(e) => {
                      const fact = facturasData.find(f => f.id === e.target.value);
                      if (fact) {
                        setSelectedInvoice(fact);
                        setPaymentForm({...paymentForm, amount: fact.amount.toString()});
                      }
                    }}
                  >
                    <option value="">Seleccionar factura...</option>
                    {facturasData.filter(f => f.status === 'pending' || f.status === 'overdue').map(f => (
                      <option key={f.id} value={f.id}>{f.id} - {f.client} ({formatCurrency(f.amount)})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Monto pagado (€)</label>
                  <input 
                    type="number" 
                    value={paymentForm.amount}
                    onChange={(e) => setPaymentForm({...paymentForm, amount: e.target.value})}
                    placeholder="0.00" 
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white" 
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Método de pago</label>
                  <select 
                    value={paymentForm.method}
                    onChange={(e) => setPaymentForm({...paymentForm, method: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  >
                    <option value="transfer">Transferencia bancaria</option>
                    <option value="card">Tarjeta de crédito/débito</option>
                    <option value="cash">Efectivo</option>
                    <option value="check">Cheque</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Fecha de pago</label>
                  <input 
                    type="date" 
                    value={paymentForm.date}
                    onChange={(e) => setPaymentForm({...paymentForm, date: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white" 
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setActiveModal(null)} className="flex-1 px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700">
                  Cancelar
                </button>
                <button 
                  onClick={handleRegisterPayment} 
                  className="flex-1 px-4 py-2.5 bg-emerald-500 text-slate-950 font-medium rounded-xl hover:bg-emerald-400 flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  Registrar Pago
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reminder Modal */}
      <AnimatePresence>
        {activeModal === 'reminder' && selectedInvoice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Enviar Recordatorio</h2>
                <button onClick={() => setActiveModal(null)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl mb-4">
                <p className="text-sm text-amber-400 font-medium">{selectedInvoice.client}</p>
                <p className="text-sm text-slate-400">Factura: {selectedInvoice.id}</p>
                <p className="text-lg font-bold text-white mt-2">{formatCurrency(selectedInvoice.amount)}</p>
                <p className="text-sm text-slate-400">Vencimiento: {selectedInvoice.dueDate}</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Mensaje</label>
                  <textarea 
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white h-32 resize-none"
                    defaultValue={`Estimado cliente,

Le recordamos que tiene una factura pendiente de pago por importe de ${formatCurrency(selectedInvoice.amount)} con fecha de vencimiento ${selectedInvoice.dueDate}.

Agradecemos su atención.

Atentamente,
Bufete de Abogados`}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="email" defaultChecked className="rounded border-slate-600 text-amber-500" />
                  <label htmlFor="email" className="text-sm text-slate-300">Enviar por email</label>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setActiveModal(null)} className="flex-1 px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700">
                  Cancelar
                </button>
                <button 
                  onClick={() => handleSendReminder()} 
                  className="flex-1 px-4 py-2.5 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Enviar Recordatorio
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cancel Modal */}
      <AnimatePresence>
        {activeModal === 'cancel' && selectedInvoice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Cancelar Factura</h2>
                <button onClick={() => setActiveModal(null)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl mb-4">
                <p className="text-sm text-red-400 font-medium mb-2">⚠️ Esta acción no se puede deshacer</p>
                <p className="text-sm text-slate-400">Factura: {selectedInvoice.id}</p>
                <p className="text-white">{selectedInvoice.client}</p>
                <p className="text-lg font-bold text-white mt-2">{formatCurrency(selectedInvoice.amount)}</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Motivo de cancelación</label>
                  <select className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white">
                    <option>Error en datos fiscales</option>
                    <option>Factura duplicada</option>
                    <option>Servicio no prestado</option>
                    <option>Cancelación por cliente</option>
                    <option>Otro</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setActiveModal(null)} className="flex-1 px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700">
                  Cancelar
                </button>
                <button 
                  onClick={handleCancelInvoice} 
                  className="flex-1 px-4 py-2.5 bg-red-500 text-white font-medium rounded-xl hover:bg-red-400 flex items-center justify-center gap-2"
                >
                  <Ban className="w-4 h-4" />
                  Confirmar Cancelación
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Account State Modal */}
      <AnimatePresence>
        {activeModal === 'accountState' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Generar Estado de Cuenta</h2>
                <button onClick={() => setActiveModal(null)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Cliente</label>
                  <select className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white">
                    <option>Seleccionar cliente...</option>
                    <option>TechCorp SL</option>
                    <option>María García</option>
                    <option>Carlos López</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Desde</label>
                    <input type="date" className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white" />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Hasta</label>
                    <input type="date" className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="includePaid" defaultChecked className="rounded border-slate-600 text-amber-500" />
                  <label htmlFor="includePaid" className="text-sm text-slate-300">Incluir facturas pagadas</label>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setActiveModal(null)} className="flex-1 px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700">
                  Cancelar
                </button>
                <button 
                  onClick={() => { showToast('Generando estado de cuenta...', 'info'); setTimeout(() => showToast('Estado de cuenta generado'), 1500); setActiveModal(null); }} 
                  className="flex-1 px-4 py-2.5 bg-blue-500 text-white font-medium rounded-xl hover:bg-blue-400 flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  Generar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
