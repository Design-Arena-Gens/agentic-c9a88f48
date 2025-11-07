'use client';

import { useEffect, useState } from 'react';
import { CustomizationPreferences } from '@/types/autobiography';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { clsx } from 'clsx';

const fontOptions = [
  { id: 'font-sans', label: 'Modern Sans' },
  { id: 'font-serif', label: 'Classic Serif' },
  { id: 'font-mono', label: 'Creative Mono' },
];

const colorOptions = ['#1d4ed8', '#9333ea', '#f97316', '#ef4444', '#10b981', '#0ea5e9'];

interface CustomizationPanelProps {
  value: CustomizationPreferences;
  onChange: (prefs: Partial<CustomizationPreferences>) => Promise<void>;
}

export function CustomizationPanel({ value, onChange }: CustomizationPanelProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onChange(draft);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <div className="flex flex-col gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white">Story Customization</h3>
          <p className="text-sm text-slate-400">
            Personalize the presentation of your autobiography with titles, fonts, colors, and quotes.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            value={draft.title}
            onChange={(event) => setDraft((prev) => ({ ...prev, title: event.target.value }))}
            placeholder="Autobiography Title"
          />
          <Input
            value={draft.subtitle ?? ''}
            onChange={(event) => setDraft((prev) => ({ ...prev, subtitle: event.target.value }))}
            placeholder="Subtitle"
          />
          <Input
            value={draft.coverImageUrl ?? ''}
            onChange={(event) => setDraft((prev) => ({ ...prev, coverImageUrl: event.target.value }))}
            placeholder="Cover Image URL"
          />
          <Input
            value={draft.quoteAuthor ?? ''}
            onChange={(event) => setDraft((prev) => ({ ...prev, quoteAuthor: event.target.value }))}
            placeholder="Quote Author"
          />
        </div>
        <Textarea
          value={draft.inspirationalQuote ?? ''}
          onChange={(event) => setDraft((prev) => ({ ...prev, inspirationalQuote: event.target.value }))}
          placeholder="Inspirational quote to highlight in your story."
        />

        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-slate-100">Primary Font</p>
            <div className="flex flex-wrap gap-2">
              {fontOptions.map((font) => (
                <button
                  key={font.id}
                  type="button"
                  className={clsx(
                    'rounded-lg border px-4 py-2 text-sm transition hover:border-blue-400 hover:bg-blue-500/10',
                    draft.primaryFont === font.id
                      ? 'border-blue-500 bg-blue-500/15 text-white'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300',
                  )}
                  onClick={() => setDraft((prev) => ({ ...prev, primaryFont: font.id }))}
                >
                  {font.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-slate-100">Accent Color</p>
            <div className="flex flex-wrap gap-3">
              {colorOptions.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={clsx(
                    'h-10 w-10 rounded-full border-2 transition hover:scale-105',
                    draft.accentColor === color ? 'border-white' : 'border-transparent',
                  )}
                  style={{ backgroundColor: color }}
                  onClick={() => setDraft((prev) => ({ ...prev, accentColor: color }))}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end">
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving…' : 'Save Preferences'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
