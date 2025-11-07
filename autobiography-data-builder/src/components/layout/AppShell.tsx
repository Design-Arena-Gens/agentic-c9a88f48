'use client';

import { ReactNode, useMemo } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const adminEmails = useMemo(
    () =>
      (process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? '')
        .split(',')
        .map((value) => value.trim().toLowerCase())
        .filter(Boolean),
    [],
  );
  const isAdmin = user?.email ? adminEmails.includes(user.email.toLowerCase()) : false;

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="relative h-10 w-10 overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
              <Image src="/logo.svg" alt="Autobiography Data Builder Logo" fill className="object-cover" />
            </div>
            <div>
              <p className="text-lg font-semibold text-white">Autobiography Data Builder</p>
              <p className="text-xs text-slate-400">Craft your life story with intention</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {user && (
              <div className="hidden md:flex md:flex-col md:items-end md:text-right">
                <p className="text-sm font-medium text-white">{user.displayName ?? user.email}</p>
                <p className="text-xs text-slate-400">Progress saved automatically</p>
              </div>
            )}
            <div className="flex items-center gap-2">
              {isAdmin && (
                <Button
                  variant="ghost"
                  className="text-sm text-slate-300"
                  onClick={() => router.push('/admin')}
                >
                  Admin
                </Button>
              )}
              <Button
                variant="outline"
                className="border-slate-700 bg-slate-900/30 text-sm text-white hover:bg-slate-800"
                onClick={() => router.push('/share')}
              >
                Share
              </Button>
              <Button
                variant="primary"
                className="text-sm"
                onClick={() => logout().finally(() => router.push('/login'))}
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-6 py-8">{children}</main>
    </div>
  );
}
