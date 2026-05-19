import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity({ name: 'products' })
export class Product {
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: '商品ID', example: 1 })
  product_id: number;

  @Column({
    nullable: false,
  })
  @ApiProperty({ description: '商品名称', example: 'Red Pen' })
  name: string;

  @Column({
    type: 'float',
    nullable: false,
  })
  @ApiProperty({ description: '商品价格', example: 2.23 })
  price: number;

  @Column({
    type: 'text',
  })
  @ApiProperty({ description: '商品描述', example: 'lorem ipsum dolor sit amet' })
  description: string;

  @Column({
    type: 'int',
    nullable: false,
    default: 0,
  })
  @ApiProperty({ description: '商品库存数量', example: 100, default: 0 })
  stock: number;

  @Column({
    nullable: false,
    default: () => 'CURRENT_TIMESTAMP',
  })
  @ApiProperty({ description: '创建时间' })
  created_at: Date;

  @Column({
    nullable: false,
    default: () => 'CURRENT_TIMESTAMP',
  })
  @ApiProperty({ description: '更新时间' })
  updated_at: Date;
}
