import type { Appointment } from '../api';
import { formatTime, isPast, SLOTS } from '../format';
import { AppointmentCard } from './AppointmentCard';

type Props = {
  date: string;
  appointments: Appointment[];
  onPickTime: (time: string) => void;
  onCanceled: () => void;
};

// Uma linha para cada meia hora do expediente
export function DaySchedule({
  date,
  appointments,
  onPickTime,
  onCanceled,
}: Props) {
  return (
    <ol className="slots">
      {SLOTS.map((slot) => {
        const startingHere = appointments.filter(
          (item) => formatTime(item.startAt) === slot,
        );
        // Ocupado: existe um atendimento ativo que cobre este horário
        const busy = appointments.some(
          (item) =>
            item.status === 'active' &&
            formatTime(item.startAt) <= slot &&
            slot < formatTime(item.endAt),
        );

        return (
          <li key={slot}>
            <span className="time">{slot}</span>
            <div className="slot-content">
              {startingHere.map((item) => (
                <AppointmentCard
                  key={item.id}
                  appointment={item}
                  onCanceled={onCanceled}
                />
              ))}

              {busy && !startingHere.some((i) => i.status === 'active') && (
                <p className="continuation">Em atendimento</p>
              )}

              {!busy && !isPast(date, slot) && (
                <button
                  type="button"
                  className="free"
                  onClick={() => onPickTime(slot)}
                >
                  Livre <span>Marcar às {slot}</span>
                </button>
              )}

              {!busy && isPast(date, slot) && startingHere.length === 0 && (
                <p className="past">Horário encerrado</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
