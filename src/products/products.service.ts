import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  CreateProductDto,
  UpdateProductDto,
  ProductResponseDto,
  CategoryResponseDto,
} from './dto/index';
import { Product } from './product.entity';
import { Category } from './category.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private productRepository: Repository<Product>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  private async validateCategoryExists(categoryId: number): Promise<Category> {
    const category = await this.categoryRepository.findOneBy({
      category_id: categoryId,
    });
    if (!category) {
      throw new HttpException(
        `Category with id ${categoryId} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }
    return category;
  }

  private toCategoryResponse(
    category: Category | null,
  ): CategoryResponseDto | null {
    if (!category) return null;
    return {
      category_id: category.category_id,
      name: category.name,
      description: category.description,
      created_at: category.created_at,
      updated_at: category.updated_at,
    };
  }

  private toProductResponse(product: Product): ProductResponseDto {
    return {
      product_id: product.product_id,
      name: product.name,
      price: product.price,
      description: product.description,
      category_id: product.category_id ?? null,
      category: this.toCategoryResponse(product.category ?? null),
      created_at: product.created_at,
      updated_at: product.updated_at,
    };
  }

  private async getProductWithRelations(id: number): Promise<Product> {
    return await this.productRepository.findOneOrFail({
      where: { product_id: id },
      relations: ['category'],
    });
  }

  async getAll(categoryId?: number): Promise<ProductResponseDto[]> {
    const findOptions: any = {
      relations: ['category'],
    };

    if (categoryId !== undefined) {
      await this.validateCategoryExists(categoryId);
      findOptions.where = { category_id: categoryId };
    }

    const products = await this.productRepository.find(findOptions);
    return products.map((p) => this.toProductResponse(p));
  }

  async getOneById(id: number): Promise<ProductResponseDto> {
    try {
      const product = await this.getProductWithRelations(id);
      return this.toProductResponse(product);
    } catch (err) {
      console.log('Get one product by id error: ', err.message ?? err);
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async create(product: CreateProductDto): Promise<ProductResponseDto> {
    if (product.category_id) {
      await this.validateCategoryExists(product.category_id);
    }

    const createdProduct = this.productRepository.create(product);
    const saved = await this.productRepository.save(createdProduct);
    const productWithRelations = await this.getProductWithRelations(
      saved.product_id,
    );
    return this.toProductResponse(productWithRelations);
  }

  async update(
    id: number,
    product: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    const foundProduct = await this.productRepository.findOneBy({
      product_id: id,
    });

    if (!foundProduct) {
      throw new HttpException(
        `Product with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }

    const updateData: any = {};

    Object.keys(product).forEach((key) => {
      const value = product[key as keyof UpdateProductDto];
      if (value !== undefined) {
        updateData[key] = value;
      }
    });

    if (Object.keys(updateData).length === 0) {
      const productWithRelations = await this.getProductWithRelations(id);
      return this.toProductResponse(productWithRelations);
    }

    if (product.category_id !== undefined) {
      await this.validateCategoryExists(product.category_id);
    }

    const updatedProduct = {
      ...foundProduct,
      ...updateData,
    };
    await this.productRepository.save(updatedProduct);

    const productWithRelations = await this.getProductWithRelations(id);
    return this.toProductResponse(productWithRelations);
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
