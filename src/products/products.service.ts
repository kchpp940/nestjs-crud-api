import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  CreateProductDto,
  UpdateProductDto,
  ProductResponseDto,
  toProductResponseDto,
} from './dto/index';
import { Product } from './product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private productRepository: Repository<Product>,
  ) {}

  async getAll(): Promise<ProductResponseDto[]> {
    const products = await this.productRepository.find();
    return products.map(toProductResponseDto);
  }

  async getOneById(id: number): Promise<ProductResponseDto> {
    try {
      const product = await this.productRepository.findOneOrFail({
        where: { product_id: id },
      });
      return toProductResponseDto(product);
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
    return toProductResponseDto(savedProduct);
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

    foundProduct = { ...foundProduct, ...product };
    const updatedProduct = await this.productRepository.save(foundProduct);
    return toProductResponseDto(updatedProduct);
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

  async increaseStock(
    id: number,
    quantity: number,
  ): Promise<ProductResponseDto> {
    const updateResult = await this.productRepository
      .createQueryBuilder()
      .update(Product)
      .set({
        stock: () => `stock + :quantity`,
      })
      .where('product_id = :id', { id })
      .setParameter('quantity', quantity)
      .execute();

    if (updateResult.affected === 0) {
      const productExists = await this.productRepository.findOneBy({
        product_id: id,
      });
      if (!productExists) {
        throw new HttpException(
          `Product with id ${id} not found.`,
          HttpStatus.NOT_FOUND,
        );
      }
    }

    return this.getOneById(id);
  }

  async decreaseStock(
    id: number,
    quantity: number,
  ): Promise<ProductResponseDto> {
    const updateResult = await this.productRepository
      .createQueryBuilder()
      .update(Product)
      .set({
        stock: () => `stock - :quantity`,
      })
      .where('product_id = :id', { id })
      .andWhere('stock >= :quantity', { quantity })
      .setParameter('quantity', quantity)
      .execute();

    if (updateResult.affected === 0) {
      const product = await this.productRepository.findOneBy({
        product_id: id,
      });
      if (!product) {
        throw new HttpException(
          `Product with id ${id} not found.`,
          HttpStatus.NOT_FOUND,
        );
      }
      throw new HttpException(
        `Insufficient stock. Current stock: ${product.stock}, requested: ${quantity}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.getOneById(id);
  }
}
