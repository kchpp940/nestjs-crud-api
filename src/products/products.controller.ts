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
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiExtraModels,
  getSchemaPath,
} from '@nestjs/swagger';
import {
  CreateProductDto,
  UpdateProductDto,
  GetProductsQueryDto,
  PaginatedResponseDto,
  PaginationMetaDto,
} from './dto/index';
import { Product } from './product.entity';
import { ProductsService } from './products.service';

@Controller('products')
@ApiExtraModels(PaginatedResponseDto, PaginationMetaDto)
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Get products with pagination, search, filter and sort' })
  @ApiQuery({ type: GetProductsQueryDto })
  @ApiResponse({
    status: 200,
    description: 'Paginated list of products',
    schema: {
      allOf: [
        { $ref: getSchemaPath(PaginatedResponseDto) },
        {
          properties: {
            data: {
              type: 'array',
              items: { $ref: getSchemaPath(Product) },
            },
            meta: { $ref: getSchemaPath(PaginationMetaDto) },
          },
        },
      ],
    },
  })
  async GetAll(
    @Query() query: GetProductsQueryDto,
  ): Promise<PaginatedResponseDto<Product>> {
    return this.productsService.getAll(query);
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
  async delete(@Param('id') id: number): Promise<number> {
    return this.productsService.delete(id);
  }
}
