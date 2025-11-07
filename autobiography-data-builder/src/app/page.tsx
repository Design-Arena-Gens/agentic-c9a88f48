'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { useAutobiography } from '@/hooks/useAutobiography';
import { AppShell } from '@/components/layout/AppShell';
import { sectionDefinitions, SectionFormValues } from '@/constants/sections';
import { SectionForm } from '@/components/forms/SectionForm';
import { SectionKey, StoryDraft, WritingStyle } from '@/types/autobiography';
import { Card } from '@/components/ui/Card';
import { clsx } from 'clsx';
import { StoryGenerator } from '@/components/story/StoryGenerator';
import { StoryDraftManager } from '@/components/story/StoryDraftManager';
import { TimelineEditor } from '@/components/timeline/TimelineEditor';
import { CustomizationPanel } from '@/components/customization/CustomizationPanel';
import { ExportPanel } from '@/components/export/ExportPanel';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/Button';

interface ApiResponse {
  content: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const {
    loading: dataLoading,
    sections,
    document,
    upsertSection,
    upsertTimeline,
    deleteTimelineEvent,
    upsertCustomization,
    upsertDraft,
    deleteDraft,
    selectDraft,
    createShareLink,
  } = useAutobiography();
  const [activeSection, setActiveSection] = useState<SectionKey>('personalInformation');
  const [savingSection, setSavingSection] = useState<SectionKey | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [authLoading, user, router]);

  const handleSectionSubmit = async (sectionId: SectionKey, values: SectionFormValues[SectionKey]) => {
    setSavingSection(sectionId);
    try {
      await upsertSection(sectionId, values);
    } finally {
      setSavingSection(null);
    }
  };

  const handleGenerate = async ({ style }: { style: WritingStyle }) => {
    if (!document) return;
    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          style,
          sections,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate story');
      }

      const result = (await response.json()) as ApiResponse;
      await upsertDraft({ content: result.content, style });
    } catch (error) {
      console.error(error);
      toast.error('Story generation failed. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const activeDraft: StoryDraft | undefined = useMemo(() => {
    if (!document) return undefined;
    if (document.selectedDraftId) {
      return document.drafts.find((draft) => draft.id === document.selectedDraftId) ?? undefined;
    }
    return document.drafts.at(-1);
  }, [document]);

  if (authLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
        <p className="animate-pulse text-sm uppercase tracking-[0.3em] text-slate-400">
          Loading your autobiography…
        </p>
      </div>
    );
  }

  if (dataLoading || !document) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
        <p className="animate-pulse text-sm uppercase tracking-[0.3em] text-slate-400">
          Syncing with the story cloud…
        </p>
      </div>
    );
  }

  return (
    <AppShell>
      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <Card className="sticky top-8 h-max">
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-lg font-semibold text-white">Story Canvas</h2>
              <p className="text-sm text-slate-400">
                Work through each section to build a complete, rich narrative foundation.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              {sectionDefinitions.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  className={clsx(
                    'rounded-lg border px-4 py-3 text-left transition hover:border-blue-400 hover:bg-blue-500/10',
                    activeSection === section.id
                      ? 'border-blue-500 bg-blue-500/20 text-white'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300',
                  )}
                  onClick={() => setActiveSection(section.id)}
                >
                  <p className="text-sm font-semibold">{section.title}</p>
                  <p className="text-xs text-slate-400">{section.description}</p>
                </button>
              ))}
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-4">
              <p className="text-xs uppercase tracking-widest text-blue-300">Progress Tip</p>
              <p className="mt-2 text-sm text-slate-300">
                Save each section after editing. Your updates sync instantly across devices.
              </p>
            </div>
          </div>
        </Card>
        <div className="flex flex-col gap-8">
          {sectionDefinitions.map((section) => (
            <div key={section.id} className={clsx(activeSection === section.id ? 'block' : 'hidden')}>
              <Card>
                <div className="flex flex-col gap-6">
                  <div>
                    <h2 className="text-xl font-semibold text-white">{section.title}</h2>
                    <p className="text-sm text-slate-400">{section.description}</p>
                  </div>
                  <SectionForm
                    section={section}
                    sectionKey={section.id}
                    defaultValues={sections[section.id]}
                    onSubmit={(values) => handleSectionSubmit(section.id, values)}
                    isSaving={savingSection === section.id}
                  />
                </div>
              </Card>
            </div>
          ))}

          <StoryGenerator onGenerate={handleGenerate} isGenerating={isGenerating} />

          <StoryDraftManager
            drafts={document.drafts}
            selectedDraftId={document.selectedDraftId}
            onSelectDraft={(draftId) => selectDraft(draftId)}
            onUpdateDraft={(draft) => upsertDraft(draft)}
            onDeleteDraft={(draftId) => deleteDraft(draftId)}
          />

          <TimelineEditor
            events={document.timeline}
            onCreate={(payload) => upsertTimeline(payload)}
            onUpdate={(payload) => upsertTimeline(payload)}
            onDelete={(timelineId) => deleteTimelineEvent(timelineId)}
          />

          <CustomizationPanel
            value={document.customization}
            onChange={(prefs) => upsertCustomization(prefs)}
          />

          <ExportPanel
            customization={document.customization}
            activeDraft={activeDraft}
            onCreateShareLink={(expiresAt) => createShareLink(expiresAt)}
          />

          <Card>
            <div className="flex flex-col gap-4">
              <h3 className="text-lg font-semibold text-white">Need a fresh start?</h3>
              <p className="text-sm text-slate-400">
                You can always revisit earlier chapters, refine your tone, or regenerate drafts with a new style.
              </p>
              <Button variant="outline" onClick={() => setActiveSection('personalInformation')}>
                Back to the beginning
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
