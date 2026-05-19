import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';
import { AMOUNT_MIN, AMOUNT_MAX, AMOUNT_SCALE, AMOUNT_INVALID_MESSAGE } from './amount.constants';
import { validateAmountInput } from './amount.utils';

export function IsAmount(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isAmount',
      target: object.constructor,
      propertyName: propertyName,
      options: {
        message: AMOUNT_INVALID_MESSAGE,
        ...validationOptions,
      },
      validator: {
        validate(value: any, args: ValidationArguments) {
          return validateAmountInput(value);
        },
        defaultMessage(args: ValidationArguments) {
          return `$property 必须是有效的金额，范围 ${AMOUNT_MIN} - ${AMOUNT_MAX}，最多 ${AMOUNT_SCALE} 位小数（超过请自行舍入后再提交）`;
        },
      },
    });
  };
}
