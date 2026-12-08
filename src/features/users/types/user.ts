export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'editor' | 'viewer';
  isActive: boolean;
}

export type CreateUserInput = Pick<User, 'name' | 'email' | 'role'>;
