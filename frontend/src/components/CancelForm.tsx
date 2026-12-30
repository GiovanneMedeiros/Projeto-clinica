import { useState, type FormEvent } from 'react';
import { cancelAppointment } from '../api';

type Props = {
  appointmentId: number;
  onCanceled: () => void;
  onClose: () => void;
};

export function CancelForm({ appointmentId, onCanceled, onClose }: Props) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault(); // não deixa o navegador recarregar a página
    setError('');
    setSaving(true);
    try {
      await cancelAppointment(appointmentId, reason);
      onCanceled();
    } catch (problem) {
      setError((problem as Error).message);
      setSaving(false);
    }
  }

  return (
    <form className="cancel-form" onSubmit={handleSubmit}>
      <label>
        Motivo do cancelamento
        <textarea
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          maxLength={500}
          rows={2}
          autoFocus
        />
      </label>
      {error && (
        <p className="message error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button type="submit" className="danger" disabled={saving}>
          {saving ? 'Cancelando…' : 'Confirmar cancelamento'}
        </button>
        <button type="button" className="quiet" onClick={onClose}>
          Voltar
        </button>
      </div>
    </form>
  );
}
