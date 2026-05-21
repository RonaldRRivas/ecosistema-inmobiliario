import { IsString, IsNotEmpty, IsOptional, IsArray } from 'class-validator';

export class CreateMessageTemplateDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  channel: string; // WHATSAPP, EMAIL, SMS

  @IsString()
  @IsOptional()
  subject?: string; // Solo para EMAIL

  @IsString()
  @IsNotEmpty()
  body: string;

  @IsArray()
  @IsOptional()
  variables?: string[]; // {{clientName}}, {{propertyTitle}}, etc.
}

export class UpdateMessageTemplateDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  channel?: string;

  @IsString()
  @IsOptional()
  subject?: string;

  @IsString()
  @IsOptional()
  body?: string;

  @IsArray()
  @IsOptional()
  variables?: string[];
}
