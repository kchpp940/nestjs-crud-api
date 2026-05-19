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
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import {
  CreateProductDto,
  UpdateProductDto,
  ProductResponseDto,
} from './dto/index';
import { ProductsService } from './products.service';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @Get()
  @ApiOperation({
    summary: '获取所有商品',
    description:
      '获取商品列表，支持按分类ID筛选。若传入的分类ID不存在，返回404。',
  })
  @ApiQuery({
    name: 'category_id',
    description: '分类ID（可选），按分类筛选商品',
    required: false,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: '成功返回商品列表，包含分类信息',
    type: [ProductResponseDto],
  })
  @ApiResponse({ status: 404, description: '分类不存在' })
  async GetAll(
    @Query('category_id') categoryId?: string,
  ): Promise<ProductResponseDto[]> {
    const parsedCategoryId = categoryId ? parseInt(categoryId, 10) : undefined;
    return this.productsService.getAll(parsedCategoryId);
  }

  @Get(':id')
  @ApiOperation({
    summary: '根据ID获取商品',
    description: '根据ID获取单个商品信息，包含所属分类详情',
  })
  @ApiParam({ name: 'id', description: '商品ID', type: 'number' })
  @ApiResponse({
    status: 200,
    description: '成功返回商品信息，包含分类信息',
    type: ProductResponseDto,
  })
  @ApiResponse({ status: 404, description: '商品不存在' })
  async GetOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ProductResponseDto> {
    return this.productsService.getOneById(id);
  }

  @Post()
  @ApiOperation({
    summary: '创建商品',
    description:
      '创建一个新的商品，可以绑定已存在的分类。若传入的分类ID不存在，返回404。',
  })
  @ApiBody({ type: CreateProductDto })
  @ApiResponse({
    status: 201,
    description: '成功创建商品，返回包含分类信息的完整商品数据',
    type: ProductResponseDto,
  })
  @ApiResponse({ status: 404, description: '分类不存在' })
  async create(@Body() product: CreateProductDto): Promise<ProductResponseDto> {
    return this.productsService.create(product);
  }

  @Patch(':id')
  @UsePipes(ValidationPipe)
  @ApiOperation({
    summary: '更新商品',
    description:
      '根据ID更新商品信息。category_id 传值则绑定分类，不传则不修改。',
  })
  @ApiParam({ name: 'id', description: '商品ID', type: 'number' })
  @ApiBody({ type: UpdateProductDto })
  @ApiResponse({
    status: 200,
    description: '成功更新商品，返回包含分类信息的完整商品数据',
    type: ProductResponseDto,
  })
  @ApiResponse({ status: 404, description: '商品或分类不存在' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() product: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    return this.productsService.update(id, product);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除商品', description: '根据ID删除商品' })
  @ApiParam({ name: 'id', description: '商品ID', type: 'number' })
  @ApiResponse({ status: 200, description: '成功删除商品', type: 'number' })
  @ApiResponse({ status: 404, description: '商品不存在' })
  async delete(@Param('id', ParseIntPipe) id: number): Promise<number> {
    return this.productsService.delete(id);
  }
}
