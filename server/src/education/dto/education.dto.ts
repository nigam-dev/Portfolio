import { IsInt, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateEducationDto {
  @IsString() @MinLength(1) institution!: string;
  @IsString() @MinLength(1) degree!: string;
  @IsOptional() @IsString() location?: string;
  @IsString() startDate!: string;
  @IsString() endDate!: string;
  @IsOptional() @IsInt() order?: number;
}

export class UpdateEducationDto {
  @IsOptional() @IsString() @MinLength(1) institution?: string;
  @IsOptional() @IsString() @MinLength(1) degree?: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() startDate?: string;
  @IsOptional() @IsString() endDate?: string;
  @IsOptional() @IsInt() order?: number;
}
