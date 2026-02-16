import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  DollarSign, Phone, Mail, FileText, AlertTriangle, CheckCircle2,
  Search, Eye, 
  PhoneCall, Building, Plus,
  HandCoins,
  Lock, Crown, UserCheck, Calculator
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { 
  cuentasPorCobrarData, 
  facturasVencidasData,
  cobranzaStats,
  getCuentaStatusColor,
  getCuentaStatusText,
  getCollectionTypeText,
  getCollectionResultText,
  getAgreementStatusColor,
  getAgreementStatusText,
  type CuentaPorCobrar,
  type FacturaVencida,
  type CollectionRecord
} from '@/data/cobranzaData';
import { useRole } from '@/hooks/useRole';
import type { UserRole } from '@/types/roles';

type ActiveTab = 'cuentas' | 'vencidas' | 'acuerdos' | 'estadisticas';

// Simulación de usuario actual por rol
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

export default function Cobranza() {
  const { role, roleConfig } = useRole();
  // currentUserId está disponible para futuras funcionalidades de filtrado por usuario
  getCurrentUserId(role);
  
  const [activeTab, setActiveTab] = useState<ActiveTab>('cuentas');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedCuenta, setSelectedCuenta] = useState<CuentaPorCobrar | null>(null);

  // Determinar permisos según el rol
  const permissions = useMemo(() => {
    return {
      // Acceso al módulo: solo super_admin, socio, administrador y contador
      hasAccess: role === 'super_admin' || role === 'socio' || role === 'administrador' || role === 'contador',
      
      // Ver todas las cuentas
      canViewAll: role === 'super_admin' || role === 'socio' || role === 'administrador' || role === 'contador',
      
      // Gestionar cobranza (enviar recordatorios, gestionar casos)
      canManageCollection: role === 'super_admin' || role === 'socio' || role === 'administrador',
      
      // Registrar pagos
      canRegisterPayments: role === 'super_admin' || role === 'socio' || role === 'administrador' || role === 'contador',
      
      // Enviar recordatorios
      canSendReminders: role === 'super_admin' || role === 'socio' || role === 'administrador',
      
      // Aprobar acuerdos de pago
      canApproveAgreements: role === 'super_admin' || role === 'socio',
      
      // Generar reportes
      canGenerateReports: role === 'super_admin' || role === 'socio' || role === 'administrador' || role === 'contador',
      
      // Conciliar pagos (solo contador y super_admin)
      canReconcile: role === 'super_admin' || role === 'contador',
    };
  }, [role]);

  // Filtrar cuentas según rol (todos con acceso ven todo por ahora)
  const filteredCuentas = useMemo(() => {
    if (!permissions.hasAccess) return [];
    
    return cuentasPorCobrarData.filter(c => {
      const matchesSearch = 
        c.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.caseTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [permissions.hasAccess, searchQuery, statusFilter]);

  // Filtrar facturas vencidas
  const filteredFacturas = useMemo(() => {
    if (!permissions.hasAccess) return [];
    
    return facturasVencidasData.filter(f => {
      const matchesSearch = 
        f.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.caseTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || f.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [permissions.hasAccess, searchQuery, statusFilter]);

  // Filtrar acuerdos de pago
  const filteredAcuerdos = useMemo(() => {
    if (!permissions.hasAccess) return [];
    
    return cuentasPorCobrarData.filter(c => c.paymentAgreement);
  }, [permissions.hasAccess]);

  // Mensaje de acceso denegado
  const getRoleMessage = () => {
    const messages: Record<UserRole, { title: string; description: string; actions: string[] }> = {
      super_admin: {
        title: 'Control Total de Cobranza',
        description: 'Acceso completo a la gestión de cuentas por cobrar.',
        actions: ['Ver todas las cuentas', 'Registrar pagos', 'Enviar recordatorios', 'Aprobar acuerdos', 'Generar reportes']
      },
      socio: {
        title: 'Gestión de Cobranza',
        description: 'Supervisión completa de la cartera de cobranza del bufete.',
        actions: ['Ver todas las cuentas', 'Registrar pagos', 'Enviar recordatorios', 'Aprobar acuerdos', 'Generar reportes']
      },
      administrador: {
        title: 'Gestión de Cobranza',
        description: 'Administración de la cobranza y envío de recordatorios.',
        actions: ['Ver todas las cuentas', 'Registrar pagos', 'Enviar recordatorios', 'Generar reportes']
      },
      contador: {
        title: 'Registro de Pagos y Conciliación',
        description: 'Acceso para registrar pagos, conciliar y generar estados de cuenta.',
        actions: ['Ver todas las cuentas', 'Registrar pagos', 'Conciliar movimientos', 'Generar estados de cuenta', 'Generar reportes']
      },
      abogado_senior: {
        title: 'Sin Acceso a Cobranza',
        description: 'Tu rol no tiene acceso al módulo de cobranza.',
        actions: ['Accede a Expedientes', 'Gestiona tus casos', 'Ve tus tareas asignadas']
      },
      abogado_junior: {
        title: 'Sin Acceso a Cobranza',
        description: 'Tu rol no tiene acceso al módulo de cobranza.',
        actions: ['Accede a Expedientes', 'Trabaja en tus casos', 'Completa tus tareas']
      },
      paralegal: {
        title: 'Sin Acceso a Cobranza',
        description: 'Tu rol no tiene acceso al módulo de cobranza.',
        actions: ['Accede a Documentos', 'Colabora en casos', 'Gestiona trámites']
      },
      secretario: {
        title: 'Sin Acceso a Cobranza',
        description: 'Tu rol no tiene acceso al módulo de cobranza.',
        actions: ['Gestiona la agenda', 'Administra documentos', 'Atiende llamadas']
      },
      recepcionista: {
        title: 'Sin Acceso a Cobranza',
        description: 'Tu rol no tiene acceso al módulo de cobranza.',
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
        title="Cobranza"
        subtitle="Gestión de cuentas por cobrar"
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

  // Títulos según rol
  const getPageInfo = () => {
    switch (role) {
      case 'super_admin':
        return { 
          title: 'Cobranza', 
          subtitle: 'Control total de cuentas por cobrar',
          description: 'Gestión completa de la cartera de cobranza'
        };
      case 'socio':
        return { 
          title: 'Cobranza', 
          subtitle: 'Supervisión de cartera de cobranza',
          description: 'Supervisión de todas las cuentas por cobrar'
        };
      case 'administrador':
        return { 
          title: 'Gestión de Cobranza', 
          subtitle: 'Administración de cobranza y recordatorios',
          description: 'Gestión de cobranza y envío de recordatorios'
        };
      case 'contador':
        return { 
          title: 'Pagos y Conciliación', 
          subtitle: 'Registro de pagos y estados de cuenta',
          description: 'Registro de pagos, conciliación y reportes financieros'
        };
      default:
        return { 
          title: 'Cobranza', 
          subtitle: 'Gestión de cuentas por cobrar',
          description: ''
        };
    }
  };

  const pageInfo = getPageInfo();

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
        return <DollarSign className="w-5 h-5" />;
    }
  };

  const headerActions = (
    <>
      {permissions.canGenerateReports && (
        <button className="hidden sm:flex items-center gap-2 px-4 py-2 bg-slate-800 text-white font-medium rounded-xl hover:bg-slate-700 transition-colors border border-slate-700">
          <FileText className="w-4 h-4" />
          <span className="hidden lg:inline">Reporte</span>
        </button>
      )}
      {permissions.canManageCollection && (
        <button className="hidden sm:flex items-center gap-2 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors">
          <Phone className="w-4 h-4" />
          <span className="hidden lg:inline">Nuevo Seguimiento</span>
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
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Pendiente', value: `€${cobranzaStats.totalPending.toLocaleString()}`, color: 'amber', icon: DollarSign },
            { label: 'Vencido', value: `€${cobranzaStats.totalOverdue.toLocaleString()}`, color: 'red', icon: AlertTriangle },
            { label: 'Al Día', value: `€${cobranzaStats.totalCurrent.toLocaleString()}`, color: 'emerald', icon: CheckCircle2 },
            { label: 'En Cobranza', value: `€${cobranzaStats.inCollection.toLocaleString()}`, color: 'orange', icon: PhoneCall },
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

        {/* Aging Summary */}
        <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl mb-6">
          <h3 className="text-sm font-medium text-slate-400 mb-4">Antigüedad de Saldos</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: 'Al corriente', value: cobranzaStats.totalCurrent, color: 'emerald' },
              { label: '1-30 días', value: cobranzaStats.overdue0to30, color: 'amber' },
              { label: '31-60 días', value: cobranzaStats.overdue31to60, color: 'orange' },
              { label: '61-90 días', value: cobranzaStats.overdue61to90, color: 'red' },
              { label: '> 90 días', value: cobranzaStats.overdueOver90, color: 'purple' },
            ].map((item) => (
              <div key={item.label} className="text-center p-3 bg-slate-800/50 rounded-lg">
                <p className={`text-lg font-bold text-${item.color}-400`}>€{item.value.toLocaleString()}</p>
                <p className="text-xs text-slate-400">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-slate-800">
          {[
            { id: 'cuentas', label: 'Cuentas por Cobrar', count: filteredCuentas.length },
            { id: 'vencidas', label: 'Facturas Vencidas', count: filteredFacturas.length },
            { id: 'acuerdos', label: 'Acuerdos de Pago', count: filteredAcuerdos.length },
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
                  layoutId="activeTabCobranza"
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
                placeholder={`Buscar ${activeTab === 'cuentas' ? 'cuentas' : 'facturas'}...`}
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
                {activeTab === 'cuentas' && (
                  <>
                    <option value="current">Al Día</option>
                    <option value="pending">Pendiente</option>
                    <option value="overdue">Vencida</option>
                    <option value="collection">En Cobranza</option>
                    <option value="legal">Acción Legal</option>
                  </>
                )}
                {activeTab === 'vencidas' && (
                  <>
                    <option value="overdue">Vencida</option>
                    <option value="in_collection">En Cobranza</option>
                    <option value="legal_action">Acción Legal</option>
                  </>
                )}
              </select>
            </div>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'cuentas' && (
          <CuentasTable 
            data={filteredCuentas} 
            onSelect={setSelectedCuenta}
            permissions={permissions}
          />
        )}
        {activeTab === 'vencidas' && (
          <FacturasVencidasTable 
            data={filteredFacturas} 
            permissions={permissions}
          />
        )}
        {activeTab === 'acuerdos' && (
          <AcuerdosTable 
            data={filteredAcuerdos} 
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

        {/* Modal de Detalle de Cuenta */}
        {selectedCuenta && (
          <CuentaModal 
            cuenta={selectedCuenta} 
            onClose={() => setSelectedCuenta(null)} 
          />
        )}
      </main>
    </AppLayout>
  );
}

// Sub-componentes

interface Permissions {
  hasAccess: boolean;
  canViewAll: boolean;
  canManageCollection: boolean;
  canRegisterPayments: boolean;
  canSendReminders: boolean;
  canApproveAgreements: boolean;
  canGenerateReports: boolean;
  canReconcile: boolean;
}

function CuentasTable({ 
  data, 
  onSelect,
  permissions 
}: { 
  data: CuentaPorCobrar[], 
  onSelect: (c: CuentaPorCobrar) => void,
  permissions: Permissions
}) {
  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/80">
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Cliente</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Expediente</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Total</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Pendiente</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Días Vencido</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Estado</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {data.map((cuenta, index) => (
              <motion.tr 
                key={cuenta.id} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors cursor-pointer group"
                onClick={() => onSelect(cuenta)}
              >
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full flex items-center justify-center text-sm font-medium text-slate-300 border border-slate-700">
                      {cuenta.clientName.split(' ').map((n: string) => n[0]).join('').substring(0, 2)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{cuenta.clientName}</p>
                      <p className="text-xs text-slate-500">{cuenta.invoiceCount} facturas</p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-6">
                  {cuenta.caseTitle ? (
                    <p className="text-sm text-slate-300">{cuenta.caseTitle}</p>
                  ) : (
                    <span className="text-sm text-slate-500">Varios</span>
                  )}
                </td>
                <td className="py-4 px-6">
                  <p className="text-sm font-medium text-white">€{cuenta.totalAmount.toLocaleString()}</p>
                </td>
                <td className="py-4 px-6">
                  <p className={`text-sm font-medium ${cuenta.pendingAmount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    €{cuenta.pendingAmount.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-500">
                    Pagado: €{cuenta.paidAmount.toLocaleString()}
                  </p>
                </td>
                <td className="py-4 px-6">
                  {cuenta.daysOverdue > 0 ? (
                    <span className="text-red-400 font-medium">{cuenta.daysOverdue} días</span>
                  ) : (
                    <span className="text-emerald-400">Al corriente</span>
                  )}
                </td>
                <td className="py-4 px-6">
                  <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getCuentaStatusColor(cuenta.status)}`}>
                    {getCuentaStatusText(cuenta.status)}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={(e) => { e.stopPropagation(); onSelect(cuenta); }}
                      className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {permissions.canManageCollection && (
                      <button 
                        onClick={(e) => e.stopPropagation()}
                        className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors"
                      >
                        <Phone className="w-4 h-4" />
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
          <p className="text-slate-400">No se encontraron cuentas</p>
        </div>
      )}
    </div>
  );
}

function FacturasVencidasTable({ 
  data,
  permissions 
}: { 
  data: FacturaVencida[],
  permissions: Permissions
}) {
  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/80">
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Factura</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Cliente</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Importe</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Vencimiento</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Días</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Recordatorios</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {data.map((factura, index) => (
              <motion.tr 
                key={factura.id} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
              >
                <td className="py-4 px-6">
                  <div>
                    <p className="text-sm font-medium text-white">{factura.id}</p>
                    {factura.caseTitle && (
                      <p className="text-xs text-slate-500">{factura.caseTitle}</p>
                    )}
                  </div>
                </td>
                <td className="py-4 px-6">
                  <p className="text-sm text-slate-300">{factura.clientName}</p>
                </td>
                <td className="py-4 px-6">
                  <p className="text-sm font-bold text-white">€{factura.amount.toLocaleString()}</p>
                </td>
                <td className="py-4 px-6">
                  <p className="text-sm text-slate-300">{new Date(factura.dueDate).toLocaleDateString('es-ES')}</p>
                </td>
                <td className="py-4 px-6">
                  <span className={`font-medium ${
                    factura.daysOverdue > 90 ? 'text-purple-400' :
                    factura.daysOverdue > 60 ? 'text-red-400' :
                    factura.daysOverdue > 30 ? 'text-orange-400' :
                    'text-amber-400'
                  }`}>
                    {factura.daysOverdue} días
                  </span>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span className="text-sm text-slate-300">{factura.remindersSent}</span>
                    {factura.lastReminderDate && (
                      <span className="text-xs text-slate-500">
                        ({new Date(factura.lastReminderDate).toLocaleDateString('es-ES')})
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-2">
                    {permissions.canSendReminders && (
                      <button className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors">
                        <Mail className="w-4 h-4" />
                      </button>
                    )}
                    {permissions.canManageCollection && (
                      <button className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/10 rounded-lg transition-colors">
                        <Phone className="w-4 h-4" />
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
          <AlertTriangle className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No hay facturas vencidas</p>
        </div>
      )}
    </div>
  );
}

function AcuerdosTable({ 
  data
}: { 
  data: CuentaPorCobrar[]
}) {
  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/80">
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Cliente</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Total Acuerdo</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Cuotas</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Pagos</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Próximo Pago</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Estado</th>
            </tr>
          </thead>
          <tbody>
            {data.map((cuenta, index) => (
              cuenta.paymentAgreement && (
                <motion.tr 
                  key={cuenta.id} 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-4 px-6">
                    <p className="text-sm font-medium text-white">{cuenta.clientName}</p>
                  </td>
                  <td className="py-4 px-6">
                    <p className="text-sm font-medium text-white">
                      €{cuenta.paymentAgreement.totalAmount.toLocaleString()}
                    </p>
                    <p className="text-xs text-slate-500">
                      €{cuenta.paymentAgreement.installmentAmount.toLocaleString()} / {cuenta.paymentAgreement.frequency === 'monthly' ? 'mes' : 'semana'}
                    </p>
                  </td>
                  <td className="py-4 px-6">
                    <p className="text-sm text-slate-300">
                      {cuenta.paymentAgreement.paymentsMade} / {cuenta.paymentAgreement.installmentCount}
                    </p>
                  </td>
                  <td className="py-4 px-6">
                    <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${(cuenta.paymentAgreement.paymentsMade / cuenta.paymentAgreement.installmentCount) * 100}%` }}
                      />
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    {cuenta.paymentAgreement.nextPaymentDate ? (
                      <p className="text-sm text-slate-300">
                        {new Date(cuenta.paymentAgreement.nextPaymentDate).toLocaleDateString('es-ES')}
                      </p>
                    ) : (
                      <span className="text-sm text-slate-500">-</span>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getAgreementStatusColor(cuenta.paymentAgreement.status)}`}>
                      {getAgreementStatusText(cuenta.paymentAgreement.status)}
                    </span>
                  </td>
                </motion.tr>
              )
            ))}
          </tbody>
        </table>
      </div>
      {data.length === 0 && (
        <div className="p-12 text-center">
          <HandCoins className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No hay acuerdos de pago activos</p>
        </div>
      )}
    </div>
  );
}

function CuentaModal({ 
  cuenta, 
  onClose
}: { 
  cuenta: CuentaPorCobrar, 
  onClose: () => void
}) {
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
        className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6 border-b border-slate-800 flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-amber-600 rounded-full flex items-center justify-center text-xl font-bold text-slate-950">
              {cuenta.clientName.split(' ').map((n: string) => n[0]).join('').substring(0, 2)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{cuenta.clientName}</h2>
              <p className="text-slate-400">{cuenta.id}</p>
              <span className={`mt-2 inline-block px-3 py-1 text-xs font-medium rounded-full border ${getCuentaStatusColor(cuenta.status)}`}>
                {getCuentaStatusText(cuenta.status)}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
            <AlertTriangle className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Resumen Financiero */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-slate-800/50 rounded-xl text-center">
              <p className="text-xs text-slate-400 mb-1">Total Facturado</p>
              <p className="text-xl font-bold text-white">€{cuenta.totalAmount.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-xl text-center">
              <p className="text-xs text-slate-400 mb-1">Total Pagado</p>
              <p className="text-xl font-bold text-emerald-400">€{cuenta.paidAmount.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-xl text-center">
              <p className="text-xs text-slate-400 mb-1">Pendiente</p>
              <p className="text-xl font-bold text-amber-400">€{cuenta.pendingAmount.toLocaleString()}</p>
            </div>
          </div>

          {cuenta.caseTitle && (
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Expediente relacionado</p>
              <p className="text-white font-medium">{cuenta.caseTitle}</p>
            </div>
          )}

          {/* Información de contacto */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Último contacto</p>
              <p className="text-white">{cuenta.lastContact ? new Date(cuenta.lastContact).toLocaleDateString('es-ES') : 'Sin contacto reciente'}</p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400 mb-1">Próxima acción</p>
              <p className="text-white">{cuenta.nextAction || 'Sin acción programada'}</p>
            </div>
          </div>

          {/* Acuerdo de pago */}
          {cuenta.paymentAgreement && (
            <div className="p-4 bg-slate-800/30 border border-slate-700 rounded-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-white">Acuerdo de Pago</h3>
                <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getAgreementStatusColor(cuenta.paymentAgreement.status)}`}>
                  {getAgreementStatusText(cuenta.paymentAgreement.status)}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-slate-400">Total</p>
                  <p className="text-white font-medium">€{cuenta.paymentAgreement.totalAmount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Cuotas</p>
                  <p className="text-white font-medium">{cuenta.paymentAgreement.paymentsMade} / {cuenta.paymentAgreement.installmentCount}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Importe cuota</p>
                  <p className="text-white font-medium">€{cuenta.paymentAgreement.installmentAmount.toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}

          {/* Historial de Cobranza */}
          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-3">Historial de Cobranza</h3>
            <div className="space-y-3">
              {cuenta.collectionHistory.map((record: CollectionRecord) => (
                <div key={record.id} className="p-4 bg-slate-800/50 rounded-xl">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        record.type === 'call' ? 'bg-blue-500/10' :
                        record.type === 'email' ? 'bg-purple-500/10' :
                        record.type === 'letter' ? 'bg-amber-500/10' :
                        'bg-slate-700/50'
                      }`}>
                        {record.type === 'call' ? <Phone className="w-5 h-5 text-blue-400" /> :
                         record.type === 'email' ? <Mail className="w-5 h-5 text-purple-400" /> :
                         record.type === 'letter' ? <FileText className="w-5 h-5 text-amber-400" /> :
                         <Building className="w-5 h-5 text-slate-400" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{getCollectionTypeText(record.type)}</p>
                        <p className="text-xs text-slate-500">{record.madeBy} • {new Date(record.date).toLocaleDateString('es-ES')}</p>
                        <p className="text-sm text-slate-300 mt-1">{record.notes}</p>
                        {record.promisedDate && (
                          <p className="text-xs text-amber-400 mt-1">
                            Promesa de pago: {new Date(record.promisedDate).toLocaleDateString('es-ES')}
                            {record.promisedAmount && ` - €${record.promisedAmount.toLocaleString()}`}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      record.result === 'promised_payment' ? 'bg-emerald-500/10 text-emerald-400' :
                      record.result === 'refused' ? 'bg-red-500/10 text-red-400' :
                      record.result === 'negotiating' ? 'bg-amber-500/10 text-amber-400' :
                      'bg-slate-700 text-slate-400'
                    }`}>
                      {getCollectionResultText(record.result)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-slate-800 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-slate-300 hover:text-white transition-colors">
            Cerrar
          </button>
          <button className="px-4 py-2 bg-blue-500 text-white font-medium rounded-xl hover:bg-blue-400 transition-colors flex items-center gap-2">
            <Phone className="w-4 h-4" />
            Registrar Llamada
          </button>
          <button className="px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Acuerdo de Pago
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
