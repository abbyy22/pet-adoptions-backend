import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { PetsService } from './pets.service.js';

describe('PetsService', () => {
  let service: PetsService;
  let prisma: {
    $queryRaw: ReturnType<typeof vi.fn>;
    pet: {
      findMany: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
      findFirst: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      delete: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(async () => {
    prisma = {
      $queryRaw: vi.fn().mockResolvedValue([]),
      pet: {
        findMany: vi.fn().mockResolvedValue([]),
        findUnique: vi.fn().mockResolvedValue(null),
        findFirst: vi.fn().mockResolvedValue(null),
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
      },
    };
    const moduleRef = await Test.createTestingModule({
      providers: [
        PetsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = moduleRef.get(PetsService);
  });

  it('membaca daftar hewan dari Prisma', async () => {
    const pets = [{ id: 1, nama: 'Milo' }];
    prisma.pet.findMany.mockResolvedValue(pets);

    await expect(service.findAll()).resolves.toBe(pets);
    expect(prisma.pet.findMany).toHaveBeenCalledWith({
      where: {},
      orderBy: { id: 'asc' },
    });
  });

  it('meneruskan filter jenis dan pencarian ke Prisma', async () => {
    await service.findAll({ jenis: 'Anjing', q: 'golden' });

    expect(prisma.pet.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          jenis: { contains: 'Anjing', mode: 'insensitive' },
          OR: expect.arrayContaining([
            { ras: { contains: 'golden', mode: 'insensitive' } },
          ]),
        }),
      }),
    );
  });

  it('mencari potongan teks pada karakter hewan', async () => {
    prisma.$queryRaw.mockResolvedValue([{ id: 4 }]);

    await service.findAll({ q: 'ramah' });

    expect(prisma.pet.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          OR: expect.arrayContaining([{ id: { in: [4] } }]),
        }),
      }),
    );
  });

  it('membuat hewan dengan nilai default backend', async () => {
    const created = { id: 9, nama: 'Mochi', status: 'Siap Dijemput' };
    prisma.pet.create.mockResolvedValue(created);

    await expect(
      service.create({ nama: 'Mochi', jenis: 'Kucing', umur: 5 }),
    ).resolves.toBe(created);
    expect(prisma.pet.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          nama: 'Mochi',
          jenis: 'Kucing',
          umur: 5,
          status: 'Siap Dijemput',
        }),
      }),
    );
  });

  it('menolak hewan duplikat', async () => {
    prisma.pet.findFirst.mockResolvedValue({ id: 1 });

    await expect(
      service.create({ nama: 'Milo', jenis: 'Kucing', umur: 5 }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('mengembalikan not found untuk id yang tidak ada', async () => {
    await expect(service.findOne(9999)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('mengubah hanya field yang diberikan', async () => {
    prisma.pet.findUnique.mockResolvedValue({
      id: 1,
      nama: 'Milo',
      jenis: 'Kucing',
      ras: '',
    });
    prisma.pet.update.mockResolvedValue({ id: 1, umur: 20 });

    await service.update(1, { umur: 20 });

    expect(prisma.pet.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { umur: 20 },
    });
  });

  it('menghapus data setelah memeriksa keberadaan hewan', async () => {
    const pet = { id: 1, nama: 'Milo' };
    prisma.pet.findUnique.mockResolvedValue(pet);
    prisma.pet.delete.mockResolvedValue(pet);

    await expect(service.remove(1)).resolves.toBe(pet);
    expect(prisma.pet.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });
});
