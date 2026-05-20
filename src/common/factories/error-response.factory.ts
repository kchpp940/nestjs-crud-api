import { ErrorResponseDto } from '../dto/error-response.dto';
import { BusinessException } from '../errors/business.exception';
import { ErrorCode } from '../errors/error-codes';
import { ErrorMessages } from '../errors/error-messages';

export interface ErrorResponseOptions {
  traceId?: string;
  path?: string;
  data?: Record<string, any>;
}

export class ErrorResponseFactory {
  static fromBusinessException(
    exception: BusinessException,
    options?: ErrorResponseOptions,
  ): ErrorResponseDto {
    return new ErrorResponseDto(
      exception.code,
      exception.message,
      exception.data || options?.data,
      options?.traceId,
      options?.path,
    );
  }

  static fromErrorCode(
    code: ErrorCode,
    options?: ErrorResponseOptions & { message?: string },
  ): ErrorResponseDto {
    return new ErrorResponseDto(
      code,
      options?.message || ErrorMessages[code],
      options?.data,
      options?.traceId,
      options?.path,
    );
  }

  static fromUnknownError(
    error: Error,
    options?: ErrorResponseOptions,
  ): ErrorResponseDto {
    return new ErrorResponseDto(
      ErrorCode.INTERNAL_ERROR,
      error.message || ErrorMessages[ErrorCode.INTERNAL_ERROR],
      options?.data,
      options?.traceId,
      options?.path,
    );
  }

  static fromValidationError(
    message: string,
    options?: ErrorResponseOptions & { errors?: any },
  ): ErrorResponseDto {
    return new ErrorResponseDto(
      ErrorCode.PARAM_INVALID,
      message,
      options?.errors ? { errors: options.errors } : options?.data,
      options?.traceId,
      options?.path,
    );
  }

  static fromHttpStatus(
    statusCode: number,
    message: string,
    options?: ErrorResponseOptions,
  ): ErrorResponseDto {
    const code = this.mapHttpStatusToErrorCode(statusCode);
    return new ErrorResponseDto(
      code,
      message,
      options?.data,
      options?.traceId,
      options?.path,
    );
  }

  static createExample(
    code: ErrorCode,
    overrides?: Partial<ErrorResponseDto>,
  ): ErrorResponseDto {
    const base = new ErrorResponseDto(code, undefined, overrides?.data);
    return {
      ...base,
      ...overrides,
      timestamp: overrides?.timestamp || base.timestamp,
    };
  }

  static readonly EXAMPLES = {
    PARAM_INVALID: {
      code: ErrorCode.PARAM_INVALID,
      message: '参数非法',
      data: { paramName: 'name' },
      timestamp: '2024-01-01T00:00:00.000Z',
      traceId: 'abc123',
      path: '/api/products',
    },
    UNAUTHORIZED: {
      code: ErrorCode.UNAUTHORIZED,
      message: '未授权',
      timestamp: '2024-01-01T00:00:00.000Z',
      traceId: 'abc123',
      path: '/api/products',
    },
    FORBIDDEN: {
      code: ErrorCode.FORBIDDEN,
      message: '禁止访问',
      timestamp: '2024-01-01T00:00:00.000Z',
      traceId: 'abc123',
      path: '/api/products',
    },
    RESOURCE_NOT_FOUND: {
      code: ErrorCode.RESOURCE_NOT_FOUND,
      message: '资源不存在',
      data: { resource: 'Product', id: 10 },
      timestamp: '2024-01-01T00:00:00.000Z',
      traceId: 'abc123',
      path: '/api/products/10',
    },
    INTERNAL_ERROR: {
      code: ErrorCode.INTERNAL_ERROR,
      message: '内部错误',
      timestamp: '2024-01-01T00:00:00.000Z',
      traceId: 'abc123',
      path: '/api/products',
    },
  } as const;

  private static mapHttpStatusToErrorCode(status: number): ErrorCode {
    switch (status) {
      case 400:
        return ErrorCode.PARAM_INVALID;
      case 401:
        return ErrorCode.UNAUTHORIZED;
      case 403:
        return ErrorCode.FORBIDDEN;
      case 404:
        return ErrorCode.RESOURCE_NOT_FOUND;
      case 409:
        return ErrorCode.RESOURCE_CONFLICT;
      default:
        return ErrorCode.INTERNAL_ERROR;
    }
  }
}
