import { Module } from '@nestjs/common';
import { AppointmentsModule } from './appointments/appointments.module';
import { PeopleModule } from './people/people.module';

@Module({
  imports: [PeopleModule, AppointmentsModule],
})
export class AppModule {}
