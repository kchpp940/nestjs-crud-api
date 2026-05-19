import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  CreateProductDto,
  GetProductsQueryDto,
  PaginatedProductsResponseDto,
  ProductResponseDto,
  UpdateProductDto,
} from './dto/index';
import { Product } from './product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private productRepository: Repository<Product>,
  ) {}

  private toResponseDto(product: Product): ProductResponseDto {
    return {
      product_id: product.product_id,
      name: product.name,
      price: product.price,
      description: product.description,
      created_at: product.created_at,
      updated_at: product.updated_at,
    };
  }

  async getAll(
    query: GetProductsQueryDto,
  ): Promise<PaginatedProductsResponseDto> {
    const { page, limit, search, minPrice, maxPrice, sortBy, sortOrder } =
      query;

    const skip = (page - 1) * limit;

    const queryBuilder = this.productRepository
      .createQueryBuilder('product')
      .where('product.deleted_at IS NULL');

    if (search) {
      queryBuilder.andWhere('product.name LIKE :search', {
        search: `%${search}%`,
      });
    }

    if (minPrice !== undefined) {
      queryBuilder.andWhere('product.price >= :minPrice', { minPrice });
    }

    if (maxPrice !== undefined) {
      queryBuilder.andWhere('product.price <= :maxPrice', { maxPrice });
    }

    queryBuilder.orderBy(`product.${sortBy}`, sortOrder);

    const [products, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    const totalPages = Math.ceil(total / limit);

    return {
      data: products.map((product) => this.toResponseDto(product)),
      meta: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async getOneById(id: number): Promise<ProductResponseDto> {
    try {
      const product = await this.productRepository
        .createQueryBuilder('product')
        .where('product.product_id = :id', { id })
        .andWhere('product.deleted_at IS NULL')
        .getOneOrFail();
      return this.toResponseDto(product);
    } catch (err) {
      console.log('Get one product by id error: ', err.message ?? err);
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async create(product: CreateProductDto): Promise<ProductResponseDto> {
    const createdProduct = this.productRepository.create(product);
    const savedProduct = await this.productRepository.save(createdProduct);
    return this.toResponseDto(savedProduct);
  }

  async update(
    id: number,
    product: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    let foundProduct = await this.productRepository
      .createQueryBuilder('product')
      .where('product.product_id = :id', { id })
      .andWhere('product.deleted_at IS NULL')
      .getOne();

    if (!foundProduct) {
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }

    foundProduct = { ...foundProduct, ...product, updated_at: new Date() };
    const savedProduct = await this.productRepository.save(foundProduct);
    return this.toResponseDto(savedProduct);
  }

  async delete(id: number): Promise<number> {
    const foundProduct = await this.productRepository.findOne({
      where: { product_id: id },
      withDeleted: true,
    });

    if (!foundProduct) {
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }

    if (foundProduct.deleted_at) {
      throw new HttpException(
        `Product with id ${id} has already been deleted.`,
        HttpStatus.BAD_REQUEST,
      );
    }

    await this.productRepository.softDelete(id);
    return foundProduct.product_id;
  }

  async restore(id: number): Promise<ProductResponseDto> {
    const foundProduct = await this.productRepository.findOne({
      where: { product_id: id },
      withDeleted: true,
    });

    if (!foundProduct) {
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }

    if (!foundProduct.deleted_at) {
      throw new HttpException(
        `Product with id ${id} is not deleted.`,
        HttpStatus.BAD_REQUEST,
      );
    }

    await this.productRepository.restore(id);

    const restoredProduct = await this.productRepository
      .createQueryBuilder('product')
      .where('product.product_id = :id', { id })
      .andWhere('product.deleted_at IS NULL')
      .getOne();
    return this.toResponseDto(restoredProduct);
  }
}
