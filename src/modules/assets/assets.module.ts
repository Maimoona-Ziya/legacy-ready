import { Module } from '@nitrostack/core';
import { AssetsService } from './assets.service.js';
import { AssetsTools } from './assets.tools.js';

@Module({
  name: 'assets',
  description: 'Add and list the family life-admin assets (no secrets stored)',
  controllers: [AssetsTools],
  providers: [AssetsService],
  exports: [AssetsService],
})
export class AssetsModule {}
