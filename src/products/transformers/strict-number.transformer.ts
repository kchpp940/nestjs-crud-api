import { Transform, TransformFnParams } from 'class-transformer';

export function StrictNumber() {
  return Transform(({ value }: TransformFnParams) => {
    if (value === null || value === undefined) {
      return value;
    }

    if (typeof value === 'number') {
      return isNaN(value) ? NaN : value;
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed === '') {
        return NaN;
      }
      const num = Number(trimmed);
      return isNaN(num) ? NaN : num;
    }

    return NaN;
  });
}
