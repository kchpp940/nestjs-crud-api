import { Column, ColumnOptions } from 'typeorm';
import { AMOUNT_PRECISION, AMOUNT_SCALE } from './amount.constants';
import { amountTransformer } from './amount.transformer';

export function AmountColumn(options?: ColumnOptions) {
  return Column({
    type: 'decimal',
    precision: AMOUNT_PRECISION,
    scale: AMOUNT_SCALE,
    transformer: amountTransformer,
    nullable: false,
    comment: `金额字段，DECIMAL(${AMOUNT_PRECISION},${AMOUNT_SCALE})，由金额规范层统一管理`,
    ...options,
  });
}
