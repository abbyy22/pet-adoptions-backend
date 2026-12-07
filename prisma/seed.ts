
import { PrismaClient } from '@prisma/client';
import { SEED_PETS } from '../src/pets/pets.seed.js';

const prisma = new PrismaClient();

async function main() {
  for (const pet of SEED_PETS) {
    await prisma.pet.upsert({
      where: { id: pet.id },
      update: {},
      create: {
        id: pet.id,
        nama: pet.nama,
        jenis: pet.jenis,
        ras: pet.ras,
        jenisKelamin: pet.jenisKelamin,
        umur: pet.umur,
        lokasi: pet.lokasi,
        deskripsi: pet.deskripsi,
        sifat: pet.sifat,
        sudahSteril: pet.sudahSteril,
        status: pet.status,
        tanggalMasuk: pet.tanggalMasuk,
        createdAt: new Date(pet.createdAt),
        updatedAt: new Date(pet.updatedAt),
      },
    });
  }

  console.log('Berhasil memasukkan 8 data hewan PawHome!');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
