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
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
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
  @ApiOperation({
    summary: '获取所有分类',
    description: '获取所有分类列表，包含关联的商品列表',
  })
  @ApiResponse({
    status: 200,
    description: '成功返回分类列表，包含商品信息',
    type: [CategoryResponseDto],
  })
  async GetAll(): Promise<CategoryResponseDto[]> {
    return this.categoriesService.getAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: '根据ID获取分类',
    description: '根据ID获取单个分类信息，包含关联的商品列表',
  })
  @ApiParam({ name: 'id', description: '分类ID', type: 'number' })
  @ApiResponse({
    status: 200,
    description: '成功返回分类信息，包含商品列表',
    type: CategoryResponseDto,
  })
  @ApiResponse({ status: 404, description: '分类不存在' })
  async GetOne(@Param('id', ParseIntPipe) id: number): Promise<any> {
    return this.categoriesService.getOneById(id);
  }

  @Post()
  @ApiOperation({
    summary: '创建分类',
    description: '创建一个新的分类，名称唯一',
  })
  @ApiBody({ type: CreateCategoryDto })
  @ApiResponse({
    status: 201,
    description: '成功创建分类',
    type: CategoryResponseDto,
  })
  @ApiResponse({ status: 409, description: '分类名称已存在' })
  async create(
    @Body() category: CreateCategoryDto,
  ): Promise<CategoryResponseDto> {
    return this.categoriesService.create(category);
  }

  @Patch(':id')
  @UsePipes(ValidationPipe)
  @ApiOperation({
    summary: '更新分类',
    description: '根据ID更新分类信息，名称不能与其他分类重复',
  })
  @ApiParam({ name: 'id', description: '分类ID', type: 'number' })
  @ApiBody({ type: UpdateCategoryDto })
  @ApiResponse({
    status: 200,
    description: '成功更新分类',
    type: CategoryResponseDto,
  })
  @ApiResponse({ status: 404, description: '分类不存在' })
  @ApiResponse({ status: 409, description: '分类名称已存在' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() category: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    return this.categoriesService.update(id, category);
  }

  @Delete(':id')
  @ApiOperation({
    summary: '删除分类',
    description: '根据ID删除分类，该分类下的商品会自动解绑分类',
  })
  @ApiParam({ name: 'id', description: '分类ID', type: 'number' })
  @ApiResponse({ status: 200, description: '成功删除分类', type: 'number' })
  @ApiResponse({ status: 404, description: '分类不存在' })
  async delete(@Param('id', ParseIntPipe) id: number): Promise<number> {
    return this.categoriesService.delete(id);
  }
}
