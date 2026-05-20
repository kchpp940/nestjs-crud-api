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
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateProductDto, UpdateProductDto } from './dto/index';
import { Product } from './product.entity';
import { ProductsService } from './products.service';
import { ApiCommonErrorResponses } from '../common/decorators/api-error-responses.decorator';

@ApiTags('products')
@Controller('products')
@ApiCommonErrorResponses()
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: '获取所有产品' })
  @ApiResponse({
    status: 200,
    description: '成功获取产品列表',
    type: Product,
    isArray: true,
  })
  async GetAll(): Promise<Product[]> {
    return this.productsService.getAll();
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID获取单个产品' })
  @ApiResponse({
    status: 200,
    description: '成功获取产品',
    type: Product,
  })
  @ApiResponse({
    status: 404,
    description: '产品不存在',
  })
  async GetOne(@Param('id', ParseIntPipe) id: number): Promise<Product> {
    return this.productsService.getOneById(id);
  }

  @Post()
  @ApiOperation({ summary: '创建新产品' })
  @ApiResponse({
    status: 201,
    description: '产品创建成功',
    type: Product,
  })
  async create(@Body() product: CreateProductDto): Promise<Product> {
    return this.productsService.create(product);
  }

  @Patch(':id')
  @UsePipes(ValidationPipe)
  @ApiOperation({ summary: '更新产品信息' })
  @ApiResponse({
    status: 200,
    description: '产品更新成功',
    type: Product,
  })
  @ApiResponse({
    status: 404,
    description: '产品不存在',
  })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() product: UpdateProductDto,
  ): Promise<Product> {
    return this.productsService.update(id, product);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除产品' })
  @ApiResponse({
    status: 200,
    description: '产品删除成功',
  })
  @ApiResponse({
    status: 404,
    description: '产品不存在',
  })
  async delete(@Param('id', ParseIntPipe) id: number): Promise<number> {
    return this.productsService.delete(id);
  }
}
