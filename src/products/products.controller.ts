import {
  Body,
  Controller,
  Get,
  Post,
  Delete,
  Param,
  ParseIntPipe,
  Query,
  UsePipes,
  ValidationPipe,
  Patch,
} from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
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
  @ApiQuery({ name: 'category_id', required: false, type: 'integer' })
  async GetAll(
    @Query('category_id', ParseIntPipe) category_id?: number,
  ): Promise<ProductResponseDto[]> {
    return this.productsService.getAll(category_id);
  }

  @Get(':id')
  async GetOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ProductResponseDto> {
    return this.productsService.getOneById(id);
  }

  @Post()
  @UsePipes(ValidationPipe)
  async create(@Body() product: CreateProductDto): Promise<ProductResponseDto> {
    return this.productsService.create(product);
  }

  @Patch(':id')
  @UsePipes(ValidationPipe)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() product: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    return this.productsService.update(id, product);
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number): Promise<number> {
    return this.productsService.delete(id);
  }
}
