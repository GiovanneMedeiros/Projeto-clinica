import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createAppointment, type Person } from '../api';
import { DURATIONS } from '../clinic';
import { formatDay, toStartAt } from '../format';

type Props = {
  professional: Person;
  patients: Person[];
  date: string;
  time: string;
  onClose: () => void;
  onCreated: () => void;
  onRefused: () => void;
};

// Janela que abre ao tocar num horário livre
export function BookingDialog({
  professional,
  patients,
  date,
  time,
  onClose,
  onCreated,
  onRefused,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [patientId, setPatientId] = useState('');
  const [duration, setDuration] = useState(DURATIONS[0]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // showModal é do próprio navegador: escurece o fundo e fecha com Esc
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      // A tela só envia: quem decide se pode é o servidor
      await createAppointment({
        professionalId: professional.id,
        patientId: Number(patientId),
        startAt: toStartAt(date, time),
        durationMinutes: duration,
      });
      onCreated();
    } catch (problem) {
      setError((problem as Error).message);
      setSaving(false);
      // A recusa pode indicar que a grade atrás está desatualizada
      onRefused();
    }
  }

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="booking-title">
      <form onSubmit={handleSubmit}>
        <div>
          <h2 id="booking-title">Marcar às {time}</h2>
          <p className="hint">
            {formatDay(date)}, com {professional.name}
          </p>
        </div>

        <label>
          Paciente
          <select
            value={patientId}
            onChange={(event) => setPatientId(event.target.value)}
            required
          >
            <option value="">Escolha o paciente</option>
            {patients.map((patient) => (
              <option key={patient.id} value={patient.id}>
                {patient.name}
              </option>
            ))}
          </select>
        </label>

        <fieldset>
          <legend>Duração</legend>
          {DURATIONS.map((minutes) => (
            <label key={minutes} className="choice">
              <input
                type="radio"
                name="duration"
                checked={duration === minutes}
                onChange={() => setDuration(minutes)}
              />
              {minutes} minutos
            </label>
          ))}
        </fieldset>

        {error && (
          <p className="message error" role="alert">
            {error}
          </p>
        )}

        <div className="actions">
          <button type="submit" className="primary" disabled={saving}>
            {saving ? 'Marcando…' : 'Confirmar'}
          </button>
          <button type="button" className="quiet" onClick={onClose}>
            Fechar
          </button>
        </div>
      </form>
    </dialog>
  );
}
