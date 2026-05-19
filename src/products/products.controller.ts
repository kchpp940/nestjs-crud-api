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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  CreateProductDto,
  UpdateProductDto,
  UpdateStockDto,
  ProductResponseDto,
} from './dto/index';
import { ProductsService } from './products.service';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: '获取所有商品' })
  @ApiResponse({
    status: 200,
    description: '返回所有商品列表',
    type: [ProductResponseDto],
  })
  async GetAll(): Promise<ProductResponseDto[]> {
    return this.productsService.getAll();
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID获取单个商品' })
  @ApiResponse({
    status: 200,
    description: '返回指定商品',
    type: ProductResponseDto,
  })
  @ApiResponse({ status: 404, description: '商品不存在' })
  async GetOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ProductResponseDto> {
    return this.productsService.getOneById(id);
  }

  @Post()
  @ApiOperation({ summary: '创建新商品' })
  @ApiResponse({
    status: 201,
    description: '商品创建成功',
    type: ProductResponseDto,
  })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  async create(
    @Body() product: CreateProductDto,
  ): Promise<ProductResponseDto> {
    return this.productsService.create(product);
  }

  @Patch(':id')
  @UsePipes(ValidationPipe)
  @ApiOperation({ summary: '更新商品信息' })
  @ApiResponse({
    status: 200,
    description: '商品更新成功',
    type: ProductResponseDto,
  })
  @ApiResponse({ status: 404, description: '商品不存在' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() product: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    return this.productsService.update(id, product);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除商品' })
  @ApiResponse({ status: 200, description: '商品删除成功' })
  @ApiResponse({ status: 404, description: '商品不存在' })
  async delete(@Param('id') id: number): Promise<number> {
    return this.productsService.delete(id);
  }

  @Post(':id/stock/increase')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '增加商品库存' })
  @ApiResponse({
    status: 200,
    description: '库存增加成功',
    type: ProductResponseDto,
  })
  @ApiResponse({ status: 404, description: '商品不存在' })
  async increaseStock(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateStockDto: UpdateStockDto,
  ): Promise<ProductResponseDto> {
    return this.productsService.increaseStock(id, updateStockDto.quantity);
  }

  @Post(':id/stock/decrease')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '扣减商品库存' })
  @ApiResponse({
    status: 200,
    description: '库存扣减成功',
    type: ProductResponseDto,
  })
  @ApiResponse({ status: 400, description: '库存不足' })
  @ApiResponse({ status: 404, description: '商品不存在' })
  async decreaseStock(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateStockDto: UpdateStockDto,
  ): Promise<ProductResponseDto> {
    return this.productsService.decreaseStock(id, updateStockDto.quantity);
  }
}
