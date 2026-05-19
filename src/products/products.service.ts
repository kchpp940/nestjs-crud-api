import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto, UpdateProductDto } from './dto/index';
import {
  ProductListResponse,
  SingleProductResponse,
} from './dto/product-response.dto';
import { Product } from './product.entity';
import { ProductResponseBuilder } from './product.response-builder';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private productRepository: Repository<Product>,
    private responseBuilder: ProductResponseBuilder,
  ) {}

  async getAll(): Promise<ProductListResponse> {
    const products = await this.productRepository.find();
    return this.responseBuilder.buildList(products);
  }

  async getOneById(id: number): Promise<SingleProductResponse> {
    try {
      const product = await this.productRepository.findOneOrFail({
        where: { product_id: id },
      });
      return this.responseBuilder.buildSingle(product);
    } catch (err) {
      console.log('Get one product by id error: ', err.message ?? err);
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async create(product: CreateProductDto): Promise<SingleProductResponse> {
    const createdProduct = this.productRepository.create(product);
    const saved = await this.productRepository.save(createdProduct);
    return this.responseBuilder.buildSingle(saved);
  }

  async update(
    id: number,
    product: UpdateProductDto,
  ): Promise<SingleProductResponse> {
    let foundProduct = await this.productRepository.findOneBy({
      product_id: id,
    });

    if (!foundProduct) {
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }

    foundProduct = { ...foundProduct, ...product, updated_at: new Date() };
    const updated = await this.productRepository.save(foundProduct);
    return this.responseBuilder.buildSingle(updated);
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
