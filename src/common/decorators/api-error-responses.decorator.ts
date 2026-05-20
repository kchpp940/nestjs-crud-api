import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import { ErrorResponseDto } from '../dto/error-response.dto';
import { ErrorResponseFactory } from '../factories/error-response.factory';

export function ApiCommonErrorResponses() {
  return applyDecorators(
    ApiResponse({
      status: 400,
      description: '参数非法',
      type: ErrorResponseDto,
      schema: {
        example: ErrorResponseFactory.EXAMPLES.PARAM_INVALID,
      },
    }),
    ApiResponse({
      status: 401,
      description: '未授权',
      type: ErrorResponseDto,
      schema: {
        example: ErrorResponseFactory.EXAMPLES.UNAUTHORIZED,
      },
    }),
    ApiResponse({
      status: 403,
      description: '禁止访问',
      type: ErrorResponseDto,
      schema: {
        example: ErrorResponseFactory.EXAMPLES.FORBIDDEN,
      },
    }),
    ApiResponse({
      status: 404,
      description: '资源不存在',
      type: ErrorResponseDto,
      schema: {
        example: ErrorResponseFactory.EXAMPLES.RESOURCE_NOT_FOUND,
      },
    }),
    ApiResponse({
      status: 500,
      description: '内部错误',
      type: ErrorResponseDto,
      schema: {
        example: ErrorResponseFactory.EXAMPLES.INTERNAL_ERROR,
      },
    }),
  );
}
