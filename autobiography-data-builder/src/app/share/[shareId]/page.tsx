'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { getFirestoreDb } from '@/lib/firebase';
import {
  AutobiographySections,
  CustomizationPreferences,
  StoryDraft,
  TimelineEvent,
} from '@/types/autobiography';
import { format } from 'date-fns';
import { clsx } from 'clsx';

interface SharedStoryDocument {
  sections: AutobiographySections;
  customization: CustomizationPreferences;
  draft: StoryDraft | null;
  timeline: TimelineEvent[];
  createdAt: string;
  expiresAt: string | null;
  isActive: boolean;
}

export default function SharedStoryPage() {
  const params = useParams<{ shareId: string }>();
  const router = useRouter();
  const db = getFirestoreDb();
  const [data, setData] = useState<SharedStoryDocument | null>(null);
  const [status, setStatus] = useState<'loading' | 'expired' | 'ready'>('loading');

  useEffect(() => {
    if (!db) {
      setStatus('expired');
      return;
    }
    const load = async () => {
      if (!params.shareId) return;
      const shareRef = doc(db, 'sharedStories', params.shareId);
      const snapshot = await getDoc(shareRef);

      if (!snapshot.exists()) {
        setStatus('expired');
        return;
      }

      const payload = snapshot.data() as SharedStoryDocument;
      if ((payload.expiresAt && new Date(payload.expiresAt) < new Date()) || payload.isActive === false) {
        setStatus('expired');
        return;
      }

      setData(payload);
      setStatus('ready');
    };

    void load();
  }, [db, params.shareId]);

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
        <p className="animate-pulse text-sm uppercase tracking-[0.4em] text-slate-400">
          Retrieving shared story…
        </p>
      </div>
    );
  }

  if (status === 'expired' || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 text-slate-100">
        <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900/80 p-8 text-center shadow-lg shadow-red-500/10">
          <p className="text-sm uppercase tracking-widest text-red-400">Link unavailable</p>
          <h1 className="mt-4 text-2xl font-semibold text-white">This shared story has expired.</h1>
          <p className="mt-3 text-sm text-slate-400">
            Request a new shareable link from the author to continue reading their autobiography.
          </p>
          <button
            type="button"
            className="mt-5 rounded-full border border-slate-700 px-6 py-2 text-sm text-slate-300 hover:bg-slate-800"
            onClick={() => router.push('/')}
          >
            Return to homepage
          </button>
        </div>
      </div>
    );
  }

  const timeline = [...(data.timeline ?? [])].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div
      className={clsx(
        'min-h-screen bg-slate-950 text-slate-100',
        data.customization.primaryFont === 'font-serif' && 'font-serif',
        data.customization.primaryFont === 'font-mono' && 'font-mono',
      )}
    >
      <header
        className="relative overflow-hidden border-b border-slate-800"
        style={{ background: `linear-gradient(135deg, ${data.customization.accentColor}, #111827)` }}
      >
        <div className="relative mx-auto flex w-full max-w-4xl flex-col gap-4 px-6 py-16">
          <p className="text-xs uppercase tracking-[0.6em] text-blue-100">Shared Autobiography</p>
          <h1 className="text-4xl font-bold text-white">{data.customization.title}</h1>
          {data.customization.subtitle && (
            <p className="text-lg text-slate-100/90">{data.customization.subtitle}</p>
          )}
          {data.customization.inspirationalQuote && (
            <blockquote className="mt-6 border-l-4 border-white/70 pl-4 text-lg italic text-slate-100">
              “{data.customization.inspirationalQuote}”
              {data.customization.quoteAuthor && (
                <span className="mt-2 block text-sm text-slate-200">— {data.customization.quoteAuthor}</span>
              )}
            </blockquote>
          )}
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-12 px-6 py-16">
        {data.draft && (
          <article className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-lg shadow-slate-950/50">
            {data.draft.content.split('\n').map((paragraph, index) => (
              <p key={index} className="mb-5 text-base leading-7 text-slate-200">
                {paragraph}
              </p>
            ))}
          </article>
        )}

        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-lg shadow-slate-950/40">
          <h2 className="text-lg font-semibold text-white">Life Timeline</h2>
          <div className="mt-6 space-y-6">
            {timeline.length === 0 && <p className="text-sm text-slate-400">Timeline details were not shared.</p>}
            {timeline.map((event) => (
              <div key={event.id} className="rounded-lg border border-slate-800 bg-slate-900/60 p-5">
                <p className="text-sm uppercase tracking-[0.3em] text-blue-300">
                  {event.date ? format(new Date(event.date), 'PPP') : 'Undated'}
                </p>
                <h3 className="mt-2 text-xl font-semibold text-white">{event.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-300">{event.description}</p>
                {event.imageUrl && (
                  <div className="mt-4 overflow-hidden rounded-xl border border-slate-800">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={event.imageUrl} alt={event.title} className="h-64 w-full object-cover" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
  const db = getFirestoreDb();
