import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateAdoptionDto } from './dto/create-adoption.dto.js';

@Injectable()
export class AdoptionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAdoptionDto) {
    return this.prisma.$transaction(async (transaction) => {
      const pets = await transaction.$queryRaw<
        Array<{ id: number; nama: string }>
      >`SELECT "id", "nama" FROM "Pet" WHERE "id" = ${dto.petId}`;
      const pet = pets[0];

      if (!pet) {
        throw new NotFoundException(
          `Hewan dengan id ${dto.petId} tidak ditemukan`,
        );
      }

      const claimed = await transaction.$queryRaw<Array<{ id: number }>>`
        UPDATE "Pet"
        SET "status" = 'Dalam Proses', "updatedAt" = CURRENT_TIMESTAMP
        WHERE "id" = ${pet.id} AND "status" = 'Siap Dijemput'
        RETURNING "id"
      `;

      if (claimed.length !== 1) {
        throw new ConflictException(
          `${pet.nama} belum tersedia untuk pengajuan adopsi`,
        );
      }

      const [application] = await transaction.$queryRaw<
        Array<{
          id: number;
          petName: string;
          status: string;
          createdAt: Date;
        }>
      >`
        INSERT INTO "AdoptionApplication" (
          "petId", "petName", "nama", "email", "telepon", "tipeHunian",
          "pengalaman", "alasan", "status", "createdAt", "updatedAt"
        )
        VALUES (
          ${pet.id}, ${pet.nama}, ${dto.nama}, ${dto.email}, ${dto.telepon},
          ${dto.tipeHunian}, ${dto.pengalaman}, ${dto.alasan},
          'Menunggu Review', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        )
        RETURNING "id", "petName", "status", "createdAt"
      `;

      return application;
    });
  }
}
