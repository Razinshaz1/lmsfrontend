'use client';

import { FormEvent, Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiClient, getApiErrorMessage } from '@/lib/apiClient';
import { User } from '@/lib/types';
import { useAuthStore } from '@/store/authStore';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/';
  const setSession = useAuthStore((s) => s.setSession);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await apiClient.post<{ accessToken: string; user: User }>('/auth/register', {
        name,
        email,
        password,
      });
      setSession(res.data.user, res.data.accessToken);
      router.push(nextPath.startsWith('/') ? nextPath : '/');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to create account. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-2xl border border-[#E3ECEA] bg-white p-8 shadow-card">
        <p className="inline-flex rounded-full bg-[#D5EFEA] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0D5249]">
          Start learning
        </p>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-[-0.02em] text-[#112220]">
          Create account
        </h1>
        <p className="mt-1.5 text-sm text-[#566B67]">
          Track your learning progress and unlock sequential lessons.
        </p>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-[#112220]">
              Full name
            </label>
            <input
              id="name"
              type="text"
              required
              minLength={2}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Rivera"
              className="mt-1.5 w-full rounded-xl border border-[#E3ECEA] bg-[#F6F9F8]/50 px-3.5 py-2.5 text-sm text-[#112220] placeholder:text-[#566B67]/60 focus:border-[#0D5249] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D5EFEA]"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-[#112220]">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-[#E3ECEA] bg-[#F6F9F8]/50 px-3.5 py-2.5 text-sm text-[#112220] placeholder:text-[#566B67]/60 focus:border-[#0D5249] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D5EFEA]"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-[#112220]">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="mt-1.5 w-full rounded-xl border border-[#E3ECEA] bg-[#F6F9F8]/50 px-3.5 py-2.5 text-sm text-[#112220] placeholder:text-[#566B67]/60 focus:border-[#0D5249] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D5EFEA]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-[#0D5249] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#093E37] disabled:opacity-50"
          >
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#566B67]">
          Already have an account?{' '}
          <Link
            href={
              nextPath !== '/'
                ? `/auth/login?next=${encodeURIComponent(nextPath)}`
                : '/auth/login'
            }
            className="font-semibold text-[#0D5249] underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-[#566B67]">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
