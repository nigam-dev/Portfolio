import { ArrayMaxSize, IsArray, IsString, MaxLength, MinLength } from 'class-validator';

export class AskDto {
  @IsString()
  @MinLength(2)
  @MaxLength(400)
  question!: string;

  @IsArray()
  @ArrayMaxSize(6)
  @IsString({ each: true })
  context!: string[];
}
