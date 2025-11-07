'use client';

import { useState } from 'react';
import { WritingStyle } from '@/types/autobiography';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { clsx } from 'clsx';
import { toast } from 'react-hot-toast';

const styles: { id: WritingStyle; label: string; description: string }[] = [
  { id: 'emotional', label: 'Emotional', description: 'Heartfelt, reflective, and evocative prose.' },
  { id: 'professional', label: 'Professional', description: 'Polished narrative with a leadership lens.' },
  { id: 'simple', label: 'Simple', description: 'Clear and friendly storytelling.' },
  { id: 'poetic', label: 'Poetic', description: 'Lyrical, image-rich storytelling.' },
];

interface StoryGeneratorProps {
  onGenerate: (params: { style: WritingStyle }) => Promise<void>;
  isGenerating: boolean;
}

export function StoryGenerator({ onGenerate, isGenerating }: StoryGeneratorProps) {
  const [selectedStyle, setSelectedStyle] = useState<WritingStyle>('emotional');

  const handleGenerate = async () => {
    try {
      await onGenerate({ style: selectedStyle });
    } catch (error) {
      console.error(error);
      toast.error('Unable to generate story. Please try again.');
    }
  };

  return (
    <Card>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-semibold text-white">AI Story Generator</h3>
          <p className="text-sm text-slate-400">
            Convert your structured memories into a narrative draft. Choose a style and let AI craft the first version.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {styles.map((style) => (
            <button
              key={style.id}
              type="button"
              className={clsx(
                'rounded-lg border px-4 py-3 text-left transition hover:border-blue-400 hover:bg-blue-500/10',
                selectedStyle === style.id
                  ? 'border-blue-500 bg-blue-500/10 text-white'
                  : 'border-slate-800 bg-slate-900/60 text-slate-300',
              )}
              onClick={() => setSelectedStyle(style.id)}
            >
              <p className="font-semibold">{style.label}</p>
              <p className="text-xs text-slate-400">{style.description}</p>
            </button>
          ))}
        </div>
        <div className="flex items-center justify-end">
          <Button onClick={handleGenerate} disabled={isGenerating}>
            {isGenerating ? 'Generating…' : 'Generate Draft'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
