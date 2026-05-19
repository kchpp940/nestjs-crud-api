import { ValidateIf } from 'class-validator';

export function OptionalNotNull() {
  return ValidateIf((object, value) => value !== undefined);
}
