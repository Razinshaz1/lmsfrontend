'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ChevronDown, ChevronRight, Lock, PlayCircle } from 'lucide-react';
import { formatDuration } from '@/lib/format';
import { TreeSection } from '@/lib/types';

interface SectionItemProps {
  subjectId: number;
  section: TreeSection;
  activeVideoId: number | null;
  onSelectVideo?: () => void;
}

export function SectionItem({
  subjectId,
  section,
  activeVideoId,
  onSelectVideo,
}: SectionItemProps) {
  const [isOpen, setIsOpen] = useState(true);
  const completedCount = section.videos.filter((v) => v.is_completed).length;

  return (
    <div className="border-b border-zinc-200/80 last:border-b-0">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-start justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-zinc-50"
      >
        <div className="flex min-w-0 items-start gap-2">
          {isOpen ? (
            <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
          ) : (
            <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
          )}
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
              Section {section.order_index}
            </p>
            <p className="mt-0.5 truncate text-sm font-semibold text-zinc-900">{section.title}</p>
          </div>
        </div>
        <span className="mt-0.5 shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
          {completedCount}/{section.videos.length}
        </span>
      </button>

      {isOpen && (
        <ul className="pb-2">
          {section.videos.map((video) => {
            const isActive = activeVideoId === video.id;

            const icon = video.is_completed ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : video.locked ? (
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
            ) : (
              <PlayCircle
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  isActive ? 'text-zinc-900' : 'text-zinc-500'
                }`}
              />
            );

            return (
              <li key={video.id}>
                <Link
                  href={`/subjects/${subjectId}/video/${video.id}`}
                  onClick={onSelectVideo}
                  className={`flex items-start gap-2.5 px-4 py-2.5 pl-9 text-sm transition-colors ${
                    isActive
                      ? 'bg-zinc-900/[0.06] font-medium text-zinc-900'
                      : video.locked
                      ? 'text-zinc-400 hover:bg-zinc-50'
                      : 'text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900'
                  }`}
                >
                  {icon}
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 leading-snug">{video.title}</p>
                    <p className="mt-0.5 text-[11px] text-zinc-400">
                      {video.locked ? 'Locked' : formatDuration(video.duration_seconds)}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
