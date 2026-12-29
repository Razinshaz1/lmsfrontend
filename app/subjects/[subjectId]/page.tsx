'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, Clock, Layers, Lock } from 'lucide-react';
import { getSubjectMeta, SubjectCover } from '@/components/SubjectCover';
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
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E3ECEA] bg-white px-6 py-16 text-center shadow-card">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#D5EFEA] border-t-[#0D5249]" />
          <p className="mt-4 text-sm text-[#566B67]">
            {isRedirecting ? 'Opening your next lesson...' : 'Loading course...'}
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
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#0D5249] hover:underline"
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
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#566B67] transition-colors hover:text-[#0D5249]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>All subjects</span>
      </Link>

      <div className="mt-6 overflow-hidden rounded-2xl border border-[#E3ECEA] bg-white shadow-card">
        <SubjectCover subject={subject} variant="hero" />

        <div className="p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0D5249]">
            {getSubjectMeta(subject).techTag}
          </p>
          <h1 className="mt-2 font-serif text-2xl font-semibold tracking-[-0.02em] text-[#112220] sm:text-3xl">
            {subject.title}
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#566B67]">
            {subject.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-medium text-[#566B67]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF5F3] px-3 py-1 text-[#0D5249]">
              <Layers className="h-3.5 w-3.5" />
              {subject.section_count} sections
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF5F3] px-3 py-1 text-[#0D5249]">
              <BookOpen className="h-3.5 w-3.5" />
              {subject.video_count} lessons
            </span>
            {subject.total_duration_seconds > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF5F3] px-3 py-1 text-[#0D5249]">
                <Clock className="h-3.5 w-3.5" />
                {formatTotalDuration(subject.total_duration_seconds)} total
              </span>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={`/auth/login?next=${encodeURIComponent(`/subjects/${subjectId}`)}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#0D5249] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#093E37]"
            >
              <span>Sign in to start learning</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/auth/register?next=${encodeURIComponent(`/subjects/${subjectId}`)}`}
              className="inline-flex items-center gap-2 rounded-full border border-[#E3ECEA] bg-white px-6 py-2.5 text-sm font-semibold text-[#112220] transition-colors hover:border-[#0D5249]/35 hover:bg-[#EDF5F3]"
            >
              Create free account
            </Link>
          </div>
        </div>
      </div>

      {sections.length > 0 && (
        <div className="mt-10">
          <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#566B67]">
            Curriculum Overview
          </h2>
          <div className="mt-3 divide-y divide-[#E3ECEA] overflow-hidden rounded-2xl border border-[#E3ECEA] bg-white shadow-card">
            {sections.map((section) => (
              <div key={section.id} className="flex items-center justify-between gap-4 px-6 py-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0D5249]">
                    Section {section.order_index}
                  </p>
                  <p className="mt-0.5 font-serif text-base font-semibold text-[#112220]">
                    {section.title}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#FEF6E4] px-3 py-1 text-xs font-medium text-[#9E6E10]">
                  <Lock className="h-3 w-3 text-[#E0A83B]" />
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
