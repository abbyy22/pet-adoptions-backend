import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateAdoptionDto } from './dto/create-adoption.dto.js';
import { AdoptionsService } from './adoptions.service.js';

const request: CreateAdoptionDto = {
  nama: 'Sarah Anindita',
  email: 'sarah@example.com',
  telepon: '+628123456789',
  petId: 3,
  tipeHunian: 'Rumah Pribadi',
  pengalaman: 'Pernah punya hewan',
  alasan:
    'Saya memiliki waktu dan ruang yang cukup untuk merawat hewan dengan penuh tanggung jawab.',
};

describe('AdoptionsService', () => {
  let service: AdoptionsService;
  let queryRaw: ReturnType<typeof vi.fn>;
  let prisma: {
    $transaction: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    queryRaw = vi.fn();
    const transaction = { $queryRaw: queryRaw };
    prisma = {
      $transaction: vi.fn(
        (callback: (tx: typeof transaction) => Promise<unknown>) =>
          callback(transaction),
      ),
    };
    const moduleRef = await Test.createTestingModule({
      providers: [
        AdoptionsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = moduleRef.get(AdoptionsService);
  });

  it('menyimpan pengajuan dan mengunci hewan tersedia dalam transaksi', async () => {
    const savedApplication = {
      id: 21,
      petName: 'Cleo',
      status: 'Menunggu Review',
    };
    queryRaw
      .mockResolvedValueOnce([{ id: 3, nama: 'Cleo' }])
      .mockResolvedValueOnce([{ id: 3 }])
      .mockResolvedValueOnce([savedApplication]);

    await expect(service.create(request)).resolves.toEqual(savedApplication);
    expect(prisma.$transaction).toHaveBeenCalledOnce();
    expect(queryRaw).toHaveBeenCalledTimes(3);
  });

  it('menolak pengajuan untuk hewan yang tidak tersedia', async () => {
    queryRaw
      .mockResolvedValueOnce([{ id: 3, nama: 'Cleo' }])
      .mockResolvedValueOnce([]);

    await expect(service.create(request)).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(queryRaw).toHaveBeenCalledTimes(2);
  });

  it('menolak pengajuan untuk id hewan yang tidak ditemukan', async () => {
    queryRaw.mockResolvedValueOnce([]);

    await expect(service.create(request)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(queryRaw).toHaveBeenCalledOnce();
  });
});
