export interface ProductResponse {
  product_id: number;
  name: string;
  price: number;
  description: string;
  created_at: Date;
  updated_at: Date;
}

export interface ProductListResponse {
  items: ProductResponse[];
  total: number;
}

export interface ProductDeletedResponse {
  deleted_id: number;
  message: string;
}
