import { Product } from '../product.entity';
import { ProductResponseDto } from '../dto/product-response.dto';
import { formatAmountResponse } from '../../common/amount';

export const toProductResponse = (product: Product): ProductResponseDto => {
  return {
    product_id: product.product_id,
    name: product.name,
    price: formatAmountResponse(product.price),
    description: product.description,
    created_at: product.created_at,
    updated_at: product.updated_at,
  };
};

export const toProductResponseList = (products: Product[]): ProductResponseDto[] => {
  return products.map(toProductResponse);
};
