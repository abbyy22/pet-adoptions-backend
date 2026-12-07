import { Module } from '@nestjs/common';
import { AdoptionsModule } from './adoptions/adoptions.module.js';
import { PetsModule } from './pets/pets.module.js';

@Module({
  imports: [PetsModule, AdoptionsModule],
})
export class AppModule {}
