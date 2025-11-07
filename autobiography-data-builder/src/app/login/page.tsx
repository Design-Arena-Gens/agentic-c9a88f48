'use client';

import { useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'react-hot-toast';

export default function LoginPage() {
  const { signIn, signInWithGoogle, signUp, loading, user } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    router.replace('/');
  }

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signIn(form.email, form.password);
      } else {
        await signUp(form.email, form.password, form.name);
      }
      router.replace('/');
    } catch (error) {
      console.error(error);
      toast.error('Authentication failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setSubmitting(true);
    try {
      await signInWithGoogle();
      router.replace('/');
    } catch (error) {
      console.error(error);
      toast.error('Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950/80 p-8 shadow-2xl shadow-blue-500/10">
        <div className="text-center">
          <p className="text-sm uppercase tracking-[0.3rem] text-blue-400">Autobiography Builder</p>
          <h1 className="mt-2 text-2xl font-semibold text-white">
            {mode === 'login' ? 'Welcome Back' : 'Create Your Account'}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {mode === 'login'
              ? 'Sign in to continue crafting your life story.'
              : 'Start your storytelling journey in minutes.'}
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-4">
          {mode === 'signup' && (
            <div className="flex flex-col gap-2">
              <label htmlFor="name" className="text-sm font-medium text-slate-200">
                Full Name
              </label>
              <Input
                id="name"
                placeholder="Your name"
                value={form.name}
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              />
            </div>
          )}
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-sm font-medium text-slate-200">
              Email
            </label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="text-sm font-medium text-slate-200">
              Password
            </label>
            <Input
              id="password"
              type="password"
              placeholder="Enter a secure password"
              value={form.password}
              onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
            />
          </div>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </Button>

          <div className="relative">
            <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t border-slate-800" />
            <span className="relative mx-auto block w-max bg-slate-950 px-2 text-xs uppercase tracking-widest text-slate-500">
              or continue with
            </span>
          </div>

          <Button onClick={handleGoogle} variant="outline" disabled={submitting}>
            Google
          </Button>

          <p className="text-center text-sm text-slate-400">
            {mode === 'login' ? (
              <>
                New to the platform?{' '}
                <button
                  type="button"
                  className="text-blue-400 hover:text-blue-300"
                  onClick={() => setMode('signup')}
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  className="text-blue-400 hover:text-blue-300"
                  onClick={() => setMode('login')}
                >
                  Sign in
                </button>
              </>
            )}
          </p>
          <p className="text-center text-xs text-slate-500">
            By continuing you agree to our{' '}
            <Link href="/terms" className="text-blue-400 hover:text-blue-300">
              terms of service
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
