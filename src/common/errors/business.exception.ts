import { HttpStatus } from '@nestjs/common';
import { ErrorCode } from './error-codes';
import { ErrorMessages } from './error-messages';

export class BusinessException extends Error {
  readonly code: ErrorCode;
  readonly message: string;
  readonly httpStatus: number;
  readonly data?: Record<string, any>;

  constructor(
    code: ErrorCode,
    message?: string,
    httpStatus?: number,
    data?: Record<string, any>,
  ) {
    super(message || ErrorMessages[code] || 'Unknown error');
    this.name = 'BusinessException';
    this.code = code;
    this.message = message || ErrorMessages[code] || 'Unknown error';
    this.httpStatus = httpStatus || BusinessException.mapCodeToHttpStatus(code);
    this.data = data;
  }

  private static mapCodeToHttpStatus(code: ErrorCode): number {
    if (code >= 40000 && code < 41000) {
      return HttpStatus.UNAUTHORIZED;
    }
    if (code >= 41000 && code < 50000) {
      return HttpStatus.FORBIDDEN;
    }
    const prefix = Math.floor(code / 10000);
    switch (prefix) {
      case 1:
        return HttpStatus.INTERNAL_SERVER_ERROR;
      case 2:
        return HttpStatus.BAD_REQUEST;
      case 3:
        return HttpStatus.NOT_FOUND;
      case 5:
        return HttpStatus.INTERNAL_SERVER_ERROR;
      default:
        return HttpStatus.INTERNAL_SERVER_ERROR;
    }
  }

  static resourceNotFound(
    resource: string,
    id?: number | string,
  ): BusinessException {
    return new BusinessException(
      ErrorCode.RESOURCE_NOT_FOUND,
      `${resource}${id ? ` ${id}` : ''}不存在`,
    );
  }

  static productNotFound(id: number): BusinessException {
    return new BusinessException(
      ErrorCode.PRODUCT_NOT_FOUND,
      `产品 ${id} 不存在`,
      HttpStatus.NOT_FOUND,
      { productId: id },
    );
  }

  static productOutOfStock(
    productId: number,
    stock: number,
  ): BusinessException {
    return new BusinessException(
      ErrorCode.PRODUCT_OUT_OF_STOCK,
      `产品 ${productId} 库存不足`,
      HttpStatus.BAD_REQUEST,
      { productId, stock },
    );
  }

  static categoryNotFound(categoryId: number): BusinessException {
    return new BusinessException(
      ErrorCode.CATEGORY_NOT_FOUND,
      `分类 ${categoryId} 不存在`,
      HttpStatus.NOT_FOUND,
      { categoryId },
    );
  }

  static configMissing(configKey: string): BusinessException {
    return new BusinessException(
      ErrorCode.CONFIG_MISSING,
      `配置 ${configKey} 缺失`,
      HttpStatus.INTERNAL_SERVER_ERROR,
      { configKey },
    );
  }

  static paramInvalid(paramName: string, reason?: string): BusinessException {
    return new BusinessException(
      ErrorCode.PARAM_INVALID,
      `参数 ${paramName} 非法${reason ? `: ${reason}` : ''}`,
      HttpStatus.BAD_REQUEST,
      { paramName, reason },
    );
  }
}
