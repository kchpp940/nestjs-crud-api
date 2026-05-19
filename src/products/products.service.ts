import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto, UpdateProductDto, ProductResponseDto } from './dto/index';
import { Product } from './product.entity';
import { toProductResponse, toProductResponseList } from './mappers/product.mapper';
import { dtoNumberToDatabaseString } from '../common/amount';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private productRepository: Repository<Product>,
  ) {}

  async getAll(): Promise<ProductResponseDto[]> {
    const products = await this.productRepository.find();
    return toProductResponseList(products);
  }

  async getOneById(id: number): Promise<ProductResponseDto> {
    try {
      const product = await this.productRepository.findOneOrFail({
        where: { product_id: id },
      });
      return toProductResponse(product);
    } catch (err) {
      console.log('Get one product by id error: ', err.message ?? err);
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async create(dto: CreateProductDto): Promise<ProductResponseDto> {
    const priceString = dtoNumberToDatabaseString(dto.price);
    if (priceString === null) {
      throw new HttpException(
        '价格格式无效，请确保最多保留两位小数',
        HttpStatus.BAD_REQUEST,
      );
    }
    const productData: Partial<Product> = {
      name: dto.name,
      description: dto.description,
      price: priceString,
    };
    const createdProduct = this.productRepository.create(productData);
    const savedProduct = await this.productRepository.save(createdProduct);
    return toProductResponse(savedProduct);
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

    const updateData: Partial<Product> = {
      name: dto.name,
      description: dto.description,
      updated_at: new Date(),
    };

    if (dto.price !== undefined) {
      const priceString = dtoNumberToDatabaseString(dto.price);
      if (priceString === null) {
        throw new HttpException(
          '价格格式无效，请确保最多保留两位小数',
          HttpStatus.BAD_REQUEST,
        );
      }
      updateData.price = priceString;
    }

    foundProduct = { ...foundProduct, ...updateData };
    const updatedProduct = await this.productRepository.save(foundProduct);
    return toProductResponse(updatedProduct);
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
