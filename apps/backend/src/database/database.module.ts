import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Env } from '../config/env.js';
import type { Database } from './database.types.js';

export const DATABASE = Symbol('DATABASE');
export type DatabaseClient = SupabaseClient<Database>;

@Global()
@Module({
  providers: [
    {
      provide: DATABASE,
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>): DatabaseClient =>
        createClient<Database>(
          config.get('SUPABASE_URL', { infer: true }),
          config.get('SUPABASE_SECRET_KEY', { infer: true }),
          { auth: { persistSession: false, autoRefreshToken: false } },
        ),
    },
  ],
  exports: [DATABASE],
})
export class DatabaseModule {}
