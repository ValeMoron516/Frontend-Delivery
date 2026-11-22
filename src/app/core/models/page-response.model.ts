export interface PageMeta {
  totalItems: number;
  itemCount: number;
  itemsPerPage: number;
  totalPages: number;
  currentPage: number;
}

export interface PageResponse<T> {
  data: T[];
  meta: PageMeta;
}
