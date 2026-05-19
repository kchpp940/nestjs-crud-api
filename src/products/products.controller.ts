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
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateProductDto, UpdateProductDto, ProductResponseDto } from './dto/index';
import { ProductsService } from './products.service';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: '获取所有商品列表' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '返回商品列表',
    type: ProductResponseDto,
    isArray: true,
  })
  async GetAll(): Promise<ProductResponseDto[]> {
    return this.productsService.getAll();
  }

  @Get(':id')
  @ApiOperation({ summary: '根据 ID 获取单个商品' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '返回指定商品',
    type: ProductResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '商品不存在',
  })
  async GetOne(@Param('id', ParseIntPipe) id: number): Promise<ProductResponseDto> {
    return this.productsService.getOneById(id);
  }

  @Post()
  @ApiOperation({ summary: '创建新商品' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: '商品创建成功',
    type: ProductResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: '请求参数验证失败',
  })
  async create(@Body() product: CreateProductDto): Promise<ProductResponseDto> {
    return this.productsService.create(product);
  }

  @Patch(':id')
  @UsePipes(ValidationPipe)
  @ApiOperation({ summary: '更新商品信息' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '商品更新成功',
    type: ProductResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '商品不存在',
  })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() product: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    return this.productsService.update(id, product);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除商品' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: '商品删除成功',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '商品不存在',
  })
  async delete(@Param('id') id: number): Promise<number> {
    return this.productsService.delete(id);
  }
}
