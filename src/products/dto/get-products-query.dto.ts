import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsIn,
  Min,
  Max,
  Validate,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PRICE_MIN, PRICE_MAX, PRICE_DECIMALS } from './price.constants';

export const SORT_BY_FIELDS = ['name', 'price', 'created_at', 'updated_at'] as const;
export const SORT_ORDERS = ['ASC', 'DESC'] as const;

export type SortByField = (typeof SORT_BY_FIELDS)[number];
export type SortOrder = (typeof SORT_ORDERS)[number];

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
export const DEFAULT_SORT_BY: SortByField = 'created_at';
export const DEFAULT_ORDER: SortOrder = 'DESC';

function transformPrice(value: unknown): number | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value === 'number') {
    return isNaN(value) ? NaN : value;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') return NaN;
    const num = Number(trimmed);
    if (isNaN(num)) return NaN;
    return num;
  }
  return NaN;
}

@ValidatorConstraint({ name: 'ValidPrice', async: false })
class ValidPriceConstraint implements ValidatorConstraintInterface {
  validate(value: unknown) {
    return value !== undefined && !isNaN(value as number);
  }

  defaultMessage() {
    return 'price must be a valid number';
  }
}

@ValidatorConstraint({ name: 'MaxDecimals', async: false })
class MaxDecimalsConstraint implements ValidatorConstraintInterface {
  validate(value: number, args: ValidationArguments) {
    if (value === undefined || value === null || isNaN(value)) return true;
    const decimals = args.constraints[0] as number;
    const factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor === value;
  }

  defaultMessage(args: ValidationArguments) {
    return `price must have at most ${args.constraints[0]} decimal places`;
  }
}

@ValidatorConstraint({ name: 'MinLessThanMax', async: false })
class MinLessThanMaxConstraint implements ValidatorConstraintInterface {
  validate(value: number, args: ValidationArguments) {
    const { maxPrice } = args.object as GetProductsQueryDto;
    if (
      value === undefined ||
      isNaN(value) ||
      maxPrice === undefined ||
      isNaN(maxPrice)
    ) {
      return true;
    }
    return value <= maxPrice;
  }

  defaultMessage(args: ValidationArguments) {
    return `minPrice (${args.value}) must be less than or equal to maxPrice`;
  }
}

export class GetProductsQueryDto {
  @ApiPropertyOptional({ description: 'Page number', default: DEFAULT_PAGE, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = DEFAULT_PAGE;

  @ApiPropertyOptional({ description: 'Items per page', default: DEFAULT_LIMIT, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = DEFAULT_LIMIT;

  @ApiPropertyOptional({ description: 'Search keyword in name or description' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: `Minimum price (non-negative, max ${PRICE_MAX}, up to ${PRICE_DECIMALS} decimals)`,
    minimum: PRICE_MIN,
    maximum: PRICE_MAX,
  })
  @IsOptional()
  @Transform(({ value }) => transformPrice(value))
  @Validate(ValidPriceConstraint)
  @IsNumber()
  @Min(PRICE_MIN)
  @Max(PRICE_MAX)
  @Validate(MaxDecimalsConstraint, [PRICE_DECIMALS])
  @Validate(MinLessThanMaxConstraint)
  minPrice?: number;

  @ApiPropertyOptional({
    description: `Maximum price (non-negative, max ${PRICE_MAX}, up to ${PRICE_DECIMALS} decimals)`,
    minimum: PRICE_MIN,
    maximum: PRICE_MAX,
  })
  @IsOptional()
  @Transform(({ value }) => transformPrice(value))
  @Validate(ValidPriceConstraint)
  @IsNumber()
  @Min(PRICE_MIN)
  @Max(PRICE_MAX)
  @Validate(MaxDecimalsConstraint, [PRICE_DECIMALS])
  maxPrice?: number;

  @ApiPropertyOptional({
    description: 'Sort by field',
    enum: SORT_BY_FIELDS,
    default: DEFAULT_SORT_BY,
  })
  @IsOptional()
  @IsString()
  @IsIn(SORT_BY_FIELDS)
  sortBy?: SortByField = DEFAULT_SORT_BY;

  @ApiPropertyOptional({
    description: 'Sort order',
    enum: SORT_ORDERS,
    default: DEFAULT_ORDER,
  })
  @IsOptional()
  @IsString()
  @IsIn(SORT_ORDERS)
  order?: SortOrder = DEFAULT_ORDER;
}
