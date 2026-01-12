
import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import SidebarRanking from './components/SidebarRanking';
import CurrentEventPanel from './components/CurrentEventPanel';
import { Operator, OperatorStatus, TruckStatus, Message, DrowsinessEvent } from './types';
import { INITIAL_OPERATORS } from './constants';

const PAUSE_LIMIT = 300000; // 5 min

const App: React.FC = () => {
  const [operators, setOperators] = useState<Operator[]>(INITIAL_OPERATORS);
  const [selectedId, setSelectedId] = useState<string>('1');

  const selectedOperator = operators.find(o => o.id === selectedId);

  useEffect(() => {
    const monitor = setInterval(() => {
      setOperators(prev => prev.map(op => {
        if (op.status === OperatorStatus.ACTIVE_PAUSE_ASSIGNED && op.truckStatus === TruckStatus.STOPPED_SAFE && op.stoppedAt) {
          if (Date.now() - new Date(op.stoppedAt).getTime() >= PAUSE_LIMIT) {
            return {
              ...op,
              status: OperatorStatus.OPERATIVE,
              truckStatus: TruckStatus.IN_OPERATION,
              speed: 35,
              stoppedAt: undefined,
              events: [],
              messages: [...op.messages, { id: `res-${Date.now()}`, sender: 'System' as const, text: 'SISTEMA: Protocolo de pausa activa finalizado con éxito. Equipo liberado.', timestamp: new Date() }]
            };
          }
        }
        return op;
      }));
    }, 5000);
    return () => clearInterval(monitor);
  }, []);

  const handleNewEvent = useCallback((id: string) => {
    setOperators(prev => prev.map(op => {
      if (op.id !== id) return op;
      const newEvent: DrowsinessEvent = { id: `ev-${Date.now()}`, timestamp: new Date() };
      const updatedEvents = [...op.events, newEvent];
      const recent = updatedEvents.filter(e => e.timestamp > new Date(Date.now() - 600000));
      
      let status = op.status;
      let reqConf = op.requiresConfirmation;
      const msgs = [...op.messages];

      if (recent.length >= 5) {
        status = OperatorStatus.ACTIVE_PAUSE_ASSIGNED;
        reqConf = false;
        msgs.push({ id: `alert-${Date.now()}`, sender: 'System', text: 'ALERTA CRÍTICA: Fatiga extrema. Realice pausa activa inmediata.', timestamp: new Date() });
      } else if (recent.length >= 3) {
        status = OperatorStatus.OBSERVATION;
        reqConf = true;
        msgs.push({ id: `obs-${Date.now()}`, sender: 'System', text: `HEXAGON: ${recent.length} eventos en 10 min. Requiere verificación.`, timestamp: new Date() });
      }

      return { ...op, events: updatedEvents, status, requiresConfirmation: reqConf, messages: msgs };
    }));
  }, []);

  const handleSendMessage = useCallback((text: string) => {
    setOperators(prev => prev.map(op => {
      if (op.id !== selectedId) return op;
      return { ...op, messages: [...op.messages, { id: `m-${Date.now()}`, sender: 'Dispatcher', text, timestamp: new Date() }] };
    }));
  }, [selectedId]);

  const handleAskStatus = useCallback((name: string) => {
    setOperators(prev => prev.map(op => {
      if (op.id !== selectedId) return op;
      const msgs = [...op.messages, { id: `ask-${Date.now()}`, sender: 'Dispatcher' as const, text: `${name}, reporte estado de fatiga por favor.`, timestamp: new Date() }];
      setTimeout(() => {
        setOperators(curr => curr.map(o => o.id === selectedId ? { ...o, messages: [...o.messages, { id: `ans-${Date.now()}`, sender: 'Operator' as const, text: 'Copiado Central, me encuentro bien, prosigo.', timestamp: new Date() }] } : o));
      }, 2000);
      return { ...op, messages: msgs };
    }));
  }, [selectedId]);

  return (
    <div className="flex flex-col h-screen overflow-hidden text-slate-100 bg-slate-950 font-sans">
      <Header />
      <main className="flex-1 flex min-h-0 overflow-hidden">
        <SidebarRanking operators={operators} selectedId={selectedId} onSelect={setSelectedId} />
        <CurrentEventPanel 
          operator={selectedOperator}
          onAssignPause={() => setOperators(prev => prev.map(op => op.id === selectedId ? { ...op, status: OperatorStatus.ACTIVE_PAUSE_ASSIGNED, requiresConfirmation: false } : op))}
          onOperatorStop={() => setOperators(prev => prev.map(op => op.id === selectedId ? { ...op, truckStatus: TruckStatus.STOPPED_SAFE, speed: 0, stoppedAt: new Date() } : op))}
          onSimulateEvent={() => handleNewEvent(selectedId)}
          onSimulateVimsResume={() => setOperators(prev => prev.map(op => op.id === selectedId ? { ...op, status: OperatorStatus.OPERATIVE, events: [] } : op))}
          onAskStatus={handleAskStatus}
          onSendMessage={handleSendMessage}
        />
      </main>
      <footer className="h-8 bg-slate-900 border-t border-slate-700 px-6 flex items-center justify-between text-[10px] uppercase font-bold text-slate-500">
        <div className="flex gap-4"><span>HEXAGON SECURITY v4.2</span><span className="text-green-500">CANAL EN LÍNEA</span></div>
        <div>OPS MINING &copy; 2025</div>
      </footer>
    </div>
  );
};

export default App;
