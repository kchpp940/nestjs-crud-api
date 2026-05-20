export interface FindProductsQuery {
  page?: number;
  limit?: number;
  sort_by?: 'name' | 'price' | 'created_at';
  sort_order?: 'ASC' | 'DESC';
  min_price?: number;
  max_price?: number;
  search?: string;
}
