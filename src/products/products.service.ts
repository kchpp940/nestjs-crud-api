import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  CreateProductDto,
  UpdateProductDto,
  ProductResponseDto,
} from './dto/index';
import { Product } from './product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private productRepository: Repository<Product>,
  ) {}

  private readonly PRICE_FORMAT_REGEX = /^\d+(\.\d{1,2})?$/;

  private ensurePriceFormat(priceStr: string): string {
    if (!this.PRICE_FORMAT_REGEX.test(priceStr)) {
      throw new HttpException(
        `Invalid price format: ${priceStr}. Expected format: up to 2 decimal places.`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
    if (!priceStr.includes('.')) {
      return `${priceStr}.00`;
    }
    const [intPart, decPart] = priceStr.split('.');
    const paddedDec = decPart.padEnd(2, '0');
    return `${intPart}.${paddedDec}`;
  }

  private formatPriceFromDto(price: number): string {
    const priceStr = String(price);
    if (!this.PRICE_FORMAT_REGEX.test(priceStr)) {
      throw new HttpException(
        `Invalid price format: ${price}. Expected format: up to 2 decimal places.`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
    return this.ensurePriceFormat(priceStr);
  }

  private formatPriceFromEntity(price: string): string {
    return this.ensurePriceFormat(price);
  }

  private toEntity(dto: CreateProductDto | UpdateProductDto): Partial<Product> {
    const entity: Partial<Product> = {};
    if (dto.name !== undefined) entity.name = dto.name;
    if (dto.description !== undefined) entity.description = dto.description;
    if (dto.price !== undefined) {
      entity.price = this.formatPriceFromDto(dto.price);
    }
    return entity;
  }

  private toResponseDto(product: Product): ProductResponseDto {
    return {
      ...product,
      price: this.formatPriceFromEntity(product.price),
    };
  }

  async getAll(): Promise<ProductResponseDto[]> {
    const products = await this.productRepository.find();
    return products.map((p) => this.toResponseDto(p));
  }

  async getOneById(id: number): Promise<ProductResponseDto> {
    try {
      const product = await this.productRepository.findOneOrFail({
        where: { product_id: id },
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

  async create(dto: CreateProductDto): Promise<ProductResponseDto> {
    const entity = this.toEntity(dto) as Product;
    const createdProduct = this.productRepository.create(entity);
    const saved = await this.productRepository.save(createdProduct);
    return this.toResponseDto(saved);
  }

  async update(id: number, dto: UpdateProductDto): Promise<ProductResponseDto> {
    let foundProduct = await this.productRepository.findOneBy({
      product_id: id,
    });

    if (!foundProduct) {
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }

    const updateData = this.toEntity(dto);
    foundProduct = {
      ...foundProduct,
      ...updateData,
      updated_at: new Date(),
    } as Product;
    const saved = await this.productRepository.save(foundProduct);
    return this.toResponseDto(saved);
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
}
