import { Body, Controller, Post } from '@nestjs/common';
import { CreateAdoptionDto } from './dto/create-adoption.dto.js';
import { AdoptionsService } from './adoptions.service.js';

@Controller('adoptions')
export class AdoptionsController {
  constructor(private readonly adoptionsService: AdoptionsService) {}

  @Post()
  create(@Body() dto: CreateAdoptionDto) {
    return this.adoptionsService.create(dto);
  }
}
