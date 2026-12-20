import { Controller, Get, Header, Inject, Logger } from '@nestjs/common';
import { toHttpException } from '../database/database-error.js';
import { DATABASE, type DatabaseClient } from '../database/database.module.js';

/** Ciudades y municipios del DANE. Los usa todo formulario que pide una dirección. */
@Controller('municipalities')
export class LocationsController {
  private readonly logger = new Logger(LocationsController.name);

  constructor(@Inject(DATABASE) private readonly db: DatabaseClient) {}

  @Get()
  @Header('Cache-Control', 'public, max-age=86400')
  async list() {
    const { data, error } = await this.db.rpc('list_municipalities');
    if (error) throw toHttpException(this.logger, 'list_municipalities', error);
    return data;
  }
}
