import { Calendar, Zap } from 'lucide-react';

export function WelcomeBanner() {
  return (
    <div className="px-6 lg:px-8 pt-8 pb-6">
      <div className="bg-gradient-to-r from-amber-500/10 via-amber-600/5 to-slate-900 border border-amber-500/20 rounded-2xl p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">¡Buenos días, Juan!</h1>
            <p className="text-slate-400">
              Tienes <span className="text-amber-500 font-semibold">3 plazos críticos</span> esta semana y <span className="text-amber-500 font-semibold">2 mensajes</span> pendientes.
            </p>
          </div>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 border border-slate-700 text-white rounded-xl hover:border-amber-500/30 transition-colors">
              <Calendar className="w-4 h-4" />
              Ver agenda
            </button>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 text-slate-950 font-semibold rounded-xl hover:bg-amber-400 transition-colors">
              <Zap className="w-4 h-4" />
              Acción rápida
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
