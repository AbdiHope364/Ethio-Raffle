import {
  IsString,
  Matches,
  MinLength,
  MaxLength,
  IsOptional,
  IsEmail,
  Length,
} from 'class-validator';

export class SellerRegisterDto {
  @IsString()
  @Matches(/^\+?[1-9]\d{7,14}$/)
  phone!: string;

  @IsString()
  @Length(2, 120)
  fullName!: string;

  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;

  @IsString()
  @Length(2, 120)
  businessName!: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  prizeCategory?: string;

  @IsString()
  @Length(2, 50)
  tinNumber!: string;

  @IsString()
  @Length(2, 120)
  companyName!: string;

  @IsString()
  @Length(2, 200)
  address!: string;

  @IsString()
  @Length(2, 100)
  city!: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  subcity?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  registrationNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  faydaId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  payoutAccount?: string;
}
