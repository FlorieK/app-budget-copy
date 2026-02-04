import {
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsInt,
  Min,
  Max,
  IsOptional,
} from 'class-validator';

export class CreateBudgetDto {
  @IsNumber({}, { message: 'Le montant doit être un nombre' })
  @IsPositive({ message: 'Le montant doit être positif' })
  @IsNotEmpty({ message: 'Le montant est requis' })
  amount: number;

  @IsInt({ message: 'Le mois doit être un entier' })
  @Min(1, { message: 'Le mois doit être entre 1 et 12' })
  @Max(12, { message: 'Le mois doit être entre 1 et 12' })
  @IsNotEmpty({ message: 'Le mois est requis' })
  month: number;

  @IsInt({ message: 'L\'année doit être un entier' })
  @Min(2000, { message: 'L\'année doit être supérieure à 2000' })
  @IsNotEmpty({ message: 'L\'année est requise' })
  year: number;

  @IsInt({ message: 'L\'ID de catégorie doit être un entier' })
  @IsNotEmpty({ message: 'La catégorie est requise' })
  categoryId: number;
}

export class UpdateBudgetDto {
  @IsOptional()
  @IsNumber({}, { message: 'Le montant doit être un nombre' })
  @IsPositive({ message: 'Le montant doit être positif' })
  amount?: number;

  @IsOptional()
  @IsInt({ message: 'Le mois doit être un entier' })
  @Min(1, { message: 'Le mois doit être entre 1 et 12' })
  @Max(12, { message: 'Le mois doit être entre 1 et 12' })
  month?: number;

  @IsOptional()
  @IsInt({ message: 'L\'année doit être un entier' })
  @Min(2000, { message: 'L\'année doit être supérieure à 2000' })
  year?: number;
}