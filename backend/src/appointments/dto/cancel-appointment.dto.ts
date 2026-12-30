import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CancelAppointmentDto {
  // Tira os espaços das pontas, para "   " não valer como motivo
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Informe o motivo do cancelamento.' })
  @IsNotEmpty({ message: 'Informe o motivo do cancelamento.' })
  @MaxLength(500, { message: 'O motivo deve ter até 500 caracteres.' })
  reason: string;
}
