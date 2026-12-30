import type { Appointment } from '../api';
import { SLOTS } from '../clinic';
import { formatTime, isPast } from '../format';

type Props = {
  date: string;
  appointments: Appointment[];
  onPick: (time: string) => void;
};

// Um botão para cada horário: branco livre, preto ocupado, cinza encerrado
export function TimeGrid({ date, appointments, onPick }: Props) {
  const periods = [
    { title: 'Manhã', slots: SLOTS.filter((slot) => slot < '12:00') },
    { title: 'Tarde', slots: SLOTS.filter((slot) => slot >= '12:00') },
  ];

  return periods.map((period) => (
    <div key={period.title}>
      <h3>{period.title}</h3>
      <div className="grid">
        {period.slots.map((slot) => {
          // Ocupado: um atendimento ativo cobre este horário
          const busy = appointments.find(
            (item) =>
              item.status === 'active' &&
              formatTime(item.startAt) <= slot &&
              slot < formatTime(item.endAt),
          );
          const past = isPast(date, slot);
          const state = busy ? 'busy' : past ? 'past' : 'free';

          return (
            <button
              key={slot}
              type="button"
              className={`slot ${state}`}
              disabled={state !== 'free'}
              onClick={() => onPick(slot)}
            >
              <strong>{slot}</strong>
              <span>
                {busy ? busy.patientName : past ? 'Encerrado' : 'Livre'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  ));
}
