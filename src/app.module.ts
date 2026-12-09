import { McpApp, Module, ConfigModule } from '@nitrostack/core';
import { AssetsModule } from './modules/assets/assets.module.js';
import { ReadinessModule } from './modules/readiness/readiness.module.js';
import { SystemHealthCheck } from './health/system.health.js';

/**
 * Root Application Module — Legacy Ready
 *
 * Helps Indian families organise life admin for emergencies.
 * Planning aid, not legal advice. Never stores passwords, PINs, OTPs or full account numbers.
 */
@McpApp({
  module: AppModule,
  server: {
    name: 'legacy-ready',
    version: '1.0.0',
  },
  logging: {
    level: 'info',
  },
})
@Module({
  name: 'app',
  description: 'Root application module',
  imports: [ConfigModule.forRoot(), AssetsModule, ReadinessModule],
  providers: [SystemHealthCheck],
})
export class AppModule {}
