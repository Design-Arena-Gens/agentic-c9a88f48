'use client';

import { useEffect, useMemo, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { StoryDraft, WritingStyle } from '@/types/autobiography';
import { format } from 'date-fns';
import { clsx } from 'clsx';
import { toast } from 'react-hot-toast';

interface StoryDraftManagerProps {
  drafts: StoryDraft[];
  selectedDraftId?: string;
  onSelectDraft: (draftId: string) => Promise<void>;
  onUpdateDraft: (draft: { id: string; content: string; style: WritingStyle }) => Promise<void>;
  onDeleteDraft: (draftId: string) => Promise<void>;
}

export function StoryDraftManager({
  drafts,
  selectedDraftId,
  onSelectDraft,
  onUpdateDraft,
  onDeleteDraft,
}: StoryDraftManagerProps) {
  const selectedDraft = useMemo(
    () => drafts.find((draft) => draft.id === selectedDraftId) ?? drafts.at(-1),
    [drafts, selectedDraftId],
  );

  const [editorContent, setEditorContent] = useState(selectedDraft?.content ?? '');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setEditorContent(selectedDraft?.content ?? '');
  }, [selectedDraft?.content]);

  const handleSave = async () => {
    if (!selectedDraft) {
      toast.error('No draft selected');
      return;
    }
    setIsSaving(true);
    try {
      await onUpdateDraft({ id: selectedDraft.id, content: editorContent, style: selectedDraft.style });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (draftId: string) => {
    await onDeleteDraft(draftId);
  };

  return (
    <Card>
      <div className="flex w-full flex-col gap-6 md:flex-row">
        <div className="flex w-full flex-col gap-4 md:w-1/3">
          <div>
            <h3 className="text-lg font-semibold text-white">Story Drafts</h3>
            <p className="text-sm text-slate-400">
              Manage and refine AI-generated drafts. You can keep multiple versions for comparison.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            {drafts.length === 0 && <p className="text-sm text-slate-500">No drafts yet. Generate one to begin.</p>}
            {drafts.map((draft) => (
              <button
                key={draft.id}
                type="button"
                className={clsx(
                  'rounded-lg border px-4 py-3 text-left transition hover:border-blue-500/60 hover:bg-blue-500/10',
                  draft.id === selectedDraft?.id
                    ? 'border-blue-500 bg-blue-500/15 text-white'
                    : 'border-slate-800 bg-slate-900/60 text-slate-300',
                )}
                onClick={() => {
                  void onSelectDraft(draft.id);
                }}
              >
                <p className="text-sm font-semibold capitalize">{draft.style} style</p>
                <p className="text-xs text-slate-400">
                  Updated {format(new Date(draft.updatedAt), 'PPP p')}
                </p>
              </button>
            ))}
          </div>
        </div>
        <div className="flex w-full flex-col gap-4 md:w-2/3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-base font-semibold text-white">
                {selectedDraft ? `${selectedDraft.style} Draft` : 'No Draft Selected'}
              </h4>
              {selectedDraft && (
                <p className="text-xs text-slate-400">
                  Last edited {format(new Date(selectedDraft.updatedAt), 'PPP p')}
                </p>
              )}
            </div>
            {selectedDraft && (
              <Button
                variant="ghost"
                className="text-sm text-red-300"
                onClick={() => {
                  void handleDelete(selectedDraft.id);
                }}
              >
                Delete Draft
              </Button>
            )}
          </div>
          <Textarea
            value={selectedDraft ? editorContent : ''}
            onChange={(event) => setEditorContent(event.target.value)}
            placeholder="Your story draft will appear here."
            rows={18}
          />
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="ghost"
              onClick={() => setEditorContent(selectedDraft?.content ?? '')}
              disabled={!selectedDraft}
            >
              Reset Changes
            </Button>
            <Button onClick={handleSave} disabled={!selectedDraft || isSaving}>
              {isSaving ? 'Saving…' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
