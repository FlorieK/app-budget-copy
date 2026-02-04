import {
  IsNotEmpty,
  IsNumber,
  IsPositive,
  Min,
  Max,
  IsOptional,
} from 'class-validator';

export class CreateSalaryDto {
  @IsNumber({}, { message: 'Le montant doit être un nombre' })
  @IsPositive({ message: 'Le montant doit être positif' })
  @IsNotEmpty({ message: 'Le montant est requis' })
  amount: number;

  @IsNumber({}, { message: 'Le mois doit être un nombre' })
  @Min(1, { message: 'Le mois doit être entre 1 et 12' })
  @Max(12, { message: 'Le mois doit être entre 1 et 12' })
  @IsNotEmpty({ message: 'Le mois est requis' })
  month: number;

  @IsNumber({}, { message: 'L\'année doit être un nombre' })
  @Min(2000, { message: 'L\'année doit être supérieure à 2000' })
  @IsNotEmpty({ message: 'L\'année est requise' })
  year: number;
}

export class UpdateSalaryDto {
  @IsOptional()
  @IsNumber({}, { message: 'Le montant doit être un nombre' })
  @IsPositive({ message: 'Le montant doit être positif' })
  amount?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Le mois doit être un nombre' })
  @Min(1, { message: 'Le mois doit être entre 1 et 12' })
  @Max(12, { message: 'Le mois doit être entre 1 et 12' })
  month?: number;

  @IsOptional()
  @IsNumber({}, { message: 'L\'année doit être un nombre' })
  @Min(2000, { message: 'L\'année doit être supérieure à 2000' })
  year?: number;
}