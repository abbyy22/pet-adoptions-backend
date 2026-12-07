CREATE TABLE "AdoptionApplication" (
    "id" SERIAL NOT NULL,
    "petId" INTEGER,
    "petName" VARCHAR(50) NOT NULL,
    "nama" VARCHAR(100) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "telepon" VARCHAR(20) NOT NULL,
    "tipeHunian" VARCHAR(30) NOT NULL,
    "pengalaman" VARCHAR(40) NOT NULL,
    "alasan" VARCHAR(2000) NOT NULL,
    "status" VARCHAR(30) NOT NULL DEFAULT 'Menunggu Review',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdoptionApplication_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "AdoptionApplication"
ADD CONSTRAINT "AdoptionApplication_petId_fkey"
FOREIGN KEY ("petId") REFERENCES "Pet"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
