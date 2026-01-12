
import React, { useState, useEffect } from 'react';

const Header: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hour = time.getHours();
  const isDayShift = hour >= 7 && hour < 19;

  return (
    <header className="bg-slate-900 border-b border-slate-700 h-16 flex items-center justify-between px-8 shrink-0">
      <div className="flex items-center gap-4">
        <div className="bg-yellow-400 p-2 rounded shadow-[0_0_15px_rgba(250,204,21,0.3)]">
          <svg className="w-6 h-6 text-slate-900" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L1 21h22L12 2zm0 3.45l8.15 14.1H3.85L12 5.45zM11 10v4h2v-4h-2zm0 6v2h2v-2h-2z" />
          </svg>
        </div>
        <div>
          <h1 className="text-xl font-bold uppercase tracking-wider text-slate-100">MT Operator Safety System</h1>
          <p className="text-[10px] text-slate-500 font-bold tracking-[0.2em] -mt-1 uppercase">Control de Fatiga HEXAGON</p>
        </div>
      </div>

      <div className="flex items-center gap-8">
        <div className="flex flex-col items-end border-r border-slate-700 pr-8">
          <span className="text-[10px] uppercase text-slate-500 font-bold tracking-widest mb-1">Turno</span>
          <div className={`flex items-center gap-2 px-3 py-1 rounded border font-bold text-xs ${isDayShift ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-500' : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'}`}>
            {isDayShift ? 'DÍA (07:00 - 19:00)' : 'NOCHE (19:00 - 07:00)'}
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px] uppercase text-slate-500 font-bold tracking-widest mb-1">Hora Local</span>
          <span className="text-slate-100 font-mono text-base font-medium">
            {time.toLocaleDateString()} <span className="text-yellow-400 font-bold ml-2">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}</span>
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;
