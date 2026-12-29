import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { validateSchedule } from './schedule-rules';

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAppointmentDto) {
    const startAt = new Date(dto.startAt);
    const problem = validateSchedule(startAt, dto.durationMinutes, new Date());
    if (problem) {
      throw new BadRequestException(problem);
    }

    const endAt = new Date(startAt.getTime() + dto.durationMinutes * 60 * 1000);

    try {
      return await this.prisma.appointment.create({
        data: {
          professionalId: dto.professionalId,
          patientId: dto.patientId,
          startAt,
          endAt,
        },
      });
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  private handleDatabaseError(error: unknown): never {
    // 23P01: a trava recusou. 40P01: dois pedidos disputaram o horário juntos.
    if (
      error instanceof Prisma.PrismaClientUnknownRequestError &&
      /23P01|40P01/.test(error.message)
    ) {
      throw new ConflictException(
        'Este profissional já tem um atendimento nesse horário.',
      );
    }

    // P2003: o paciente ou o profissional não existe
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2003'
    ) {
      const isPatient = String(error.meta?.constraint).includes('patientId');
      throw new NotFoundException(
        isPatient ? 'Paciente não encontrado.' : 'Profissional não encontrado.',
      );
    }

    throw error;
  }
}
