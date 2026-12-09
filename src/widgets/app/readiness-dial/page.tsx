'use client';

import { useWidgetSDK, useTheme } from '@nitrostack/widgets';

export const dynamic = 'force-dynamic';

interface GuideStep {
  key: string;
  label: string;
  done: boolean;
}

interface ReadinessData {
  percentage: number;
  closedWeight: number;
  totalWeight: number;
  assetCount: number;
  steps: GuideStep[];
  nextSuggestion: string;
  disclaimer: string;
}

const BRAND = '#3B82F6';
const RING = 2 * Math.PI * 54;

const card: React.CSSProperties = {
  fontFamily: 'system-ui, sans-serif',
  background: '#ffffff',
  color: '#0f172a',
  border: '1px solid #e2e8f0',
  borderRadius: 16,
  padding: 20,
  maxWidth: 480,
  boxSizing: 'border-box',
};

export default function ReadinessDialWidget() {
  const theme = useTheme();
  const { isReady, getToolOutput } = useWidgetSDK();
  const raw = getToolOutput<ReadinessData>();

  if (!isReady) return <div style={card}>Initialising…</div>;
  if (!raw) return <div style={card}>Loading readiness…</div>;
  if (typeof raw !== 'object') return <div style={card}>Readiness data was malformed.</div>;

  const percentage = typeof raw.percentage === 'number' ? Math.max(0, Math.min(100, raw.percentage)) : 0;
  const steps: GuideStep[] = Array.isArray(raw.steps) ? raw.steps : [];
  const assetCount = typeof raw.assetCount === 'number' ? raw.assetCount : 0;
  const nextSuggestion = typeof raw.nextSuggestion === 'string' ? raw.nextSuggestion : '';
  const disclaimer = typeof raw.disclaimer === 'string' && raw.disclaimer ? raw.disclaimer : 'Planning aid, not legal advice.';
  const offset = RING - (percentage / 100) * RING;
  const isDark = theme === 'dark';

  return (
    <div style={{ ...card, background: isDark ? '#0f172a' : '#ffffff', color: isDark ? '#f8fafc' : '#0f172a' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <svg width="140" height="140" viewBox="0 0 140 140" role="img" aria-label={`Readiness ${percentage}%`}>
          <circle cx="70" cy="70" r="54" fill="none" stroke="#e2e8f0" strokeWidth="14" />
          <circle
            cx="70"
            cy="70"
            r="54"
            fill="none"
            stroke={BRAND}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={RING}
            strokeDashoffset={offset}
            transform="rotate(-90 70 70)"
          />
          <text x="70" y="70" textAnchor="middle" dominantBaseline="central" fontSize="28" fontWeight="700" fill={BRAND}>
            {`${Math.round(percentage)}%`}
          </text>
        </svg>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>Family readiness</div>
          <div style={{ fontSize: 13, opacity: 0.75, marginTop: 4 }}>
            {`${raw.closedWeight ?? 0} of ${raw.totalWeight ?? 0} weight points closed · ${assetCount} assets`}
          </div>
        </div>
      </div>

      <div style={{ marginTop: 18 }}>
        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Your 3-step guide</div>
        <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', gap: 8 }}>
          {steps.map((step, i) => (
            <li
              key={step.key}
              style={{
                flex: 1,
                borderRadius: 10,
                padding: '10px 8px',
                textAlign: 'center',
                fontSize: 13,
                border: `1px solid ${step.done ? BRAND : '#cbd5e1'}`,
                background: step.done ? BRAND : 'transparent',
                color: step.done ? '#ffffff' : 'inherit',
              }}
            >
              <div style={{ fontWeight: 700 }}>{`${i + 1}`}</div>
              <div>{step.label}</div>
            </li>
          ))}
        </ol>
      </div>

      {nextSuggestion && (
        <div style={{ marginTop: 16, borderLeft: `4px solid ${BRAND}`, padding: '8px 12px', fontSize: 14 }}>
          <strong>Next: </strong>
          {nextSuggestion}
        </div>
      )}

      <div style={{ marginTop: 14, fontSize: 12, opacity: 0.7 }}>{disclaimer}</div>
    </div>
  );
}
