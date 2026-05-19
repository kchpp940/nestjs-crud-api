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
  ApiNotFoundResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateProductDto, UpdateProductDto } from './dto/index';
import {
  ProductListResponse,
  SingleProductResponse,
} from './dto/product-response.dto';
import { ProductsService } from './products.service';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: '获取所有商品' })
  @ApiResponse({ status: 200, description: '返回商品列表' })
  async GetAll(): Promise<ProductListResponse> {
    return this.productsService.getAll();
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID获取商品' })
  @ApiResponse({ status: 200, description: '返回单个商品' })
  @ApiNotFoundResponse({ description: '商品不存在' })
  async GetOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<SingleProductResponse> {
    return this.productsService.getOneById(id);
  }

  @Post()
  @ApiOperation({ summary: '创建商品' })
  @ApiResponse({ status: 201, description: '商品创建成功' })
  async create(
    @Body() product: CreateProductDto,
  ): Promise<SingleProductResponse> {
    return this.productsService.create(product);
  }

  @Patch(':id')
  @UsePipes(ValidationPipe)
  @ApiOperation({ summary: '更新商品' })
  @ApiResponse({ status: 200, description: '商品更新成功' })
  @ApiNotFoundResponse({ description: '商品不存在' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() product: UpdateProductDto,
  ): Promise<SingleProductResponse> {
    return this.productsService.update(id, product);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除商品' })
  @ApiResponse({ status: 200, description: '商品删除成功' })
  @ApiNotFoundResponse({ description: '商品不存在' })
  async delete(@Param('id', ParseIntPipe) id: number): Promise<number> {
    return this.productsService.delete(id);
  }
}
