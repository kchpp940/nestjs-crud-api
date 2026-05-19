import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';

@Injectable()
export class StockService {
  constructor(
    @InjectRepository(Product) private productRepository: Repository<Product>,
  ) {}

  async increaseStock(productId: number, quantity: number): Promise<Product> {
    const updateResult = await this.productRepository
      .createQueryBuilder()
      .update(Product)
      .set({
        stock: () => `stock + :quantity`,
        updated_at: new Date(),
      })
      .where('product_id = :productId', { productId, quantity })
      .execute();

    if (updateResult.affected === 0) {
      throw new HttpException(
        `Product with id ${productId} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }

    return await this.productRepository.findOneByOrFail({
      product_id: productId,
    });
  }

  async decreaseStock(productId: number, quantity: number): Promise<Product> {
    const product = await this.productRepository.findOneBy({
      product_id: productId,
    });

    if (!product) {
      throw new HttpException(
        `Product with id ${productId} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }

    const updateResult = await this.productRepository
      .createQueryBuilder()
      .update(Product)
      .set({
        stock: () => `stock - :quantity`,
        updated_at: new Date(),
      })
      .where('product_id = :productId AND stock >= :quantity', {
        productId,
        quantity,
      })
      .execute();

    if (updateResult.affected === 0) {
      throw new HttpException(
        `Insufficient stock. Available: ${product.stock}, requested: ${quantity}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    return await this.productRepository.findOneByOrFail({
      product_id: productId,
    });
  }
}
