import { useState } from 'react';
import type { Appointment } from '../api';
import { formatTime } from '../format';
import { CancelForm } from './CancelForm';

type Props = {
  appointment: Appointment;
  onCanceled: () => void;
};

export function AppointmentCard({ appointment, onCanceled }: Props) {
  const [canceling, setCanceling] = useState(false);

  const active = appointment.status === 'active';
  const started = new Date(appointment.startAt) <= new Date();
  const ended = new Date(appointment.endAt) <= new Date();

  return (
    <article className={`card ${appointment.status}`}>
      <div className="card-top">
        <div>
          <strong>{appointment.patientName}</strong>
          <span className="period">
            {formatTime(appointment.startAt)} às {formatTime(appointment.endAt)}
          </span>
        </div>
        <span className="status">
          {!active ? 'Cancelado' : ended ? 'Encerrado' : 'Ativo'}
        </span>
        {active && !started && !canceling && (
          <button
            type="button"
            className="quiet"
            onClick={() => setCanceling(true)}
          >
            Cancelar
          </button>
        )}
      </div>

      {!active && <p className="reason">Motivo: {appointment.cancelReason}</p>}

      {active && canceling && (
        <CancelForm
          appointmentId={appointment.id}
          onCanceled={onCanceled}
          onClose={() => setCanceling(false)}
        />
      )}
    </article>
  );
}
