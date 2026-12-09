import { Injectable } from '@nitrostack/core';
import { FamilyAsset, FamilyState, loadFixture, loadRules } from '../../shared/legacy-data.js';

export const ASSET_TYPE_IDS = [
  'bank-account',
  'fixed-deposit',
  'life-insurance-policy',
  'mutual-fund-folio',
  'demat-account',
  'epf-uan',
  'ppf',
  'nps',
  'property-documents',
  'phone-email-digilocker',
] as const;

export type AssetTypeId = (typeof ASSET_TYPE_IDS)[number];

export interface AddAssetInput {
  type: AssetTypeId;
  label: string;
  institution: string;
  nominee_set: boolean;
  reference_known_to_family?: boolean;
  existence_known_to_family?: boolean;
  mobile_accessible_to_family?: boolean;
  documents_location_known?: boolean;
}

export interface AssetView extends FamilyAsset {
  typeLabel: string;
}

const SECRET_WORDS = /\b(password|passwd|passcode|pin|otp|cvv|secret)\b/i;

/** Refuses free text that looks like a secret or a full account number. */
export function assertNoSecrets(field: string, value: string): void {
  if (SECRET_WORDS.test(value)) {
    throw new Error(`"${field}" looks like it contains a password, PIN or OTP. Legacy Ready never stores these.`);
  }
  if (/\d{6,}/.test(value.replace(/[\s-]/g, ''))) {
    throw new Error(`"${field}" looks like a full account number. Use a nickname such as "Mother FD" instead.`);
  }
}

@Injectable()
export class AssetsService {
  private readonly family: FamilyState;
  private readonly assets: FamilyAsset[];
  private nextNumber: number;

  constructor() {
    const fixture = loadFixture();
    this.family = { ...fixture.family };
    this.assets = fixture.assets.map((a) => ({ ...a }));
    this.nextNumber =
      this.assets.reduce((max, a) => {
        const n = parseInt(a.id.replace(/\D/g, ''), 10);
        return Number.isNaN(n) ? max : Math.max(max, n);
      }, 0) + 1;
  }

  getFamily(): FamilyState {
    return this.family;
  }

  getAssets(): FamilyAsset[] {
    return this.assets;
  }

  view(asset: FamilyAsset): AssetView {
    const typeRule = loadRules().asset_types[asset.type];
    return { ...asset, icon: typeRule?.icon ?? 'file', typeLabel: typeRule?.label ?? asset.type };
  }

  list(typeFilter?: AssetTypeId): AssetView[] {
    return this.assets.filter((a) => !typeFilter || a.type === typeFilter).map((a) => this.view(a));
  }

  addAsset(input: AddAssetInput): AssetView {
    assertNoSecrets('label', input.label);
    assertNoSecrets('institution', input.institution);

    const id = `ast_${String(this.nextNumber).padStart(3, '0')}`;
    this.nextNumber += 1;

    const asset: FamilyAsset = {
      id,
      type: input.type,
      label: input.label.trim(),
      institution: input.institution.trim(),
      nominee_set: input.nominee_set,
      reference_known_to_family: input.reference_known_to_family ?? false,
      existence_known_to_family: input.existence_known_to_family ?? false,
      mobile_accessible_to_family: input.mobile_accessible_to_family ?? false,
      documents_location_known: input.documents_location_known ?? false,
      icon: loadRules().asset_types[input.type]?.icon ?? 'file',
    };
    this.assets.push(asset);
    return this.view(asset);
  }
}
