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
  HttpStatus,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiQuery,
  ApiOkResponse,
} from '@nestjs/swagger';
import {
  PaginatedResponse,
  SingleResponse,
} from '../common/dto/pagination.dto';
import {
  createPaginatedResponseDto,
  createSingleResponseDto,
} from '../common/dto/api-response.dto';
import {
  CreateProductDto,
  UpdateProductDto,
  ProductResponseDto,
  ProductQueryDto,
  SortField,
  SortOrder,
} from './dto/index';
import { ProductsService } from './products.service';

const PaginatedProductResponse = createPaginatedResponseDto(ProductResponseDto);
const SingleProductResponse = createSingleResponseDto(ProductResponseDto);

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all products with pagination, search, filter and sorting',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (default: 10)',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search by name or description',
  })
  @ApiQuery({
    name: 'minPrice',
    required: false,
    type: Number,
    description: 'Minimum price',
  })
  @ApiQuery({
    name: 'maxPrice',
    required: false,
    type: Number,
    description: 'Maximum price',
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: SortField,
    description: 'Field to sort by',
  })
  @ApiQuery({
    name: 'sortOrder',
    required: false,
    enum: SortOrder,
    description: 'Sort order',
  })
  @ApiOkResponse({
    description: 'Paginated list of products',
    type: PaginatedProductResponse,
  })
  async findAll(
    @Query() queryDto: ProductQueryDto,
  ): Promise<PaginatedResponse<ProductResponseDto>> {
    return this.productsService.findAll(queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single product by id' })
  @ApiOkResponse({ description: 'Product found', type: SingleProductResponse })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product not found',
  })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<SingleResponse<ProductResponseDto>> {
    return this.productsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new product' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Product created',
    type: SingleProductResponse,
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid input' })
  async create(
    @Body() createDto: CreateProductDto,
  ): Promise<SingleResponse<ProductResponseDto>> {
    return this.productsService.create(createDto);
  }

  @Patch(':id')
  @UsePipes(ValidationPipe)
  @ApiOperation({ summary: 'Update a product by id' })
  @ApiOkResponse({
    description: 'Product updated',
    type: SingleProductResponse,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product not found',
  })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateProductDto,
  ): Promise<SingleResponse<ProductResponseDto>> {
    return this.productsService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a product by id' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Product deleted' })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product not found',
  })
  async delete(@Param('id') id: number): Promise<number> {
    return this.productsService.delete(id);
  }
}
