export interface UserDto {
  id: number;
  full_name: string;
  email_address: string;
  role: 'admin' | 'editor' | 'viewer';
  is_active: boolean;
}
