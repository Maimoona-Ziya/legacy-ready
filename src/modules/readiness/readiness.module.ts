import { Module } from '@nitrostack/core';
import { AssetsModule } from '../assets/assets.module.js';
import { ReadinessTools } from './readiness.tools.js';

@Module({
  name: 'readiness',
  description: 'Score family emergency readiness and surface the blockers',
  imports: [AssetsModule],
  controllers: [ReadinessTools],
})
export class ReadinessModule {}
