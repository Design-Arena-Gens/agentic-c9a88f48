'use client';

import { useState } from 'react';
import { TimelineEvent } from '@/types/autobiography';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

interface TimelineEditorProps {
  events: TimelineEvent[];
  onCreate: (payload: Partial<TimelineEvent>) => Promise<void>;
  onUpdate: (payload: Partial<TimelineEvent> & { id: string }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const emptyEvent: Partial<TimelineEvent> = {
  title: '',
  date: '',
  description: '',
  imageUrl: '',
  tags: [],
};

export function TimelineEditor({ events, onCreate, onUpdate, onDelete }: TimelineEditorProps) {
  const [draft, setDraft] = useState<Partial<TimelineEvent>>(emptyEvent);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const reset = () => {
    setDraft(emptyEvent);
    setEditingId(null);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      if (editingId) {
        await onUpdate({ ...draft, id: editingId });
      } else {
        await onCreate(draft);
      }
      reset();
    } finally {
      setIsSubmitting(false);
    }
  };

  const sortedEvents = [...events].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">Life Timeline</h3>
              <p className="text-sm text-slate-400">
                Chronicle the milestones, memories, and turning points that define your story.
              </p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              value={draft.title ?? ''}
              onChange={(event) => setDraft((prev) => ({ ...prev, title: event.target.value }))}
              placeholder="Event Title"
            />
            <Input
              type="date"
              value={draft.date ?? ''}
              onChange={(event) => setDraft((prev) => ({ ...prev, date: event.target.value }))}
            />
          </div>
          <Textarea
            value={draft.description ?? ''}
            onChange={(event) => setDraft((prev) => ({ ...prev, description: event.target.value }))}
            placeholder="Describe what happened and why it matters."
          />
          <Input
            value={draft.imageUrl ?? ''}
            onChange={(event) => setDraft((prev) => ({ ...prev, imageUrl: event.target.value }))}
            placeholder="Image URL (optional)"
          />
          <Input
            value={draft.tags?.join(', ') ?? ''}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                tags: event.target.value
                  .split(',')
                  .map((tag) => tag.trim())
                  .filter(Boolean),
              }))
            }
            placeholder="Tags (comma separated)"
          />
          <div className="flex items-center justify-end gap-3">
            {editingId && (
              <Button variant="ghost" onClick={reset} disabled={isSubmitting}>
                Cancel
              </Button>
            )}
            <Button onClick={handleSubmit} disabled={isSubmitting} className="min-w-[140px]">
              {isSubmitting ? 'Saving…' : editingId ? 'Update Event' : 'Add Event'}
            </Button>
          </div>
        </div>
      </Card>

      <div className="flex flex-col gap-4">
        <h4 className="text-sm font-medium uppercase tracking-wide text-slate-400">
          Timeline Overview
        </h4>
        <div className="relative border-l border-slate-800">
          <AnimatePresence initial={false}>
            {sortedEvents.map((event) => (
              <motion.div
                layout
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="relative pl-6"
              >
                <div className="absolute -left-[7px] top-2 h-3 w-3 rounded-full border border-blue-400 bg-slate-950 shadow shadow-blue-500/40" />
                <div className="mb-6 rounded-lg border border-slate-800 bg-slate-900/60 p-4">
                  <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                    <div className="flex flex-col gap-1">
                      <h5 className="text-base font-semibold text-white">{event.title}</h5>
                      <p className="text-xs uppercase text-slate-400">
                        {event.date ? format(new Date(event.date), 'PPP') : 'Undated'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        className="text-xs text-blue-300"
                        onClick={() => {
                          setEditingId(event.id);
                          setDraft(event);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        className="text-xs text-red-300"
                        onClick={() => {
                          void onDelete(event.id);
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                  {event.imageUrl && (
                    <div className="mt-3 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={event.imageUrl}
                        alt={event.title}
                        className="h-48 w-full object-cover"
                      />
                    </div>
                  )}
                  <p className="mt-3 text-sm text-slate-300">{event.description}</p>
                  {event.tags && event.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {event.tags.map((tag) => (
                        <Badge key={tag}>#{tag}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {sortedEvents.length === 0 && (
            <div className="pl-6">
              <p className="text-sm text-slate-500">No timeline events yet. Start by adding one above.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
