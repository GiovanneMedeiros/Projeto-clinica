import { useEffect, useState } from 'react';
import {
  getAppointments,
  getPatients,
  getProfessionals,
  type Appointment,
  type Person,
} from './api';
import { DaySchedule } from './components/DaySchedule';
import { NewAppointmentForm } from './components/NewAppointmentForm';
import { formatDay, today } from './format';

export default function App() {
  const [professionals, setProfessionals] = useState<Person[]>([]);
  const [patients, setPatients] = useState<Person[]>([]);
  const [professionalId, setProfessionalId] = useState(0);
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('08:00');

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Somar 1 aqui faz a agenda ser buscada de novo
  const [version, setVersion] = useState(0);
  const reload = () => setVersion((current) => current + 1);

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
    if (!professionalId || !date) return;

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

  // Ao trocar de dia ou profissional, limpa a lista antiga
  function choose(change: () => void) {
    setAppointments([]);
    setLoading(true);
    setError('');
    change();
  }

  return (
    <>
      <header className="top">
        <div className="wrap">
          <h1>
            Clínica Exemplo <span>Agenda da recepção</span>
          </h1>
          <div className="filters">
            <label>
              Profissional
              <select
                value={professionalId}
                onChange={(event) =>
                  choose(() => setProfessionalId(Number(event.target.value)))
                }
              >
                {professionals.map((professional) => (
                  <option key={professional.id} value={professional.id}>
                    {professional.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Dia
              <input
                type="date"
                value={date}
                onChange={(event) => {
                  const value = event.target.value;
                  if (value) choose(() => setDate(value));
                }}
              />
            </label>
          </div>
        </div>
      </header>

      <main className="wrap layout">
        <section className="panel" aria-labelledby="day-title">
          <h2 id="day-title">{formatDay(date)}</h2>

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
              {appointments.length === 0 && (
                <p className="message">Nenhum atendimento neste dia.</p>
              )}
              <DaySchedule
                date={date}
                appointments={appointments}
                onPickTime={setTime}
                onCanceled={reload}
              />
            </>
          )}
        </section>

        {professionalId > 0 && (
          <NewAppointmentForm
            key={`${professionalId}-${date}`}
            professionalId={professionalId}
            date={date}
            patients={patients}
            time={time}
            onTimeChange={setTime}
            onCreated={reload}
          />
        )}
      </main>
    </>
  );
}
