import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsPositive,
  IsDateString,
  IsOptional,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateExpenseDto {
  @IsNumber({}, { message: 'Le montant doit être un nombre' })
  @IsPositive({ message: 'Le montant doit être positif' })
  @IsNotEmpty({ message: 'Le montant est requis' })
  amount: number;

  @IsString()
  @IsNotEmpty({ message: 'La description est requise' })
  description: string;

  @IsDateString({}, { message: 'La date doit être au format ISO (YYYY-MM-DD)' })
  @IsNotEmpty({ message: 'La date est requise' })
  date: string;

  @IsInt({ message: 'L\'ID de catégorie doit être un entier' })
  @IsNotEmpty({ message: 'La catégorie est requise' })
  categoryId: number;
}

export class UpdateExpenseDto {
  @IsOptional()
  @IsNumber({}, { message: 'Le montant doit être un nombre' })
  @IsPositive({ message: 'Le montant doit être positif' })
  amount?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La date doit être au format ISO (YYYY-MM-DD)' })
  date?: string;

  @IsOptional()
  @IsInt({ message: 'L\'ID de catégorie doit être un entier' })
  categoryId?: number;
}

export class FilterExpenseDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  categoryId?: number;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  month?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2000)
  year?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  search?: string; // Recherche dans la description
}