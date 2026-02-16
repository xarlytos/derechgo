// ============================================
// UTILIDADES DEL DASHBOARD
// ============================================

export const getStatusColor = (status: string) => {
  switch (status) {
    case 'active': return 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30';
    case 'pending': return 'bg-amber-500/20 text-amber-500 border-amber-500/30';
    case 'closed': return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    case 'urgent': return 'bg-red-500/20 text-red-500 border-red-500/30 animate-pulse';
    default: return 'bg-slate-500/20 text-slate-400';
  }
};

export const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'high': return 'text-red-500';
    case 'medium': return 'text-amber-500';
    case 'low': return 'text-emerald-500';
    default: return 'text-slate-400';
  }
};

export const getStatusText = (status: string) => {
  switch (status) {
    case 'active': return 'Activo';
    case 'pending': return 'Pendiente';
    case 'closed': return 'Cerrado';
    case 'urgent': return 'Urgente';
    default: return status;
  }
};

export const getPriorityLabel = (priority: string) => {
  switch (priority) {
    case 'high': return 'Alta';
    case 'medium': return 'Media';
    case 'low': return 'Baja';
    default: return priority;
  }
};

export const getColorClass = (color: string, type: 'bg' | 'text' = 'bg') => {
  const colors: Record<string, Record<string, string>> = {
    blue: { bg: 'bg-blue-500/20', text: 'text-blue-500' },
    emerald: { bg: 'bg-emerald-500/20', text: 'text-emerald-500' },
    amber: { bg: 'bg-amber-500/20', text: 'text-amber-500' },
    purple: { bg: 'bg-purple-500/20', text: 'text-purple-500' },
    rose: { bg: 'bg-rose-500/20', text: 'text-rose-500' },
    cyan: { bg: 'bg-cyan-500/20', text: 'text-cyan-500' },
    red: { bg: 'bg-red-500/20', text: 'text-red-500' },
  };
  return colors[color]?.[type] || colors.blue[type];
};
