import { useEffect, useState } from 'react';
import {
  getAppointments,
  getPatients,
  getProfessionals,
  type Appointment,
  type Person,
} from './api';
import { AppointmentCard } from './components/AppointmentCard';
import { BookingDialog } from './components/BookingDialog';
import { TimeGrid } from './components/TimeGrid';
import { addDays, formatDay, today } from './format';

export default function App() {
  const [professionals, setProfessionals] = useState<Person[]>([]);
  const [patients, setPatients] = useState<Person[]>([]);
  const [professionalId, setProfessionalId] = useState(0);
  const [date, setDate] = useState(today);
  // Horário tocado na grade; vazio quer dizer janela fechada
  const [time, setTime] = useState('');
  const [success, setSuccess] = useState('');

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Somar 1 aqui faz a agenda ser buscada de novo
  const [version, setVersion] = useState(0);
  const reload = () => setVersion((current) => current + 1);

  const professional = professionals.find((item) => item.id === professionalId);

  // Roda uma vez, quando a página abre
  useEffect(() => {
    Promise.all([getProfessionals(), getPatients()])
      .then(([professionalList, patientList]) => {
        setProfessionals(professionalList);
        setPatients(patientList);
        setProfessionalId(professionalList[0]?.id ?? 0);
      })
      .catch((problem: Error) => {
        setError(problem.message);
        setLoading(false);
      });
  }, []);

  // Roda de novo quando muda o profissional, o dia ou a versão
  useEffect(() => {
    if (!professionalId) return;

    // Se a escolha mudar antes da resposta chegar, ignora a resposta antiga
    let outdated = false;

    getAppointments(professionalId, date)
      .then((list) => {
        if (!outdated) setAppointments(list);
      })
      .catch((problem: Error) => {
        if (!outdated) setError(problem.message);
      })
      .finally(() => {
        if (!outdated) setLoading(false);
      });

    return () => {
      outdated = true;
    };
  }, [professionalId, date, version]);

  // Ao trocar de dia ou profissional, limpa o que era da escolha anterior
  function choose(newProfessionalId: number, newDate: string) {
    if (newProfessionalId === professionalId && newDate === date) return;
    setAppointments([]);
    setLoading(true);
    setError('');
    setSuccess('');
    setProfessionalId(newProfessionalId);
    setDate(newDate);
  }

  return (
    <>
      <header className="top">
        <div className="wrap">
          <h1>
            Clínica Exemplo <span>Agenda da recepção</span>
          </h1>
        </div>
      </header>

      <main className="wrap">
        <section className="filters" aria-label="Quem e quando">
          <label>
            Profissional
            <select
              value={professionalId}
              onChange={(event) => choose(Number(event.target.value), date)}
            >
              {professionals.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <div className="day">
            <button
              type="button"
              className="quiet"
              aria-label="Dia anterior"
              onClick={() => choose(professionalId, addDays(date, -1))}
            >
              ‹
            </button>
            <input
              type="date"
              aria-label="Dia"
              value={date}
              onChange={(event) => {
                const value = event.target.value;
                if (value) choose(professionalId, value);
              }}
            />
            <button
              type="button"
              className="quiet"
              aria-label="Próximo dia"
              onClick={() => choose(professionalId, addDays(date, 1))}
            >
              ›
            </button>
            <button
              type="button"
              className="quiet"
              onClick={() => choose(professionalId, today())}
            >
              Hoje
            </button>
          </div>
        </section>

        {loading && <p className="message">Carregando a agenda…</p>}

        {error && (
          <div className="message error" role="alert">
            <p>{error}</p>
            <button
              type="button"
              className="quiet"
              onClick={() => window.location.reload()}
            >
              Tentar de novo
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {success && (
              <p className="message success" role="status">
                {success}
              </p>
            )}

            <section>
              <h2>{formatDay(date)}</h2>
              <p className="hint">Toque em um horário livre para marcar.</p>
              <TimeGrid
                date={date}
                appointments={appointments}
                onPick={(slot) => {
                  setSuccess('');
                  setTime(slot);
                }}
              />
            </section>

            <section>
              <h2>Atendimentos do dia</h2>
              {appointments.length === 0 && (
                <p className="hint">Nenhum atendimento neste dia.</p>
              )}
              <div className="list">
                {appointments.map((item) => (
                  <AppointmentCard
                    key={item.id}
                    appointment={item}
                    onCanceled={() => {
                      setSuccess('Atendimento cancelado.');
                      reload();
                    }}
                  />
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      {time && professional && (
        <BookingDialog
          professional={professional}
          patients={patients}
          date={date}
          time={time}
          onClose={() => setTime('')}
          onCreated={() => {
            setSuccess(`Atendimento marcado para as ${time}.`);
            setTime('');
            reload();
          }}
          onRefused={reload}
        />
      )}
    </>
  );
}
