import { IsIn, IsInt, IsISO8601, Matches, Max, Min } from 'class-validator';

export class CreateAppointmentDto {
  @IsInt({ message: 'Informe o profissional.' })
  @Min(1, { message: 'Profissional inválido.' })
  @Max(2147483647, { message: 'Profissional inválido.' })
  professionalId: number;

  @IsInt({ message: 'Informe o paciente.' })
  @Min(1, { message: 'Paciente inválido.' })
  @Max(2147483647, { message: 'Paciente inválido.' })
  patientId: number;

  @IsISO8601({ strict: true }, { message: 'Data ou horário inválido.' })
  @Matches(/(Z|[+-]\d{2}:\d{2})$/, {
    message: 'Informe o fuso no horário, por exemplo -03:00.',
  })
  startAt: string;

  @IsIn([30, 60], { message: 'A duração deve ser de 30 ou 60 minutos.' })
  durationMinutes: number;
}
