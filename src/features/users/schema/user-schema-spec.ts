import { describe, it, expect } from 'vitest';
import { userDtoSchema } from './user-schema';

describe('user DTO schema', () => {
  const dto = {
    id: 1,
    full_name: 'Test',
    email_address: 'test@test.com',
    role: 'admin',
    is_active: true,
  };

  it('accepts a valid response', () => {
    expect(userDtoSchema.parse(dto)).toEqual(dto);
  });

  it('rejects an invalid email', () => {
    expect(userDtoSchema.safeParse({ ...dto, email_address: 'invalid' }).success).toBe(false);
  });
});
