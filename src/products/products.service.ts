import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  CreateProductDto,
  UpdateProductDto,
  ProductResponseDto,
} from './dto/index';
import { CategorySummaryDto } from '../categories/dto/category-summary.dto';
import { Product } from './product.entity';
import { CategoriesService } from '../categories/categories.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private productRepository: Repository<Product>,
    private categoriesService: CategoriesService,
  ) {}

  async getAll(category_id?: number): Promise<ProductResponseDto[]> {
    const where = category_id ? { category_id } : {};
    const products = await this.productRepository.find({
      where,
      relations: ['category'],
    });
    return products.map((product) => this.toResponseDto(product));
  }

  async getOneById(id: number): Promise<ProductResponseDto> {
    try {
      const product = await this.productRepository.findOneOrFail({
        where: { product_id: id },
        relations: ['category'],
      });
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
    if (product.category_id !== undefined) {
      if (product.category_id === null) {
        throw new HttpException(
          'category_id must not be null',
          HttpStatus.BAD_REQUEST,
        );
      }
      await this.categoriesService.validateExists(product.category_id);
    }

    const createdProduct = this.productRepository.create(product);
    const saved = await this.productRepository.save(createdProduct);
    return this.getOneById(saved.product_id);
  }

  async update(
    id: number,
    product: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    let foundProduct = await this.productRepository.findOneBy({
      product_id: id,
    });

    if (!foundProduct) {
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }

    if (product.category_id !== undefined) {
      if (product.category_id === null) {
        throw new HttpException(
          'category_id must not be null',
          HttpStatus.BAD_REQUEST,
        );
      }
      await this.categoriesService.validateExists(product.category_id);
    }

    foundProduct = { ...foundProduct, ...product, updated_at: new Date() };
    await this.productRepository.save(foundProduct);
    return this.getOneById(id);
  }

  async delete(id: number): Promise<number> {
    const foundProduct = await this.productRepository.findOneBy({
      product_id: id,
    });

    if (!foundProduct) {
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }

    await this.productRepository.delete(id);
    return foundProduct.product_id;
  }

  private toResponseDto(product: Product): ProductResponseDto {
    const dto: ProductResponseDto = {
      product_id: product.product_id,
      name: product.name,
      price: product.price,
      description: product.description,
      category_id: product.category_id,
      created_at: product.created_at,
      updated_at: product.updated_at,
    };

    if (product.category) {
      dto.category = {
        category_id: product.category.category_id,
        name: product.category.name,
      } as CategorySummaryDto;
    }

    return dto;
  }
}
