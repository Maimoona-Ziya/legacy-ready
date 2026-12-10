'use client';

import { useWidgetSDK, useTheme } from '@nitrostack/widgets';

export const dynamic = 'force-dynamic';

interface Blocker {
  rank: number;
  gapId: string;
  label: string;
  icon: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  timeline: 'day1' | 'week1' | 'month1';
  pinned: boolean;
  problem: string;
  whatToDoNext: string;
  openCount: number;
  affectedAssets: string[];
}

interface BlockersData {
  percentage: number;
  blockerCount: number;
  blockers: Blocker[];
  pinnedNote: string;
  disclaimer: string;
}

const brandColor = '#3B82F6';

const iconGlyphs: Record<string, string> = {
  certificate: '📜',
  'phone-off': '📵',
  'user-x': '👤',
  hash: '#️⃣',
  search: '🔍',
  'folder-missing': '🗂️',
};

const severityColor: Record<Blocker['severity'], string> = {
  critical: '#dc2626',
  high: '#ea580c',
  medium: '#ca8a04',
  low: '#64748b',
};

const timelineLabel: Record<Blocker['timeline'], string> = {
  day1: 'Day 1',
  week1: 'Week 1',
  month1: 'Month 1',
};

const wrap: React.CSSProperties = {
  fontFamily: 'system-ui, sans-serif',
  border: '1px solid #e2e8f0',
  borderRadius: 16,
  padding: 18,
  maxWidth: 560,
  boxSizing: 'border-box',
};

export default function BlockersListWidget() {
  const theme = useTheme();
  const { isReady, getToolOutput } = useWidgetSDK();
  const raw = getToolOutput<BlockersData>();

  if (!isReady) return <div style={wrap}>Initialising…</div>;
  if (!raw) return <div style={wrap}>Loading blockers…</div>;
  if (typeof raw !== 'object') return <div style={wrap}>Blockers data was malformed.</div>;

  const blockers: Blocker[] = Array.isArray(raw.blockers) ? raw.blockers : [];
  const disclaimer =
    typeof raw.disclaimer === 'string' && raw.disclaimer ? raw.disclaimer : 'Planning aid, not legal advice.';
  const pinnedNote = typeof raw.pinnedNote === 'string' ? raw.pinnedNote : '';
  const isDark = theme === 'dark';

  return (
    <div style={{ ...wrap, background: isDark ? '#0f172a' : '#ffffff', color: isDark ? '#f8fafc' : '#0f172a' }}>
      <div style={{ fontSize: 18, fontWeight: 700 }}>
        {`${blockers.length} blocker${blockers.length === 1 ? '' : 's'} to fix`}
      </div>

      {blockers.length === 0 && (
        <div style={{ marginTop: 12, fontSize: 14 }}>No open blockers. Review once a year.</div>
      )}

      <ol style={{ listStyle: 'none', padding: 0, margin: '14px 0 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {blockers.map((b) => (
          <li
            key={b.gapId}
            style={{
              border: `1px solid ${b.pinned ? severityColor.critical : '#e2e8f0'}`,
              borderLeft: `4px solid ${severityColor[b.severity] ?? brandColor}`,
              borderRadius: 12,
              padding: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span aria-hidden="true" style={{ fontSize: 22 }}>
                {iconGlyphs[b.icon] ?? '•'}
              </span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{b.label}</div>
                <div style={{ fontSize: 12, opacity: 0.75 }}>
                  {`${timelineLabel[b.timeline] ?? ''} · ${b.severity}${b.openCount > 1 ? ` · ${b.openCount} items` : ''}`}
                </div>
              </div>
              {b.pinned && (
                <span style={{ fontSize: 11, fontWeight: 700, color: severityColor.critical }}>PINNED</span>
              )}
            </div>

            {b.pinned && pinnedNote && (
              <div style={{ marginTop: 8, fontSize: 13, fontWeight: 600, color: severityColor.critical }}>
                {pinnedNote}
              </div>
            )}

            <div style={{ marginTop: 8, fontSize: 13 }}>{b.problem}</div>
            <div
              style={{
                marginTop: 8,
                fontSize: 13,
                background: isDark ? '#1e293b' : '#eff6ff',
                color: isDark ? '#e2e8f0' : '#0f172a',
                borderRadius: 8,
                padding: '8px 10px',
              }}
            >
              <strong style={{ color: isDark ? '#60a5fa' : brandColor }}>What to do next: </strong>
              {b.whatToDoNext}

            </div>
          </li>
        ))}
      </ol>

      <div style={{ marginTop: 14, fontSize: 12, opacity: 0.7 }}>{disclaimer}</div>
    </div>
  );
}
