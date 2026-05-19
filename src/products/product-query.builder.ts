import { Injectable } from '@nestjs/common';
import { SelectQueryBuilder, Repository } from 'typeorm';
import { Product } from './product.entity';
import { QueryProductDto, SortField, SortOrder } from './dto/query-product.dto';

@Injectable()
export class ProductQueryBuilder {
  build(
    repository: Repository<Product>,
    query: QueryProductDto,
  ): SelectQueryBuilder<Product> {
    const qb = repository.createQueryBuilder('product');

    this.applySoftDeleteFilter(qb);
    this.applySearchFilter(qb, query.search);
    this.applyCategoryFilter(qb, query.category);
    this.applyPriceFilter(qb, query.minPrice, query.maxPrice);
    this.applyOrder(qb, query.sortBy, query.sortOrder);
    this.applyPagination(qb, query.page, query.limit);

    return qb;
  }

  private applySearchFilter(
    qb: SelectQueryBuilder<Product>,
    search?: string,
  ): void {
    if (!search) return;

    qb.andWhere(
      '(product.name LIKE :search OR product.description LIKE :search)',
      { search: `%${search}%` },
    );
  }

  private applyCategoryFilter(
    qb: SelectQueryBuilder<Product>,
    category?: string,
  ): void {
    if (!category) return;

    qb.andWhere('product.category = :category', { category });
  }

  private applyPriceFilter(
    qb: SelectQueryBuilder<Product>,
    minPrice?: number,
    maxPrice?: number,
  ): void {
    if (minPrice !== undefined && maxPrice !== undefined) {
      qb.andWhere('product.price BETWEEN :minPrice AND :maxPrice', {
        minPrice,
        maxPrice,
      });
    } else if (minPrice !== undefined) {
      qb.andWhere('product.price >= :minPrice', { minPrice });
    } else if (maxPrice !== undefined) {
      qb.andWhere('product.price <= :maxPrice', { maxPrice });
    }
  }

  private applySoftDeleteFilter(qb: SelectQueryBuilder<Product>): void {
    qb.andWhere('product.deleted_at IS NULL');
  }

  private applyOrder(
    qb: SelectQueryBuilder<Product>,
    sortBy: SortField,
    sortOrder: SortOrder,
  ): void {
    qb.orderBy(`product.${sortBy}`, sortOrder);
  }

  private applyPagination(
    qb: SelectQueryBuilder<Product>,
    page: number,
    limit: number,
  ): void {
    qb.skip((page - 1) * limit).take(limit);
  }
}
