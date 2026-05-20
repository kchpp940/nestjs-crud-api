import { Injectable } from '@nestjs/common';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Product } from '../entities/product.entity';
import { FindProductsQuery } from '../types/product.query';

@Injectable()
export class ProductsQueryBuilder {
  constructor(private readonly productRepository: Repository<Product>) {}

  buildFindAll(query: FindProductsQuery): SelectQueryBuilder<Product> {
    const qb = this.productRepository.createQueryBuilder('product');

    if (query.search) {
      qb.andWhere('product.name ILIKE :search', {
        search: `%${query.search}%`,
      });
    }

    if (query.min_price !== undefined) {
      qb.andWhere('product.price >= :min_price', {
        min_price: query.min_price,
      });
    }

    if (query.max_price !== undefined) {
      qb.andWhere('product.price <= :max_price', {
        max_price: query.max_price,
      });
    }

    const sortBy = query.sort_by || 'created_at';
    const sortOrder = query.sort_order || 'DESC';
    qb.orderBy(`product.${sortBy}`, sortOrder);

    if (query.page && query.limit) {
      qb.skip((query.page - 1) * query.limit).take(query.limit);
    }

    return qb;
  }
}
