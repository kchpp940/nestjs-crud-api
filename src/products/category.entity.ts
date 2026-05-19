import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from './product.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity({ name: 'categories' })
export class Category {
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: '分类ID' })
  category_id: number;

  @Column({
    nullable: false,
    length: 100,
    unique: true,
  })
  @ApiProperty({ description: '分类名称', maxLength: 100 })
  name: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  @ApiProperty({ description: '分类描述', required: false })
  description: string;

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

  @OneToMany(() => Product, (product) => product.category)
  @ApiProperty({ type: () => [Product], description: '该分类下的商品列表' })
  products: Product[];
}
