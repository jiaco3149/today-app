'use client';

import { useState, useEffect } from 'react';

interface TodayData {
  Priority: string;
  'Follow-up': string;
  BizDev: string;
  'Professional (Running)': string;
  'Personal (Running)': string;
  Notes: string;
}

const defaultData: TodayData = {
  Priority: '',
  'Follow-up': '',
  BizDev: '',
  'Professional (Running)': '',
  'Personal (Running)': '',
  Notes: '',
};

const APP_URL = 'https://today-app-xi.vercel.app';

export default function Home() {
  const [data, setData] = useState<TodayData>(defaultData);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    fetch('/api/today')
      .then(r => r.json())
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        setStatus('Failed to load');
      });
  }, []);

  const update = (key: keyof TodayData, val: string) => {
    setData(prev => ({ ...prev, [key]: val }));
  };

  const save = async () => {
    setSaving(true);
    setStatus('Saving...');
    try {
      const res = await fetch('/api/today', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setStatus('Saved');
        setTimeout(() => setStatus(''), 2000);
      } else {
        setStatus('Save failed');
      }
    } catch {
      setStatus('Network error');
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-border border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-bg">
      <div className="max-w-lg mx-auto px-5 pt-8 pb-20 animate-fade-in">
        {/* Header */}
        <header className="mb-10">
          <div className="flex items-center justify-between mb-1">
            <h1 className="text-[22px] font-semibold tracking-tight text-text">Today</h1>
            <a
              href={APP_URL}
              className="text-[11px] text-accent hover:text-accent-dim transition-colors"
            >
              {APP_URL}
            </a>
          </div>
          <p className="text-[13px] text-text-dim">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </p>
        </header>

        {/* Top 3 Focus Sections */}
        <section className="mb-8">
          <Section
            label="Priority"
            value={data.Priority}
            onChange={v => update('Priority', v)}
            accent
          />
          <Section
            label="Follow-up"
            value={data['Follow-up']}
            onChange={v => update('Follow-up', v)}
          />
          <Section
            label="BizDev"
            value={data.BizDev}
            onChange={v => update('BizDev', v)}
          />
        </section>

        {/* Divider */}
        <div className="h-px bg-border mb-8" />

        {/* Running Lists */}
        <section className="mb-8">
          <h3 className="text-[11px] font-medium uppercase tracking-[0.08em] text-text-dim mb-4">Running Lists</h3>
          <CheckList
            label="Professional"
            value={data['Professional (Running)']}
            onChange={v => update('Professional (Running)', v)}
          />
          <CheckList
            label="Personal"
            value={data['Personal (Running)']}
            onChange={v => update('Personal (Running)', v)}
          />
        </section>

        {/* Notes */}
        <Section
          label="Notes"
          value={data.Notes}
          onChange={v => update('Notes', v)}
          tall
        />

        {/* Save Button */}
        <div className="mt-8">
          <button
            onClick={save}
            disabled={saving}
            className="w-full bg-accent hover:bg-accent-dim text-black font-medium text-sm py-3 rounded-lg transition-all duration-200 disabled:opacity-40 active:scale-[0.98]"
          >
            {saving ? 'Saving...' : 'Send to Agent'}
          </button>
          {status && (
            <p className={`text-center text-xs mt-2 transition-colors ${status === 'Saved' ? 'text-accent' : 'text-text-dim'}`}>
              {status}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

function Section({ label, value, onChange, accent, tall }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  accent?: boolean;
  tall?: boolean;
}) {
  return (
    <div className="mb-5">
      <label className={`block text-[11px] font-medium uppercase tracking-[0.08em] mb-2 ${accent ? 'text-accent' : 'text-text-dim'}`}>
        {label}
      </label>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        rows={tall ? 4 : 2}
        className="w-full bg-surface border border-border rounded-lg px-3.5 py-2.5 text-[14px] leading-relaxed text-text placeholder:text-text-dim focus:outline-none focus:border-border-focus focus:bg-surface-hover transition-colors resize-none"
        placeholder={`What's your ${label.toLowerCase()}?`}
      />
    </div>
  );
}

function CheckList({ label, value, onChange }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const lines = value.split('\n').filter(l => l.trim());
  while (lines.length < 3) lines.push('');

  const updateLine = (i: number, checked: boolean, text: string) => {
    const newLines = [...lines];
    newLines[i] = text.trim() ? `- [${checked ? 'x' : ' '}] ${text}` : '';
    onChange(newLines.filter(l => l).join('\n'));
  };

  return (
    <div className="mb-5">
      <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-text-dim mb-2">
        {label}
      </label>
      {lines.map((line, i) => {
        const checked = line.trim().startsWith('- [x]');
        const text = line.replace(/^- \[[ x]\]\s*/, '');
        return (
          <div key={i} className="flex items-center gap-2.5 mb-2">
            <button
              onClick={() => updateLine(i, !checked, text)}
              className={`w-[18px] h-[18px] rounded border flex items-center justify-center transition-colors ${checked ? 'bg-accent border-accent' : 'border-border hover:border-border-focus'}`}
            >
              {checked && (
                <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                  <path d="M2 5.5L4.5 8L9 3" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </button>
            <input
              type="text"
              value={text}
              onChange={e => updateLine(i, checked, e.target.value)}
              className="flex-1 bg-transparent text-[14px] text-text placeholder:text-text-dim focus:outline-none border-b border-transparent focus:border-border pb-0.5 transition-colors"
              placeholder="Add item..."
            />
          </div>
        );
      })}
    </div>
  );
}
