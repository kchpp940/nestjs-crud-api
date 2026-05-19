import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  JoinColumn,
} from 'typeorm';
import { Category } from './category.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity({ name: 'products' })
export class Product {
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: '商品ID' })
  product_id: number;

  @Column({
    nullable: false,
  })
  @ApiProperty({ description: '商品名称' })
  name: string;

  @Column({
    type: 'float',
    nullable: false,
  })
  @ApiProperty({ description: '商品价格' })
  price: number;

  @Column({
    type: 'text',
  })
  @ApiProperty({ description: '商品描述' })
  description: string;

  @Column({
    nullable: true,
  })
  @ApiProperty({ description: '分类ID', required: false })
  category_id: number;

  @ManyToOne(() => Category, (category) => category.products, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'category_id' })
  @ApiProperty({
    type: () => Category,
    description: '所属分类',
    required: false,
  })
  category: Category;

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
