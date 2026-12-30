// Todas as conversas com o servidor ficam neste arquivo

export type Person = { id: number; name: string };

export type Appointment = {
  id: number;
  patientName: string;
  startAt: string;
  endAt: string;
  status: 'active' | 'canceled';
  cancelReason: string | null;
};

export type NewAppointment = {
  professionalId: number;
  patientId: number;
  startAt: string;
  durationMinutes: number;
};

const OFFLINE = 'Não foi possível falar com o servidor. Tente de novo.';

async function request<T>(
  path: string,
  method = 'GET',
  body?: object,
): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  }).catch(() => {
    throw new Error(OFFLINE);
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || data === null) {
    // O servidor manda uma mensagem (ou uma lista delas) quando recusa
    const message: unknown = data?.message;
    if (Array.isArray(message)) throw new Error(message.join(' '));
    throw new Error(typeof message === 'string' ? message : OFFLINE);
  }

  return data as T;
}

export const getProfessionals = () => request<Person[]>('/professionals');

export const getPatients = () => request<Person[]>('/patients');

export const getAppointments = (professionalId: number, date: string) =>
  request<Appointment[]>(
    `/appointments?professionalId=${professionalId}&date=${date}`,
  );

export const createAppointment = (appointment: NewAppointment) =>
  request('/appointments', 'POST', appointment);

export const cancelAppointment = (id: number, reason: string) =>
  request(`/appointments/${id}/cancel`, 'PATCH', { reason });
