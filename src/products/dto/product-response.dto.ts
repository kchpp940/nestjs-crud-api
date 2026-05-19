import { Product } from '../product.entity';

export class ProductResponseDto {
  product_id: number;
  name: string;
  price: number;
  description: string;
  stock: number;
  created_at: Date;
  updated_at: Date;
}

export class SingleProductResponseDto {
  data: ProductResponseDto;
  meta: {
    timestamp: Date;
  };
}

export class ProductResponseBuilder {
  static fromEntity(product: Product): ProductResponseDto {
    return {
      product_id: product.product_id,
      name: product.name,
      price: product.price,
      description: product.description,
      stock: product.stock,
      created_at: product.created_at,
      updated_at: product.updated_at,
    };
  }

  static toSingleResponse(product: Product): SingleProductResponseDto {
    return {
      data: this.fromEntity(product),
      meta: {
        timestamp: new Date(),
      },
    };
  }
}
