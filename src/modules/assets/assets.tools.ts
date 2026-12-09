import { ToolDecorator as Tool, ExecutionContext, Injectable, z } from '@nitrostack/core';
import { AssetsService, ASSET_TYPE_IDS, AddAssetInput, AssetTypeId } from './assets.service.js';

const assetTypeEnum = z.enum(ASSET_TYPE_IDS);

@Injectable({ deps: [AssetsService] })
export class AssetsTools {
  constructor(private assets: AssetsService) {}

  @Tool({
    name: 'add-asset',
    description:
      'Save a family asset (type, nickname, institution, nominee flag). Never pass passwords, PINs, OTPs or full account numbers.',
    inputSchema: z.object({
      type: assetTypeEnum.describe('Asset type'),
      label: z.string().min(1).max(60).describe('Family nickname, e.g. "Mother FD"'),
      institution: z.string().min(1).max(80).describe('Institution name, e.g. "Demo Co-operative Bank"'),
      nominee_set: z.boolean().describe('True if a nominee is already set on this asset'),
      reference_known_to_family: z
        .boolean()
        .optional()
        .describe('True if the family knows the policy number, folio or UAN (not the number itself)'),
      mobile_accessible_to_family: z
        .boolean()
        .optional()
        .describe('True if the linked mobile is accessible to the family'),
      documents_location_known: z
        .boolean()
        .optional()
        .describe('True if the family knows where original documents are kept'),
    }),
  })
  async addAsset(input: AddAssetInput, ctx: ExecutionContext) {
    ctx.logger.info('Saving asset', { type: input.type });
    const saved = this.assets.addAsset(input);
    return {
      saved: true,
      asset: saved,
      note: 'Saved as a planning record. No account numbers, passwords, PINs or OTPs were stored.',
    };
  }

  @Tool({
    name: 'list-assets',
    description: 'List the family assets, optionally filtered by asset type. Returns icon keys for each asset.',
    inputSchema: z.object({
      type: assetTypeEnum.optional().describe('Optional asset type filter'),
    }),
  })
  async listAssets(input: { type?: AssetTypeId }, ctx: ExecutionContext) {
    ctx.logger.info('Listing assets', { type: input?.type ?? 'all' });
    const assets = this.assets.list(input?.type);
    return {
      count: assets.length,
      filter: input?.type ?? null,
      assets,
      disclaimer: 'Planning aid, not legal advice.',
    };
  }
}
