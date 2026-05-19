import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/index';
import { Category } from './category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  async getAll(): Promise<Category[]> {
    return await this.categoryRepository.find();
  }

  async getOneById(id: number): Promise<Category> {
    try {
      return await this.categoryRepository.findOneOrFail({
        where: { category_id: id },
      });
    } catch (err) {
      console.log('Get one category by id error: ', err.message ?? err);
      throw new HttpException(
        `Category with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async getOneByName(name: string): Promise<Category | null> {
    return await this.categoryRepository.findOne({
      where: { name },
    });
  }

  async create(category: CreateCategoryDto): Promise<Category> {
    const existingCategory = await this.getOneByName(category.name);
    if (existingCategory) {
      throw new HttpException(
        `Category with name "${category.name}" already exists.`,
        HttpStatus.CONFLICT,
      );
    }

    const createdCategory = this.categoryRepository.create(category);
    return await this.categoryRepository.save(createdCategory);
  }

  async update(id: number, category: UpdateCategoryDto): Promise<Category> {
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
      const existingCategory = await this.getOneByName(category.name);
      if (existingCategory) {
        throw new HttpException(
          `Category with name "${category.name}" already exists.`,
          HttpStatus.CONFLICT,
        );
      }
    }

    foundCategory = { ...foundCategory, ...category, updated_at: new Date() };
    return await this.categoryRepository.save(foundCategory);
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

  async validateExists(id: number): Promise<void> {
    const count = await this.categoryRepository.count({
      where: { category_id: id },
    });
    if (count === 0) {
      throw new HttpException(
        `Category with id ${id} not found.`,
        HttpStatus.NOT_FOUND,
      );
    }
  }
}
