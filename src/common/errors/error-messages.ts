import { ErrorCode } from './error-codes';

export const ErrorMessages: Record<ErrorCode, string> = {
  [ErrorCode.SUCCESS]: 'Success',

  [ErrorCode.CONFIG_MISSING]: '配置缺失',
  [ErrorCode.CONFIG_INVALID]: '配置无效',

  [ErrorCode.PARAM_INVALID]: '参数非法',
  [ErrorCode.PARAM_MISSING]: '参数缺失',
  [ErrorCode.PARAM_TYPE_ERROR]: '参数类型错误',

  [ErrorCode.RESOURCE_NOT_FOUND]: '资源不存在',
  [ErrorCode.RESOURCE_ALREADY_EXISTS]: '资源已存在',
  [ErrorCode.RESOURCE_CONFLICT]: '资源冲突',

  [ErrorCode.PRODUCT_NOT_FOUND]: '产品不存在',
  [ErrorCode.PRODUCT_OUT_OF_STOCK]: '库存不足',
  [ErrorCode.CATEGORY_NOT_FOUND]: '分类不存在',

  [ErrorCode.UNAUTHORIZED]: '未授权',
  [ErrorCode.FORBIDDEN]: '禁止访问',

  [ErrorCode.INTERNAL_ERROR]: '内部错误',
  [ErrorCode.DATABASE_ERROR]: '数据库错误',
  [ErrorCode.EXTERNAL_SERVICE_ERROR]: '外部服务错误',
};
