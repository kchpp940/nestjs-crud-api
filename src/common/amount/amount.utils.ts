import {
  AMOUNT_SCALE,
  AMOUNT_EXACT_DECIMALS_PATTERN,
  AMOUNT_MIN,
  AMOUNT_MAX,
} from './amount.constants';

// ==================== 输入校验路径 (DTO 层使用，输入是 number) ====================

export const validateAmountInput = (value: number | string): boolean => {
  if (typeof value === 'string') {
    if (!AMOUNT_EXACT_DECIMALS_PATTERN.test(value)) return false;
    value = parseFloat(value);
  }
  if (typeof value !== 'number' || isNaN(value)) return false;
  const decimalPart = value.toString().split('.')[1];
  if (decimalPart && decimalPart.length > AMOUNT_SCALE) return false;
  return value >= AMOUNT_MIN && value <= AMOUNT_MAX;
};

export const isValidAmountInput = (value: any): boolean => {
  return validateAmountInput(value);
};

// ==================== 数据库写入路径 (Service 层是唯一转换点) ====================

export const dtoNumberToDatabaseString = (value: number): string | null => {
  if (typeof value !== 'number' || isNaN(value)) return null;
  const decimalPart = value.toString().split('.')[1];
  if (decimalPart && decimalPart.length > AMOUNT_SCALE) return null;
  if (value < AMOUNT_MIN || value > AMOUNT_MAX) return null;
  return value.toFixed(AMOUNT_SCALE);
};

// ==================== 数据库读写路径 (Transformer 层使用，只接受 string) ====================

export const assertDecimalString = (value: string | null | undefined): string | null => {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') {
    throw new Error(
      `[Amount Assertion] 期望 decimal 字符串，实际类型: ${typeof value}。` +
      `请确保 Service 层已通过 dtoNumberToDatabaseString() 完成转换。`,
    );
  }
  if (!AMOUNT_EXACT_DECIMALS_PATTERN.test(value)) {
    throw new Error(
      `[Amount Assertion] 无效的 decimal 字符串格式: "${value}"。` +
      `请确保 Service 层已通过 dtoNumberToDatabaseString() 完成转换。`,
    );
  }
  return value;
};

export const passthroughDatabaseString = (value: string | null | undefined): string | null => {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') {
    throw new Error(
      `[Amount Transformer] from() 期望 string，实际类型: ${typeof value}。` +
      `请检查数据库字段配置和 TypeORM 返回类型。`,
    );
  }
  return value;
};

// ==================== 响应格式化路径 (Response 层使用，只接受 string) ====================

export const formatAmountResponse = (value: string | null | undefined): string => {
  if (value === null || value === undefined) return '0.00';
  if (typeof value !== 'string') {
    throw new Error(
      `[Amount Formatter] 期望 decimal 字符串，实际类型: ${typeof value}。` +
      `请确保 Mapper 层接收的实体 price 是 string 类型。`,
    );
  }
  const num = parseFloat(value);
  if (isNaN(num)) return '0.00';
  return num.toFixed(AMOUNT_SCALE);
};

export const formatAmountResponseOrNull = (value: string | null | undefined): string | null => {
  if (value === null || value === undefined) return null;
  return formatAmountResponse(value);
};

// ==================== 安全运算工具 (业务层使用，仅在需要运算时临时转 number) ====================

export const addAmounts = (a: string, b: string): string => {
  const numA = parseFloat(a);
  const numB = parseFloat(b);
  if (isNaN(numA) || isNaN(numB)) return a;
  const factor = Math.pow(10, AMOUNT_SCALE);
  const result = Math.round((numA + numB) * factor) / factor;
  return result.toFixed(AMOUNT_SCALE);
};

export const subtractAmounts = (a: string, b: string): string => {
  const numA = parseFloat(a);
  const numB = parseFloat(b);
  if (isNaN(numA) || isNaN(numB)) return a;
  const factor = Math.pow(10, AMOUNT_SCALE);
  const result = Math.round((numA - numB) * factor) / factor;
  return result.toFixed(AMOUNT_SCALE);
};

export const multiplyAmount = (amount: string, multiplier: number): string => {
  const numAmount = parseFloat(amount);
  if (isNaN(numAmount)) return amount;
  const factor = Math.pow(10, AMOUNT_SCALE);
  const result = Math.round(numAmount * multiplier * factor) / factor;
  return result.toFixed(AMOUNT_SCALE);
};
