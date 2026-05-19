import { ApiProperty } from '@nestjs/swagger';

export class ProductResponseDto {
  @ApiProperty({ description: '商品ID', example: 1 })
  product_id: number;

  @ApiProperty({ description: '商品名称', example: 'Red Pen' })
  name: string;

  @ApiProperty({ description: '商品价格', example: 2.23 })
  price: number;

  @ApiProperty({ description: '商品描述', example: 'lorem ipsum dolor sit amet' })
  description: string;

  @ApiProperty({ description: '商品库存数量', example: 100 })
  stock: number;

  @ApiProperty({ description: '创建时间' })
  created_at: Date;

  @ApiProperty({ description: '更新时间' })
  updated_at: Date;
}

export function toProductResponseDto(product: any): ProductResponseDto {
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
