import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto, UpdateProductDto } from './dto';
import { Product } from './entities';
import { FindProductsQuery } from './types';
import { ProductsQueryBuilder } from './repositories';
import { ProductMapper } from './mappers';
import {
  ProductResponse,
  ProductListResponse,
  ProductDeletedResponse,
} from './responses';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly queryBuilder: ProductsQueryBuilder,
    private readonly mapper: ProductMapper,
  ) {}

  async findAll(query: FindProductsQuery = {}): Promise<ProductListResponse> {
    const qb = this.queryBuilder.buildFindAll(query);
    const [items, total] = await qb.getManyAndCount();
    return this.mapper.toListResponse(items, total);
  }

  async findOne(id: number): Promise<ProductResponse> {
    try {
      const product = await this.productRepository.findOneOrFail({
        where: { product_id: id },
      });
      return this.mapper.toResponse(product);
    } catch (err) {
      console.log('Get one product by id error: ', err.message ?? err);
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async create(dto: CreateProductDto): Promise<ProductResponse> {
    const product = this.productRepository.create(dto);
    const saved = await this.productRepository.save(product);
    return this.mapper.toResponse(saved);
  }

  async update(id: number, dto: UpdateProductDto): Promise<ProductResponse> {
    const product = await this.productRepository.findOneBy({
      product_id: id,
    });

    if (!product) {
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }

    const updated = { ...product, ...dto, updated_at: new Date() };
    const saved = await this.productRepository.save(updated);
    return this.mapper.toResponse(saved);
  }

  async remove(id: number): Promise<ProductDeletedResponse> {
    const product = await this.productRepository.findOneBy({
      product_id: id,
    });

    if (!product) {
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }

    await this.productRepository.delete(id);
    return this.mapper.toDeletedResponse(product.product_id);
  }
}
