// REGRAS DA CLÍNICA NA TELA: só decidem o que aparece.
// Quem garante é o servidor, em backend/src/appointments/schedule-rules.ts
export const OPENING_HOUR = 8;
export const CLOSING_HOUR = 18;
export const SLOT_MINUTES = 30;
export const DURATIONS = [30, 60];

// Os horários da grade: 08:00, 08:30, ... 17:30
const slotCount = ((CLOSING_HOUR - OPENING_HOUR) * 60) / SLOT_MINUTES;

export const SLOTS = Array.from({ length: slotCount }, (_, index) => {
  const minutes = OPENING_HOUR * 60 + index * SLOT_MINUTES;
  const hour = String(Math.floor(minutes / 60)).padStart(2, '0');
  const minute = String(minutes % 60).padStart(2, '0');
  return `${hour}:${minute}`;
});
