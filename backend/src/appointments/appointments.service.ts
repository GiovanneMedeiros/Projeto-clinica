import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Appointment, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { validateSchedule } from './schedule-rules';

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) {}

  // MARCAR: confere as regras e grava. Se o horário estiver ocupado, o banco recusa
  async create(dto: CreateAppointmentDto) {
    const startAt = new Date(dto.startAt);
    const problem = validateSchedule(startAt, dto.durationMinutes, new Date());
    if (problem) {
      throw new BadRequestException(problem);
    }

    const endAt = new Date(startAt.getTime() + dto.durationMinutes * 60 * 1000);

    try {
      const appointment = await this.prisma.appointment.create({
        data: {
          professionalId: dto.professionalId,
          patientId: dto.patientId,
          startAt,
          endAt,
        },
      });
      return this.toResponse(appointment);
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // LISTAR: os atendimentos de um profissional em um dia, com os cancelados
  async list(professionalId: number, date: string) {
    const professional = await this.prisma.professional.findUnique({
      where: { id: professionalId },
    });
    if (!professional) {
      throw new NotFoundException('Profissional não encontrado.');
    }

    // O dia de Belém vai da meia-noite até 24 horas depois
    const dayStart = new Date(`${date}T00:00:00-03:00`);
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

    const appointments = await this.prisma.appointment.findMany({
      where: { professionalId, startAt: { gte: dayStart, lt: dayEnd } },
      include: { patient: true },
      orderBy: { startAt: 'asc' },
    });

    return appointments.map(({ patient, ...appointment }) => ({
      ...this.toResponse(appointment),
      patientName: patient.name,
    }));
  }

  // CANCELAR: não apaga, só guarda a data e o motivo
  async cancel(id: number, reason: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
    });
    if (!appointment) {
      throw new NotFoundException('Agendamento não encontrado.');
    }
    if (appointment.startAt <= new Date()) {
      throw new BadRequestException(
        'Não é possível cancelar um atendimento que já começou.',
      );
    }

    // Só altera se ainda não estiver cancelado, mesmo com dois cliques juntos
    const { count } = await this.prisma.appointment.updateMany({
      where: { id, canceledAt: null },
      data: { canceledAt: new Date(), cancelReason: reason },
    });
    if (count === 0) {
      throw new ConflictException('Este atendimento já foi cancelado.');
    }

    const canceled = await this.prisma.appointment.findUniqueOrThrow({
      where: { id },
    });
    return this.toResponse(canceled);
  }

  // SITUAÇÃO: com data de cancelamento é cancelado; sem data, ativo
  private toResponse(appointment: Appointment) {
    const status = appointment.canceledAt ? 'canceled' : 'active';
    return { ...appointment, status };
  }

  // ERROS DO BANCO: horário ocupado vira 409; pessoa que não existe vira 404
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
