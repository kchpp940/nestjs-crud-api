import { ApiProperty } from '@nestjs/swagger';
import { ErrorCode } from '../errors/error-codes';
import { ErrorMessages } from '../errors/error-messages';

export class ErrorResponseDto {
  @ApiProperty({
    description: '错误码',
    example: ErrorCode.PRODUCT_NOT_FOUND,
    enum: ErrorCode,
  })
  code: number;

  @ApiProperty({
    description: '错误消息',
    example: '产品不存在',
  })
  message: string;

  @ApiProperty({
    description: '错误相关数据',
    type: 'object',
    nullable: true,
    example: { productId: 10 },
  })
  data?: Record<string, any>;

  @ApiProperty({
    description: '时间戳',
    example: '2024-01-01T00:00:00.000Z',
  })
  timestamp: string;

  @ApiProperty({
    description: '追踪ID',
    example: 'abc123',
    nullable: true,
  })
  traceId?: string;

  @ApiProperty({
    description: '请求路径',
    example: '/api/products/10',
    nullable: true,
  })
  path?: string;

  constructor(
    code: ErrorCode,
    message?: string,
    data?: Record<string, any>,
    traceId?: string,
    path?: string,
  ) {
    this.code = code;
    this.message = message || ErrorMessages[code] || 'Unknown error';
    this.data = data;
    this.timestamp = new Date().toISOString();
    this.traceId = traceId;
    this.path = path;
  }

  static fromCode(code: ErrorCode, data?: Record<string, any>): ErrorResponseDto {
    return new ErrorResponseDto(code, undefined, data);
  }

  static fromMessage(
    code: ErrorCode,
    message: string,
    data?: Record<string, any>,
  ): ErrorResponseDto {
    return new ErrorResponseDto(code, message, data);
  }
}
