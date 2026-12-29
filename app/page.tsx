'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Clock, Layers, Search, Sparkles } from 'lucide-react';
import {
  getSubjectCategories,
  getSubjectMeta,
  SubjectCategory,
  SubjectCover,
} from '@/components/SubjectCover';
import { apiClient, getApiErrorMessage } from '@/lib/apiClient';
import { formatTotalDuration } from '@/lib/format';
import { ProfileResponse, Subject, SubjectsListResponse } from '@/lib/types';
import { useAuthStore } from '@/store/authStore';

const FILTER_CATEGORIES: SubjectCategory[] = [
  'All Subjects',
  'Backend',
  'Frontend',
  'Full Stack',
];

export default function HomePage() {
  const { isAuthenticated, isInitialized } = useAuthStore();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [progressBySubjectId, setProgressBySubjectId] = useState<
    Record<number, { completed: number; total: number; percent: number }>
  >({});
  const [selectedCategory, setSelectedCategory] = useState<SubjectCategory>('All Subjects');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let cancelled = false;

    async function loadSubjects() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await apiClient.get<SubjectsListResponse>('/subjects', {
          params: {
            page,
            pageSize: 9,
            ...(debouncedQuery ? { q: debouncedQuery } : {}),
          },
        });
        if (!cancelled) {
          setSubjects(res.data.items);
          setTotalPages(res.data.pagination.totalPages);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getApiErrorMessage(err, 'Failed to load subjects.'));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadSubjects();
    return () => {
      cancelled = true;
    };
  }, [page, debouncedQuery]);

  // Fetch per-subject progress silently when signed in to populate card progress bars
  useEffect(() => {
    if (!isInitialized || !isAuthenticated) {
      setProgressBySubjectId({});
      return;
    }

    let cancelled = false;

    async function loadProgressSummary() {
      try {
        const res = await apiClient.get<ProfileResponse>('/users/me');
        if (cancelled) return;
        const map: Record<number, { completed: number; total: number; percent: number }> = {};
        for (const item of res.data.subjects) {
          map[item.subject_id] = {
            completed: item.completed_videos,
            total: item.total_videos,
            percent: item.percent_complete,
          };
        }
        setProgressBySubjectId(map);
      } catch {
        // Non-blocking: catalog renders cleanly without progress bars if request fails
      }
    }

    void loadProgressSummary();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, isInitialized]);

  const filteredSubjects = useMemo(() => {
    if (selectedCategory === 'All Subjects') return subjects;
    return subjects.filter((subject) =>
      getSubjectCategories(subject).includes(selectedCategory)
    );
  }, [subjects, selectedCategory]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      {/* Editorial Hero Section */}
      <section className="border-b border-[#E3ECEA] pb-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D5EFEA] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0D5249]">
              <Sparkles className="h-3 w-3" />
              Learning Catalog
            </span>
            <h1 className="mt-4 font-serif text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-[#112220] sm:text-[2.75rem]">
              Structured video courses built for focus.
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[#566B67]">
              Curated sequential lessons—complete one video to unlock the next and pick up right
              where you left off.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#566B67]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses..."
              className="w-full rounded-full border border-[#E3ECEA] bg-white py-2.5 pl-10 pr-4 text-sm text-[#112220] shadow-card placeholder:text-[#566B67]/70 transition-colors focus:border-[#0D5249] focus:outline-none focus:ring-2 focus:ring-[#D5EFEA]"
            />
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="mt-7 flex flex-wrap items-center gap-2">
          {FILTER_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'border-[#0D5249]/20 bg-[#D5EFEA] text-[#0D5249]'
                    : 'border-[#E3ECEA] bg-white text-[#566B67] hover:border-[#0D5249]/30 hover:bg-[#EDF5F3] hover:text-[#112220]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {error && (
        <div className="mt-8 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Course Grid */}
      {isLoading ? (
        <div className="mt-9 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="overflow-hidden rounded-2xl border border-[#E3ECEA] bg-white shadow-card"
            >
              <div className="aspect-[16/9] animate-pulse bg-[#EDF5F3]" />
              <div className="space-y-3 p-6">
                <div className="h-6 w-3/4 animate-pulse rounded bg-[#EDF5F3]" />
                <div className="h-4 w-full animate-pulse rounded bg-[#EDF5F3]" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-[#EDF5F3]" />
                <div className="mt-5 h-2 w-full animate-pulse rounded-full bg-[#EDF5F3]" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredSubjects.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-[#CBD8D5] bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EDF5F3] text-[#0D5249]">
            <BookOpen className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-serif text-xl font-semibold text-[#112220]">
            No courses found
          </h2>
          <p className="mt-1.5 text-sm text-[#566B67]">
            {debouncedQuery
              ? `No published courses matched "${debouncedQuery}".`
              : `No courses available under "${selectedCategory}" yet.`}
          </p>
          {(selectedCategory !== 'All Subjects' || debouncedQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All Subjects');
                setQuery('');
              }}
              className="mt-5 rounded-full bg-[#D5EFEA] px-4 py-2 text-xs font-semibold text-[#0D5249] transition-colors hover:bg-[#c3e8e1]"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="mt-9 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSubjects.map((subject) => {
              const progress = progressBySubjectId[subject.id];
              const hasProgress = Boolean(progress && progress.total > 0);
              const isCompleted = hasProgress && progress.percent === 100;
              const isInProgress = hasProgress && progress.percent > 0 && progress.percent < 100;

              return (
                <Link
                  key={subject.id}
                  href={`/subjects/${subject.id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E3ECEA] bg-white shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0D5249]/45 hover:shadow-card-hover"
                >
                  <SubjectCover subject={subject} variant="card" />

                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0D5249]">
                      {getSubjectMeta(subject).techTag}
                    </p>
                    <h2 className="mt-1.5 font-serif text-[1.3rem] font-semibold leading-snug tracking-[-0.02em] text-[#112220] transition-colors group-hover:text-[#0D5249]">
                      {subject.title}
                    </h2>

                    <p className="mt-2.5 line-clamp-2 flex-1 text-sm leading-relaxed text-[#566B67]">
                      {subject.description || 'Structured, sequential video learning path.'}
                    </p>

                    {/* Compact metadata row */}
                    <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-[#566B67]">
                      <span className="inline-flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5 text-[#0D5249]/75" />
                        {subject.section_count} sections
                      </span>
                      <span className="text-[#CBD8D5]">·</span>
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5 text-[#0D5249]/75" />
                        {subject.video_count} videos
                      </span>
                      {subject.total_duration_seconds > 0 && (
                        <>
                          <span className="text-[#CBD8D5]">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#0D5249]/75" />
                            {formatTotalDuration(subject.total_duration_seconds)}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Progress bar or Start course footer */}
                    <div className="mt-5 border-t border-[#E3ECEA] pt-4">
                      {isAuthenticated && hasProgress ? (
                        <div>
                          <div className="flex items-center justify-between text-xs">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-semibold ${
                                isCompleted
                                  ? 'bg-[#D5EFEA] text-[#0D5249]'
                                  : isInProgress
                                  ? 'bg-[#FEF6E4] text-[#9E6E10]'
                                  : 'bg-[#EDF5F3] text-[#566B67]'
                              }`}
                            >
                              {isCompleted
                                ? 'Completed'
                                : isInProgress
                                ? 'In Progress'
                                : 'Ready to start'}
                            </span>
                            <span className="font-semibold text-[#112220]">
                              {progress.percent}%
                            </span>
                          </div>
                          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EDF5F3]">
                            <div
                              className="h-full rounded-full bg-[#7AC7B8] transition-all duration-300"
                              style={{ width: `${progress.percent}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EDF5F3]">
                            <div className="h-full w-0 rounded-full bg-[#7AC7B8]" />
                          </div>
                          <div className="mt-3 flex items-center justify-between text-xs font-semibold">
                            <span className="text-[#0D5249]">Start course</span>
                            <ArrowRight className="h-4 w-4 text-[#0D5249] transition-transform group-hover:translate-x-1" />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-full border border-[#E3ECEA] bg-white px-4 py-1.5 text-sm font-medium text-[#112220] transition-colors hover:border-[#0D5249]/35 hover:bg-[#EDF5F3] disabled:opacity-40"
              >
                Previous
              </button>
              <span className="px-3 text-sm text-[#566B67]">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-full border border-[#E3ECEA] bg-white px-4 py-1.5 text-sm font-medium text-[#112220] transition-colors hover:border-[#0D5249]/35 hover:bg-[#EDF5F3] disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
