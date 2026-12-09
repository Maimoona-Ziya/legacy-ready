import { ToolDecorator as Tool, Widget, ExecutionContext, Injectable, z } from '@nitrostack/core';
import { AssetsService } from '../assets/assets.service.js';
import { DISCLAIMER, TIMELINE_LABEL, TIMELINE_ORDER, Timeline } from '../../shared/legacy-data.js';
import { OpenGap, ScoreResult, scoreFamily, sortOpen, summarise } from '../../shared/scoring.js';

const NEXT_STEP = 'Fix the pinned death-certificate blocker first, then work through the list in order.';

function nextSuggestion(score: ScoreResult): string {
  const top = sortOpen(score.openGaps)[0];
  if (!top) return 'Every tracked gap is closed. Review the plan once a year.';
  return top.pinned ? `${top.label}: ${top.nextAction}` : `${top.label}${top.assetLabel ? ` (${top.assetLabel})` : ''}: ${top.nextAction}`;
}

function scoreResponse(score: ScoreResult, assetCount: number) {
  return {
    percentage: score.percentage,
    closedWeight: score.closedWeight,
    totalWeight: score.totalWeight,
    assetCount,
    steps: [
      { key: 'add-assets', label: 'Add assets', done: assetCount > 0 },
      { key: 'score', label: 'Score', done: true },
      { key: 'blockers', label: 'Blockers', done: score.openGaps.length === 0 },
    ],
    nextSuggestion: nextSuggestion(score),
    disclaimer: DISCLAIMER,
    note: NEXT_STEP,
  };
}

@Injectable({ deps: [AssetsService] })
export class ReadinessTools {
  constructor(private assets: AssetsService) {}

  @Tool({
    name: 'readiness-score',
    description:
      'Score how ready the family is for an emergency (weighted percentage) with a 3-step guide and a next suggestion. Planning aid, not legal advice.',
    inputSchema: z.object({}),
  })
  @Widget('readiness-dial')
  async readinessScore(_input: Record<string, never>, ctx: ExecutionContext) {
    ctx.logger.info('Scoring family readiness');
    const score = scoreFamily(this.assets.getFamily(), this.assets.getAssets());
    return scoreResponse(score, this.assets.getAssets().length);
  }

  @Tool({
    name: 'list-blockers',
    description:
      'List ranked readiness gaps with a plain-English problem and next action for each. The death-certificate blocker is always first. Planning aid, not legal advice.',
    inputSchema: z.object({}),
  })
  @Widget('blockers-list')
  async listBlockers(_input: Record<string, never>, ctx: ExecutionContext) {
    ctx.logger.info('Listing blockers');
    const score = scoreFamily(this.assets.getFamily(), this.assets.getAssets());
    const blockers = summarise(score.openGaps).map((row, index) => ({
      rank: index + 1,
      gapId: row.gapId,
      label: row.label,
      icon: row.icon,
      severity: row.severity,
      timeline: row.timeline,
      pinned: row.pinned,
      problem: row.problem,
      whatToDoNext: row.nextAction,
      openCount: row.openCount,
      affectedAssets: row.affectedAssets,
    }));
    return {
      percentage: score.percentage,
      blockerCount: blockers.length,
      blockers,
      pinnedNote: 'Most claims cannot start until certified copies are ready.',
      disclaimer: DISCLAIMER,
    };
  }

  @Tool({
    name: 'simulate-day-one',
    description:
      'Simulate the problems the family would face on Day 1, in Week 1 and in Month 1, each with severity and the fix. Planning aid, not legal advice.',
    inputSchema: z.object({}),
  })
  @Widget('day-one-timeline')
  async simulateDayOne(_input: Record<string, never>, ctx: ExecutionContext) {
    ctx.logger.info('Simulating day one');
    const score = scoreFamily(this.assets.getFamily(), this.assets.getAssets());
    const byTimeline = new Map<Timeline, OpenGap[]>(TIMELINE_ORDER.map((t) => [t, []]));
    for (const gap of sortOpen(score.openGaps)) byTimeline.get(gap.timeline)?.push(gap);

    const timeline = TIMELINE_ORDER.map((t) => {
      const items = summarise(byTimeline.get(t) ?? []).map((row) => ({
        problem: row.label,
        severity: row.severity,
        icon: row.icon,
        fix: row.nextAction,
        affectedCount: row.openCount,
        pinned: row.pinned,
      }));
      return { key: t, label: TIMELINE_LABEL[t], problemCount: items.length, items };
    });

    return { percentage: score.percentage, timeline, disclaimer: DISCLAIMER };
  }
}
