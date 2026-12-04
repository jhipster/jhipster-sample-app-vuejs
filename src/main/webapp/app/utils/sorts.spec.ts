import { describe, expect, it } from 'vitest';

import buildPaginationQueryOpts from './sorts';

describe('Sort', () => {
  it('should return an empty string if there is no pagination', () => {
    const result = buildPaginationQueryOpts(undefined);

    expect(result).toBe('');
  });

  it('should build the query of the pagination, a parameter for each value', () => {
    const result = buildPaginationQueryOpts({ page: 1, size: 20, sort: ['name,asc', 'id'] });

    expect(result).toBe('page=1&size=20&sort=name,asc&sort=id');
  });
});
