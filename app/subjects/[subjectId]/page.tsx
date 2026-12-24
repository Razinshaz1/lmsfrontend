'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, Clock, Layers, Lock } from 'lucide-react';
import { apiClient, getApiErrorMessage } from '@/lib/apiClient';
import { formatTotalDuration } from '@/lib/format';
import { FirstVideoResponse, Subject } from '@/lib/types';
import { useAuthStore } from '@/store/authStore';

export default function SubjectOverviewPage() {
  const params = useParams();
  const router = useRouter();
  const subjectId = Number(params.subjectId);
  const { isAuthenticated, isInitialized } = useAuthStore();

  const [subject, setSubject] = useState<Subject | null>(null);
  const [sections, setSections] = useState<
    Array<{ id: number; title: string; order_index: number; video_count: number }>
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!Number.isInteger(subjectId) || subjectId <= 0) {
      setError('Invalid subject ID.');
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function loadAndMaybeRedirect() {
      setIsLoading(true);
      setError(null);

      try {
        const [subjectRes, sectionsRes] = await Promise.all([
          apiClient.get<Subject>(`/subjects/${subjectId}`),
          apiClient.get<{
            subject_id: number;
            sections: Array<{
              id: number;
              title: string;
              order_index: number;
              video_count: number;
            }>;
          }>(`/subjects/${subjectId}/sections`),
        ]);

        if (cancelled) return;
        setSubject(subjectRes.data);
        setSections(sectionsRes.data.sections);

        // When signed in, automatically jump to the first unlocked/recommended lesson
        if (isInitialized && isAuthenticated) {
          setIsRedirecting(true);
          try {
            const firstRes = await apiClient.get<FirstVideoResponse>(
              `/subjects/${subjectId}/first-video`
            );
            if (!cancelled) {
              const targetVideoId = firstRes.data.recommended_video_id || firstRes.data.video_id;
              router.replace(`/subjects/${subjectId}/video/${targetVideoId}`);
              return;
            }
          } catch {
            // Fall through to overview if no videos exist yet
            if (!cancelled) setIsRedirecting(false);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(getApiErrorMessage(err, 'Unable to load subject.'));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    if (isInitialized) {
      void loadAndMaybeRedirect();
    }

    return () => {
      cancelled = true;
    };
  }, [subjectId, isAuthenticated, isInitialized, router]);

  if (isLoading || isRedirecting || !isInitialized) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-200 bg-white px-6 py-16 text-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900" />
          <p className="mt-4 text-sm text-zinc-600">
            {isRedirecting ? 'Opening your next lesson...' : 'Loading subject...'}
          </p>
        </div>
      </div>
    );
  }

  if (error || !subject) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error || 'Subject not found.'}
        </div>
        <Link
          href="/"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-700 hover:text-zinc-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to subjects
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>All subjects</span>
      </Link>

      <div className="mt-6 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
        {subject.thumbnail_url && (
          <div className="aspect-[21/9] w-full overflow-hidden bg-zinc-100">
            <img
              src={subject.thumbnail_url}
              alt={subject.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">
            {subject.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-zinc-600">
            {subject.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-zinc-500">
            <span className="inline-flex items-center gap-1.5">
              <Layers className="h-4 w-4" />
              {subject.section_count} sections
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" />
              {subject.video_count} lessons
            </span>
            {subject.total_duration_seconds > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {formatTotalDuration(subject.total_duration_seconds)} total
              </span>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={`/auth/login?next=${encodeURIComponent(`/subjects/${subjectId}`)}`}
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
            >
              <span>Sign in to start learning</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/auth/register?next=${encodeURIComponent(`/subjects/${subjectId}`)}`}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
            >
              Create free account
            </Link>
          </div>
        </div>
      </div>

      {sections.length > 0 && (
        <div className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
            Curriculum Overview
          </h2>
          <div className="mt-3 divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white">
            {sections.map((section) => (
              <div key={section.id} className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="text-xs font-medium text-zinc-400">Section {section.order_index}</p>
                  <p className="mt-0.5 text-sm font-medium text-zinc-900">{section.title}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                  <Lock className="h-3.5 w-3.5 text-zinc-400" />
                  {section.video_count} videos
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
