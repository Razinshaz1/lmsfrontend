'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, BookOpen, CheckCircle2, Trophy, User as UserIcon } from 'lucide-react';
import { apiClient, getApiErrorMessage } from '@/lib/apiClient';
import { ProfileResponse } from '@/lib/types';
import { useAuthStore } from '@/store/authStore';

export default function ProfilePage() {
  const router = useRouter();
  const { isAuthenticated, isInitialized } = useAuthStore();

  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isInitialized) return;

    if (!isAuthenticated) {
      router.replace('/auth/login?next=/profile');
      return;
    }

    let cancelled = false;

    async function loadProfile() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await apiClient.get<ProfileResponse>('/users/me');
        if (!cancelled) {
          setProfile(res.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getApiErrorMessage(err, 'Unable to load profile.'));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, isInitialized, router]);

  if (!isInitialized || isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-24 animate-pulse rounded-xl bg-zinc-200/70" />
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-xl bg-zinc-200/70" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error || 'Unable to load profile.'}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      {/* Header */}
      <div className="flex items-center gap-4 rounded-xl border border-zinc-200 bg-white p-6">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-white">
          <UserIcon className="h-6 w-6" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold text-zinc-900">{profile.user.name}</h1>
          <p className="truncate text-sm text-zinc-500">{profile.user.email}</p>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
            <BookOpen className="h-4 w-4 text-zinc-400" />
            <span>Overall Progress</span>
          </div>
          <p className="mt-2 text-3xl font-semibold text-zinc-900">
            {profile.summary.overall_percent_complete}%
          </p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all"
              style={{ width: `${profile.summary.overall_percent_complete}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Lessons Completed</span>
          </div>
          <p className="mt-2 text-3xl font-semibold text-zinc-900">
            {profile.summary.completed_videos}
            <span className="text-base font-normal text-zinc-400">
              {' '}
              / {profile.summary.total_videos}
            </span>
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
            <Trophy className="h-4 w-4 text-amber-500" />
            <span>Subjects Completed</span>
          </div>
          <p className="mt-2 text-3xl font-semibold text-zinc-900">
            {profile.summary.subjects_completed}
            <span className="text-base font-normal text-zinc-400">
              {' '}
              / {profile.summary.total_subjects}
            </span>
          </p>
        </div>
      </div>

      {/* Per-subject breakdown */}
      <div className="mt-10">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
          Your Subjects
        </h2>

        <div className="mt-3 divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white">
          {profile.subjects.map((subject) => {
            const targetHref = subject.last_video_id
              ? `/subjects/${subject.subject_id}/video/${subject.last_video_id}`
              : `/subjects/${subject.subject_id}`;

            return (
              <div
                key={subject.subject_id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-semibold text-zinc-900">{subject.title}</h3>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {subject.completed_videos} of {subject.total_videos} lessons completed
                    {subject.last_video_title ? ` • Last watched: ${subject.last_video_title}` : ''}
                  </p>
                  <div className="mt-2.5 flex max-w-sm items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${subject.percent_complete}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-zinc-700">
                      {subject.percent_complete}%
                    </span>
                  </div>
                </div>

                <Link
                  href={targetHref}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                >
                  <span>
                    {subject.percent_complete === 100
                      ? 'Review'
                      : subject.completed_videos > 0 || subject.last_video_id
                      ? 'Continue'
                      : 'Start course'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
