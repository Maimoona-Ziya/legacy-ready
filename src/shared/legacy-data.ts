import * as fs from 'fs';
import * as path from 'path';

export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type Timeline = 'day1' | 'week1' | 'month1';

export interface GapRule {
  id: string;
  label: string;
  field: string;
  weight: number;
  icon: string;
  severity: Severity;
  timeline: Timeline;
  problem: string;
  next_action: string;
  note?: string;
  pinned?: boolean;
}

export interface AssetTypeRule {
  label: string;
  icon: string;
  gaps: string[];
}

export interface ReadinessRules {
  version: string;
  product: string;
  disclaimer: string;
  score_method: string;
  family_blockers: GapRule[];
  gaps: GapRule[];
  asset_types: Record<string, AssetTypeRule>;
}

export interface FamilyAsset {
  id: string;
  type: string;
  label: string;
  institution: string;
  nominee_set: boolean;
  reference_known_to_family: boolean;
  existence_known_to_family: boolean;
  mobile_accessible_to_family: boolean;
  documents_location_known: boolean;
  icon: string;
}

export interface FamilyState {
  family_name: string;
  death_certificate_copies_ready: boolean;
}

export interface FixtureFile {
  family: FamilyState;
  assets: FamilyAsset[];
}

export const SEVERITY_RANK: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3 };
export const TIMELINE_ORDER: Timeline[] = ['day1', 'week1', 'month1'];
export const TIMELINE_LABEL: Record<Timeline, string> = { day1: 'Day 1', week1: 'Week 1', month1: 'Month 1' };
export const DISCLAIMER = 'Planning aid, not legal advice.';

let rulesCache: ReadinessRules | null = null;

/** Loads rules/readiness_rules.json from the project root (cached). */
export function loadRules(): ReadinessRules {
  if (!rulesCache) {
    const file = path.join(process.cwd(), 'rules', 'readiness_rules.json');
    rulesCache = JSON.parse(fs.readFileSync(file, 'utf8')) as ReadinessRules;
  }
  return rulesCache;
}

/** Loads the fictional seed data from fixtures/assets.json. */
export function loadFixture(): FixtureFile {
  const file = path.join(process.cwd(), 'fixtures', 'assets.json');
  return JSON.parse(fs.readFileSync(file, 'utf8')) as FixtureFile;
}
