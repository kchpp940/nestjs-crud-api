import { Injectable } from '@nestjs/common';
import { Product } from '../entities/product.entity';
import {
  ProductResponse,
  ProductListResponse,
  ProductDeletedResponse,
} from '../responses/product.response';

@Injectable()
export class ProductMapper {
  toResponse(product: Product): ProductResponse {
    return {
      product_id: product.product_id,
      name: product.name,
      price: product.price,
      description: product.description,
      created_at: product.created_at,
      updated_at: product.updated_at,
    };
  }

  toListResponse(products: Product[], total: number): ProductListResponse {
    return {
      items: products.map(this.toResponse),
      total,
    };
  }

  toDeletedResponse(id: number): ProductDeletedResponse {
    return {
      deleted_id: id,
      message: `Product with id ${id} has been deleted.`,
    };
  }
}
