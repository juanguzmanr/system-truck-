
import React, { useState, useEffect, useRef } from 'react';
import { Operator, OperatorStatus, TruckStatus } from '../types';

interface CurrentEventPanelProps {
  operator: Operator | undefined;
  onAssignPause: () => void;
  onOperatorStop: () => void;
  onSimulateEvent: () => void;
  onSimulateVimsResume: () => void;
  onAskStatus: (name: string) => void;
  onSendMessage: (text: string) => void;
}

const CurrentEventPanel: React.FC<CurrentEventPanelProps> = ({ operator, onAssignPause, onOperatorStop, onSimulateEvent, onSimulateVimsResume, onAskStatus, onSendMessage }) => {
  const [secondsRemaining, setSecondsRemaining] = useState<number>(0);
  const [chatText, setChatText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let interval: number;
    if (operator?.stoppedAt && operator.status === OperatorStatus.ACTIVE_PAUSE_ASSIGNED) {
      const update = () => {
        const diffMs = Date.now() - new Date(operator.stoppedAt!).getTime();
        setSecondsRemaining(Math.max(0, Math.floor((300000 - diffMs) / 1000)));
      };
      update();
      interval = window.setInterval(update, 1000);
    }
    return () => clearInterval(interval);
  }, [operator?.stoppedAt, operator?.status]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [operator?.messages]);

  if (!operator) return <div className="flex-1 flex items-center justify-center text-slate-600 bg-slate-950/30">Seleccione un equipo para monitoreo</div>;

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950/30 overflow-hidden">
      <div className="p-6 border-b border-slate-800 bg-slate-900/30 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-6">
          <img src={operator.avatar} alt={operator.name} className="w-24 h-24 rounded-full object-cover border-4 border-slate-700 shadow-xl" />
          <div>
            <h2 className="text-3xl font-bold text-slate-100 mb-1">{operator.name}</h2>
            <div className="flex gap-10">
              <span className="text-slate-400 font-mono text-xl font-bold uppercase">COD: <span className="text-slate-100">{operator.code}</span></span>
              <span className="text-slate-400 font-mono text-xl font-bold uppercase">EQUIPO: <span className="text-slate-100">{operator.truckId}</span></span>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          {operator.status === OperatorStatus.ACTIVE_PAUSE_ASSIGNED ? (
            <button onClick={onSimulateVimsResume} className="px-6 py-3 bg-green-900/30 text-green-400 rounded border border-green-800 font-bold uppercase text-xs">Liberar Manual</button>
          ) : (
            <button onClick={onSimulateEvent} className="px-6 py-3 bg-red-900/30 text-red-400 rounded border border-red-800 font-bold uppercase text-xs animate-pulse">Simular HEXAGON</button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 flex-1 min-h-0">
        <div className="p-8 border-r border-slate-800 space-y-8 overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
              <span className="text-[10px] font-bold uppercase text-slate-500 block mb-2">Velocidad Actual</span>
              <span className="text-5xl font-mono font-bold text-slate-100">{operator.speed} <span className="text-xs text-slate-500">km/h</span></span>
            </div>
            <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
              <span className="text-[10px] font-bold uppercase text-slate-500 block mb-2">Eventos Totales</span>
              <span className={`text-5xl font-mono font-bold ${operator.events.length >= 5 ? 'text-red-500' : 'text-yellow-500'}`}>{operator.events.length}</span>
            </div>
          </div>

          {operator.status === OperatorStatus.ACTIVE_PAUSE_ASSIGNED && (
            <div className="bg-red-950/20 border border-red-500/50 p-6 rounded-xl relative">
              <span className="text-[10px] font-bold uppercase text-red-400 block mb-2">Cronómetro Pausa Activa</span>
              <div className="flex justify-between items-end">
                <span className="text-5xl font-mono font-bold text-red-500">{Math.floor(secondsRemaining / 60)}:{String(secondsRemaining % 60).padStart(2, '0')}</span>
                <span className="text-[10px] text-red-400/70 font-bold">REGLA 5 MIN</span>
              </div>
              {!operator.stoppedAt && (
                <button onClick={onOperatorStop} className="mt-4 w-full bg-red-600 text-white py-3 rounded font-bold uppercase text-xs">Simular Detención del Camión</button>
              )}
            </div>
          )}

          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
             <span className="text-[10px] font-bold uppercase text-slate-500 block mb-2">Ubicación Actual</span>
             <span className="text-slate-100 font-bold text-lg">{operator.location}</span>
          </div>
        </div>

        <div className="flex flex-col bg-slate-900/40">
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
            {operator.messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.sender === 'Operator' ? 'items-start' : 'items-end'}`}>
                <div className={`max-w-[85%] p-3 rounded-lg border ${msg.sender === 'System' ? 'bg-red-950/20 border-red-900 text-red-200' : 'bg-slate-800 border-slate-700 text-slate-200'}`}>
                  <div className="flex justify-between gap-4 mb-1"><span className="text-[8px] font-bold uppercase opacity-50">{msg.sender}</span><span className="text-[8px] opacity-50">{msg.timestamp.toLocaleTimeString()}</span></div>
                  <p className="text-sm font-mono leading-relaxed">{msg.text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 bg-slate-900 border-t border-slate-800 space-y-3">
            {!operator.requiresConfirmation && (
              <button onClick={() => onAskStatus(operator.name.split(' ')[0])} className="w-full bg-slate-800 text-slate-200 py-2 rounded text-[10px] font-bold uppercase border border-slate-700">Verificar Estado Operador</button>
            )}
            {operator.requiresConfirmation && (
              <button onClick={onAssignPause} className="w-full bg-red-600 text-white py-2 rounded font-bold text-[10px] uppercase">Ordenar Pausa Activa (5m)</button>
            )}
            <form onSubmit={(e) => { e.preventDefault(); onSendMessage(chatText); setChatText(''); }} className="flex gap-2">
              <input type="text" value={chatText} onChange={(e) => setChatText(e.target.value)} placeholder="Instrucción directa..." className="flex-1 bg-slate-950 border border-slate-700 rounded px-4 py-2 text-sm text-slate-100 font-mono" />
              <button type="submit" className="bg-blue-600 px-4 rounded font-bold">></button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CurrentEventPanel;
