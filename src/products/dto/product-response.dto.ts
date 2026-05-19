import { ApiProperty } from '@nestjs/swagger';
import { Product } from '../product.entity';

export class ProductResponseDto {
  @ApiProperty({ description: '商品ID' })
  product_id: number;

  @ApiProperty({ description: '商品名称' })
  name: string;

  @ApiProperty({ description: '商品价格' })
  price: number;

  @ApiProperty({ description: '商品描述' })
  description: string;

  @ApiProperty({ description: '创建时间' })
  created_at: Date;

  @ApiProperty({ description: '更新时间' })
  updated_at: Date;
}

export const PRODUCT_RESPONSE_FIELDS: Array<keyof ProductResponseDto> = [
  'product_id',
  'name',
  'price',
  'description',
  'created_at',
  'updated_at',
];

export interface SingleResourceMeta {
  resource: string;
  timestamp: string;
}

export interface PaginationMeta {
  resource: string;
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
  timestamp: string;
}

export interface SingleProductResponse {
  data: ProductResponseDto;
  meta: SingleResourceMeta;
}

export interface ProductListResponse {
  data: ProductResponseDto[];
  meta: PaginationMeta;
}

export function mapProductToResponseDto(product: Product): ProductResponseDto {
  const dto = {} as ProductResponseDto;
  for (const field of PRODUCT_RESPONSE_FIELDS) {
    (dto as any)[field] = product[field];
  }
  return dto;
}
