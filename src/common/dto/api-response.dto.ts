import { ApiProperty } from '@nestjs/swagger';

export class PaginationMetaDto {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 25 })
  total: number;

  @ApiProperty({ example: 3 })
  totalPages: number;

  @ApiProperty({ example: true })
  hasNext: boolean;

  @ApiProperty({ example: false })
  hasPrev: boolean;
}

export class ResourceMetaDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: '2022-07-06T08:13:25.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2022-07-06T08:13:25.000Z' })
  updatedAt: Date;
}

export function createPaginatedResponseDto<T>(
  dataDto: new () => T,
): new () => { data: T[]; meta: PaginationMetaDto } {
  class PaginatedResponseDto {
    @ApiProperty({ type: () => [dataDto] })
    data: T[];

    @ApiProperty({ type: PaginationMetaDto })
    meta: PaginationMetaDto;
  }
  return PaginatedResponseDto;
}

export function createSingleResponseDto<T>(
  dataDto: new () => T,
): new () => { data: T; meta: ResourceMetaDto } {
  class SingleResponseDto {
    @ApiProperty({ type: () => dataDto })
    data: T;

    @ApiProperty({ type: ResourceMetaDto })
    meta: ResourceMetaDto;
  }
  return SingleResponseDto;
}
