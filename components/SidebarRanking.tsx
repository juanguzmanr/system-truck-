
import React, { useState, useEffect } from 'react';
import { Operator, OperatorStatus } from '../types';

interface SidebarRankingProps {
  operators: Operator[];
  selectedId: string;
  onSelect: (id: string) => void;
}

const SidebarRanking: React.FC<SidebarRankingProps> = ({ operators, selectedId, onSelect }) => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000); 
    return () => clearInterval(timer);
  }, []);

  const getSeverity = (count: number) => {
    if (count >= 5) {
      return { 
        color: 'bg-red-500', 
        label: 'Severo', 
        badge: 'text-red-400 border-red-500/50 bg-red-500/10',
        card: 'border-l-red-600 bg-red-950/20 ring-1 ring-inset ring-red-500/20 animate-[pulse_3s_infinite] shadow-[0_0_20px_rgba(239,68,68,0.15)]',
        icon: true,
        pattern: 'repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(239, 68, 68, 0.05) 5px, rgba(239, 68, 68, 0.05) 10px)'
      };
    }
    if (count >= 3) {
      return { 
        color: 'bg-orange-500', 
        label: 'Crítico', 
        badge: 'text-orange-400 border-orange-500/50 bg-orange-500/10',
        card: 'border-l-orange-500 bg-orange-950/10 ring-2 ring-orange-500/30 border-r border-t border-b border-orange-500/20 animate-[pulse_4s_infinite]',
        icon: true,
        pattern: 'none'
      };
    }
    return { 
      color: 'bg-yellow-500', 
      label: 'Advertencia', 
      badge: 'text-yellow-400 border-yellow-600/50 bg-yellow-500/5',
      card: 'border-l-yellow-500 border-l-[6px] border-dashed border-slate-700/50',
      icon: false,
      pattern: 'none'
    };
  };

  const rankingOperators = operators
    .filter(op => op.events.length >= 2 && op.status !== OperatorStatus.ACTIVE_PAUSE_ASSIGNED)
    .sort((a, b) => b.events.length - a.events.length);

  const pausedOperators = operators.filter(op => op.status === OperatorStatus.ACTIVE_PAUSE_ASSIGNED);

  const calculateElapsed = (stoppedAt: Date | undefined) => {
    if (!stoppedAt) return '0 min';
    return `${Math.floor((now.getTime() - new Date(stoppedAt).getTime()) / 60000)} min`;
  };

  return (
    <div className="w-96 bg-slate-900/50 border-r border-slate-800 flex flex-col h-full overflow-hidden">
      <div className="flex flex-col h-1/2 border-b border-slate-800">
        <div className="p-4 bg-slate-900/80 border-b border-slate-800 flex justify-between items-center">
          <h2 className="text-[11px] font-bold uppercase text-slate-400 tracking-widest">Top Eventos Somnolencia</h2>
          <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-500 font-mono">{rankingOperators.length}</span>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {rankingOperators.map((op) => {
            const severity = getSeverity(op.events.length);
            const isSelected = selectedId === op.id;
            return (
              <button
                key={op.id}
                onClick={() => onSelect(op.id)}
                style={{ backgroundImage: severity.pattern }}
                className={`w-full text-left p-3 border-b border-slate-800/30 transition-all hover:bg-slate-800/40 flex gap-3 items-center relative overflow-hidden ${severity.card} ${isSelected ? 'bg-slate-800/60 ring-2 ring-blue-500/50 z-10' : ''}`}
              >
                <div className="relative shrink-0">
                  <img src={op.avatar} alt={op.name} className={`w-12 h-12 object-cover rounded-full border-2 shadow-sm ${isSelected ? 'border-blue-400' : 'border-slate-700'}`} />
                  <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-slate-900 ${severity.color}`}></div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <div className="truncate pr-2">
                      <div className="flex items-center gap-1.5">
                        <h3 className={`font-bold text-sm truncate ${isSelected ? 'text-white' : 'text-slate-200'}`}>{op.name}</h3>
                        {severity.icon && <span className={`${severity.color.replace('bg-', 'text-')} font-bold`}>△</span>}
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 uppercase">{op.code} | {op.truckId}</span>
                    </div>
                    <div className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border shrink-0 tracking-tighter ${severity.badge}`}>{severity.label}</div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">{op.events.length} EVENTOS</span>
                    {op.events.length >= 3 && (
                      <div className="flex gap-0.5">
                        {Array.from({ length: Math.min(op.events.length, 5) }).map((_, i) => (
                          <div key={i} className={`w-1 h-3 rounded-full ${severity.color}`}></div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex flex-col h-1/2">
        <div className="p-4 bg-red-950/20 border-b border-red-900/30 flex justify-between items-center">
          <h2 className="text-[11px] font-bold uppercase text-red-400 tracking-widest flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span> Pausas Activas
          </h2>
          <span className="text-[10px] bg-red-900/40 px-2 py-0.5 rounded text-red-300 font-mono">{pausedOperators.length}</span>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-red-950/5">
          {pausedOperators.map((op) => (
            <button key={op.id} onClick={() => onSelect(op.id)} className={`w-full text-left p-3 border-b border-red-900/10 transition-all hover:bg-red-900/10 flex gap-3 items-center ${selectedId === op.id ? 'bg-red-900/20 border-l-4 border-l-red-500' : 'border-l-4 border-l-transparent'}`}>
              <img src={op.avatar} alt={op.name} className="w-10 h-10 object-cover rounded-full border border-red-900/30 shrink-0 grayscale" />
              <div className="flex-1 min-w-0 flex justify-between">
                <div>
                  <h3 className="font-bold text-red-200 text-sm">{op.name}</h3>
                  <span className="text-[10px] font-mono text-red-400/60 uppercase">{op.truckId}</span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] block text-red-400/60 font-bold">ELAPSED</span>
                  <span className="text-lg font-mono font-bold text-red-400">{calculateElapsed(op.stoppedAt)}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SidebarRanking;
