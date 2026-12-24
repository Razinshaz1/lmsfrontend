'use client';

import Link from 'next/link';
import { ArrowLeft, PanelLeftClose, X } from 'lucide-react';
import { useSidebarStore } from '@/store/sidebarStore';
import { SectionItem } from './SectionItem';

interface SubjectSidebarProps {
  subjectId: number;
  activeVideoId: number | null;
}

export function SubjectSidebar({ subjectId, activeVideoId }: SubjectSidebarProps) {
  const { tree, subjectProgress, isLoading, error, isMobileOpen, setMobileOpen } =
    useSidebarStore();

  const percentComplete = subjectProgress?.percent_complete ?? 0;
  const completedVideos = subjectProgress?.completed_videos ?? 0;
  const totalVideos = subjectProgress?.total_videos ?? 0;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="border-b border-zinc-200 px-4 py-4">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All subjects</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 lg:hidden"
            aria-label="Close curriculum sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2 className="mt-2.5 text-sm font-semibold leading-snug text-zinc-900">
          {tree?.title ?? 'Course Curriculum'}
        </h2>

        {totalVideos > 0 && (
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-zinc-500">
              <span>
                {completedVideos} of {totalVideos} completed
              </span>
              <span className="font-medium text-zinc-800">{percentComplete}%</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${percentComplete}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading && !tree ? (
          <div className="space-y-3 p-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-10 animate-pulse rounded-md bg-zinc-100" />
            ))}
          </div>
        ) : error ? (
          <div className="p-4 text-sm text-red-600">{error}</div>
        ) : tree && tree.sections.length > 0 ? (
          tree.sections.map((section) => (
            <SectionItem
              key={section.id}
              subjectId={subjectId}
              section={section}
              activeVideoId={activeVideoId}
              onSelectVideo={() => setMobileOpen(false)}
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center p-6 text-center text-sm text-zinc-500">
            <PanelLeftClose className="mb-2 h-5 w-5 text-zinc-400" />
            <span>No lessons available yet.</span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-80 shrink-0 border-r border-zinc-200 lg:block lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-zinc-900/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-80 max-w-[85vw] border-r border-zinc-200 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
