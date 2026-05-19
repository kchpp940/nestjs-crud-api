import { applyDecorators } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptions } from '@nestjs/swagger';
import {
  AMOUNT_MIN,
  AMOUNT_MAX,
  AMOUNT_SCALE,
  AMOUNT_INPUT_EXAMPLE,
  AMOUNT_RESPONSE_EXAMPLE,
} from './amount.constants';

export function ApiAmountProperty(options?: ApiPropertyOptions) {
  return applyDecorators(
    ApiProperty({
      type: 'number',
      format: 'double',
      minimum: AMOUNT_MIN,
      maximum: AMOUNT_MAX,
      multipleOf: Math.pow(10, -AMOUNT_SCALE),
      description: `金额，范围 ${AMOUNT_MIN} - ${AMOUNT_MAX}，最多 ${AMOUNT_SCALE} 位小数，超过请自行舍入后再提交`,
      example: AMOUNT_INPUT_EXAMPLE,
      ...options,
    }),
  );
}

export function ApiAmountResponseProperty(options?: ApiPropertyOptions) {
  return applyDecorators(
    ApiProperty({
      type: 'string',
      description: `金额，固定 ${AMOUNT_SCALE} 位小数格式，范围 ${AMOUNT_MIN} - ${AMOUNT_MAX}`,
      example: AMOUNT_RESPONSE_EXAMPLE,
      ...options,
    }),
  );
}
