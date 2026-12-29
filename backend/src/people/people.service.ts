import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PeopleService {
  constructor(private readonly prisma: PrismaService) {}

  findProfessionals() {
    return this.prisma.professional.findMany({ orderBy: { name: 'asc' } });
  }

  findPatients() {
    return this.prisma.patient.findMany({ orderBy: { name: 'asc' } });
  }
}
