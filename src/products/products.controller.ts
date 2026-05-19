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
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  CreateProductDto,
  UpdateProductDto,
  DeleteProductResponseDto,
} from './dto/index';
import { Product } from './product.entity';
import { ProductsService } from './products.service';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @Get()
  async GetAll(): Promise<Product[]> {
    return this.productsService.getAll();
  }

  @Get(':id')
  async GetOne(@Param('id', ParseIntPipe) id: number): Promise<Product> {
    return this.productsService.getOneById(id);
  }

  @Post()
  async create(@Body() product: CreateProductDto): Promise<Product> {
    return this.productsService.create(product);
  }

  @Patch(':id')
  @UsePipes(ValidationPipe)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() product: UpdateProductDto,
  ): Promise<Product> {
    return this.productsService.update(id, product);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a product by ID' })
  @ApiParam({
    name: 'id',
    description: 'The ID of the product to delete',
    type: 'integer',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Product successfully deleted',
    type: DeleteProductResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid ID format (must be an integer)',
  })
  @ApiResponse({
    status: 404,
    description: 'Product with the specified ID does not exist',
  })
  async delete(@Param('id', ParseIntPipe) id: number): Promise<DeleteProductResponseDto> {
    return this.productsService.delete(id);
  }
}
