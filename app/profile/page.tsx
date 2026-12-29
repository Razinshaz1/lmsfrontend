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
        <div className="h-24 animate-pulse rounded-2xl bg-[#EDF5F3]" />
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl bg-[#EDF5F3]" />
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
      <div className="flex items-center gap-4 rounded-2xl border border-[#E3ECEA] bg-white p-6 shadow-card">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#0D5249] text-white shadow-sm">
          <UserIcon className="h-6 w-6" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0D5249]">
            Learner Profile
          </p>
          <h1 className="truncate font-serif text-2xl font-semibold tracking-[-0.02em] text-[#112220]">
            {profile.user.name}
          </h1>
          <p className="truncate text-sm text-[#566B67]">{profile.user.email}</p>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E3ECEA] bg-white p-6 shadow-card">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-[#566B67]">
            <BookOpen className="h-4 w-4 text-[#0D5249]" />
            <span>Overall Progress</span>
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-[#112220]">
            {profile.summary.overall_percent_complete}%
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EDF5F3]">
            <div
              className="h-full rounded-full bg-[#7AC7B8] transition-all duration-300"
              style={{ width: `${profile.summary.overall_percent_complete}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#E3ECEA] bg-white p-6 shadow-card">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-[#566B67]">
            <CheckCircle2 className="h-4 w-4 text-[#0D5249]" />
            <span>Lessons Completed</span>
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-[#112220]">
            {profile.summary.completed_videos}
            <span className="font-sans text-base font-normal text-[#566B67]">
              {' '}
              / {profile.summary.total_videos}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-[#E3ECEA] bg-white p-6 shadow-card">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-[#566B67]">
            <Trophy className="h-4 w-4 text-[#E0A83B]" />
            <span>Subjects Completed</span>
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-[#112220]">
            {profile.summary.subjects_completed}
            <span className="font-sans text-base font-normal text-[#566B67]">
              {' '}
              / {profile.summary.total_subjects}
            </span>
          </p>
        </div>
      </div>

      {/* Per-subject breakdown */}
      <div className="mt-10">
        <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#566B67]">
          Your Subjects
        </h2>

        <div className="mt-3 divide-y divide-[#E3ECEA] overflow-hidden rounded-2xl border border-[#E3ECEA] bg-white shadow-card">
          {profile.subjects.map((subject) => {
            const targetHref = subject.last_video_id
              ? `/subjects/${subject.subject_id}/video/${subject.last_video_id}`
              : `/subjects/${subject.subject_id}`;

            const isCompleted = subject.percent_complete === 100;
            const isInProgress =
              subject.percent_complete > 0 && subject.percent_complete < 100;

            return (
              <div
                key={subject.subject_id}
                className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-serif text-lg font-semibold text-[#112220]">
                      {subject.title}
                    </h3>
                    {isCompleted ? (
                      <span className="rounded-full bg-[#D5EFEA] px-2.5 py-0.5 text-[11px] font-semibold text-[#0D5249]">
                        Completed
                      </span>
                    ) : isInProgress ? (
                      <span className="rounded-full bg-[#FEF6E4] px-2.5 py-0.5 text-[11px] font-semibold text-[#9E6E10]">
                        In Progress
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-[#566B67]">
                    {subject.completed_videos} of {subject.total_videos} lessons completed
                    {subject.last_video_title
                      ? ` · Last watched: ${subject.last_video_title}`
                      : ''}
                  </p>
                  <div className="mt-3 flex max-w-sm items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EDF5F3]">
                      <div
                        className="h-full rounded-full bg-[#7AC7B8] transition-all duration-300"
                        style={{ width: `${subject.percent_complete}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-[#0D5249]">
                      {subject.percent_complete}%
                    </span>
                  </div>
                </div>

                <Link
                  href={targetHref}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                    isCompleted || isInProgress
                      ? 'bg-[#0D5249] text-white hover:bg-[#093E37]'
                      : 'border border-[#E3ECEA] bg-white text-[#112220] hover:border-[#0D5249]/35 hover:bg-[#EDF5F3]'
                  }`}
                >
                  <span>
                    {isCompleted
                      ? 'Review course'
                      : isInProgress || subject.last_video_id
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
