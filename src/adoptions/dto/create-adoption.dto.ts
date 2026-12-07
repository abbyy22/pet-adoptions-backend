import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateAdoptionDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  nama: string;

  @Transform(trim)
  @IsEmail()
  @MaxLength(254)
  email: string;

  @Transform(trim)
  @IsString()
  @Matches(/^[0-9+()\-\s]{8,20}$/, {
    message: 'telepon harus berisi 8–20 karakter angka atau simbol telepon',
  })
  telepon: string;

  @IsInt()
  @Min(1)
  @Max(2147483647)
  petId: number;

  @IsIn(['Rumah Pribadi', 'Apartemen', 'Kos / Sewa'])
  tipeHunian: string;

  @IsIn(['Pemula', 'Pernah punya hewan', 'Berpengalaman'])
  pengalaman: string;

  @Transform(trim)
  @IsString()
  @MinLength(50, { message: 'alasan minimal 50 karakter' })
  @MaxLength(2000)
  alasan: string;
}
