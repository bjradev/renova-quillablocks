import {
  ConflictException,
  InternalServerErrorException,
  type Logger,
} from '@nestjs/common';

/**
 * Las funciones de la base lanzan códigos (`raise exception 'CODIGO'`).
 * Los conocidos se explican a la persona; el resto se registra y no se muestra.
 */
export function toHttpException(
  logger: Logger,
  operation: string,
  error: { code: string; message: string },
  messages: Record<string, string> = {},
) {
  const message = messages[error.message];
  if (message) return new ConflictException(message);
  logger.error(`${operation}: ${error.code} ${error.message}`);
  return new InternalServerErrorException(
    'No pudimos guardar los cambios. Inténtalo de nuevo.',
  );
}
