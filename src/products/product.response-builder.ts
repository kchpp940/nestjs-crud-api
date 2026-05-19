import { Injectable } from '@nestjs/common';
import { Product } from './product.entity';
import {
  mapProductToResponseDto,
  PaginationMeta,
  ProductListResponse,
  SingleProductResponse,
  SingleResourceMeta,
} from './dto/product-response.dto';

@Injectable()
export class ProductResponseBuilder {
  private readonly RESOURCE_NAME = 'products';

  buildSingle(product: Product): SingleProductResponse {
    return {
      data: mapProductToResponseDto(product),
      meta: this.singleMeta(),
    };
  }

  buildList(products: Product[]): ProductListResponse {
    const total = products.length;
    return {
      data: products.map(mapProductToResponseDto),
      meta: this.paginationMeta(total, 1, total, total),
    };
  }

  buildPaginated(
    products: Product[],
    total: number,
    page: number,
    perPage: number,
  ): ProductListResponse {
    const totalPages = Math.ceil(total / perPage);
    return {
      data: products.map(mapProductToResponseDto),
      meta: this.paginationMeta(total, page, perPage, totalPages),
    };
  }

  private singleMeta(): SingleResourceMeta {
    return {
      resource: this.RESOURCE_NAME,
      timestamp: new Date().toISOString(),
    };
  }

  private paginationMeta(
    total: number,
    page: number,
    perPage: number,
    totalPages: number,
  ): PaginationMeta {
    return {
      resource: this.RESOURCE_NAME,
      total,
      page,
      per_page: perPage,
      total_pages: totalPages,
      timestamp: new Date().toISOString(),
    };
  }
}
