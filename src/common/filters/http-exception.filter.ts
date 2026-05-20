import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { BusinessException } from '../errors/business.exception';
import { LoggerService } from '../logger/logger.service';
import { ErrorResponseFactory } from '../factories/error-response.factory';
import { ErrorResponseDto } from '../dto/error-response.dto';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: LoggerService) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const traceId = request.headers['x-trace-id'] as string;
    const path = request.url;
    const commonOptions = { traceId, path };

    let errorResponse: ErrorResponseDto;
    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;

    if (exception instanceof BusinessException) {
      errorResponse = ErrorResponseFactory.fromBusinessException(
        exception,
        commonOptions,
      );
      statusCode = exception.httpStatus;

      this.logger.warn(
        `[BusinessException] ${exception.code}: ${exception.message}`,
        {
          context: 'HttpExceptionFilter',
          path,
          method: request.method,
          error: errorResponse,
        },
      );
    } else if (exception instanceof BadRequestException) {
      const responseBody = exception.getResponse();
      const message = this.extractValidationMessage(responseBody);
      errorResponse = ErrorResponseFactory.fromValidationError(message, {
        ...commonOptions,
        errors: responseBody,
      });
      statusCode = exception.getStatus();

      this.logger.warn(`[ValidationError] ${message}`, {
        context: 'HttpExceptionFilter',
        path,
        method: request.method,
        error: errorResponse,
      });
    } else if (exception instanceof HttpException) {
      errorResponse = ErrorResponseFactory.fromHttpStatus(
        exception.getStatus(),
        exception.message,
        commonOptions,
      );
      statusCode = exception.getStatus();

      this.logger.error(
        `[HttpException] ${statusCode}: ${exception.message}`,
        exception.stack,
        {
          context: 'HttpExceptionFilter',
          path,
          method: request.method,
          error: errorResponse,
        },
      );
    } else {
      const error = exception as Error;
      errorResponse = ErrorResponseFactory.fromUnknownError(
        error,
        commonOptions,
      );

      this.logger.error(`[UnexpectedError] ${error.message}`, error.stack, {
        context: 'HttpExceptionFilter',
        path,
        method: request.method,
        error: errorResponse,
      });
    }

    response.status(statusCode).json(errorResponse);
  }

  private extractValidationMessage(responseBody: string | object): string {
    if (typeof responseBody === 'string') {
      return responseBody;
    }

    const body = responseBody as { message?: string | string[] };
    if (Array.isArray(body.message) && body.message.length > 0) {
      return body.message[0];
    }

    if (typeof body.message === 'string') {
      return body.message;
    }

    return '参数验证失败';
  }
}
