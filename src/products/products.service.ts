import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto, UpdateProductDto } from './dto/index';
import { Product } from './product.entity';
import { BusinessException } from '../common/errors/business.exception';
import { LoggerService } from '../common/logger/logger.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private productRepository: Repository<Product>,
    private readonly logger: LoggerService,
  ) {}

  async getAll(): Promise<Product[]> {
    return await this.productRepository.find();
  }

  async getOneById(id: number): Promise<Product> {
    try {
      return await this.productRepository.findOneOrFail({
        where: { product_id: id },
      });
    } catch (err) {
      const error = err as Error;
      this.logger.warn(`Get one product by id error: ${error.message}`, {
        context: 'ProductsService',
        method: 'getOneById',
        productId: id,
      });
      throw BusinessException.productNotFound(id);
    }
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
      this.logger.warn(`Product not found for update`, {
        context: 'ProductsService',
        method: 'update',
        productId: id,
      });
      throw BusinessException.productNotFound(id);
    }

    const updatedProduct = {
      ...foundProduct,
      ...product,
      updated_at: new Date(),
    };
    return await this.productRepository.save(updatedProduct);
  }

  async delete(id: number): Promise<number> {
    const foundProduct = await this.productRepository.findOneBy({
      product_id: id,
    });

    if (!foundProduct) {
      this.logger.warn(`Product not found for delete`, {
        context: 'ProductsService',
        method: 'delete',
        productId: id,
      });
      throw BusinessException.productNotFound(id);
    }

    await this.productRepository.delete(id);
    return foundProduct.product_id;
  }
}
