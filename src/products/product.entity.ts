import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity({ name: 'products' })
export class Product {
  @ApiProperty({ description: '产品ID' })
  @PrimaryGeneratedColumn()
  product_id: number;

  @ApiProperty({ description: '产品名称' })
  @Column({
    nullable: false,
  })
  name: string;

  @ApiProperty({ description: '产品价格' })
  @Column({
    type: 'float',
    nullable: false,
  })
  price: number;

  @ApiProperty({ description: '产品描述' })
  @Column({
    type: 'text',
  })
  description: string;

  @ApiProperty({ description: '创建时间' })
  @Column({
    nullable: false,
    default: () => 'CURRENT_TIMESTAMP',
  })
  created_at: Date;

  @ApiProperty({ description: '更新时间' })
  @Column({
    nullable: false,
    default: () => 'CURRENT_TIMESTAMP',
  })
  updated_at: Date;
}
