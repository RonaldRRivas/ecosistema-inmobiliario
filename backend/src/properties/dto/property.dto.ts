import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsInt,
  IsBoolean,
  IsArray,
} from 'class-validator';

export class CreatePropertyDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsNotEmpty()
  operation: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsNumber()
  price: number;

  @IsString()
  @IsOptional()
  currency?: string;

  @IsNumber()
  @IsOptional()
  area?: number;

  @IsInt()
  @IsOptional()
  bedrooms?: number;

  @IsInt()
  @IsOptional()
  bathrooms?: number;

  @IsInt()
  @IsOptional()
  parkingSpaces?: number;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  state: string;

  @IsString()
  @IsOptional()
  zipCode?: string;

  @IsNumber()
  @IsOptional()
  latitude?: number;

  @IsNumber()
  @IsOptional()
  longitude?: number;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  features?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  images?: string[];

  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;
}

export class UpdatePropertyDto {
  @IsString() @IsOptional() title?: string;
  @IsString() @IsOptional() description?: string;
  @IsString() @IsOptional() type?: string;
  @IsString() @IsOptional() operation?: string;
  @IsString() @IsOptional() status?: string;
  @IsNumber() @IsOptional() price?: number;
  @IsString() @IsOptional() currency?: string;
  @IsNumber() @IsOptional() area?: number;
  @IsInt() @IsOptional() bedrooms?: number;
  @IsInt() @IsOptional() bathrooms?: number;
  @IsInt() @IsOptional() parkingSpaces?: number;
  @IsString() @IsOptional() address?: string;
  @IsString() @IsOptional() city?: string;
  @IsString() @IsOptional() state?: string;
  @IsString() @IsOptional() zipCode?: string;
  @IsNumber() @IsOptional() latitude?: number;
  @IsNumber() @IsOptional() longitude?: number;
  @IsArray() @IsString({ each: true }) @IsOptional() features?: string[];
  @IsArray() @IsString({ each: true }) @IsOptional() images?: string[];
  @IsBoolean() @IsOptional() isPublished?: boolean;
}
