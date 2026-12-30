import { useState, type FormEvent } from 'react';
import { createAppointment, type Person } from '../api';
import { SLOTS, toStartAt } from '../format';

type Props = {
  professionalId: number;
  date: string;
  patients: Person[];
  time: string;
  onTimeChange: (time: string) => void;
  onCreated: () => void;
};

export function NewAppointmentForm({
  professionalId,
  date,
  patients,
  time,
  onTimeChange,
  onCreated,
}: Props) {
  const [patientId, setPatientId] = useState('');
  const [duration, setDuration] = useState(30);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      // A tela só envia: quem decide se pode é o servidor
      await createAppointment({
        professionalId,
        patientId: Number(patientId),
        startAt: toStartAt(date, time),
        durationMinutes: duration,
      });
      setSuccess(`Atendimento marcado para as ${time}.`);
      onCreated();
    } catch (problem) {
      setError((problem as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="panel new-form" onSubmit={handleSubmit}>
      <h2>Marcar atendimento</h2>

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

      <label>
        Horário
        <select
          value={time}
          onChange={(event) => onTimeChange(event.target.value)}
        >
          {SLOTS.map((slot) => (
            <option key={slot}>{slot}</option>
          ))}
        </select>
      </label>

      <fieldset>
        <legend>Duração</legend>
        {[30, 60].map((minutes) => (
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
      {success && (
        <p className="message success" role="status">
          {success}
        </p>
      )}

      <button type="submit" className="primary" disabled={saving}>
        {saving ? 'Marcando…' : 'Marcar atendimento'}
      </button>
    </form>
  );
}
