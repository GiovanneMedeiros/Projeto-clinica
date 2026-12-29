import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/configure-app';
import { PrismaService } from '../src/prisma/prisma.service';

// Um dia da semana que vem, para o teste nunca cair no passado
const day = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  .toISOString()
  .slice(0, 10);

describe('Horário ocupado', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  function book(professionalId: number, time: string, durationMinutes: number) {
    return request(app.getHttpServer())
      .post('/appointments')
      .send({
        professionalId,
        patientId: 1,
        startAt: `${day}T${time}:00-03:00`,
        durationMinutes,
      });
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    prisma = app.get(PrismaService, { strict: false });
  });

  // Antes de cada teste: agenda limpa, só com o atendimento das 09:00 às 10:00
  beforeEach(async () => {
    await prisma.appointment.deleteMany();
    await book(1, '09:00', 60).expect(201);
  });

  afterAll(async () => {
    await app.close();
  });

  it('recusa quem começa no meio de outro', async () => {
    await book(1, '09:30', 30).expect(409);
  });

  it('recusa quem começa antes e invade o outro', async () => {
    await book(1, '08:30', 60).expect(409);
  });

  it('aceita começar quando o outro termina', async () => {
    await book(1, '10:00', 30).expect(201);
  });

  it('aceita o mesmo horário com outro profissional', async () => {
    await book(2, '09:30', 30).expect(201);
  });

  it('com dois pedidos ao mesmo tempo, só um entra', async () => {
    const answers = await Promise.all([
      book(1, '11:00', 30),
      book(1, '11:00', 30),
    ]);

    expect(answers.map((answer) => answer.status).sort()).toEqual([201, 409]);
  });
});
