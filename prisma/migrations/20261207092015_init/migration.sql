-- CreateTable
CREATE TABLE "Pet" (
    "id" SERIAL NOT NULL,
    "nama" VARCHAR(50) NOT NULL,
    "jenis" VARCHAR(30) NOT NULL,
    "ras" VARCHAR(60) NOT NULL DEFAULT '',
    "jenisKelamin" TEXT NOT NULL DEFAULT 'Jantan',
    "umur" INTEGER NOT NULL,
    "lokasi" VARCHAR(80) NOT NULL DEFAULT 'Shelter PawHome',
    "deskripsi" VARCHAR(250) NOT NULL DEFAULT '',
    "sifat" TEXT[],
    "sudahSteril" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'Siap Dijemput',
    "tanggalMasuk" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pet_pkey" PRIMARY KEY ("id")
);
