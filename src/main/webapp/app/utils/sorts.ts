export { ITEMS_PER_PAGE } from '@/shared/jhipster/pagination';

export type PaginationQuery = Record<string, unknown>;

export default function buildPaginationQueryOpts(paginationQuery?: PaginationQuery): string {
  if (paginationQuery) {
    return Object.entries(paginationQuery)
      .map(([paramName, paramValue]) => {
        if (Array.isArray(paramValue)) {
          return paramValue.map(eachValue => `${paramName}=${eachValue}`).join('&');
        }
        return `${paramName}=${paramValue}`;
      })
      .join('&');
  }
  return '';
}
