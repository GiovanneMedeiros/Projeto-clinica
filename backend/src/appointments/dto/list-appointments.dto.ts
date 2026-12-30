import { Type } from 'class-transformer';
import { IsInt, IsISO8601, Matches, Max, Min } from 'class-validator';

export class ListAppointmentsDto {
  // O que vem no endereço é texto: @Type transforma em número
  @Type(() => Number)
  @IsInt({ message: 'Informe o profissional.' })
  @Min(1, { message: 'Profissional inválido.' })
  @Max(2147483647, { message: 'Profissional inválido.' })
  professionalId: number;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Use a data como 2027-01-18.' })
  @IsISO8601({ strict: true }, { message: 'Essa data não existe.' })
  date: string;
}
