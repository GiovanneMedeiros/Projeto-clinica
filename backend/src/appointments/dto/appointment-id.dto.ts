import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class AppointmentIdDto {
  @Type(() => Number)
  @IsInt({ message: 'Agendamento inválido.' })
  @Min(1, { message: 'Agendamento inválido.' })
  @Max(2147483647, { message: 'Agendamento inválido.' })
  id: number;
}
