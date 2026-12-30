// Tudo o que é data e hora usa o relógio de Belém, não o do computador

const TIME_ZONE = 'America/Belem';

// "09:00"
export function formatTime(isoDate: string) {
  return new Date(isoDate).toLocaleTimeString('pt-BR', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Hoje em Belém, no formato "2027-01-18" (o que o campo de data usa)
export function today() {
  return new Date().toLocaleDateString('en-CA', { timeZone: TIME_ZONE });
}

// "segunda-feira, 18 de janeiro"
export function formatDay(date: string) {
  return new Date(`${date}T12:00:00-03:00`).toLocaleDateString('pt-BR', {
    timeZone: TIME_ZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

// addDays("2027-01-31", 1) devolve "2027-02-01"
export function addDays(date: string, days: number) {
  const noon = new Date(`${date}T12:00:00Z`);
  noon.setUTCDate(noon.getUTCDate() + days);
  return noon.toISOString().slice(0, 10);
}

export function toStartAt(date: string, time: string) {
  return `${date}T${time}:00-03:00`;
}

export function isPast(date: string, time: string) {
  return new Date(toStartAt(date, time)) <= new Date();
}

// Os horários que a clínica oferece: 08:00, 08:30, ... 17:30
export const SLOTS = Array.from({ length: 20 }, (_, index) => {
  const minutes = 8 * 60 + index * 30;
  const hour = String(Math.floor(minutes / 60)).padStart(2, '0');
  const minute = String(minutes % 60).padStart(2, '0');
  return `${hour}:${minute}`;
});
