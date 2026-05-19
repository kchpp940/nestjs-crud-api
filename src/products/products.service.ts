import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  CreateProductDto,
  UpdateProductDto,
  DeleteProductResponseDto,
} from './dto/index';
import { Product } from './product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private productRepository: Repository<Product>,
  ) {}

  async getAll(): Promise<Product[]> {
    return await this.productRepository.find();
  }

  async getOneById(id: number): Promise<Product> {
    const product = await this.productRepository.findOneBy({ product_id: id });
    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found.`);
    }
    return product;
  }

  async create(product: CreateProductDto): Promise<Product> {
    const createdProduct = this.productRepository.create(product);
    return await this.productRepository.save(createdProduct);
  }

  async update(id: number, product: UpdateProductDto): Promise<Product> {
    const foundProduct = await this.productRepository.findOneBy({
      product_id: id,
    });

    if (!foundProduct) {
      throw new NotFoundException(`Product with id ${id} not found.`);
    }

    const updatedProduct = { ...foundProduct, ...product, updated_at: new Date() };
    return await this.productRepository.save(updatedProduct);
  }

  async delete(id: number): Promise<DeleteProductResponseDto> {
    const foundProduct = await this.productRepository.findOneBy({
      product_id: id,
    });

    if (!foundProduct) {
      throw new NotFoundException(`Product with id ${id} not found.`);
    }

    await this.productRepository.delete(id);
    return {
      product_id: id,
      message: `Product with id ${id} has been deleted successfully.`,
    };
  }
}
