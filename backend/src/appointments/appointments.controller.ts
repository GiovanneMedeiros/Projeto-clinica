import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { AppointmentIdDto } from './dto/appointment-id.dto';
import { CancelAppointmentDto } from './dto/cancel-appointment.dto';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { ListAppointmentsDto } from './dto/list-appointments.dto';

@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Get()
  list(@Query() query: ListAppointmentsDto) {
    return this.appointmentsService.list(query.professionalId, query.date);
  }

  @Post()
  create(@Body() dto: CreateAppointmentDto) {
    return this.appointmentsService.create(dto);
  }

  @Patch(':id/cancel')
  cancel(@Param() params: AppointmentIdDto, @Body() dto: CancelAppointmentDto) {
    return this.appointmentsService.cancel(params.id, dto.reason);
  }
}
