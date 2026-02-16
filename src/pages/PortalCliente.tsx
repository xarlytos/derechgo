import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Scale, FolderOpen, CreditCard, FileText, MessageSquare, 
  Calendar, User, Bell, LogOut, ChevronRight,
  Clock, AlertCircle, Download, Eye, Upload, Send,
  Lock, Crown, Gavel, Users, CheckCircle,
  ArrowLeft
} from 'lucide-react';
import { CompressButton } from '@/components/compression/CompressButton';
import { 
  clienteCasesData, 
  clienteInvoicesData, 
  clienteDocumentsData,
  clienteMessagesData,
  clienteHearingsData,
  clienteFinancialSummary,
  clienteInfo,
  getCaseStatusColor,
  getCaseStatusText,
  getInvoiceStatusColor,
  getInvoiceStatusText,
  type ClienteCase,
  type ClienteInvoice,
  type ClienteMessage
} from '@/data/portalClienteData';
import { useRole } from '@/hooks/useRole';
import type { UserRole } from '@/types/roles';

type ActiveTab = 'cases' | 'invoices' | 'documents' | 'messages' | 'hearings';

// Configuración de acceso por rol para empleados del bufete
const ROLE_ACCESS: Record<UserRole, { canView: boolean; canSendMessages: boolean; description: string }> = {
  super_admin: { 
    canView: true, 
    canSendMessages: true,
    description: 'Acceso completo al portal del cliente para supervisión'
  },
  socio: { 
    canView: true, 
    canSendMessages: true,
    description: 'Acceso al portal del cliente para gestión de casos'
  },
  abogado_senior: { 
    canView: true, 
    canSendMessages: true,
    description: 'Acceso al portal del cliente para sus casos asignados'
  },
  abogado_junior: { 
    canView: true, 
    canSendMessages: true,
    description: 'Acceso al portal del cliente para sus casos asignados'
  },
  paralegal: { 
    canView: true, 
    canSendMessages: false,
    description: 'Vista de solo lectura del portal del cliente'
  },
  secretario: { 
    canView: true, 
    canSendMessages: false,
    description: 'Vista de solo lectura del portal del cliente'
  },
  administrador: { 
    canView: false, 
    canSendMessages: false,
    description: 'Sin acceso al portal del cliente'
  },
  contador: { 
    canView: false, 
    canSendMessages: false,
    description: 'Sin acceso al portal del cliente'
  },
  recepcionista: { 
    canView: false, 
    canSendMessages: false,
    description: 'Sin acceso al portal del cliente'
  },
};

