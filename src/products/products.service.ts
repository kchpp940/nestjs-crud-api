import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Brackets } from 'typeorm';
import {
  PaginatedResponse,
  SingleResponse,
} from '../common/dto/pagination.dto';
import { formatAmount } from '../common/utils/amount.util';
import {
  CreateProductDto,
  UpdateProductDto,
  ProductResponseDto,
  ProductQueryDto,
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
      price: formatAmount(String(product.price)),
      description: product.description,
      created_at: product.created_at,
      updated_at: product.updated_at,
    };
  }

  async findAll(
    queryDto: ProductQueryDto,
  ): Promise<PaginatedResponse<ProductResponseDto>> {
    const { page, limit, search, minPrice, maxPrice, sortBy, sortOrder } =
      queryDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.productRepository.createQueryBuilder('product');

    if (search) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          qb.where('product.name LIKE :search', {
            search: `%${search}%`,
          }).orWhere('product.description LIKE :search', {
            search: `%${search}%`,
          });
        }),
      );
    }

    if (minPrice !== undefined) {
      queryBuilder.andWhere('product.price >= :minPrice', { minPrice });
    }

    if (maxPrice !== undefined) {
      queryBuilder.andWhere('product.price <= :maxPrice', { maxPrice });
    }

    queryBuilder.orderBy(`product.${sortBy}`, sortOrder);

    queryBuilder.skip(skip).take(limit);

    const [products, total] = await queryBuilder.getManyAndCount();

    const totalPages = Math.ceil(total / limit);
    const data = products.map((p) => this.toResponseDto(p));

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  async findOne(id: number): Promise<SingleResponse<ProductResponseDto>> {
    let product: Product;
    try {
      product = await this.productRepository.findOneOrFail({
        where: { product_id: id },
      });
    } catch (err) {
      console.log('Get one product by id error: ', err.message ?? err);
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }

    return {
      data: this.toResponseDto(product),
      meta: {
        id: product.product_id,
        createdAt: product.created_at,
        updatedAt: product.updated_at,
      },
    };
  }

  async create(
    createDto: CreateProductDto,
  ): Promise<SingleResponse<ProductResponseDto>> {
    const product = this.productRepository.create(createDto);
    const savedProduct = await this.productRepository.save(product);
    return {
      data: this.toResponseDto(savedProduct),
      meta: {
        id: savedProduct.product_id,
        createdAt: savedProduct.created_at,
        updatedAt: savedProduct.updated_at,
      },
    };
  }

  async update(
    id: number,
    updateDto: UpdateProductDto,
  ): Promise<SingleResponse<ProductResponseDto>> {
    let product = await this.productRepository.findOneBy({ product_id: id });

    if (!product) {
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }

    product = { ...product, ...updateDto, updated_at: new Date() };
    const updatedProduct = await this.productRepository.save(product);

    return {
      data: this.toResponseDto(updatedProduct),
      meta: {
        id: updatedProduct.product_id,
        updatedAt: updatedProduct.updated_at,
        createdAt: updatedProduct.created_at,
      },
    };
  }

  async delete(id: number): Promise<number> {
    const product = await this.productRepository.findOneBy({ product_id: id });

    if (!product) {
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }

    await this.productRepository.delete(id);
    return product.product_id;
  }
}
