import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'atLeastOneField', async: false })
export class AtLeastOneFieldConstraint
  implements ValidatorConstraintInterface
{
  validate(object: object): boolean {
    if (!object || typeof object !== 'object') {
      return false;
    }
    return Object.keys(object).length > 0;
  }

  defaultMessage(): string {
    return 'At least one field must be provided for update';
  }
}

export function AtLeastOneField(validationOptions?: ValidationOptions) {
  return function (target: new (...args: any[]) => any) {
    registerDecorator({
      target: target,
      propertyName: target.name,
      options: validationOptions,
      constraints: [],
      validator: AtLeastOneFieldConstraint,
    });
  };
}
