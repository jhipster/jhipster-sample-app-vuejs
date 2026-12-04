import { describe, expect, it } from 'vitest';

import { User } from './user.model';

describe('User', () => {
  it('should create a user with its values', () => {
    expect(new User(1, 'jhi', 'Jhi', 'Pster')).toMatchObject({ id: 1, login: 'jhi', firstName: 'Jhi', lastName: 'Pster' });
  });
});