export default function PortalCliente() {
  const { role, roleConfig } = useRole();
  const [activeTab, setActiveTab] = useState<ActiveTab>('cases');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedCase, setSelectedCase] = useState<ClienteCase | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<ClienteInvoice | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [toast, setToast] = useState<{message: string; type: 'success' | 'error'} | null>(null);

  // Permisos según rol
  const permissions = useMemo(() => ROLE_ACCESS[role], [role]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Handlers funcionales
  const handleDownloadDocument = (docTitle: string) => {
    showToast(`Descargando ${docTitle}...`);
  };

  const handleDownloadInvoice = (invoiceId: string) => {
    showToast(`Descargando factura ${invoiceId}...`);
  };

  const handlePayInvoice = (invoiceId: string) => {
    showToast(`Procesando pago de ${invoiceId}...`, 'success');
    setTimeout(() => {
      showToast('Pago procesado correctamente');
    }, 1500);
  };

  const handleSendMessage = (_content: string) => {
    if (!permissions.canSendMessages) {
      showToast('No tienes permisos para enviar mensajes desde el portal del cliente', 'error');
      return;
    }
    showToast('Mensaje enviado correctamente');
  };

  const handleUploadDocument = () => {
    showToast('Funcionalidad de carga disponible en versión completa');
  };

  // Si no tiene acceso
  if (!permissions.canView) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-lg w-full"
        >
          <div className="p-8 bg-slate-900/60 border border-slate-800 rounded-2xl text-center">
            <div className="w-20 h-20 mx-auto mb-6 bg-slate-800 rounded-full flex items-center justify-center">
              <Lock className="w-10 h-10 text-slate-600" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Portal del Cliente</h2>
            <p className="text-slate-400 mb-6">
              Tu rol ({roleConfig.name}) no tiene acceso al portal del cliente.
            </p>
            <p className="text-sm text-slate-500 mb-6">
              {permissions.description}
            </p>
            <a 
              href="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver al Dashboard
            </a>
          </div>
        </motion.div>
      </div>
    );
  }

  const unreadMessages = clienteMessagesData.filter(m => !m.read).length;
  const upcomingHearings = clienteHearingsData.length;

  const menuItems = [
    { id: 'cases' as ActiveTab, label: 'Mis Casos', icon: FolderOpen, count: clienteCasesData.filter(c => c.status !== 'closed').length },
    { id: 'invoices' as ActiveTab, label: 'Facturas', icon: CreditCard, count: clienteInvoicesData.filter(i => i.status === 'pending').length },
    { id: 'documents' as ActiveTab, label: 'Documentos', icon: FileText, count: clienteDocumentsData.length },
    { id: 'messages' as ActiveTab, label: 'Mensajes', icon: MessageSquare, count: unreadMessages },
    { id: 'hearings' as ActiveTab, label: 'Audiencias', icon: Calendar, count: upcomingHearings },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'cases':
        return <CasesView onSelectCase={setSelectedCase} selectedCase={selectedCase} />;
      case 'invoices':
        return <InvoicesView 
          onSelectInvoice={setSelectedInvoice} 
          selectedInvoice={selectedInvoice}
          onDownloadInvoice={handleDownloadInvoice}
          onPayInvoice={handlePayInvoice}
        />;
      case 'documents':
        return <DocumentsView onDownloadDocument={handleDownloadDocument} onUploadDocument={handleUploadDocument} />;
      case 'messages':
        return <MessagesView canSendMessages={permissions.canSendMessages} onSendMessage={handleSendMessage} />;
      case 'hearings':
        return <HearingsView />;
      default:
        return <CasesView onSelectCase={setSelectedCase} selectedCase={selectedCase} />;
    }
  };

  // Icono según rol
  const getRoleIcon = () => {
    switch (role) {
      case 'super_admin':
      case 'socio':
        return <Crown className="w-4 h-4" />;
      case 'abogado_senior':
      case 'abogado_junior':
        return <Gavel className="w-4 h-4" />;
      default:
        return <Users className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex overflow-hidden">
      {/* Role Banner */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-amber-500 text-slate-950 px-4 py-2">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getRoleIcon()}
            <span className="font-medium text-sm">
              Vista del Portal del Cliente · {roleConfig.name}
            </span>
            {!permissions.canSendMessages && (
              <span className="text-xs bg-slate-950/20 px-2 py-0.5 rounded-full">
                Solo lectura
              </span>
            )}
          </div>
          <a 
            href="/dashboard"
            className="text-xs font-medium hover:underline flex items-center gap-1"
          >
            <ArrowLeft className="w-3 h-3" />
            Volver al bufete
          </a>
        </div>
      </div>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 280 : 80 }}
        className="bg-slate-900 border-r border-slate-800 flex flex-col flex-shrink-0 mt-9"
      >
        {/* Logo */}
        <div className="h-20 flex items-center px-6 border-b border-slate-800">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <Scale className="w-6 h-6 text-slate-950" />
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="font-bold text-xl text-white whitespace-nowrap"
                >
                  PORTAL<span className="text-amber-500">CLIENTE</span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Client Info */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-4 border-b border-slate-800"
            >
              <div className="flex items-center gap-3 px-3 py-3 rounded-lg bg-slate-800/50 border border-slate-700">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-full flex items-center justify-center text-lg font-bold text-slate-950">
                  {clienteInfo.avatar}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{clienteInfo.name}</p>
                  <p className="text-xs text-slate-400">Cliente desde {new Date(clienteInfo.clientSince).getFullYear()}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-semibold shadow-lg shadow-amber-500/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 text-left whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {sidebarOpen && item.count > 0 && (
                <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">
                  {item.count}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-slate-800 hover:text-white rounded-xl transition-all">
            <User className="w-5 h-5" />
            <AnimatePresence>
              {sidebarOpen && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Mi Perfil</motion.span>}
            </AnimatePresence>
          </button>
          <a 
            href="/dashboard"
            className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
          >
            <LogOut className="w-5 h-5" />
            <AnimatePresence>
              {sidebarOpen && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Salir del portal</motion.span>}
            </AnimatePresence>
          </a>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 mt-9">
        {/* Header */}
        <header className="h-20 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 flex items-center justify-between px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div>
              <h1 className="text-xl font-bold text-white">
                {menuItems.find(m => m.id === activeTab)?.label}
              </h1>
              <p className="text-sm text-slate-400">
                Bienvenido, {clienteInfo.name.split(' ')[0]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              >
                <Bell className="w-5 h-5" />
                {unreadMessages > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 top-full mt-2 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden"
                  >
                    <div className="p-4 border-b border-slate-800">
                      <h3 className="font-semibold text-white">Notificaciones</h3>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {clienteMessagesData.filter(m => !m.read).slice(0, 3).map((msg) => (
                        <div
                          key={msg.id}
                          className="p-4 border-b border-slate-800 hover:bg-slate-800/50 cursor-pointer transition-colors"
                          onClick={() => { setActiveTab('messages'); setShowNotifications(false); }}
                        >
                          <p className="text-sm font-medium text-white">{msg.subject}</p>
                          <p className="text-xs text-slate-400 mt-1 line-clamp-2">{msg.content}</p>
                          <p className="text-xs text-slate-500 mt-1">{msg.from}</p>
                        </div>
                      ))}
                      {unreadMessages === 0 && (
                        <p className="p-4 text-center text-slate-500 text-sm">No hay notificaciones nuevas</p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick Contact Button */}
            <button 
              onClick={() => setActiveTab('messages')}
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              Contactar
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {renderContent()}
        </main>
      </div>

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
    </div>
  );
}

// Sub-componentes para cada vista

function CasesView({ onSelectCase, selectedCase }: { onSelectCase: (c: ClienteCase | null) => void, selectedCase: ClienteCase | null }) {
  if (selectedCase) {
    return (
      <div className="space-y-6">
        <button 
          onClick={() => onSelectCase(null)}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
          <ChevronRight className="w-4 h-4 rotate-180" />
          Volver a mis casos
        </button>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getCaseStatusColor(selectedCase.status)}`}>
                  {getCaseStatusText(selectedCase.status)}
                </span>
                <span className="text-sm text-slate-400">{selectedCase.type}</span>
              </div>
              <h2 className="text-2xl font-bold text-white">{selectedCase.title}</h2>
              <p className="text-slate-400 mt-1">{selectedCase.id}</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-full flex items-center justify-center text-lg font-bold text-slate-950">
                {selectedCase.lawyerAvatar}
              </div>
              <div>
                <p className="text-sm text-slate-400">Abogado asignado</p>
                <p className="text-white font-medium">{selectedCase.lawyer}</p>
              </div>
            </div>
          </div>

          <p className="text-slate-300 mb-6">{selectedCase.description}</p>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-400">Progreso del caso</span>
              <span className="text-sm font-medium text-white">{selectedCase.progress}%</span>
            </div>
            <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${
                  selectedCase.progress === 100 ? 'bg-emerald-500' :
                  selectedCase.progress > 50 ? 'bg-amber-500' : 'bg-blue-500'
                }`}
                style={{ width: `${selectedCase.progress}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400">Última actualización</p>
              <p className="text-white font-medium">{new Date(selectedCase.lastUpdate).toLocaleDateString('es-ES')}</p>
            </div>
            {selectedCase.nextHearing && (
              <div className="p-4 bg-slate-800/50 rounded-xl">
                <p className="text-xs text-slate-400">Próxima audiencia</p>
                <p className="text-white font-medium">{new Date(selectedCase.nextHearing).toLocaleDateString('es-ES')}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl">
          <p className="text-2xl font-bold text-white">{clienteCasesData.length}</p>
          <p className="text-sm text-slate-400">Total casos</p>
        </div>
        <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl">
          <p className="text-2xl font-bold text-emerald-400">{clienteCasesData.filter(c => c.status === 'active').length}</p>
          <p className="text-sm text-slate-400">Activos</p>
        </div>
        <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl">
          <p className="text-2xl font-bold text-amber-400">{clienteCasesData.filter(c => c.status === 'pending').length}</p>
          <p className="text-sm text-slate-400">Pendientes</p>
        </div>
        <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl">
          <p className="text-2xl font-bold text-slate-400">{clienteCasesData.filter(c => c.status === 'closed').length}</p>
          <p className="text-sm text-slate-400">Cerrados</p>
        </div>
      </div>

      {/* Cases List */}
      <div className="grid gap-4">
        {clienteCasesData.map((caseItem, index) => (
          <motion.div
            key={caseItem.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => onSelectCase(caseItem)}
            className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl cursor-pointer hover:border-amber-500/50 transition-colors group"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getCaseStatusColor(caseItem.status)}`}>
                    {getCaseStatusText(caseItem.status)}
                  </span>
                  <span className="text-xs text-slate-500">{caseItem.type}</span>
                  <span className="text-xs text-slate-500">{caseItem.id}</span>
                </div>
                <h3 className="text-lg font-semibold text-white group-hover:text-amber-500 transition-colors">{caseItem.title}</h3>
                <p className="text-sm text-slate-400 mt-1">{caseItem.description}</p>
                
                <div className="flex items-center gap-6 mt-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full flex items-center justify-center text-xs font-medium text-slate-300">
                      {caseItem.lawyerAvatar}
                    </div>
                    <span className="text-sm text-slate-300">{caseItem.lawyer}</span>
                  </div>
                  {caseItem.nextHearing && (
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <Calendar className="w-4 h-4" />
                      Próxima audiencia: {new Date(caseItem.nextHearing).toLocaleDateString('es-ES')}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="text-right ml-4">
                <div className="text-2xl font-bold text-white">{caseItem.progress}%</div>
                <div className="text-xs text-slate-400">Progreso</div>
              </div>
            </div>
            
            <div className="mt-4 h-2 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${
                  caseItem.progress === 100 ? 'bg-emerald-500' :
                  caseItem.progress > 50 ? 'bg-amber-500' : 'bg-blue-500'
                }`}
                style={{ width: `${caseItem.progress}%` }}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function InvoicesView({ 
  onSelectInvoice, 
  selectedInvoice,
  onDownloadInvoice,
  onPayInvoice
}: { 
  onSelectInvoice: (i: ClienteInvoice | null) => void, 
  selectedInvoice: ClienteInvoice | null,
  onDownloadInvoice: (id: string) => void,
  onPayInvoice: (id: string) => void
}) {
  if (selectedInvoice) {
    return (
      <div className="space-y-6">
        <button 
          onClick={() => onSelectInvoice(null)}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
          <ChevronRight className="w-4 h-4 rotate-180" />
          Volver a facturas
        </button>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8">
          <div className="flex items-start justify-between mb-8">
            <div>
              <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getInvoiceStatusColor(selectedInvoice.status)}`}>
                {getInvoiceStatusText(selectedInvoice.status)}
              </span>
              <h2 className="text-3xl font-bold text-white mt-4">{selectedInvoice.id}</h2>
              <p className="text-slate-400 mt-1">{selectedInvoice.concept}</p>
            </div>
            <div className="text-right">
              <p className="text-4xl font-bold text-white">€{selectedInvoice.amount.toLocaleString()}</p>
              <p className="text-slate-400">{selectedInvoice.caseTitle}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400">Fecha de emisión</p>
              <p className="text-white font-medium">{new Date(selectedInvoice.issueDate).toLocaleDateString('es-ES')}</p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-xs text-slate-400">Fecha de vencimiento</p>
              <p className="text-white font-medium">{new Date(selectedInvoice.dueDate).toLocaleDateString('es-ES')}</p>
            </div>
            {selectedInvoice.paidDate && (
              <div className="p-4 bg-slate-800/50 rounded-xl">
                <p className="text-xs text-slate-400">Fecha de pago</p>
                <p className="text-emerald-400 font-medium">{new Date(selectedInvoice.paidDate).toLocaleDateString('es-ES')}</p>
              </div>
            )}
          </div>

          {selectedInvoice.status === 'pending' && (
            <div className="flex gap-4">
              <button 
                onClick={() => onPayInvoice(selectedInvoice.id)}
                className="flex-1 py-3 bg-emerald-500 text-slate-950 font-semibold rounded-xl hover:bg-emerald-400 transition-colors"
              >
                Pagar ahora
              </button>
              <button 
                onClick={() => onDownloadInvoice(selectedInvoice.id)}
                className="px-6 py-3 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-colors"
              >
                Descargar PDF
              </button>
            </div>
          )}
          {selectedInvoice.status === 'paid' && (
            <button 
              onClick={() => onDownloadInvoice(selectedInvoice.id)}
              className="px-6 py-3 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Descargar recibo
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Financial Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl">
          <p className="text-2xl font-bold text-white">€{clienteFinancialSummary.totalBilled.toLocaleString()}</p>
          <p className="text-sm text-slate-400">Total facturado</p>
        </div>
        <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl">
          <p className="text-2xl font-bold text-emerald-400">€{clienteFinancialSummary.totalPaid.toLocaleString()}</p>
          <p className="text-sm text-slate-400">Total pagado</p>
        </div>
        <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl">
          <p className="text-2xl font-bold text-amber-400">€{clienteFinancialSummary.totalPending.toLocaleString()}</p>
          <p className="text-sm text-slate-400">Pendiente</p>
        </div>
        <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl">
          <p className="text-2xl font-bold text-red-400">€{clienteFinancialSummary.totalOverdue.toLocaleString()}</p>
          <p className="text-sm text-slate-400">Vencido</p>
        </div>
      </div>

      {/* Invoices List */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/80">
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Factura</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Caso</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Importe</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Estado</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Vencimiento</th>
              <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {clienteInvoicesData.map((invoice) => (
              <tr 
                key={invoice.id} 
                onClick={() => onSelectInvoice(invoice)}
                className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors cursor-pointer"
              >
                <td className="py-4 px-6">
                  <p className="text-sm font-medium text-white">{invoice.id}</p>
                  <p className="text-xs text-slate-500">{invoice.concept}</p>
                </td>
                <td className="py-4 px-6">
                  <p className="text-sm text-slate-300">{invoice.caseTitle}</p>
                </td>
                <td className="py-4 px-6">
                  <p className="text-sm font-bold text-white">€{invoice.amount.toLocaleString()}</p>
                </td>
                <td className="py-4 px-6">
                  <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getInvoiceStatusColor(invoice.status)}`}>
                    {getInvoiceStatusText(invoice.status)}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <p className="text-sm text-slate-300">{new Date(invoice.dueDate).toLocaleDateString('es-ES')}</p>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={(e) => { e.stopPropagation(); onSelectInvoice(invoice); }}
                      className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); onDownloadInvoice(invoice.id); }}
                      className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DocumentsView({ 
  onDownloadDocument,
  onUploadDocument
}: { 
  onDownloadDocument: (title: string) => void;
  onUploadDocument: () => void;
}) {
  const [filter, setFilter] = useState('all');
  
  const filteredDocs = filter === 'all' 
    ? clienteDocumentsData 
    : clienteDocumentsData.filter(d => d.type === filter);

  // Convertir documentos a Files para compresión (simulado)
  const getAllDocumentsAsFiles = (): File[] => {
    // En una implementación real, esto obtendría los archivos reales
    return [];
  };

  return (
    <div className="space-y-6">
      {/* Header con botón de compresión */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white">Mis Documentos</h3>
          <p className="text-sm text-slate-400">
            {clienteDocumentsData.length} documentos disponibles
          </p>
        </div>
        <CompressButton
          files={getAllDocumentsAsFiles()}
          defaultFilename={`Mis_Documentos_${new Date().toISOString().split('T')[0]}`}
          variant="secondary"
          label="📦 Descargar todos"
          onSuccess={() => console.log('Documentos descargados')}
          onError={(err) => console.error('Error:', err)}
        />
      </div>

      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: 'Todos' },
          { id: 'contract', label: 'Contratos' },
          { id: 'court', label: 'Judiciales' },
          { id: 'evidence', label: 'Evidencias' },
          { id: 'invoice', label: 'Facturas' },
        ].map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              filter === f.id
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocs.map((doc, index) => (
          <motion.div
            key={doc.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl hover:border-amber-500/30 transition-colors group"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center flex-shrink-0">
                <FileText className="w-6 h-6 text-amber-500" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-white truncate group-hover:text-amber-500 transition-colors">
                  {doc.title}
                </h4>
                {doc.caseTitle && (
                  <p className="text-xs text-slate-400 mt-1">{doc.caseTitle}</p>
                )}
                <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                  <span>{doc.size}</span>
                  <span>•</span>
                  <span>{new Date(doc.uploadedAt).toLocaleDateString('es-ES')}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-800">
              <span className="text-xs text-slate-400">Subido por {doc.uploadedBy}</span>
              <button 
                onClick={() => onDownloadDocument(doc.title)}
                className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Upload Area */}
      <button 
        onClick={onUploadDocument}
        className="w-full p-8 bg-slate-900/30 border-2 border-dashed border-slate-800 rounded-2xl text-center hover:border-amber-500/30 transition-colors"
      >
        <Upload className="w-12 h-12 text-slate-500 mx-auto mb-4" />
        <p className="text-white font-medium mb-2">Arrastra archivos aquí o haz clic para subir</p>
        <p className="text-sm text-slate-400">PDF, Word, Excel hasta 10MB</p>
      </button>
    </div>
  );
}

function MessagesView({ 
  canSendMessages,
  onSendMessage
}: { 
  canSendMessages: boolean;
  onSendMessage: (content: string) => void;
}) {
  const [selectedMsg, setSelectedMsg] = useState<ClienteMessage | null>(null);
  const [replyText, setReplyText] = useState('');
  const [messages, setMessages] = useState<ClienteMessage[]>(clienteMessagesData);

  const handleSendReply = () => {
    if (!replyText.trim()) return;
    onSendMessage(replyText);
    setReplyText('');
    setSelectedMsg(null);
    // Marcar como leído
    if (selectedMsg) {
      setMessages(prev => prev.map(m => m.id === selectedMsg.id ? { ...m, read: true } : m));
    }
  };

  if (selectedMsg) {
    return (
      <div className="space-y-6">
        <button 
          onClick={() => setSelectedMsg(null)}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
          <ChevronRight className="w-4 h-4 rotate-180" />
          Volver a mensajes
        </button>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-start gap-4 mb-6 pb-6 border-b border-slate-800">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-full flex items-center justify-center text-lg font-bold text-slate-950">
              {selectedMsg.fromAvatar}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h3 className="font-semibold text-white">{selectedMsg.from}</h3>
                <span className="text-xs text-slate-500">{selectedMsg.fromRole}</span>
              </div>
              <p className="text-lg text-white font-medium">{selectedMsg.subject}</p>
              <p className="text-xs text-slate-400 mt-1">
                {new Date(selectedMsg.timestamp).toLocaleString('es-ES')}
              </p>
            </div>
            {selectedMsg.caseTitle && (
              <span className="px-3 py-1 bg-slate-800 text-slate-300 text-xs rounded-full">
                {selectedMsg.caseTitle}
              </span>
            )}
          </div>

          <div className="prose prose-invert max-w-none mb-8">
            <p className="text-slate-300 leading-relaxed">{selectedMsg.content}</p>
          </div>

          {/* Reply Form */}
          {canSendMessages && (
            <div className="bg-slate-800/50 rounded-xl p-4">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Escribe tu respuesta..."
                className="w-full bg-transparent text-white placeholder-slate-500 resize-none focus:outline-none"
                rows={4}
              />
              <div className="flex justify-end mt-4">
                <button 
                  onClick={handleSendReply}
                  disabled={!replyText.trim()}
                  className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" />
                  Enviar respuesta
                </button>
              </div>
            </div>
          )}
          {!canSendMessages && (
            <div className="p-4 bg-slate-800/30 border border-slate-700 rounded-xl">
              <p className="text-sm text-slate-400 text-center">
                Tu rol no tiene permisos para enviar mensajes desde el portal del cliente.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((msg, index) => (
        <motion.div
          key={msg.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          onClick={() => setSelectedMsg(msg)}
          className={`p-4 bg-slate-900/60 border rounded-2xl cursor-pointer hover:border-amber-500/30 transition-colors ${
            !msg.read ? 'border-amber-500/30 bg-amber-500/5' : 'border-slate-800'
          }`}
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full flex items-center justify-center text-lg font-medium text-slate-300 border border-slate-700">
              {msg.fromAvatar}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-1">
                <h4 className="font-medium text-white">{msg.from}</h4>
                <span className="text-xs text-slate-500">{msg.fromRole}</span>
                {!msg.read && (
                  <span className="w-2 h-2 bg-amber-500 rounded-full" />
                )}
              </div>
              <p className="text-white font-medium mb-1">{msg.subject}</p>
              <p className="text-sm text-slate-400 line-clamp-2">{msg.content}</p>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-xs text-slate-500">
                  {new Date(msg.timestamp).toLocaleString('es-ES')}
                </span>
                {msg.caseTitle && (
                  <span className="text-xs px-2 py-0.5 bg-slate-800 text-slate-400 rounded-full">
                    {msg.caseTitle}
                  </span>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function HearingsView() {
  return (
    <div className="space-y-6">
      {/* Upcoming Summary */}
      <div className="p-6 bg-gradient-to-r from-amber-500/10 to-amber-600/10 border border-amber-500/20 rounded-2xl">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-amber-500/20 rounded-2xl flex items-center justify-center">
            <Calendar className="w-8 h-8 text-amber-500" />
          </div>
          <div>
            <p className="text-3xl font-bold text-white">{clienteHearingsData.length}</p>
            <p className="text-slate-400">Audiencias programadas</p>
          </div>
        </div>
      </div>

      {/* Hearings List */}
      <div className="space-y-4">
        {clienteHearingsData.map((hearing, index) => (
          <motion.div
            key={hearing.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-slate-800 rounded-2xl flex flex-col items-center justify-center flex-shrink-0">
                  <span className="text-xs text-slate-400 uppercase">
                    {new Date(hearing.date).toLocaleDateString('es-ES', { month: 'short' })}
                  </span>
                  <span className="text-2xl font-bold text-white">
                    {new Date(hearing.date).getDate()}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-white text-lg">{hearing.type}</h3>
                  <p className="text-slate-400">{hearing.caseTitle}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {hearing.time}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      {hearing.lawyer}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2 md:text-right">
                <div className="px-4 py-2 bg-slate-800 rounded-xl">
                  <p className="text-xs text-slate-400">Ubicación</p>
                  <p className="text-sm text-white">{hearing.location}</p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Info Box */}
      <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-400">Información importante</p>
            <p className="text-sm text-slate-300 mt-1">
              Le recomendamos llegar 30 minutos antes de la hora programada. 
              Traiga identificación oficial y todos los documentos relacionados con su caso.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
