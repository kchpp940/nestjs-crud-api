import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity({ name: 'products' })
export class Product {
  @PrimaryGeneratedColumn()
  @ApiProperty({ example: 1, description: 'Product ID' })
  product_id: number;

  @Column({
    nullable: false,
  })
  @ApiProperty({ example: 'iPhone 15', description: 'Product name' })
  name: string;

  @Column({
    type: 'float',
    nullable: false,
  })
  @ApiProperty({ example: 999.99, description: 'Product price' })
  price: number;

  @Column({
    type: 'text',
  })
  @ApiProperty({ example: 'Latest Apple smartphone', description: 'Product description' })
  description: string;

  @Column({
    nullable: false,
    default: () => 'CURRENT_TIMESTAMP',
  })
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z', description: 'Creation date' })
  created_at: Date;

  @Column({
    nullable: false,
    default: () => 'CURRENT_TIMESTAMP',
  })
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z', description: 'Last update date' })
  updated_at: Date;
}
