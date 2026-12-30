import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

const MAX_REASON_LENGTH = 500;

export class CancelAppointmentDto {
  // Tira os espaços das pontas, para "   " não valer como motivo
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Informe o motivo do cancelamento.' })
  @IsNotEmpty({ message: 'Informe o motivo do cancelamento.' })
  @MaxLength(MAX_REASON_LENGTH, {
    message: `O motivo deve ter até ${MAX_REASON_LENGTH} caracteres.`,
  })
  reason: string;
}
