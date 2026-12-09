'use client';

import { useWidgetSDK, useTheme } from '@nitrostack/widgets';

export const dynamic = 'force-dynamic';

interface TimelineItem {
  problem: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  icon: string;
  fix: string;
  affectedCount: number;
  pinned: boolean;
}

interface TimelineStage {
  key: string;
  label: string;
  problemCount: number;
  items: TimelineItem[];
}

interface TimelineData {
  percentage: number;
  timeline: TimelineStage[];
  disclaimer: string;
}

const brandColor = '#3B82F6';

const severityColor: Record<TimelineItem['severity'], string> = {
  critical: '#dc2626',
  high: '#ea580c',
  medium: '#ca8a04',
  low: '#64748b',
};

const iconGlyphs: Record<string, string> = {
  certificate: '📜',
  'phone-off': '📵',
  'user-x': '👤',
  hash: '#️⃣',
  search: '🔍',
  'folder-missing': '🗂️',
};

const wrap: React.CSSProperties = {
  fontFamily: 'system-ui, sans-serif',
  border: '1px solid #e2e8f0',
  borderRadius: 16,
  padding: 18,
  maxWidth: 560,
  boxSizing: 'border-box',
};

export default function DayOneTimelineWidget() {
  const theme = useTheme();
  const { isReady, getToolOutput } = useWidgetSDK();
  const raw = getToolOutput<TimelineData>();

  if (!isReady) return <div style={wrap}>Initialising…</div>;
  if (!raw) return <div style={wrap}>Loading timeline…</div>;
  if (typeof raw !== 'object') return <div style={wrap}>Timeline data was malformed.</div>;

  const stages: TimelineStage[] = Array.isArray(raw.timeline) ? raw.timeline : [];
  const disclaimer =
    typeof raw.disclaimer === 'string' && raw.disclaimer ? raw.disclaimer : 'Planning aid, not legal advice.';
  const isDark = theme === 'dark';

  return (
    <div style={{ ...wrap, background: isDark ? '#0f172a' : '#ffffff', color: isDark ? '#f8fafc' : '#0f172a' }}>
      <div style={{ fontSize: 18, fontWeight: 700 }}>What the family would face</div>

      <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {stages.map((stage) => (
          <section key={stage.key} style={{ borderLeft: `3px solid ${brandColor}`, paddingLeft: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <div style={{ fontWeight: 700, color: brandColor }}>{stage.label}</div>
              <div style={{ fontSize: 12, opacity: 0.75 }}>
                {`${stage.problemCount} problem${stage.problemCount === 1 ? '' : 's'}`}
              </div>
            </div>

            {(stage.items ?? []).length === 0 && (
              <div style={{ marginTop: 6, fontSize: 13, opacity: 0.75 }}>Nothing open at this stage.</div>
            )}

            <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(stage.items ?? []).map((item, i) => (
                <li key={`${stage.key}-${i}`} style={{ fontSize: 13 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span aria-hidden="true">{iconGlyphs[item.icon] ?? '•'}</span>
                    <span style={{ fontWeight: 600 }}>{item.problem}</span>
                    <span style={{ fontSize: 11, color: severityColor[item.severity] ?? brandColor, fontWeight: 700 }}>
                      {item.severity.toUpperCase()}
                    </span>
                    {item.affectedCount > 1 && <span style={{ fontSize: 11, opacity: 0.7 }}>{`×${item.affectedCount}`}</span>}
                  </div>
                  <div style={{ marginTop: 4, paddingLeft: 26, opacity: 0.85 }}>Fix: {item.fix}</div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div style={{ marginTop: 14, fontSize: 12, opacity: 0.7 }}>{disclaimer}</div>
    </div>
  );
}
