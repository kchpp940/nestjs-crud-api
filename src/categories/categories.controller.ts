import {
  Body,
  Controller,
  Get,
  Post,
  Delete,
  Param,
  ParseIntPipe,
  UsePipes,
  ValidationPipe,
  Patch,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryResponseDto,
} from './dto/index';
import { CategoriesService } from './categories.service';

@ApiTags('categories')
@Controller('categories')
export class CategoriesController {
  constructor(private categoriesService: CategoriesService) {}

  @Get()
  async getAll(): Promise<CategoryResponseDto[]> {
    return this.categoriesService.getAll();
  }

  @Get(':id')
  async getOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CategoryResponseDto> {
    return this.categoriesService.getOneById(id);
  }

  @Post()
  @UsePipes(ValidationPipe)
  async create(
    @Body() category: CreateCategoryDto,
  ): Promise<CategoryResponseDto> {
    return this.categoriesService.create(category);
  }

  @Patch(':id')
  @UsePipes(ValidationPipe)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() category: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    return this.categoriesService.update(id, category);
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number): Promise<number> {
    return this.categoriesService.delete(id);
  }
}
