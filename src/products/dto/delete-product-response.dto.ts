import { ApiProperty } from '@nestjs/swagger';

export class DeleteProductResponseDto {
  @ApiProperty({
    description: 'The ID of the deleted product',
    example: 1,
  })
  product_id: number;

  @ApiProperty({
    description: 'Success message confirming deletion',
    example: 'Product with id 1 has been deleted successfully.',
  })
  message: string;
}
