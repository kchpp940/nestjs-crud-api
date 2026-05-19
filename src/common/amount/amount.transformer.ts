import { ValueTransformer } from 'typeorm';
import { assertDecimalString, passthroughDatabaseString } from './amount.utils';

export const amountTransformer: ValueTransformer = {
  to: (value: string | null | undefined): string | null => {
    return assertDecimalString(value);
  },
  from: (value: string | null | undefined): string | null => {
    return passthroughDatabaseString(value);
  },
};
