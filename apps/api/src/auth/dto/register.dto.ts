import { UserRole } from '@ethioluck/types';

export class RegisterDto {
  phone!: string;
  password!: string;
  name?: string;
  email?: string;
  role?: UserRole;
}
