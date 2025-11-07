'use client';

import { startTransition, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { collection, getDocs } from 'firebase/firestore';
import { useAuth } from '@/components/providers/AuthProvider';
import { getFirestoreDb } from '@/lib/firebase';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { AutobiographyDocument } from '@/types/autobiography';
import { formatDistanceToNow } from 'date-fns';

const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? '')
  .split(',')
  .map((value) => value.trim().toLowerCase())
  .filter(Boolean);

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const db = getFirestoreDb();
  const [documents, setDocuments] = useState<AutobiographyDocument[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);

  const isAdmin = user?.email ? adminEmails.includes(user.email.toLowerCase()) : false;

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!db) {
      startTransition(() => {
        setDocuments([]);
        setIsLoadingDocs(false);
      });
      return;
    }

    if (!user || !isAdmin) {
      startTransition(() => {
        setDocuments([]);
        setIsLoadingDocs(false);
      });
      return;
    }

    const loadDocs = async () => {
      startTransition(() => {
        setIsLoadingDocs(true);
      });
      const snapshot = await getDocs(collection(db, 'autobiographies'));
      const results: AutobiographyDocument[] = [];
      for (const docSnap of snapshot.docs) {
        const data = docSnap.data() as AutobiographyDocument & { updatedAt?: string };
        results.push({
          ...data,
          userId: docSnap.id,
          updatedAt: data.updatedAt ?? new Date().toISOString(),
        });
      }
      startTransition(() => {
        setDocuments(results);
        setIsLoadingDocs(false);
      });
    };

    void loadDocs();
  }, [db, isAdmin, user]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
        <p className="animate-pulse text-sm uppercase tracking-[0.3em] text-slate-400">Authenticating…</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 text-slate-100">
        <Card className="max-w-md text-center">
          <p className="text-sm uppercase tracking-[0.4em] text-red-400">Restricted Access</p>
          <h1 className="mt-4 text-2xl font-semibold text-white">Admins only</h1>
          <p className="mt-3 text-sm text-slate-400">
            You do not have permission to view the user management dashboard.
          </p>
          <Button variant="outline" className="mt-6" onClick={() => router.push('/')}>
            Return to app
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.5em] text-blue-300">Admin Console</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">User Insights</h1>
            <p className="mt-2 text-sm text-slate-400">
              Review user progress, generated drafts, and sharing activity across the platform.
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push('/')}>
            Back to builder
          </Button>
        </div>

        {isLoadingDocs ? (
          <p className="animate-pulse text-sm text-slate-400">Loading user autobiographies…</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {documents.map((docItem) => (
              <Card key={docItem.userId}>
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm uppercase tracking-[0.4em] text-blue-300">User</p>
                      <h2 className="text-xl font-semibold text-white">
                        {docItem.sections.personalInformation.fullName || 'Unnamed Author'}
                      </h2>
                      <p className="text-xs text-slate-400">UID: {docItem.userId}</p>
                    </div>
                    <Button
                      variant="ghost"
                      className="text-xs text-blue-300"
                      onClick={() => {
                        const latestId = docItem.shareLinks.at(-1)?.id;
                        if (latestId) {
                          router.push(`/share/${latestId}`);
                        }
                      }}
                      disabled={!docItem.shareLinks || docItem.shareLinks.length === 0}
                    >
                      View Share Link
                    </Button>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-300">
                    <p>Sections Completed: {Object.values(docItem.sections).filter(Boolean).length}</p>
                    <p>Drafts Generated: {docItem.drafts.length}</p>
                    <p>
                      Last Updated:{' '}
                      {formatDistanceToNow(new Date(docItem.updatedAt ?? new Date().toISOString()), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
            {documents.length === 0 && (
              <Card>
                <p className="text-sm text-slate-400">No user data available yet.</p>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
