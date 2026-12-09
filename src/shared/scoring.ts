import { FamilyAsset, FamilyState, GapRule, Severity, Timeline, TIMELINE_ORDER, loadRules, SEVERITY_RANK } from './legacy-data.js';

/** One open gap instance on one asset (or the family-level blocker). */
export interface OpenGap {
  gapId: string;
  label: string;
  icon: string;
  weight: number;
  severity: Severity;
  timeline: Timeline;
  problem: string;
  nextAction: string;
  pinned: boolean;
  assetId: string | null;
  assetLabel: string | null;
}

export interface GapSummary {
  gapId: string;
  label: string;
  icon: string;
  severity: Severity;
  timeline: Timeline;
  problem: string;
  nextAction: string;
  pinned: boolean;
  openCount: number;
  totalWeight: number;
  affectedAssets: string[];
}

export interface ScoreResult {
  percentage: number;
  closedWeight: number;
  totalWeight: number;
  openGaps: OpenGap[];
}

/** Pure scoring: closed weight / total weight across the family blocker and every asset's applicable gaps. */
export function scoreFamily(family: FamilyState, assets: FamilyAsset[]): ScoreResult {
  const rules = loadRules();
  const gapById = new Map<string, GapRule>();
  for (const g of rules.gaps) gapById.set(g.id, g);

  let total = 0;
  let closed = 0;
  const openGaps: OpenGap[] = [];

  for (const blocker of rules.family_blockers) {
    total += blocker.weight;
    if (family.death_certificate_copies_ready) {
      closed += blocker.weight;
    } else {
      openGaps.push(toOpen(blocker, null, null));
    }
  }

  for (const asset of assets) {
    const typeRule = rules.asset_types[asset.type];
    if (!typeRule) continue;
    for (const gapId of typeRule.gaps) {
      const gap = gapById.get(gapId);
      if (!gap) continue;
      total += gap.weight;
      const value = (asset as unknown as Record<string, unknown>)[gap.field] === true;
      if (value) {
        closed += gap.weight;
      } else {
        openGaps.push(toOpen(gap, asset.id, asset.label));
      }
    }
  }

  const percentage = total > 0 ? Math.round((closed / total) * 1000) / 10 : 0;
  return { percentage, closedWeight: closed, totalWeight: total, openGaps: sortOpen(openGaps) };
}

function toOpen(gap: GapRule, assetId: string | null, assetLabel: string | null): OpenGap {
  return {
    gapId: gap.id,
    label: gap.label,
    icon: gap.icon,
    weight: gap.weight,
    severity: gap.severity,
    timeline: gap.timeline,
    problem: gap.problem,
    nextAction: gap.next_action,
    pinned: gap.pinned === true,
    assetId,
    assetLabel,
  };
}

/** Pinned first, then severity, then timeline, then weight (heaviest first). */
export function sortOpen(gaps: OpenGap[]): OpenGap[] {
  return [...gaps].sort(
    (a, b) =>
      Number(b.pinned) - Number(a.pinned) ||
      SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity] ||
      TIMELINE_ORDER.indexOf(a.timeline) - TIMELINE_ORDER.indexOf(b.timeline) ||
      b.weight - a.weight,
  );
}

/** Collapses open instances into one ranked row per gap type. */
export function summarise(gaps: OpenGap[]): GapSummary[] {
  const map = new Map<string, GapSummary>();
  for (const g of gaps) {
    const row = map.get(g.gapId) ?? {
      gapId: g.gapId,
      label: g.label,
      icon: g.icon,
      severity: g.severity,
      timeline: g.timeline,
      problem: g.problem,
      nextAction: g.nextAction,
      pinned: g.pinned,
      openCount: 0,
      totalWeight: 0,
      affectedAssets: [],
    };
    row.openCount += 1;
    row.totalWeight += g.weight;
    if (g.assetLabel) row.affectedAssets.push(g.assetLabel);
    if (SEVERITY_RANK[g.severity] < SEVERITY_RANK[row.severity]) row.severity = g.severity;
    if (TIMELINE_ORDER.indexOf(g.timeline) < TIMELINE_ORDER.indexOf(row.timeline)) row.timeline = g.timeline;
    map.set(g.gapId, row);
  }
  return [...map.values()].sort(
    (a, b) =>
      Number(b.pinned) - Number(a.pinned) ||
      SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity] ||
      TIMELINE_ORDER.indexOf(a.timeline) - TIMELINE_ORDER.indexOf(b.timeline) ||
      b.totalWeight - a.totalWeight,
  );
}
