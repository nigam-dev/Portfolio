import { IsArray, IsBoolean, IsInt, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateExperienceDto {
  @IsString()
  @MinLength(1)
  role!: string;

  @IsString()
  @MinLength(1)
  organization!: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsString()
  startDate!: string;

  @IsOptional()
  @IsString()
  endDate?: string | null;

  @IsOptional()
  @IsBoolean()
  isCurrent?: boolean;

  @IsArray()
  @IsString({ each: true })
  bullets!: string[];

  @IsOptional()
  @IsInt()
  order?: number;
}

export class UpdateExperienceDto {
  @IsOptional() @IsString() @MinLength(1) role?: string;
  @IsOptional() @IsString() @MinLength(1) organization?: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() startDate?: string;
  @IsOptional() @IsString() endDate?: string | null;
  @IsOptional() @IsBoolean() isCurrent?: boolean;
  @IsOptional() @IsArray() @IsString({ each: true }) bullets?: string[];
  @IsOptional() @IsInt() order?: number;
}
