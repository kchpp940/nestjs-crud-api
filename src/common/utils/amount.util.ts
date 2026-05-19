const DECIMAL_REGEX = /^-?\d+(\.\d{1,2})?$/;

export function formatAmount(value: string): string {
  if (typeof value !== 'string') {
    throw new Error(
      `Invalid amount type: expected string, got ${typeof value}`,
    );
  }
  if (!DECIMAL_REGEX.test(value)) {
    throw new Error(`Invalid amount format: "${value}"`);
  }
  const [intPart, decPart = ''] = value.split('.');
  const paddedDec = decPart.padEnd(2, '0');
  return `${intPart}.${paddedDec}`;
}
