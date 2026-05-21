import { IsString, IsNotEmpty, IsOptional, IsNumber } from 'class-validator';

export class CreateProspectDto {
  @IsString()
  @IsNotEmpty()
  clientId: string;

  @IsString()
  @IsOptional()
  stage?: string;

  @IsNumber()
  @IsOptional()
  budget?: number;

  @IsString()
  @IsOptional()
  propertyType?: string;

  @IsString()
  @IsOptional()
  desiredArea?: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsString()
  @IsOptional()
  priority?: string;
}

export class UpdateProspectDto {
  @IsString() @IsOptional() stage?: string;
  @IsNumber() @IsOptional() score?: number;
  @IsNumber() @IsOptional() budget?: number;
  @IsString() @IsOptional() propertyType?: string;
  @IsString() @IsOptional() desiredArea?: string;
  @IsString() @IsOptional() notes?: string;
  @IsString() @IsOptional() priority?: string;
}
