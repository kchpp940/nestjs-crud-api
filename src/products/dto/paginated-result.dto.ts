import { ApiProperty } from '@nestjs/swagger';
import { Product } from '../product.entity';

export class PaginatedProductsResultDto {
  @ApiProperty({ description: '商品列表' })
  data: Product[];

  @ApiProperty({ description: '当前页码' })
  page: number;

  @ApiProperty({ description: '每页数量' })
  limit: number;

  @ApiProperty({ description: '总数量' })
  total: number;

  @ApiProperty({ description: '总页数' })
  totalPages: number;
}
