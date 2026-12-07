
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePetDto } from './dto/create-pet.dto.js';
import { QueryPetDto } from './dto/query-pet.dto.js';
import { UpdatePetDto } from './dto/update-pet.dto.js';

@Injectable()
export class PetsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreatePetDto) {
    await this.assertNotDuplicate(dto.nama, dto.jenis, dto.ras ?? '');

    return this.prisma.pet.create({
      data: {
        nama: dto.nama,
        jenis: dto.jenis,
        ras: dto.ras ?? '',
        jenisKelamin: dto.jenisKelamin ?? 'Jantan',
        umur: dto.umur,
        lokasi: dto.lokasi ?? 'Shelter PawHome',
        deskripsi: dto.deskripsi ?? '',
        sifat: dto.sifat ?? [],
        sudahSteril: dto.sudahSteril ?? false,
        status: dto.status ?? 'Siap Dijemput',
        tanggalMasuk:
          dto.tanggalMasuk ?? new Date().toISOString().slice(0, 10),
      },
    });
  }

  async findAll(query: QueryPetDto = {}) {
    const jenis = query.jenis?.trim();
    const q = query.q?.trim();
    const traitMatches = q
      ? await this.prisma.$queryRaw<Array<{ id: number }>>`
          SELECT "id" FROM "Pet"
          WHERE EXISTS (
            SELECT 1
            FROM unnest("sifat") AS trait(value)
            WHERE trait.value ILIKE ${`%${q}%`}
          )
        `
      : [];

    return this.prisma.pet.findMany({
      where: {
        ...(jenis
          ? {
              jenis: {
                contains: jenis,
                mode: 'insensitive',
              },
            }
          : {}),
        ...(q
          ? {
              OR: [
                { nama: { contains: q, mode: 'insensitive' } },
                { ras: { contains: q, mode: 'insensitive' } },
                { lokasi: { contains: q, mode: 'insensitive' } },
                { deskripsi: { contains: q, mode: 'insensitive' } },
                ...(traitMatches.length
                  ? [{ id: { in: traitMatches.map(({ id }) => id) } }]
                  : []),
              ],
            }
          : {}),
      },
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const pet = await this.prisma.pet.findUnique({
      where: { id },
    });

    if (!pet) {
      throw new NotFoundException(
        `Hewan dengan id ${id} tidak ditemukan`,
      );
    }

    return pet;
  }

  async update(id: number, dto: UpdatePetDto) {
    const pet = await this.findOne(id);

    await this.assertNotDuplicate(
      dto.nama ?? pet.nama,
      dto.jenis ?? pet.jenis,
      dto.ras ?? pet.ras,
      id,
    );

    const data: Prisma.PetUpdateInput = {};

    if (dto.nama !== undefined) data.nama = dto.nama;
    if (dto.jenis !== undefined) data.jenis = dto.jenis;
    if (dto.ras !== undefined) data.ras = dto.ras;
    if (dto.jenisKelamin !== undefined)
      data.jenisKelamin = dto.jenisKelamin;
    if (dto.umur !== undefined) data.umur = dto.umur;
    if (dto.lokasi !== undefined) data.lokasi = dto.lokasi;
    if (dto.deskripsi !== undefined) data.deskripsi = dto.deskripsi;
    if (dto.sifat !== undefined) data.sifat = dto.sifat;
    if (dto.sudahSteril !== undefined)
      data.sudahSteril = dto.sudahSteril;
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.tanggalMasuk !== undefined)
      data.tanggalMasuk = dto.tanggalMasuk;

    return this.prisma.pet.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.pet.delete({
      where: { id },
    });
  }

  private async assertNotDuplicate(
    nama: string,
    jenis: string,
    ras: string,
    ignoreId?: number,
  ) {
    const duplicate = await this.prisma.pet.findFirst({
      where: {
        ...(ignoreId !== undefined
          ? { id: { not: ignoreId } }
          : {}),
        nama: { equals: nama.trim(), mode: 'insensitive' },
        jenis: { equals: jenis.trim(), mode: 'insensitive' },
        ras: { equals: ras.trim(), mode: 'insensitive' },
      },
    });

    if (duplicate) {
      throw new ConflictException(
        `Hewan bernama "${nama}" (${jenis}) sudah terdaftar dengan id ${duplicate.id}`,
      );
    }
  }
}
