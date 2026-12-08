import type { User } from '../types/user';
import type { UserDto } from '../types/user-dto';

export function toUser(dto: UserDto): User {
  return {
    id: dto.id,
    name: dto.full_name,
    email: dto.email_address,
    role: dto.role,
    isActive: dto.is_active,
  };
}
