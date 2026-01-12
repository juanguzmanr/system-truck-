
import { Operator, OperatorStatus, TruckStatus, Message, DrowsinessEvent } from './types';

const maleNames = ['Carlos', 'Juan', 'Roberto', 'Ricardo', 'Andrés', 'Héctor', 'Fernando', 'Miguel', 'Luis', 'José', 'Pablo', 'Sergio', 'Raúl', 'Jorge', 'Francisco'];
const femaleNames = ['Elena', 'Mariana', 'Sofía', 'Gabriela', 'Valentina', 'Laura', 'Isabel', 'Rosa', 'Carla', 'Diana', 'Mónica', 'Beatriz', 'Patricia', 'Alicia', 'Teresa'];
const lastNames = ['Mendoza', 'Rodríguez', 'Pérez', 'Soto', 'Gómez', 'Martínez', 'Luna', 'Ríos', 'Castro', 'Paredes', 'Bravo', 'Méndez', 'Silva', 'Ortega', 'Ángel', 'Espinoza', 'Cáceres', 'Vargas', 'Martínez', 'Flores', 'Ruiz', 'Guerrero', 'Villalobos', 'Guzmán', 'Ramírez', 'Quispe', 'Heredia', 'Valdivia', 'Sánchez', 'Torres'];
const miningLocations = ['Rampa Norte', 'Sector Fase 5', 'Botadero Sur', 'Chancado Primario', 'Taller Central', 'Frente de Carga 12', 'Stockpile', 'Zona Lixiviación', 'Rampa Este', 'Tajo Central', 'Sector 4B', 'Nivel 410', 'Acceso Taller', 'Botadero Norte', 'Rampa Oeste'];

const maleFaceIds = ['photo-1500648767791-00dcc994a43e', 'photo-1507003211169-0a1dd7228f2d', 'photo-1566492031773-4f4e44671857', 'photo-1506794778202-cad84cf45f1d', 'photo-1560250097-0b93528c311a', 'photo-1531427186611-ecfd6d936c79', 'photo-1552058544-f2b08422138a', 'photo-1599566150163-29194dcaad36'];
const femaleFaceIds = ['photo-1494790108377-be9c29b29330', 'photo-1438761681033-6461ffad8d80', 'photo-1544005313-94ddf0286df2', 'photo-1554151228-14d9def656e4', 'photo-1573496359142-b8d87734a5a2', 'photo-1487412720507-e7ab37603c6f', 'photo-1581092918056-0c4c3acd3789', 'photo-1581092160562-40aa08e78837'];

const generateOperators = (): Operator[] => {
  const operators: Operator[] = [];
  for (let i = 1; i <= 50; i++) {
    const isFemale = i % 2 === 0;
    const firstName = isFemale ? femaleNames[Math.floor(i / 2) % femaleNames.length] : maleNames[Math.floor(i / 2) % maleNames.length];
    const lastName = lastNames[(i * 3) % lastNames.length];
    const location = miningLocations[i % miningLocations.length];
    const id = i.toString();
    const facePool = isFemale ? femaleFaceIds : maleFaceIds;
    const avatar = `https://images.unsplash.com/${facePool[i % facePool.length]}?auto=format&fit=crop&q=80&w=400&h=400`;

    let events: DrowsinessEvent[] = [];
    if (i <= 10) {
      const count = (i % 4) + 2; // Asegura al menos 2 para el sidebar
      events = Array.from({ length: count }, (_, k) => ({ id: `e-${id}-${k}`, timestamp: new Date(Date.now() - (k * 3 * 60000)) }));
    }

    operators.push({
      id,
      code: `OP-${1000 + i}`,
      name: `${firstName} ${lastName}`,
      avatar,
      truckId: `HT${i.toString().padStart(3, '0')}`,
      plate: `GHT-${100 + i}`,
      speed: i <= 3 ? 0 : 35 + Math.floor(Math.random() * 15),
      location: `${location} - Nivel ${300 + (i % 5) * 50}`,
      status: i <= 3 ? OperatorStatus.ACTIVE_PAUSE_ASSIGNED : (events.length >= 3 ? OperatorStatus.OBSERVATION : OperatorStatus.OPERATIVE),
      truckStatus: i <= 3 ? TruckStatus.STOPPED_SAFE : TruckStatus.IN_OPERATION,
      events,
      messages: [],
      requiresConfirmation: events.length >= 3,
      stoppedAt: i <= 3 ? new Date(Date.now() - 120000) : undefined
    });
  }
  return operators;
};

export const INITIAL_OPERATORS = generateOperators();
