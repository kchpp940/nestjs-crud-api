import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryResponseDto,
} from './dto/index';
import { Category } from './category.entity';
import { Product } from './product.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(Product) private productRepository: Repository<Product>,
  ) {}

  private toCategoryResponse(category: Category): CategoryResponseDto {
    return {
      category_id: category.category_id,
      name: category.name,
      description: category.description,
      created_at: category.created_at,
      updated_at: category.updated_at,
    };
  }

  private toCategoryWithProductsResponse(category: Category): any {
    return {
      ...this.toCategoryResponse(category),
      products: category.products
        ? category.products.map((p) => ({
            product_id: p.product_id,
            name: p.name,
            price: p.price,
            description: p.description,
            category_id: p.category_id ?? null,
            created_at: p.created_at,
            updated_at: p.updated_at,
          }))
        : [],
    };
  }

  async getAll(): Promise<CategoryResponseDto[]> {
    const categories = await this.categoryRepository.find({
      relations: ['products'],
    });
    return categories.map((c) => this.toCategoryWithProductsResponse(c));
  }

  async getOneById(id: number): Promise<any> {
    try {
      const category = await this.categoryRepository.findOneOrFail({
        where: { category_id: id },
        relations: ['products'],
      });
      return this.toCategoryWithProductsResponse(category);
    } catch (err) {
      console.log('Get one category by id error: ', err.message ?? err);
      throw new HttpException(
        `Category with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async create(category: CreateCategoryDto): Promise<CategoryResponseDto> {
    const existing = await this.categoryRepository.findOne({
      where: { name: category.name },
    });
    if (existing) {
      throw new HttpException(
        `Category with name "${category.name}" already exists.`,
        HttpStatus.CONFLICT,
      );
    }
    const createdCategory = this.categoryRepository.create(category);
    const saved = await this.categoryRepository.save(createdCategory);
    return this.toCategoryResponse(saved);
  }

  async update(
    id: number,
    category: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    let foundCategory = await this.categoryRepository.findOneBy({
      category_id: id,
    });

    if (!foundCategory) {
      throw new HttpException(
        `Category with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }

    if (category.name && category.name !== foundCategory.name) {
      const existing = await this.categoryRepository.findOne({
        where: { name: category.name },
      });
      if (existing) {
        throw new HttpException(
          `Category with name "${category.name}" already exists.`,
          HttpStatus.CONFLICT,
        );
      }
    }

    foundCategory = { ...foundCategory, ...category, updated_at: new Date() };
    const saved = await this.categoryRepository.save(foundCategory);
    return this.toCategoryResponse(saved);
  }

  async delete(id: number): Promise<number> {
    const foundCategory = await this.categoryRepository.findOneBy({
      category_id: id,
    });

    if (!foundCategory) {
      throw new HttpException(
        `Category with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }

    await this.categoryRepository.delete(id);
    return foundCategory.category_id;
  }
}
