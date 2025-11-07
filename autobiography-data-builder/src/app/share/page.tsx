'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { useAutobiography } from '@/hooks/useAutobiography';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';

export default function ShareManagementPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { document, loading: dataLoading, createShareLink, deactivateShareLink } = useAutobiography();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [router, user, loading]);

  const handleCreate = async () => {
    const id = await createShareLink();
    if (id) {
      const url = `${window.location.origin}/share/${id}`;
      await navigator.clipboard.writeText(url).catch(() => undefined);
      toast.success('Share link copied to clipboard');
    }
  };

  if (loading || dataLoading || !document) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
        <p className="animate-pulse text-sm uppercase tracking-[0.4em] text-slate-400">
          Preparing share controls…
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.5em] text-blue-300">Sharing Hub</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">Manage Shareable Links</h1>
            <p className="mt-2 text-sm text-slate-400">
              Create private, time-limited links to share your autobiography with close friends and collaborators.
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push('/')}>
            Back to builder
          </Button>
        </div>
        <Card>
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">Active Share Links</h2>
                <p className="text-sm text-slate-400">
                  Copy and revoke links as needed. Expired links deactivate automatically.
                </p>
              </div>
              <Button onClick={handleCreate}>New Share Link</Button>
            </div>
            <div className="flex flex-col gap-3">
              {document.shareLinks.length === 0 && (
                <p className="text-sm text-slate-500">No shareable links yet. Create one to get started.</p>
              )}
              {document.shareLinks.map((link) => {
                const isExpired = link.expiresAt ? new Date(link.expiresAt) < new Date() : false;
                const url = `${typeof window !== 'undefined' ? window.location.origin : ''}/share/${link.id}`;
                return (
                  <div
                    key={link.id}
                    className="flex flex-col gap-3 rounded-lg border border-slate-800 bg-slate-900/60 p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <p className="text-sm font-medium text-white">Link ID: {link.id}</p>
                      <p className="text-xs text-slate-400">
                        Created {format(new Date(link.createdAt), 'PPP p')}
                        {link.expiresAt && ` • Expires ${format(new Date(link.expiresAt), 'PPP')}`}
                      </p>
                      <p className="mt-2 break-all text-xs text-slate-400">{url}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        onClick={() =>
                          navigator.clipboard
                            .writeText(url)
                            .then(() => toast.success('Link copied'))
                            .catch(() => toast.error('Copy failed'))
                        }
                      >
                        Copy
                      </Button>
                      <Button
                        variant="ghost"
                        className="text-red-300"
                        disabled={!link.isActive || isExpired}
                        onClick={() => {
                          void deactivateShareLink(link.id);
                        }}
                      >
                        Revoke
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
