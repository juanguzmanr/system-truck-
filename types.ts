
export enum OperatorStatus {
  OPERATIVE = 'Operativo',
  OBSERVATION = 'En observación',
  ACTIVE_PAUSE_ASSIGNED = 'Pausa activa asignada',
  ACTIVE_PAUSE_COMPLETED = 'Pausa activa completada'
}

export enum TruckStatus {
  IN_OPERATION = 'En operación',
  STOPPED_SAFE = 'Detenido en punto seguro'
}

export interface DrowsinessEvent {
  id: string;
  timestamp: Date;
}

export interface Message {
  id: string;
  sender: 'System' | 'Dispatcher' | 'Operator';
  text: string;
  timestamp: Date;
}

export interface Operator {
  id: string;
  code: string;
  name: string;
  avatar: string;
  truckId: string;
  plate: string;
  speed: number;
  location: string;
  status: OperatorStatus;
  truckStatus: TruckStatus;
  events: DrowsinessEvent[];
  messages: Message[];
  requiresConfirmation: boolean;
  stoppedAt?: Date;
}
