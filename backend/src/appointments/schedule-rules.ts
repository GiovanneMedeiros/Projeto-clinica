// REGRAS DA CLÍNICA: para mudar horário ou duração, mexa aqui.
// A tela tem os mesmos números em frontend/src/clinic.ts
export const OPENING_HOUR = 8;
export const CLOSING_HOUR = 18;
export const SLOT_MINUTES = 30; // começa só em :00 ou :30
export const ALLOWED_DURATIONS = [30, 60];

const BELEM_OFFSET_HOURS = 3; // Belém é UTC-3

// Devolve a mensagem do problema, ou null quando o horário pode ser marcado
export function validateSchedule(
  startAt: Date,
  durationMinutes: number,
  now: Date,
): string | null {
  // Regra: não marcar no passado
  if (startAt <= now) {
    return 'Não é possível marcar no passado.';
  }

  // Tirando 3 horas, os métodos getUTC mostram o relógio de Belém
  const belem = new Date(
    startAt.getTime() - BELEM_OFFSET_HOURS * 60 * 60 * 1000,
  );
  const minutes = belem.getUTCMinutes();
  const start = belem.getUTCHours() * 60 + minutes;
  const end = start + durationMinutes;

  // Regra: começar em :00 ou :30
  if (minutes % SLOT_MINUTES !== 0 || belem.getUTCSeconds() !== 0) {
    return 'O horário deve começar em :00 ou :30.';
  }

  // Regra: começar e terminar com a clínica aberta
  if (start < OPENING_HOUR * 60 || end > CLOSING_HOUR * 60) {
    return `A clínica atende das ${OPENING_HOUR}h às ${CLOSING_HOUR}h.`;
  }

  return null;
}
