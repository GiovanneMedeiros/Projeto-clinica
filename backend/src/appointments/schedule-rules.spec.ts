import { validateSchedule } from './schedule-rules';

const now = new Date('2027-01-10T12:00:00-03:00');

function check(time: string, durationMinutes: number) {
  const startAt = new Date(`2027-01-18T${time}:00-03:00`);
  return validateSchedule(startAt, durationMinutes, now);
}

describe('validateSchedule', () => {
  it('aceita terminar exatamente às 18:00', () => {
    expect(check('17:00', 60)).toBeNull();
  });

  it('recusa terminar depois das 18:00', () => {
    expect(check('17:30', 60)).not.toBeNull();
  });

  it('recusa começar antes das 08:00', () => {
    expect(check('07:30', 30)).not.toBeNull();
  });

  it('recusa horário no passado', () => {
    const yesterday = new Date('2027-01-09T09:00:00-03:00');
    expect(validateSchedule(yesterday, 30, now)).not.toBeNull();
  });
});
