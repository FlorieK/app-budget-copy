import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsHexColor,
  MaxLength,
} from 'class-validator';

export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty({ message: 'Le nom de la catégorie est requis' })
  @MaxLength(100, { message: 'Le nom ne peut pas dépasser 100 caractères' })
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(255, { message: 'La description ne peut pas dépasser 255 caractères' })
  description?: string;

  @IsOptional()
  @IsHexColor({ message: 'La couleur doit être au format hexadécimal (ex: #FF5733)' })
  color?: string;
}

export class UpdateCategoryDto {
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'Le nom ne peut pas dépasser 100 caractères' })
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255, { message: 'La description ne peut pas dépasser 255 caractères' })
  description?: string;

  @IsOptional()
  @IsHexColor({ message: 'La couleur doit être au format hexadécimal (ex: #FF5733)' })
  color?: string;
}