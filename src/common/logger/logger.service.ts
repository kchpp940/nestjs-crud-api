import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';

export interface LogContext {
  context?: string;
  [key: string]: any;
}

@Injectable()
export class LoggerService implements NestLoggerService {
  private formatMessage(
    level: string,
    message: string,
    context?: LogContext,
  ): string {
    const timestamp = new Date().toISOString();
    const contextStr = context ? ` ${JSON.stringify(context)}` : '';
    return `[${timestamp}] [${level}] ${message}${contextStr}`;
  }

  log(message: string, context?: LogContext) {
    console.log(this.formatMessage('INFO', message, context));
  }

  error(message: string, trace?: string, context?: LogContext) {
    console.error(this.formatMessage('ERROR', message, context));
    if (trace) {
      console.error(trace);
    }
  }

  warn(message: string, context?: LogContext) {
    console.warn(this.formatMessage('WARN', message, context));
  }

  debug(message: string, context?: LogContext) {
    console.debug(this.formatMessage('DEBUG', message, context));
  }

  verbose(message: string, context?: LogContext) {
    console.log(this.formatMessage('VERBOSE', message, context));
  }
}
