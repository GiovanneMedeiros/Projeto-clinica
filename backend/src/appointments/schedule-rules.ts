export function validateSchedule(
  startAt: Date,
  durationMinutes: number,
  now: Date,
): string | null {
  if (startAt <= now) {
    return 'Não é possível marcar no passado.';
  }

  // Belém é UTC-3: tirando 3 horas, os métodos getUTC mostram o relógio de Belém
  const belem = new Date(startAt.getTime() - 3 * 60 * 60 * 1000);
  const minutes = belem.getUTCMinutes();
  const start = belem.getUTCHours() * 60 + minutes;
  const end = start + durationMinutes;

  if (minutes % 30 !== 0 || belem.getUTCSeconds() !== 0) {
    return 'O horário deve começar em :00 ou :30.';
  }

  if (start < 8 * 60 || end > 18 * 60) {
    return 'A clínica atende das 08:00 às 18:00.';
  }

  return null;
}
