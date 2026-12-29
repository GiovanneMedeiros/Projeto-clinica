import { Controller, Get } from '@nestjs/common';
import { PeopleService } from './people.service';

@Controller()
export class PeopleController {
  constructor(private readonly peopleService: PeopleService) {}

  @Get('professionals')
  findProfessionals() {
    return this.peopleService.findProfessionals();
  }

  @Get('patients')
  findPatients() {
    return this.peopleService.findPatients();
  }
}
